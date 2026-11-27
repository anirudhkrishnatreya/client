// One source of truth for everything search engines and AI answer engines read about the public site: the page list,
// each page's title, description and structured data, and the organisation's facts. The app's head manager
// (SeoManager.jsx), the prerender script, the sitemap, robots.txt and llms.txt are all built from this file.
// Plain module: no JSX and no import.meta, so scripts/prerender.mjs can import it under Node.
import { homeFaq, XRAY_FAQ, fullFaq, flatFaq } from './faqs.js';

export const SITE = {
  url: 'https://imenteo.com',
  name: 'iMenteo',
  tagline: 'Every dream has its own orbit',
  email: 'help@imenteo.com',
  locale: 'en_IN',
  language: 'en-IN',
  logo: '/icon-512.png',
  image: '/og-image.png',
  imageAlt: 'iMenteo: career assessment, study plans and mentors for students from Class 6 to college',
  themeColor: '#0f3ee4',
  description: 'iMenteo is a career assessment and learning platform for students in India from Class 6 to college: a five-dimension career report, a study path built for your pace, doubts cleared, and real mentors and parents in the loop.'
};

// Facts about the organisation that only the owner can confirm. Anything left empty is left out of the pages and the
// structured data: nothing here is ever guessed. Fill these in to strengthen the About page and the Organization schema.
export const ORG = {
  legalName: '',          // e.g. the registered company name
  foundingDate: '',       // e.g. '2025'
  city: '',               // e.g. 'Bengaluru'
  region: '',             // e.g. 'Karnataka'
  founders: [],           // e.g. [{ name: 'Full Name', role: 'Founder and CEO', url: 'https://www.linkedin.com/in/...' }]
  sameAs: []              // official profiles, e.g. ['https://www.linkedin.com/company/...', 'https://www.instagram.com/...']
};

export const UPDATED = '2026-11-27';
const PUBLISHED = '2026-11-27';

/**
 * The indexable pages. `path` always ends in a slash because GitHub Pages serves each page from a folder and redirects
 * the slash-less form; using the final URL everywhere (links, canonical, sitemap) avoids that redirect.
 * `pay: true` pages exist only when the build has payments switched on.
 */
