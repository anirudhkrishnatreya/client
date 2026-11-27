// Prerender the public pages after `vite build`, so search engines and AI crawlers (most of which do not run
// JavaScript) receive the full page, its own title, description, canonical link and structured data.
//
//   1. Serves dist/ locally and opens each public page in Chrome (puppeteer-core drives the Chrome already installed:
//      set CHROME_PATH to use another one), once at desktop width and once at phone width.
//   2. Calls the app makes to the API (the live price list) are fetched from Node and handed to the page, so the
//      snapshot holds real prices rather than "could not load".
//   3. Writes dist/<path>/index.html for each page. Where the phone layout differs, it is kept in a <template> and an
//      inline script swaps it in before the first paint on small screens, so phones never see the desktop layout.
//   4. Writes sitemap.xml, robots.txt, llms.txt, llms-full.txt, a noindex 404.html and noindex shells for the app's
//      own routes (so /login is a 200 page, not GitHub's 404), then checks every page and fails the build on a problem.
import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { loadEnv } from 'vite';
import { SITE, UPDATED, pagesFor, abs } from '../src/seo/site.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const env = loadEnv('production', root, 'VITE_');
const flags = { payEnabled: env.VITE_PAY === 'on' };
const pages = pagesFor(flags);
const apiOrigin = env.VITE_API_URL ? new URL(env.VITE_API_URL).origin : null;
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MOBILE_MAX = 1023; // the home page switches to its phone layout below 1024px (LandingPage.jsx)

const fail = msg => { console.error(`\nprerender: ${msg}`); process.exit(1); };
if (!existsSync(join(dist, 'index.html'))) fail('dist/index.html is missing: run vite build first.');
if (!existsSync(chrome)) fail(`Chrome not found at ${chrome}. Install Chrome or set CHROME_PATH.`);

const shell = readFileSync(join(dist, 'index.html'), 'utf8');

/** The empty app page, marked noindex: for sign-in, dashboards, private links and the 404 fallback. */
function noindexShell(html) {
  const out = html
    .replace(/<title>[^<]*<\/title>/, `<title>${SITE.name}</title>`)
    .replace(/<meta name="robots" content="[^"]*"\s*\/?>/, '<meta name="robots" content="noindex, nofollow" />')
    .replace(/\s*<link rel="canonical"[^>]*>/, '')
    .replace(/\s*<meta property="og:url"[^>]*>/, '');
  if (!out.includes('noindex')) fail('could not mark the app shell noindex');
  return out;
}

// ── a small static server over dist/, falling back to the app shell like GitHub Pages' 404.html would
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webp': 'image/webp', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  // every page address gets the pristine shell (never an already-prerendered file), so each snapshot starts clean
  if (!extname(path) || path.endsWith('.html')) { res.writeHead(200, { 'content-type': TYPES['.html'] }); res.end(shell); return; }
  const file = join(dist, path);
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const local = `http://127.0.0.1:${server.address().port}`;

