import { useState } from 'react';
import { Link } from 'react-router-dom';
import PricingSection from '../landing/PricingSection';
import { PAY_ENABLED } from '../pay/payApi';
import { CONTACT_EMAIL } from '../landing/config';
import { fullFaq } from '../seo/faqs';
import { SITE, abs } from '../seo/site';
import { useJsonLd } from '../seo/SeoManager';
import SiteLayout, { Section, QA, PageCta } from './SiteLayout';

/** The live prices as structured data: built from the catalogue the page itself shows, so it is never out of step. */
export function offersLd(cat) {
  if (!cat || !Array.isArray(cat.products) || !cat.products.length) return null;
  const until = cat.offerEndsAt ? String(cat.offerEndsAt).slice(0, 10) : null;
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    '@id': `${abs('/pricing/')}#plans`,
    name: 'iMenteo plans and prices',
    url: abs('/pricing/'),
    itemListElement: cat.products.map(p => ({
      '@type': 'Offer',
      name: p.name,
      description: (p.includes || []).join('; '),
      price: (p.amount / 100).toFixed(2),
      priceCurrency: cat.currency || 'INR',
      availability: 'https://schema.org/InStock',
      url: abs('/pricing/'),
      ...(p.offerOn && until ? { priceValidUntil: until } : {}),
      seller: { '@id': `${SITE.url}/#organization` },
      itemOffered: { '@type': 'Service', name: `iMenteo ${p.name}`, provider: { '@id': `${SITE.url}/#organization` }, areaServed: { '@type': 'Country', name: 'India' } }
    }))
  };
}

export default function PricingPage() {
  const [cat, setCat] = useState(null);
  useJsonLd('ld-offers', offersLd(cat));
  const plans = fullFaq(PAY_ENABLED, CONTACT_EMAIL).find(g => g.id === 'plans');
  return (
    <SiteLayout>
      <div className="st-pricing"><PricingSection onCatalog={setCat} headingLevel={1} /></div>
      <Section id="questions" title="Questions about plans and payment">
        <QA items={plans ? plans.items : []} />
        <p style={{ marginTop: 18 }}>More answers are in the <Link to="/faq/">FAQ</Link>. Read the <Link to="/terms/">terms of use</Link> for the refund rules in full.</p>
      </Section>
      <PageCta />
    </SiteLayout>
  );
}