export const PAGES = [
  { path: '/', priority: 1.0, changefreq: 'weekly', nav: 'Home',
    title: 'iMenteo | Career Assessment and Study Plans, Class 6 to College',
    description: 'A career assessment, a study path built for your pace and real mentors, for students in India from Class 6 to college. Parents stay in the loop.' },
  { path: '/career-xray/', priority: 0.9, changefreq: 'monthly', nav: 'Career X-Ray',
    title: 'Career X-Ray: Inside the iMenteo Career Assessment Report',
    description: 'See the real charts in an iMenteo career report, the research behind them (Holland RIASEC, O*NET, work values) and how 483 careers are matched for India.' },
  { path: '/pricing/', priority: 0.9, changefreq: 'weekly', nav: 'Pricing', pay: true,
    title: 'Pricing: Career Assessment and Mentor Plans | iMenteo',
    description: 'iMenteo prices: the Career Assessment on its own, or a 1, 3, 6 or 12 month plan with a weekly one-to-one mentor session. Pay once, no auto-renewal.' },
  { path: '/faq/', priority: 0.8, changefreq: 'monthly', nav: 'FAQ',
    title: 'iMenteo FAQ: Assessment, Parents, Schools, Privacy and Plans',
    description: 'Plain answers about iMenteo: how the career assessment works, what parents and schools can see, consent and deletion, plans, payment and refunds.' },
  { path: '/for-parents/', priority: 0.8, changefreq: 'monthly', nav: 'For parents',
    title: 'iMenteo for Parents: Follow Your Child’s Career Path and Progress',
    description: 'Your own parent account: see tasks, mentor notes and career reports, give consent for under-18s, decide what the school sees, and follow more than one child.' },
  { path: '/for-schools/', priority: 0.8, changefreq: 'monthly', nav: 'For schools',
    title: 'iMenteo for Schools: Career Guidance by Class, Privacy First',
    description: 'Career assessments for a whole class with one code. Counsellors track who has started and finished; individual reports only with parent consent.' },
  { path: '/guides/', priority: 0.7, changefreq: 'monthly', nav: 'Guides',
    title: 'Career Guides for Students and Parents in India | iMenteo',
    description: 'Plain-English guides to the big decisions: choosing a career after Class 10, picking a stream, and what a career assessment can and cannot tell you.' },
  { path: '/guides/how-to-choose-a-career-after-class-10/', priority: 0.7, changefreq: 'yearly', type: 'article', parent: '/guides/',
    title: 'How to Choose a Career After Class 10: A Step-by-Step Guide',
    heading: 'How to choose a career after Class 10',
    description: 'A practical way to choose a career after Class 10 in India: know yourself, explore real options, check entry routes and exams, then decide and review.' },
  { path: '/guides/which-stream-to-choose-after-class-10/', priority: 0.7, changefreq: 'yearly', type: 'article', parent: '/guides/',
    title: 'Which Stream to Choose After Class 10: Science, Commerce or Arts?',
    heading: 'Which stream to choose after Class 10',
    description: 'Science, Commerce or Arts (Humanities) after Class 10: what each stream leads to, which entrance exams need which subjects, and how to decide.' },
  { path: '/guides/what-is-a-career-assessment/', priority: 0.7, changefreq: 'yearly', type: 'article', parent: '/guides/',
    title: 'What Is a Career Assessment Test, and Is It Worth Taking?',
    heading: 'What is a career assessment?',
    description: 'What a career assessment measures (interests, personality, abilities, values), what the results can and cannot tell you, and how to use them well.' },
  { path: '/about/', priority: 0.6, changefreq: 'monthly', nav: 'About',
    title: 'About iMenteo: Who We Are and How We Work',
    description: 'Why iMenteo exists, how the platform guides students from Class 6 to college, and the rules we hold ourselves to on AI, research and privacy.' },
  { path: '/contact/', priority: 0.5, changefreq: 'yearly', nav: 'Contact',
    title: 'Contact iMenteo',
    description: 'Write to iMenteo about the career assessment, plans, refunds, consent and data deletion, or bringing iMenteo to your school.' },
  { path: '/privacy/', priority: 0.4, changefreq: 'yearly', nav: 'Privacy',
    title: 'Privacy Policy | iMenteo',
    description: 'What iMenteo collects, why, who can see it, how parent consent works, and how to withdraw consent or ask for deletion. We do not sell data or show ads.' },
  { path: '/terms/', priority: 0.3, changefreq: 'yearly', nav: 'Terms',
    title: 'Terms of Use | iMenteo',
    description: 'The terms for using iMenteo: who can sign up, parent consent, plans and payment, the 7-day refund, and what career suggestions are and are not.' }
];

/** The pages that exist in this build. */
export const pagesFor = ({ payEnabled }) => PAGES.filter(p => !p.pay || payEnabled);

/** Normalises a router path to the page list's form: always a trailing slash, never a query or hash. */
export const normalise = path => { const p = String(path || '/').split(/[?#]/)[0]; return p.endsWith('/') ? p : `${p}/`; };
export const findPage = (path, flags) => pagesFor(flags).find(p => p.path === normalise(path)) || null;
export const abs = path => `${SITE.url}${path}`;

const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;
const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && v.length === 0)));

export function organization() {
  return clean({
    '@type': 'Organization', '@id': ORG_ID, name: SITE.name, url: `${SITE.url}/`, description: SITE.description,
    legalName: ORG.legalName, foundingDate: ORG.foundingDate,
    logo: { '@type': 'ImageObject', url: abs(SITE.logo), width: 512, height: 512 },
    image: abs(SITE.image), email: SITE.email,
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', email: SITE.email, availableLanguage: 'English', areaServed: 'IN' }],
    address: ORG.city ? clean({ '@type': 'PostalAddress', addressLocality: ORG.city, addressRegion: ORG.region, addressCountry: 'IN' }) : null,
    areaServed: { '@type': 'Country', name: 'India' },
    founder: ORG.founders.length ? ORG.founders.map(f => clean({ '@type': 'Person', name: f.name, jobTitle: f.role, url: f.url })) : null,
    sameAs: ORG.sameAs,
    knowsAbout: ['Career guidance', 'Psychometric career assessment', 'Holland RIASEC interests', 'Stream selection after Class 10', 'Personalised study plans', 'Mentoring']
  });
}

