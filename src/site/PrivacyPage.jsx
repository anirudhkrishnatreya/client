// DRAFT for the owner (and ideally a lawyer) to review before it goes live. Every statement describes how the code
// actually behaves as of the date below: what sign-up asks for (v4/pages/V4Register.jsx), consent and withdrawal
// (server v4AuthController), the scrubbing of personal details before AI calls (server services/llm/scrub.js),
// Razorpay for payments, and no advertising or analytics trackers on the site. Change it when the product changes.
import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../landing/config';
import { ORG } from '../seo/site';
import SiteLayout, { PageHero, Section } from './SiteLayout';

const UPDATED = '27 November 2026';

export default function PrivacyPage() {
  const us = ORG.legalName ? `${ORG.legalName} ("iMenteo", "we")` : 'iMenteo ("we")';
  const write = CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}?subject=Privacy%20request`}>{CONTACT_EMAIL}</a> : <Link to="/contact/">our contact page</Link>;
  return (
    <SiteLayout>
      <PageHero tag="PRIVACY" icon="shield" title="Privacy policy">
        <p className="st-answer"><b>In short</b>We collect only what is needed to guide a student. We do not sell it, we do not use it for advertising, and there are no advertising or analytics trackers on this site. A parent consents before a student under 18 begins, a school sees an individual report only if the parent agrees, and consent can be withdrawn with a request to delete the data at any time.</p>
        <p className="st-meta">Last updated {UPDATED}</p>
      </PageHero>

      <Section id="who" title="Who we are">
        <p>This policy explains how {us} handles personal data when you use imenteo.com and the iMenteo platform. Questions about it, or about your data, go to {write}.</p>
      </Section>

      <Section id="collect" title="What we collect">
        <div className="st-tablewrap"><table>
          <thead><tr><th scope="col">What</th><th scope="col">Examples</th></tr></thead>
          <tbody>
            <tr><td>Account details</td><td>Full name, email address, password (stored only as a secure hash, never in plain text), date of birth, class or year, and, if you choose to give them, a phone number and a class code from your school.</td></tr>
            <tr><td>Parent or guardian details</td><td>For students up to Class 12: the parent’s or guardian’s name, email address and relationship to the student.</td></tr>
            <tr><td>Assessment</td><td>Your answers to the career assessment and the results and report built from them.</td></tr>
            <tr><td>Learning activity</td><td>Your goal, plans, tasks, check-ins, practice answers, questions you ask, work you upload, portfolio items and messages within the platform.</td></tr>
            <tr><td>Mentor records</td><td>Session notes and action items written by your mentor. Some notes are private to the mentor; the mentor chooses what parents can see.</td></tr>
            <tr><td>Payments</td><td>What you bought, the amount and when, and your receipt. Payments are processed by Razorpay; we do not receive or store your full card or bank details.</td></tr>
            <tr><td>Sign-in and security</td><td>A sign-in token kept in your browser (or a sign-in cookie) and a security cookie that protects forms against forgery. We use no advertising cookies.</td></tr>
          </tbody>
        </table></div>
      </Section>

      <Section id="use" title="How we use it">
        <ul>
          <li>To run the career assessment and produce your report.</li>
          <li>To build and adjust your study plan, practice and reminders.</li>
          <li>To let your mentor, your parent and (only with consent) your school see what they are allowed to see.</li>
          <li>To send emails about your account: reports, consent requests, receipts and, if you have agreed, reminders and digests. Each reminder email has a one-tap way to stop them.</li>
          <li>To take payments, issue receipts and handle refunds.</li>
          <li>To keep the service secure, prevent misuse and fix problems.</li>
        </ul>
        <p>We do not sell personal data, we do not use it for advertising, and we do not build advertising profiles.</p>
      </Section>

      <Section id="ai" title="How AI is used">
        <p>Some features use AI models from third-party providers (such as OpenAI, Anthropic and Google) to draft plans, answer doubts and write summaries for mentors. We send these providers only the work needed for the task: names, email addresses and school names are not included, and email addresses, phone numbers and 12-digit ID numbers are removed from text before it is sent, as a second line of defence. A mentor reviews what the AI writes, and the AI never makes a big decision about a student on its own.</p>
      </Section>

      <Section id="share" title="Who can see your data">
        <ul>
          <li><strong>You</strong> see your own report, plans and progress.</li>
          <li><strong>Your parent</strong> (for students up to Class 12) sees your tasks, reports and what your mentor chooses to share.</li>
          <li><strong>Your mentor</strong> sees only their own students.</li>
          <li><strong>Your school</strong> sees an individual report only if your parent (or you, if you are an adult) agrees. The default is no. Class summaries appear only once at least 10 students have finished.</li>
          <li><strong>Anyone with a link</strong> sees a portfolio only if you choose to share it, and you can stop sharing.</li>
          <li><strong>Our service providers</strong> process data for us to run the service: hosting and database, file storage, email delivery, payments (Razorpay) and AI models. They may use it only to provide their service to us.</li>
          <li><strong>Authorities</strong>, only where the law requires it.</li>
        </ul>
      </Section>

      <Section id="children" title="Children and parent consent">
        <p>iMenteo is used by students from Class 6 upwards, so many users are under 18. Up to Class 12, a student gives a parent’s email at sign-up and the parent gets their own account. For a student under 18, a parent confirms consent before the student begins. A parent can withdraw consent at any time: this blocks new attempts, stops any sharing with the school, and records a request to delete the data.</p>
      </Section>

      <Section id="rights" title="Your choices">
        <ul>
          <li><strong>See and correct</strong> your details from your account, or ask us to.</li>
          <li><strong>Withdraw consent</strong> (parents) from the parent account at any time.</li>
          <li><strong>Ask for deletion</strong> of an account and its data by writing to {write} from the account’s email address.</li>
          <li><strong>Stop reminder emails</strong> with the link in any of them.</li>
          <li><strong>Choose school sharing</strong>: off unless a parent (or an adult student) turns it on.</li>
        </ul>
      </Section>

      <Section id="keep" title="How long we keep it, and how we protect it">
        <p>We keep your data while your account is in use. When deletion is requested, we delete the account’s personal data, except records the law requires us to keep, such as payment records.</p>
        <p>Data travels over encrypted connections (HTTPS), passwords are stored only as secure hashes, and access is limited by role so that each person sees only what they should.</p>
      </Section>

      <Section id="changes" title="Changes to this policy">
        <p>If we change how we handle personal data, we will update this page and the date at the top, and tell account holders by email when the change matters to them.</p>
      </Section>
    </SiteLayout>
  );
}
