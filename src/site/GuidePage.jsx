import { Navigate, useParams, Link } from 'react-router-dom';
import { findPage } from '../seo/site';
import { PAY_ENABLED } from '../pay/payApi';
import { GUIDES } from './guides';
import SiteLayout, { PageHero, PageCta } from './SiteLayout';

const fmt = iso => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function GuidePage() {
  const { slug } = useParams();
  const guide = GUIDES[slug];
  const page = findPage(`/guides/${slug}/`, { payEnabled: PAY_ENABLED });
  if (!guide || !page) return <Navigate to="/guides/" replace />;
  const { Body } = guide;
  return (
    <SiteLayout>
      <article>
        <PageHero tag="CAREER GUIDE" icon="file" title={page.heading}>
          <p className="st-answer"><b>The short answer</b>{guide.answer}</p>
          <p className="st-meta">By the iMenteo team · Updated <time dateTime="2026-11-27">{fmt('2026-11-27')}</time> · <Link to="/guides/">All guides</Link></p>
        </PageHero>
        <Body />
      </article>
      <PageCta />
    </SiteLayout>
  );
}
