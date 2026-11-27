import lazyPage from '../lazyPage';
import { normalise } from '../seo/site';

// The public content pages, each its own chunk. `preloadFor` loads the one for the current address before the app's
// first render, so a prerendered page is swapped for the live one without a blank frame.
export const SitePages = {
  CareerXray: lazyPage(() => import('../landing/CareerXray')),
  Pricing:    lazyPage(() => import('./PricingPage')),
  Faq:        lazyPage(() => import('./FaqPage')),
  Parents:    lazyPage(() => import('./ParentsPage')),
  Schools:    lazyPage(() => import('./SchoolsPage')),
  About:      lazyPage(() => import('./AboutPage')),
  Contact:    lazyPage(() => import('./ContactPage')),
  Privacy:    lazyPage(() => import('./PrivacyPage')),
  Terms:      lazyPage(() => import('./TermsPage')),
  Guides:     lazyPage(() => import('./GuidesPage')),
  Guide:      lazyPage(() => import('./GuidePage'))
};

const BY_PATH = {
  '/career-xray/': 'CareerXray', '/pricing/': 'Pricing', '/faq/': 'Faq', '/for-parents/': 'Parents', '/for-schools/': 'Schools',
  '/about/': 'About', '/contact/': 'Contact', '/privacy/': 'Privacy', '/terms/': 'Terms', '/guides/': 'Guides'
};

export function preloadFor(pathname) {
  const p = normalise(pathname);
  const key = BY_PATH[p] || (p.startsWith('/guides/') ? 'Guide' : null);
  return key ? SitePages[key].preload().catch(() => null) : Promise.resolve(null);
}
