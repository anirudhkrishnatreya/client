import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../landing/config';
import SiteLayout, { PageHero, Section, QA, PageCta } from './SiteLayout';

const HOW = [
  ['One code per class', 'Students join with a class code at sign-up, so each lands in the right group with no list to upload.'],
  ['See who has started and finished', 'Counsellors follow the assessment class by class: who has begun, who has finished.'],
  ['Class summaries, kept anonymous', 'A class summary appears only once at least 10 students have finished, so no one can be singled out.'],
  ['Individual reports only with consent', 'A counsellor sees a student’s own report only when the parent (or an adult student) agrees. The default is no.']
];

const QS = [
  ['Which classes can take the assessment?', 'Class 6 to college, in three tracks so the questions fit the age: Class 6 to 9, Class 10 to 12, and college.'],
  ['Do students need anything from the school to join?', 'Only the class code. A student enters it when they sign up; it is optional for students joining on their own.'],
  ['Can a school give students a plan?', 'Yes. A school can hand out a code; a student logs in, opens My plan and enters it, and the plan opens with nothing to pay.'],
  ['What does the school see by default?', 'Who has started and finished, and class summaries once at least 10 students have finished. Individual reports only with consent.']
];

export default function SchoolsPage() {
  return (
    <SiteLayout>
      <PageHero tag="FOR SCHOOLS" icon="layers" title="iMenteo for schools">
        <p className="st-answer"><b>In short</b>iMenteo runs a research-based career assessment for a whole class with one class code. Counsellors see who has started and finished and an anonymous class summary once 10 students have finished; individual reports are shared only when a parent agrees.</p>
      </PageHero>

      <Section id="how" title="How it works for a school">
        <div className="st-cards">{HOW.map(([t, d]) => <div key={t} className="st-card"><h3>{t}</h3><p>{d}</p></div>)}</div>
      </Section>

      <Section id="students" title="What each student gets">
        <ul>
          <li>A career assessment across five dimensions: interests, personality, abilities, emotional intelligence and, at college, work values.</li>
          <li>A full report on screen and as a PDF, with career matches that include Indian entry routes, streams and exams.</li>
          <li>A parent account, so families stay involved, and consent for under-18s before they begin.</li>
        </ul>
        <p>The assessment is built on Holland’s RIASEC framework, O*NET occupation data adapted for India, and work-values research. <Link to="/career-xray/">See the research and sample charts</Link>.</p>
      </Section>

      <Section id="privacy" title="Privacy, by default">
        <p>We collect only what is needed to guide a student. We do not sell student data or use it for advertising. Each role sees only what it should: a mentor sees only their own students, and a school sees only what families agree to share. Read the <Link to="/privacy/">privacy policy</Link>.</p>
      </Section>

      <Section id="questions" title="Questions schools ask"><QA items={QS} /></Section>

      <Section id="talk" title="Bring iMenteo to your school">
        <p>{CONTACT_EMAIL ? <>Write to <a href={`mailto:${CONTACT_EMAIL}?subject=iMenteo%20for%20our%20school`}>{CONTACT_EMAIL}</a> with your school’s name and the classes you have in mind, and we will set up class codes with you.</> : <>Use the <Link to="/contact/">contact page</Link> to tell us your school’s name and the classes you have in mind.</>}</p>
      </Section>
      <PageCta title="See it from a student’s side." text="Take the career assessment yourself, or look inside a sample report first." />
    </SiteLayout>
  );
}
