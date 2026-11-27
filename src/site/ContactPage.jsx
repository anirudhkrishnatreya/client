import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../landing/config';
import { ORG } from '../seo/site';
import { PAY_ENABLED } from '../pay/payApi';
import SiteLayout, { PageHero, Section } from './SiteLayout';

const mail = (subject, label) => <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`}>{label || CONTACT_EMAIL}</a>;

export default function ContactPage() {
  const topics = [
    ['The career assessment or your report', 'Tell us the email you signed up with and what you need help with.', 'Help with my assessment'],
    ...(PAY_ENABLED ? [['Refunds and payments', 'Within 7 days of buying, if you have not started the assessment or used the plan, you can ask for a full refund to the way you paid. Include your receipt number.', 'Refund request']] : []),
    ['Consent, privacy and deleting data', 'Parents can withdraw consent and ask for a child’s data to be deleted. Write from the email on the parent account.', 'Privacy or deletion request'],
    ['Schools and counsellors', 'Tell us your school’s name and the classes you have in mind, and we will set up class codes with you.', 'iMenteo for our school']
  ];
  return (
    <SiteLayout>
      <PageHero tag="CONTACT" icon="info" title="Contact iMenteo">
        {CONTACT_EMAIL
          ? <p className="st-answer"><b>Email</b>Write to us at {mail('Hello from the website')}.</p>
          : <p>The quickest answers are in the <Link to="/faq/">FAQ</Link>.</p>}
      </PageHero>

      {CONTACT_EMAIL && (
        <Section id="topics" title="What to write about">
          {topics.map(([t, d, subject]) => <div key={t}><h3>{t}</h3><p>{d} {mail(subject, 'Email us about this')}.</p></div>)}
        </Section>
      )}

      <Section id="self-help" title="Answers you can find right now">
        <ul>
          <li><Link to="/faq/">The FAQ</Link>: the assessment, parents, schools, plans and refunds.</li>
          <li><Link to="/career-xray/">Career X-Ray</Link>: what the report shows and the research behind it.</li>
          <li><Link to="/privacy/">Privacy policy</Link> and <Link to="/terms/">terms of use</Link>.</li>
        </ul>
      </Section>

      {(ORG.legalName || ORG.city) && (
        <Section id="company" title="Company details">
          <p>{ORG.legalName}{ORG.legalName && ORG.city ? ', ' : ''}{ORG.city}{ORG.region ? `, ${ORG.region}` : ''}{ORG.city ? ', India' : ''}</p>
        </Section>
      )}
    </SiteLayout>
  );
}
