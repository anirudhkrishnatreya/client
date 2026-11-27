import { Link } from 'react-router-dom';
import SiteLayout, { PageHero, Section, QA, PageCta } from './SiteLayout';

const SEE = [
  ['Their tasks and weekly plan', 'What your child is working on this week, and what is finished.'],
  ['Mentor session notes', 'The notes and action items a mentor chooses to share with you after a session.'],
  ['Career reports', 'The full career assessment report, with a copy sent to you.'],
  ['Progress over time', 'How far your child has come towards the goal they chose.']
];

const QS = [
  ['Do I need my own account?', 'Yes. Up to Class 12, your child gives your email at sign-up. You set your own password and get your own parent account, separate from theirs.'],
  ['Does my child need my consent?', 'If they are under 18, yes. You confirm before they begin. You can withdraw consent later, which stops new attempts and school sharing and records a request to delete the data.'],
  ['Can the school see my child’s report?', 'Only if you agree. The default is no. Schools see class summaries only once at least 10 students have finished, so no one can be singled out.'],
  ['I have two children. Do I need two logins?', 'No. You can follow more than one child with the same login.'],
  ['Does AI make decisions about my child?', 'No. AI drafts plans and summaries from real records, and a mentor reviews what it writes. People make the big decisions.']
];

export default function ParentsPage() {
  return (
    <SiteLayout>
      <PageHero tag="FOR PARENTS" icon="heart" title="iMenteo for parents">
        <p className="st-answer"><b>In short</b>You get your own parent account to follow your child’s career assessment, weekly plan and mentor sessions. You give consent before a child under 18 starts, you decide whether their school sees the individual report, and you can follow more than one child with one login.</p>
      </PageHero>

      <Section id="what-you-see" title="What you can see">
        <div className="st-cards">{SEE.map(([t, d]) => <div key={t} className="st-card"><h3>{t}</h3><p>{d}</p></div>)}</div>
        <p style={{ marginTop: 18 }}>You do not have to ask your child how things are going: it is there when you open your account.</p>
      </Section>

      <Section id="consent" title="How consent works">
        <ol>
          <li><strong>Your child signs up</strong> and, up to Class 12, gives your email address.</li>
          <li><strong>You get an email</strong> to set up your own parent account.</li>
          <li><strong>If your child is under 18, you confirm consent</strong> before they begin the assessment.</li>
          <li><strong>You choose what the school sees.</strong> The default is nothing individual.</li>
        </ol>
        <p>You can withdraw consent at any time. That blocks new attempts, stops any sharing with the school, and records a request to delete the data. Read the details in our <Link to="/privacy/">privacy policy</Link>.</p>
      </Section>

      <Section id="ai" title="How AI is used, and where people stay in charge">
        <ul>
          <li><strong>Grounded in real records.</strong> Plans and summaries come from tasks, session notes and check-ins that actually happened.</li>
          <li><strong>Facts and suggestions are kept apart.</strong> What happened is shown as fact; what the AI suggests is marked as a suggestion.</li>
          <li><strong>A mentor stays in charge.</strong> A mentor reviews what the AI writes, and it never makes a big decision about a student on its own.</li>
          <li><strong>Names stay out.</strong> Personal details such as email addresses and phone numbers are removed from text before it is sent to an AI model.</li>
        </ul>
      </Section>

      <Section id="report" title="The career report">
        <p>The career assessment looks at five things: interests, personality, abilities, emotional intelligence and, for college students, work values. The report suggests careers as bands (Strong fit, Good fit, Worth exploring) with reasons, never as percentages or verdicts, and lists Indian entry routes, streams and exams. <Link to="/career-xray/">See what the report looks like</Link>.</p>
      </Section>

      <Section id="questions" title="Questions parents ask"><QA items={QS} /></Section>
      <PageCta title="Help your child start with clarity." text="They take the career assessment; you get your own account to follow along." />
    </SiteLayout>
  );
}
