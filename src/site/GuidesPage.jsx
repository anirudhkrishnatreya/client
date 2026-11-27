import { Link } from 'react-router-dom';
import { PAGES } from '../seo/site';
import SiteLayout, { PageHero, Section, PageCta } from './SiteLayout';

export default function GuidesPage() {
  const list = PAGES.filter(p => p.parent === '/guides/');
  return (
    <SiteLayout>
      <PageHero tag="CAREER GUIDES" icon="file" title="Career guides for students and parents">
        <p>Plain-English guides to the big decisions, written for students in India from Class 6 to college and the people who help them.</p>
      </PageHero>
      <Section id="all" title="All guides">
        <div className="st-cards">
          {list.map(p => <Link key={p.path} to={p.path} className="st-card"><h3>{p.heading}</h3><p>{p.description}</p><span>Read the guide</span></Link>)}
        </div>
      </Section>
      <PageCta />
    </SiteLayout>
  );
}
