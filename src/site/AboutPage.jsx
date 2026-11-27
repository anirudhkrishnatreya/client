import { Link } from 'react-router-dom';
import { ORG } from '../seo/site';
import SiteLayout, { PageHero, Section, PageCta } from './SiteLayout';

const PRINCIPLES = [
  ['People make the calls', 'The platform plans, finds material, answers doubts and follows up. Mentors and parents make the big decisions, and a mentor reviews what the AI writes.'],
  ['Built on real research', 'The assessment uses Holland’s RIASEC interest framework, the Brown & Gore C-index, O*NET occupation data adapted for India, and work-values research.'],
  ['Honest over flattering', 'Careers are suggested as bands with reasons, never as percentages or verdicts. Careless answers are caught, and provisional norms are disclosed in the report.'],
  ['Privacy first', 'We collect only what is needed to guide a student, we do not sell it, and we do not use it for advertising. Under-18s start only with a parent’s consent.']
];

const FACTS = [['5', 'dimensions in the career assessment'], ['3', 'age tracks, Class 6 to college'], ['483', 'careers mapped across 16 fields'], ['1', 'weekly one-to-one mentor session on a plan']];

export default function AboutPage() {
  const team = ORG.founders.filter(f => f && f.name);
  return (
    <SiteLayout>
      <PageHero tag="ABOUT IMENTEO" icon="bulb" title="About iMenteo">
        <p className="st-answer"><b>In short</b>iMenteo is a career assessment and learning platform for students in India from Class 6 to college. It finds where a student stands, builds a study path to the career they are aiming for, and keeps them on track, with real mentors and parents in the loop.</p>
      </PageHero>

      <Section id="why" title="Why we built it">
        <p>Most students jump between videos, tuition and advice with no plan stitching it together. Career guidance often comes too late, as a one-off test, or as a single percentage that claims more certainty than it should.</p>
        <p>iMenteo is the one place that carries a student from their first step to their hardest challenge: one path, charted to the student rather than to a syllabus, from Class 6 through college.</p>
      </Section>

      <Section id="how" title="How it works">
        <ol>
          <li><strong>Start where you are.</strong> A career assessment, taken over a few sittings, finds your interests, strengths and level. <Link to="/career-xray/">See the report</Link>.</li>
          <li><strong>Get a path made for your goal.</strong> Your goal becomes a step-by-step path, sized to the time you have.</li>
          <li><strong>Learn and practise.</strong> Lessons, practice and sources picked for your level; short checks find the gaps and the plan adjusts.</li>
          <li><strong>Stay on course with people.</strong> Mentors step in for the big calls, and <Link to="/for-parents/">parents</Link> follow progress from their own account.</li>
        </ol>
      </Section>

      <Section id="principles" title="The rules we hold ourselves to">
        <div className="st-cards">{PRINCIPLES.map(([t, d]) => <div key={t} className="st-card"><h3>{t}</h3><p>{d}</p></div>)}</div>
      </Section>

      <Section id="numbers" title="iMenteo in numbers">
        <div className="st-cards">{FACTS.map(([n, t]) => <div key={t} className="st-card"><h3>{n}</h3><p>{t}</p></div>)}</div>
      </Section>

      {team.length > 0 && (
        <Section id="team" title="The team">
          <div className="st-cards">{team.map(f => <div key={f.name} className="st-card"><h3>{f.url ? <a href={f.url} rel="noopener noreferrer" target="_blank">{f.name}</a> : f.name}</h3>{f.role && <p>{f.role}</p>}</div>)}</div>
        </Section>
      )}

      <Section id="company" title="Get in touch">
        <p>{ORG.legalName ? <>iMenteo is run by {ORG.legalName}{ORG.city ? <>, based in {ORG.city}{ORG.region ? `, ${ORG.region}` : ''}, India</> : null}. </> : null}Questions, schools and press: see the <Link to="/contact/">contact page</Link>. How we handle data is in the <Link to="/privacy/">privacy policy</Link>.</p>
      </Section>
      <PageCta />
    </SiteLayout>
  );
}
