// DRAFT for the owner (and ideally a lawyer) to review before it goes live. It restates how the product works today
// (consent, one-off payments with no auto-renewal, the 7-day refund rule shown on the pricing page, AI suggestions
// reviewed by mentors). The governing-law line assumes an Indian business: confirm it.
import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../landing/config';
import { ORG } from '../seo/site';
import { PAY_ENABLED } from '../pay/payApi';
import SiteLayout, { PageHero, Section } from './SiteLayout';

const UPDATED = '27 November 2026';

export default function TermsPage() {
  const us = ORG.legalName || 'iMenteo';
  const write = CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : <Link to="/contact/">our contact page</Link>;
  return (
    <SiteLayout>
      <PageHero tag="TERMS" icon="file" title="Terms of use">
        <p className="st-answer"><b>In short</b>Use iMenteo honestly and keep your account to yourself. Students under 18 need a parent’s consent. Career suggestions are guidance, not guarantees: check exams and eligibility on the official sites before deciding.{PAY_ENABLED ? ' Plans are paid once and never renew on their own, and you can get a full refund within 7 days if you have not started the assessment or used the plan.' : ''}</p>
        <p className="st-meta">Last updated {UPDATED}</p>
      </PageHero>

      <Section id="agreement" title="1. These terms">
        <p>These terms apply when you use imenteo.com and the iMenteo platform, run by {us}. By creating an account or using the service you agree to them. Our <Link to="/privacy/">privacy policy</Link> explains how we handle personal data.</p>
      </Section>

      <Section id="who" title="2. Who can use iMenteo">
        <p>iMenteo is for students from Class 6 to college, their parents and guardians, their mentors and their schools. A student under 18 may use iMenteo only once a parent or guardian has given consent; the parent accepts these terms on the student’s behalf.</p>
      </Section>

      <Section id="account" title="3. Your account">
        <ul>
          <li>Give accurate details, including a real parent email where one is asked for.</li>
          <li>Keep your password safe and do not share your account. One account is for one person.</li>
          <li>Tell us at {write} if you think someone else has used your account.</li>
        </ul>
      </Section>

      <Section id="service" title="4. What iMenteo provides">
        <p>iMenteo provides a career assessment and report, study plans, practice, reminders and, on paid plans, one-to-one mentor sessions. Some features are rolling out in stages, so you may see parts of the platform before others. We may improve or change features over time.</p>
      </Section>

      <Section id="guidance" title="5. Career suggestions are guidance">
        <p>Your report suggests careers as bands with reasons. It is guidance to help you think and explore, not a guarantee of admission, a job or a result, and not a replacement for professional, medical or psychological advice. Entrance exams, eligibility and costs change: always check them on the official websites before deciding. Some India-specific guidance is still being reviewed, and the career page says so when it is.</p>
        <p>Parts of the platform are written with the help of AI. A mentor reviews what the AI writes, but it can still be wrong: tell your mentor or us if something looks incorrect.</p>
      </Section>

      {PAY_ENABLED && (
        <Section id="payment" title="6. Plans, payment and refunds">
          <ul>
            <li>Prices are shown in Indian rupees on the <Link to="/pricing/">pricing page</Link> and at checkout. Launch offers are shown with their end date.</li>
            <li>You pay once for what you choose. Nothing renews on its own.</li>
            <li>Payments are processed by Razorpay, by UPI, card, net banking or wallet.</li>
            <li>A code from your school opens a plan with nothing to pay.</li>
            <li><strong>Refunds:</strong> within 7 days of buying, if you have not started the assessment or used the plan, write to {write} for a full refund to the way you paid.</li>
          </ul>
        </Section>
      )}

      <Section id="use" title={`${PAY_ENABLED ? 7 : 6}. Fair use`}>
        <p>Do not misuse iMenteo. That includes taking someone else’s assessment for them, sharing other people’s data, uploading anything unlawful or hurtful, trying to get into accounts or parts of the service you are not allowed into, and copying or scraping the service.</p>
      </Section>

      <Section id="content" title={`${PAY_ENABLED ? 8 : 7}. Your work and ours`}>
        <p>What you write and upload stays yours. You allow us to store and use it to run the service for you, as the privacy policy describes. The iMenteo platform, its reports, design and content belong to {us} and may not be copied without permission.</p>
      </Section>

      <Section id="ending" title={`${PAY_ENABLED ? 9 : 8}. Closing an account`}>
        <p>You can stop using iMenteo at any time and ask us to delete your account. We may suspend or close an account that breaks these terms, and we will tell you why unless the law prevents it.</p>
      </Section>

      <Section id="liability" title={`${PAY_ENABLED ? 10 : 9}. Our responsibility`}>
        <p>We work to keep iMenteo accurate and available, but we cannot promise it will always be free of errors or interruptions. To the extent the law allows, we are not responsible for decisions made using the guidance, or for losses we could not reasonably have foreseen. Nothing in these terms limits rights you have by law.</p>
      </Section>

      <Section id="law" title={`${PAY_ENABLED ? 11 : 10}. Changes and the law`}>
        <p>We may update these terms; the date at the top shows the latest version, and we will tell account holders about important changes. These terms are governed by the laws of India. Questions go to {write}.</p>
      </Section>
    </SiteLayout>
  );
}