// ── the API: wake it (Render can take a minute) and check the price list is there before snapshotting the prices
if (flags.payEnabled) {
  if (!apiOrigin) fail('VITE_PAY is on but VITE_API_URL is not set.');
  const url = `${env.VITE_API_URL.replace(/\/$/, '')}/v2/payments/catalog`;
  let ok = false;
  for (let i = 0; i < 4 && !ok; i++) {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(60000) }); const j = await r.json(); ok = r.ok && Array.isArray(j.products) && j.products.length > 0; } catch { /* retry */ }
  }
  if (!ok) fail(`the price list at ${url} did not load, so /pricing/ would show no prices. Is the API up?`);
}

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-first-run', '--no-default-browser-check'] });
const cors = { 'access-control-allow-origin': local, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type, authorization, x-csrf-token', 'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS' };

async function snapshot(path, { mobile }) {
  const page = await browser.newPage();
  const problems = [];
  page.on('pageerror', e => problems.push(`page error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(`console error: ${m.text()}`); });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); // every reveal shows at once
  await page.setViewport(mobile ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1366, height: 900 });
  await page.setRequestInterception(true);
  page.on('request', async req => {
    const url = req.url();
    if (!apiOrigin || !url.startsWith(apiOrigin)) { req.continue(); return; }
    if (req.method() === 'OPTIONS') { req.respond({ status: 204, headers: cors }); return; }
    try {
      const headers = { ...req.headers() }; delete headers.origin; delete headers.referer; delete headers.host;
      const r = await fetch(url, { method: req.method(), headers, body: req.postData(), signal: AbortSignal.timeout(60000) });
      req.respond({ status: r.status, headers: { ...cors, 'content-type': r.headers.get('content-type') || 'application/json' }, body: Buffer.from(await r.arrayBuffer()) });
    } catch (e) { req.respond({ status: 503, headers: cors, body: '' }); }
  });
  await page.goto(`${local}${path}`, { waitUntil: 'networkidle0', timeout: 120000 });
  await page.waitForFunction(() => {
    const ld = document.getElementById('ld-page'); const rootEl = document.getElementById('root');
    return ld && rootEl && rootEl.children.length > 0 && !document.querySelector('[aria-label="Loading prices"]');
  }, { timeout: 60000 });
  if (path === '/pricing/') await page.waitForSelector('#ld-offers', { timeout: 60000 });
  await new Promise(r => setTimeout(r, 400));
  const out = await page.evaluate(() => ({ html: '<!DOCTYPE html>\n' + document.documentElement.outerHTML, rootHtml: document.getElementById('root').innerHTML, path: location.pathname,
    // the web fonts this page actually used: preloaded, so text never re-flows when they arrive (no layout shift)
    fonts: performance.getEntriesByType('resource').map(r => new URL(r.name).pathname).filter(u => /^\/assets\/.+-latin-\d+-(normal|italic)-.+\.woff2$/.test(u)) }));
  if (out.path !== path) problems.push(`the page moved to ${out.path}`);
  if (problems.length) fail(`${path} (${mobile ? 'phone' : 'desktop'}):\n  ${problems.join('\n  ')}`);
  out.text = await page.evaluate(toMarkdown);
  await page.close();
  return out;
}

/** The page's readable content as Markdown, for llms-full.txt (runs in the browser). */
function toMarkdown() {
  const start = document.querySelector('main') || document.getElementById('root');
  const lines = [];
  const skip = el => el.closest('header, footer, nav, [aria-hidden="true"], script, style, template, .lp-chips, .lpx-mc-quick');
  const tx = el => el.textContent.replace(/\s+/g, ' ').trim();
  start.querySelectorAll('h1, h2, h3, p, li, tr').forEach(el => {
    if (skip(el)) return;
    const t = tx(el); if (!t) return;
    const tag = el.tagName;
    if (tag === 'H1') lines.push(`\n# ${t}`);
    else if (tag === 'H2') lines.push(`\n## ${t}`);
    else if (tag === 'H3') lines.push(`\n### ${t}`);
    else if (tag === 'LI') { if (!el.querySelector('p')) lines.push(`- ${t}`); }
    else if (tag === 'TR') lines.push(`| ${[...el.children].map(tx).join(' | ')} |`);
    else if (!el.closest('li')) lines.push(t);
  });
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const SWAP = `<script>(function(){var t=document.getElementById('pr-m');if(!t)return;if(window.matchMedia('(max-width: ${MOBILE_MAX}px)').matches){document.getElementById('root').innerHTML=t.innerHTML;}t.parentNode.removeChild(t);})();</script>`;
const write = (rel, content) => { const file = join(dist, rel); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, content); };

const results = [];
for (const p of pages) {
  const desk = await snapshot(p.path, { mobile: false });
  const phone = await snapshot(p.path, { mobile: true });
  let html = desk.html;
  const fonts = [...new Set([...desk.fonts, ...phone.fonts])].sort();
  html = html.replace('</head>', `${fonts.map(f => `<link rel="preload" as="font" type="font/woff2" href="${f}" crossorigin>`).join('')}</head>`);
  if (phone.rootHtml !== desk.rootHtml) {
    const at = `<div id="root">${desk.rootHtml}</div>`;
    if (!html.includes(at)) fail(`${p.path}: could not place the phone layout`);
    html = html.replace(at, `${at}<template id="pr-m">${phone.rootHtml}</template>${SWAP}`);
  }
  write(p.path === '/' ? 'index.html' : join(p.path, 'index.html'), html);
  results.push({ page: p, html, rootHtml: desk.rootHtml, text: desk.text });
  console.log(`prerendered ${p.path}${phone.rootHtml !== desk.rootHtml ? ' (with phone layout)' : ''}`);
}
await browser.close();
server.close();

// ── the app's own routes: noindex shells, so they load with a 200 and never show up in search
const empty = noindexShell(shell);
const APP_ROUTES = ['login', 'register', 'forgot-password', 'dashboard', 'assessment', 'results', 'platform', 'v4', 'v4/register', 'v4/test', 'v4/school', 'admin', 'admin/login', 'unsubscribe', 'landing-v2', 'classic', 'mission-control', ...(flags.payEnabled ? [] : ['pricing'])];
APP_ROUTES.forEach(r => write(join(r, 'index.html'), empty));
write('404.html', empty);

// ── sitemap.xml
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${abs(p.path)}</loc><lastmod>${UPDATED}</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority.toFixed(1)}</priority></url>`).join('\n')}\n</urlset>\n`);

