// Draws public/og-image.png (1200x630), the picture shown when a link to iMenteo is shared, from the brand's own
// logo, fonts and hero photos. Run `npm run og-image` after changing the brand; the PNG is committed.
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const f = p => pathToFileURL(join(root, p)).href;
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const html = `<!DOCTYPE html><html><head><style>
@font-face { font-family: M; font-weight: 700; src: url(${f('node_modules/@fontsource/montserrat/files/montserrat-latin-700-normal.woff2')}); }
@font-face { font-family: M; font-weight: 700; font-style: italic; src: url(${f('node_modules/@fontsource/montserrat/files/montserrat-latin-700-italic.woff2')}); }
@font-face { font-family: M; font-weight: 600; src: url(${f('node_modules/@fontsource/montserrat/files/montserrat-latin-600-normal.woff2')}); }
@font-face { font-family: D; font-weight: 400; src: url(${f('node_modules/@fontsource/dm-sans/files/dm-sans-latin-400-normal.woff2')}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: #fff; font-family: D; position: relative; }
.bg { position: absolute; inset: 0; background: radial-gradient(circle at 92% 10%, #dfe6ff 0, transparent 42%), radial-gradient(circle at 6% 100%, #fdeedd 0, transparent 40%); }
.l { position: absolute; left: 72px; top: 64px; width: 640px; }
.logo { height: 54px; }
h1 { margin-top: 54px; font: 700 70px/1.02 M; color: #111; letter-spacing: -1px; }
h1 i { color: #0f3ee4; }
p { margin-top: 26px; font-size: 27px; line-height: 1.4; color: #333; }
.pills { position: absolute; left: 72px; bottom: 58px; display: flex; gap: 12px; }
.pill { padding: 11px 20px; border-radius: 99px; font: 600 19px M; }
.a { background: #0f3ee4; color: #fff; } .b { background: #f6e7b4; } .c { background: #fff; border: 2px solid #0f3ee4; color: #0f3ee4; } .d { background: #f8c8bd; }
.ph { position: absolute; object-fit: cover; box-shadow: 0 22px 50px -18px rgba(0,0,0,.35); }
.p1 { right: 236px; top: 92px; width: 210px; height: 290px; border-radius: 120px 120px 22px 22px; }
.p2 { right: 56px; top: 150px; width: 196px; height: 196px; border-radius: 50%; }
.p3 { right: 96px; top: 372px; width: 300px; height: 186px; border-radius: 22px; }
</style></head><body><div class="bg"></div>
<div class="l"><img class="logo" src="${f('src/assets/landing/logo.png')}">
<h1>Every dream has its own <i>orbit</i>.</h1>
<p>Career assessment, study plans and real mentors for students from Class 6 to college.</p></div>
<img class="ph p1" src="${f('src/assets/landing/hero-5.png')}"><img class="ph p2" src="${f('src/assets/landing/hero-1.png')}"><img class="ph p3" src="${f('src/assets/landing/hero-3.png')}">
<div class="pills"><span class="pill a">Career assessment</span><span class="pill b">Study plan</span><span class="pill c">Mentors</span><span class="pill d">Parent view</span></div>
</body></html>`;

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
const tmp = join(root, 'node_modules', '.og-image.html');
writeFileSync(tmp, html);
await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(root, 'public', 'og-image.png'), type: 'png' });
await browser.close();
console.log('wrote public/og-image.png');
