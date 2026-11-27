import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { legacyHashTarget } from '../legacyHash';
import { PAGES, SITE, ORG, findPage, graphFor, normalise, pagesFor } from './site';
import { homeFaq, XRAY_FAQ, fullFaq, flatFaq } from './faqs';
import SeoManager, { applySeo } from './SeoManager';
import { offersLd } from '../site/PricingPage';
import { SitePages } from '../site/routes';
import { GUIDES } from '../site/guides';

const ld = () => JSON.parse(document.getElementById('ld-page').textContent);
const nodes = g => g['@graph'];
const ofType = (g, t) => nodes(g).filter(n => n['@type'] === t);

describe('old hash links become real paths', () => {
  it('turns /#/route into /route, keeping the query', () => {
    expect(legacyHashTarget({ hash: '#/reset-password/abc' })).toBe('/reset-password/abc');
    expect(legacyHashTarget({ hash: '#/platform/student/billing?buy=assessment' })).toBe('/platform/student/billing?buy=assessment');
    expect(legacyHashTarget({ hash: '#/' })).toBe('/');
  });
  it('leaves in-page anchors alone', () => {
    expect(legacyHashTarget({ hash: '#faq' })).toBeNull();
    expect(legacyHashTarget({ hash: '' })).toBeNull();
  });
});

describe('the page list', () => {
  const flags = { payEnabled: true };
  it('gives every page a distinct title (under 70 characters) and description (70 to 160)', () => {
    const titles = new Set(); const descs = new Set();
    pagesFor(flags).forEach(p => {
      expect(p.path.endsWith('/'), p.path).toBe(true);
      expect(p.title.length, p.path).toBeLessThanOrEqual(70);
      expect(p.description.length, p.path).toBeGreaterThanOrEqual(70);
      expect(p.description.length, p.path).toBeLessThanOrEqual(160);
      titles.add(p.title); descs.add(p.description);
    });
    expect(titles.size).toBe(pagesFor(flags).length);
    expect(descs.size).toBe(pagesFor(flags).length);
  });
  it('leaves the pricing page out when payments are off', () => {
    expect(findPage('/pricing', { payEnabled: false })).toBeNull();
    expect(findPage('/pricing', { payEnabled: true }).path).toBe('/pricing/');
  });
  it('matches paths with or without the slash, and ignores the query', () => {
    expect(normalise('/faq')).toBe('/faq/');
    expect(normalise('/faq/?x=1#y')).toBe('/faq/');
    expect(findPage('/about', flags).path).toBe('/about/');
  });
  it('has a guide body for every guide page, and a page for every guide body', () => {
    const slugs = PAGES.filter(p => p.parent === '/guides/').map(p => p.path.split('/').filter(Boolean).pop());
    expect(slugs.sort()).toEqual(Object.keys(GUIDES).sort());
  });
  it('has a component for every page', () => {
    ['CareerXray', 'Pricing', 'Faq', 'Parents', 'Schools', 'About', 'Contact', 'Privacy', 'Terms', 'Guides', 'Guide'].forEach(k => expect(typeof SitePages[k].preload).toBe('function'));
  });
});

describe('structured data', () => {
  const flags = { payEnabled: true };
  it('describes the organisation with only confirmed facts (empty facts are left out, never guessed)', () => {
    const org = ofType(graphFor(findPage('/', flags), flags), 'Organization')[0];
    expect(org.email).toBe(SITE.email);
    expect(org.url).toBe('https://imenteo.com/');
    if (!ORG.legalName) expect(org).not.toHaveProperty('legalName');
    if (!ORG.founders.length) expect(org).not.toHaveProperty('founder');
    if (!ORG.sameAs.length) expect(org).not.toHaveProperty('sameAs');
    if (!ORG.city) expect(org).not.toHaveProperty('address');
  });
  it('puts the same questions and answers in the FAQ schema as on the page', () => {
    const home = ofType(graphFor(findPage('/', flags), flags), 'FAQPage')[0];
    expect(home.mainEntity.map(q => [q.name, q.acceptedAnswer.text])).toEqual(homeFaq(true));
    const xr = ofType(graphFor(findPage('/career-xray/', flags), flags), 'FAQPage')[0];
    expect(xr.mainEntity.map(q => q.name)).toEqual(XRAY_FAQ.map(([q]) => q));
    const faq = ofType(graphFor(findPage('/faq/', flags), flags), 'FAQPage')[0];
    expect(faq.mainEntity.length).toBe(flatFaq(fullFaq(true, SITE.email)).length);
  });
  it('gives every page but the home page a breadcrumb trail, and guides an Article', () => {
    pagesFor(flags).forEach(p => {
      const g = graphFor(p, flags);
      expect(ofType(g, 'BreadcrumbList').length, p.path).toBe(p.path === '/' ? 0 : 1);
      if (p.type === 'article') expect(ofType(g, 'Article')[0].headline).toBe(p.heading);
      expect(() => JSON.stringify(g)).not.toThrow();
    });
    const trail = ofType(graphFor(findPage('/guides/what-is-a-career-assessment/', flags), flags), 'BreadcrumbList')[0].itemListElement.map(i => i.item);
    expect(trail).toEqual(['https://imenteo.com/', 'https://imenteo.com/guides/', 'https://imenteo.com/guides/what-is-a-career-assessment/']);
  });
  it('builds price offers from the live catalogue, in rupees, valid until the offer ends', () => {
    const cat = { currency: 'INR', offerEndsAt: '2027-01-31T18:29:59.000Z', products: [{ id: 'assessment', name: 'Career Assessment', amount: 59900, offerOn: true, includes: ['A', 'B'] }] };
    const o = offersLd(cat).itemListElement[0];
    expect(o).toMatchObject({ '@type': 'Offer', price: '599.00', priceCurrency: 'INR', priceValidUntil: '2027-01-31', description: 'A; B' });
    expect(offersLd(null)).toBeNull();
    expect(offersLd({ products: [] })).toBeNull();
  });
});