// ── robots.txt. Private areas are closed; sign-in and sign-up stay crawlable so search engines can see their noindex.
const closed = ['/admin', '/platform', '/dashboard', '/assessment', '/results', '/v4/test', '/v4/results/', '/v4/school', '/p/', '/reset-password/', '/verify-email/', '/guardian-consent/', '/unsubscribe', '/landing-v2', '/classic'];
const rules = ['Allow: /', ...closed.map(c => `Disallow: ${c}`)].join('\n');
const AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot', 'meta-externalagent', 'Amazonbot', 'CCBot'];
write('robots.txt', `# iMenteo: the public pages are open to search engines and AI answer engines alike.\nUser-agent: *\n${rules}\n\n# AI search and answer engines (named so the welcome is explicit; same rules as above)\n${AI.map(a => `User-agent: ${a}`).join('\n')}\n${rules}\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

// ── llms.txt (https://llmstxt.org) and the full-text companion
const byPath = Object.fromEntries(pages.map(p => [p.path, p]));
const line = p => `- [${p.heading || p.title}](${abs(p.path)}): ${p.description}`;
const main = ['/', '/career-xray/', '/pricing/', '/faq/', '/for-parents/', '/for-schools/', '/about/', '/contact/'].filter(x => byPath[x]).map(x => line(byPath[x]));
const guides = pages.filter(p => p.parent === '/guides/').map(line);
write('llms.txt', `# ${SITE.name}

> ${SITE.description}

Key facts, as of ${UPDATED}:
- Who it is for: students in India from Class 6 to college, with parents, mentors and schools.
- The career assessment reads five dimensions: interests (Holland RIASEC), personality, abilities, emotional intelligence and, for college students, work values.
- Three age tracks: Class 6 to 9, Class 10 to 12, and college. A college-track student answers 332 questions over a few sittings.
- 483 careers mapped across 16 broad fields, built from O*NET and adapted for India (degrees, entrance exams, costs).
- Careers are suggested as bands (Strong fit, Good fit, Worth exploring) with reasons, never percentages.
- Parents get their own account; under-18s need parent consent; schools see individual reports only with parent consent.
- Student data is not sold or used for advertising.${flags.payEnabled ? '\n- Plans are paid once (UPI, card, net banking, wallet) and never renew automatically; 7-day refund if unused.' : ''}
- Contact: ${SITE.email}

## Main pages
${main.join('\n')}

## Guides
${guides.join('\n')}

## Policies
${['/privacy/', '/terms/'].filter(x => byPath[x]).map(x => line(byPath[x])).join('\n')}

## Optional
- [Full text of every page](${SITE.url}/llms-full.txt): the same pages as plain Markdown.
`);
write('llms-full.txt', `# ${SITE.name}: full text of the public pages\n\n> ${SITE.description}\n\nGenerated ${UPDATED} from ${SITE.url}. Each section below is one page.\n\n${results.map(r => `---\n\nSource: ${abs(r.page.path)}\n\n${r.text}`).join('\n\n')}\n`);

// ── checks: every page must be complete and distinct, or the build fails
const seen = { title: new Map(), description: new Map() };
const errors = [];
for (const r of results) {
  const { page, html } = r;
  const head = html.slice(0, html.indexOf('</head>'));
  const get = re => (head.match(re) || [])[1];
  const title = get(/<title>([^<]*)<\/title>/); const desc = get(/<meta name="description" content="([^"]*)"/); const canon = get(/<link rel="canonical" href="([^"]*)"/);
  const robots = get(/<meta name="robots" content="([^"]*)"/);
  const h1s = (r.rootHtml.match(/<h1[\s>]/g) || []).length;
  const words = r.rootHtml.replace(/<(script|style|template)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').split(/\s+/).filter(Boolean).length;
  const ld = [...head.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const where = `${page.path}:`;
  if (title !== page.title) errors.push(`${where} title is "${title}"`);
  if (desc !== page.description) errors.push(`${where} description does not match`);
  if (canon !== abs(page.path)) errors.push(`${where} canonical is ${canon}`);
  if (!robots || /noindex/.test(robots)) errors.push(`${where} robots is "${robots}"`);
  if (h1s !== 1) errors.push(`${where} has ${h1s} h1 headings`);
  if (words < 150) errors.push(`${where} only ${words} words in the HTML`);
  if (!ld.length) errors.push(`${where} no structured data`);
  ld.forEach((j, i) => { try { JSON.parse(j); } catch { errors.push(`${where} structured data block ${i + 1} is not valid JSON`); } });
  if (page.title.length > 70) errors.push(`${where} title is ${page.title.length} characters (keep under 70)`);
  if (page.description.length > 160 || page.description.length < 70) errors.push(`${where} description is ${page.description.length} characters (keep 70 to 160)`);
  for (const k of ['title', 'description']) { const v = k === 'title' ? title : desc; if (seen[k].has(v)) errors.push(`${where} same ${k} as ${seen[k].get(v)}`); seen[k].set(v, page.path); }
}
if (errors.length) fail(`checks failed:\n  ${errors.join('\n  ')}`);
console.log(`\nprerender: ${results.length} pages, ${APP_ROUTES.length} app shells, sitemap, robots.txt, llms.txt and llms-full.txt written; all checks passed.`);