const website = () => ({ '@type': 'WebSite', '@id': SITE_ID, url: `${SITE.url}/`, name: SITE.name, description: SITE.description, inLanguage: SITE.language, publisher: { '@id': ORG_ID } });

const faqPage = (id, items) => ({ '@type': 'FAQPage', '@id': id, mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

function breadcrumbs(page, flags) {
  const chain = [];
  for (let p = page; p; p = p.parent ? findPage(p.parent, flags) : null) chain.unshift(p);
  if (page.path !== '/') chain.unshift(PAGES[0]);
  return { '@type': 'BreadcrumbList', '@id': `${abs(page.path)}#breadcrumb`, itemListElement: chain.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.path === '/' ? 'Home' : (p.heading || p.nav || p.title), item: abs(p.path) })) };
}

/** The career assessment as a service, used on the home and Career X-Ray pages. */
const assessmentService = () => ({
  '@type': 'Service', '@id': `${SITE.url}/#career-assessment`, name: 'iMenteo Career Assessment', serviceType: 'Career assessment and guidance',
  provider: { '@id': ORG_ID }, areaServed: { '@type': 'Country', name: 'India' },
  audience: { '@type': 'EducationalAudience', educationalRole: 'student', audienceType: 'Students from Class 6 to college' },
  description: 'A five-dimension career assessment (interests, personality, abilities, emotional intelligence and, for college students, work values) in three age tracks, with a full report and career matches adapted for India.'
});

/**
 * The JSON-LD graph for a page. Built from the same data the page shows. Prices are added by the pricing page itself
 * from the live catalogue (see PricingPage.jsx), so they are never typed in here.
 */
export function graphFor(page, flags) {
  const url = abs(page.path);
  const webPage = clean({
    '@type': page.type === 'article' ? 'WebPage' : (page.path === '/faq/' ? 'FAQPage' : page.path === '/about/' ? 'AboutPage' : page.path === '/contact/' ? 'ContactPage' : 'WebPage'),
    '@id': `${url}#webpage`, url, name: page.title, description: page.description, inLanguage: SITE.language,
    isPartOf: { '@id': SITE_ID }, about: { '@id': ORG_ID }, dateModified: UPDATED,
    primaryImageOfPage: { '@type': 'ImageObject', url: abs(SITE.image), width: 1200, height: 630 },
    breadcrumb: page.path === '/' ? null : { '@id': `${url}#breadcrumb` }
  });
  const graph = [organization(), website()];
  if (page.path === '/faq/') {
    // the FAQ page is itself the FAQPage: merge rather than describe it twice
    Object.assign(webPage, faqPage(`${url}#webpage`, flatFaq(fullFaq(flags.payEnabled, SITE.email))), { '@type': 'FAQPage' });
  }
  graph.push(webPage);
  if (page.path !== '/') graph.push(breadcrumbs(page, flags));
  if (page.path === '/') graph.push(assessmentService(), faqPage(`${url}#faq`, homeFaq(flags.payEnabled)));
  if (page.path === '/career-xray/') graph.push(assessmentService(), faqPage(`${url}#faq`, XRAY_FAQ));
  if (page.type === 'article') graph.push({
    '@type': 'Article', '@id': `${url}#article`, headline: page.heading, description: page.description, url, mainEntityOfPage: { '@id': `${url}#webpage` },
    image: abs(SITE.image), datePublished: PUBLISHED, dateModified: UPDATED, inLanguage: SITE.language,
    author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }
  });
  if (page.path === '/guides/') graph.push({
    '@type': 'ItemList', '@id': `${url}#list`, itemListElement: pagesFor(flags).filter(p => p.parent === '/guides/').map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(p.path), name: p.heading }))
  });
  return { '@context': 'https://schema.org', '@graph': graph };
}