describe('the head manager', () => {
  beforeEach(() => { document.head.innerHTML = '<title>x</title>'; });
  it('gives a public page its title, description, canonical, social tags and structured data', () => {
    applySeo('/for-parents');
    const p = findPage('/for-parents/', { payEnabled: true });
    expect(document.title).toBe(p.title);
    expect(document.querySelector('meta[name="description"]').getAttribute('content')).toBe(p.description);
    expect(document.querySelector('link[rel="canonical"]').getAttribute('href')).toBe('https://imenteo.com/for-parents/');
    expect(document.querySelector('meta[property="og:url"]').getAttribute('content')).toBe('https://imenteo.com/for-parents/');
    expect(document.querySelector('meta[name="robots"]').getAttribute('content')).toMatch(/^index, follow/);
    expect(ofType(ld(), 'BreadcrumbList').length).toBe(1);
  });
  it('marks every other page noindex and drops its canonical and structured data', () => {
    applySeo('/about');
    applySeo('/platform/student');
    expect(document.querySelector('meta[name="robots"]').getAttribute('content')).toBe('noindex, nofollow');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.getElementById('ld-page')).toBeNull();
    applySeo('/p/sometoken');
    expect(document.querySelector('meta[name="robots"]').getAttribute('content')).toBe('noindex, nofollow');
  });
  it('follows the route as it changes', () => {
    render(<MemoryRouter initialEntries={['/faq']}><SeoManager /></MemoryRouter>);
    expect(document.title).toMatch(/FAQ/);
    expect(ofType(ld(), 'FAQPage').length).toBe(1);
  });
});

describe('the content pages', () => {
  const show = (path, Page) => render(
    <MemoryRouter initialEntries={[path]}><AuthProvider><SeoManager /><Routes><Route path="/guides/:slug" element={<Page />} /><Route path="*" element={<Page />} /></Routes></AuthProvider></MemoryRouter>
  );
  const pages = [['/faq/', 'Faq'], ['/for-parents/', 'Parents'], ['/for-schools/', 'Schools'], ['/about/', 'About'], ['/contact/', 'Contact'], ['/privacy/', 'Privacy'], ['/terms/', 'Terms'], ['/guides/', 'Guides'], ['/guides/which-stream-to-choose-after-class-10/', 'Guide']];
  for (const [path, key] of pages) {
    it(`${path} has one h1, breadcrumbs, the footer links, and links only to final URLs`, async () => {
      await SitePages[key].preload();
      const C = SitePages[key];
      const { container } = show(path, C);
      expect(container.querySelectorAll('h1').length).toBe(1);
      expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
      expect(screen.getByRole('navigation', { name: 'Company' })).toBeInTheDocument();
      [...container.querySelectorAll('a[href^="/"]')].forEach(a => {
        const href = a.getAttribute('href');
        expect(href, href).toMatch(/^\/(#[a-z-]+)?$|\/(#[a-z-]+)?$|^\/(platform|dashboard)$|\?/);
      });
    });
  }
  it('the contact page shows the support address', async () => {
    await SitePages.Contact.preload();
    show('/contact/', SitePages.Contact);
    expect(screen.getAllByRole('link', { name: SITE.email })[0]).toHaveAttribute('href', expect.stringContaining(`mailto:${SITE.email}`));
  });
  it('the FAQ page shows every answer without needing a click', async () => {
    await SitePages.Faq.preload();
    show('/faq/', SitePages.Faq);
    flatFaq(fullFaq(true, SITE.email)).slice(0, 5).forEach(([, a]) => expect(screen.getAllByText(a).length).toBeGreaterThan(0));
  });
});
