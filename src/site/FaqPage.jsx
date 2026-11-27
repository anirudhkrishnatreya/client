import { Link } from 'react-router-dom';
import { PAY_ENABLED } from '../pay/payApi';
import { CONTACT_EMAIL } from '../landing/config';
import { fullFaq } from '../seo/faqs';
import SiteLayout, { PageHero, Section, QA, PageCta } from './SiteLayout';

/** Every common question, grouped, with the answers always on show. The FAQPage schema is built from the same list. */
export default function FaqPage() {
  const groups = fullFaq(PAY_ENABLED, CONTACT_EMAIL);
  return (
    <SiteLayout>
      <PageHero tag="QUESTIONS" icon="info" title="iMenteo questions, plain answers">
        <p>How the career assessment works, what parents and schools can see, how consent and deletion work, and how plans and payment work.</p>
        <nav className="st-toc" aria-label="Topics on this page"><b>Topics</b><ol>{groups.map(g => <li key={g.id}><a href={`#${g.id}`}>{g.title}</a></li>)}</ol></nav>
      </PageHero>
      {groups.map(g => <Section key={g.id} id={g.id} title={g.title}><QA items={g.items} /></Section>)}
      <Section id="more" title="Still have a question?">
        <p>Read how the assessment is built on the <Link to="/career-xray/">Career X-Ray page</Link>, or <Link to="/contact/">contact us</Link>{CONTACT_EMAIL ? <> at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></> : null}.</p>
      </Section>
      <PageCta />
    </SiteLayout>
  );
}
