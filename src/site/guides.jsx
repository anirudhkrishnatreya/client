// The career guides. Each opens with a short, self-contained answer (what answer engines quote), then the detail.
// Exam and eligibility statements are kept to long-standing rules and always point readers to the official source,
// because exact criteria change from year to year. Review these once a year (page dates live in seo/site.js).
import { Link } from 'react-router-dom';
import { Section } from './SiteLayout';

const Check = () => <p className="st-note">Exam rules, eligibility and dates change from year to year. Always confirm them on the official website of the exam or institution before you decide.</p>;

function ChooseCareer() {
  return (
    <>
      <Section id="why-class-10" title="Why the choice after Class 10 matters, and why it is not final">
        <p>After Class 10 you choose a stream for Classes 11 and 12. That choice decides which subjects you study for two years, and some degrees and entrance exams ask for particular subjects. For example, engineering through JEE needs Physics and Mathematics in Class 12, and medicine through NEET-UG needs Physics, Chemistry and Biology.</p>
        <p>But many careers stay open whichever stream you take: law, design, management, journalism, psychology and the civil services, among others. So the aim is not to pick a job for life at 15. It is to choose a stream that keeps your strongest options open.</p>
      </Section>
      <Section id="steps" title="Five steps to choose">
        <h3>1. Understand yourself</h3>
        <p>Start with four questions. What kind of work holds your attention (your interests)? Where is your reasoning strongest (your abilities)? How do you like to work (your personality)? What do you need from a job (your values)? Career researchers group interests into six themes, known as Holland’s RIASEC: Realistic, Investigative, Artistic, Social, Enterprising and Conventional. Knowing your top two or three themes narrows the field quickly. A <Link to="/guides/what-is-a-career-assessment/">career assessment</Link> measures all four in one go.</p>
        <h3>2. Explore real careers, not just titles</h3>
        <p>For each career that interests you, find out what the work looks like day to day, what people in it enjoy and dislike, and where it can lead in ten years. Talk to someone who does it if you can. Keep a shortlist of five to ten careers.</p>
        <h3>3. Check how each career is entered in India</h3>
        <p>For every career on your shortlist, write down the stream and subjects it needs in Class 12, the degree, the entrance exams, how long it takes and roughly what it costs. Some common routes:</p>
        <ul>
          <li><strong>Engineering (B.Tech):</strong> JEE Main and JEE Advanced, which need Physics and Mathematics in Class 12.</li>
          <li><strong>Medicine (MBBS):</strong> NEET-UG, which needs Physics, Chemistry and Biology.</li>
          <li><strong>Law:</strong> CLAT for the national law universities, open to students from any stream.</li>
          <li><strong>Design:</strong> entrance exams such as NID DAT, NIFT and UCEED, open to students from any stream.</li>
          <li><strong>Chartered Accountancy:</strong> open to students from any stream, though Commerce subjects help.</li>
          <li><strong>Central and many other universities:</strong> CUET-UG, for degrees across science, commerce and humanities.</li>
        </ul>
        <Check />
        <h3>4. Talk it through</h3>
        <p>Share your shortlist with a parent, a teacher, a counsellor or a mentor. Ask them what they see in you, and what they think you might be missing. You make the decision, but other people notice things you do not.</p>
        <h3>5. Choose a stream that keeps your top options open, then review every year</h3>
        <p>Pick the stream that serves most of your shortlist. If you are torn between, say, engineering and medicine, Science with Physics, Chemistry, Mathematics and Biology keeps both open. Then revisit your shortlist each year: interests sharpen as you grow, and that is normal.</p>
      </Section>
      <Section id="mistakes" title="Common mistakes to avoid">
        <ul>
          <li>Choosing a stream because your friends are taking it.</li>
          <li>Treating one year’s marks as a verdict on what you can do. They show where you are today, not your ceiling.</li>
          <li>Picking for prestige alone, without knowing what the work is like.</li>
          <li>Ignoring the time and cost of the route until it is too late to plan for them.</li>
          <li>Believing the choice can never be changed. After Class 12, many degrees accept students from any stream.</li>
        </ul>
      </Section>
      <Section id="next" title="Where to go next">
        <p>Read <Link to="/guides/which-stream-to-choose-after-class-10/">which stream to choose after Class 10</Link> for a side-by-side view of Science, Commerce and Arts, or see what a <Link to="/career-xray/">full career report</Link> looks like.</p>
      </Section>
    </>
  );
}

function WhichStream() {
  return (
    <>
      <Section id="compare" title="The streams side by side">
        <div className="st-tablewrap"><table>
          <thead><tr><th scope="col">Stream</th><th scope="col">Typical subjects</th><th scope="col">Often leads to</th><th scope="col">Exams that depend on it</th></tr></thead>
          <tbody>
            <tr><td><strong>Science (PCM)</strong></td><td>Physics, Chemistry, Mathematics</td><td>Engineering, computer science, architecture, data and analytics, physical sciences</td><td>JEE Main and Advanced need Physics and Mathematics; architecture entrances need Mathematics</td></tr>
            <tr><td><strong>Science (PCB)</strong></td><td>Physics, Chemistry, Biology</td><td>Medicine, dentistry, nursing, pharmacy, biotechnology, life sciences</td><td>NEET-UG needs Physics, Chemistry and Biology</td></tr>
            <tr><td><strong>Commerce</strong></td><td>Accountancy, Business Studies, Economics, often Mathematics</td><td>Chartered Accountancy, company secretary, banking, finance, economics, business management</td><td>Many economics degrees ask for Mathematics in Class 12</td></tr>
            <tr><td><strong>Arts / Humanities</strong></td><td>History, Political Science, Geography, Psychology, Sociology, Economics, languages</td><td>Law, psychology, journalism and media, teaching, social work, design, the civil services</td><td>CLAT and design entrances are open to any stream</td></tr>
          </tbody>
        </table></div>
        <p>Not on this table: after Class 10 you can also take a polytechnic diploma (with a route into the second year of some B.Tech programmes) or a vocational trade course. These suit students who want hands-on, job-ready skills sooner.</p>
        <Check />
      </Section>
      <Section id="decide" title="How to decide">
        <h3>Start from your shortlist of careers, not from the stream</h3>
        <p>Write down the careers that interest you most, then check which stream each one needs. The stream that serves most of your list is usually the answer. If you do not have a list yet, start with <Link to="/guides/how-to-choose-a-career-after-class-10/">how to choose a career after Class 10</Link>.</p>
        <h3>Check that you like the subjects themselves</h3>
        <p>You will study these subjects every day for two years. A career that needs Mathematics is a hard road if you dislike Mathematics now, so be honest about it.</p>
        <h3>Use your marks as a signal, not a verdict</h3>
        <p>Your Class 9 and 10 results show where you stand today. A subject you are weaker in can improve with the right practice, so weigh your interest alongside your marks.</p>
        <h3>When unsure, keep more doors open</h3>
        <p>Mathematics keeps the most options open across Science and Commerce. Science with Physics, Chemistry, Mathematics and Biology keeps both engineering and medicine possible, at the cost of a heavier workload.</p>
      </Section>
      <Section id="change" title="Can I change my stream later?">
        <p>Yes, more than many students think. After Class 12, many degrees accept students from any stream, including law, design, management, journalism, psychology and most humanities subjects, and the civil services are open to graduates of any discipline. What is hard to change later are routes that need specific Class 12 subjects, such as engineering and medicine.</p>
      </Section>
    </>
  );
}

function WhatIsAssessment() {
  return (
    <>
      <Section id="measures" title="What a career assessment measures">
        <ul>
          <li><strong>Interests:</strong> the kind of work that holds your attention, usually described with Holland’s six RIASEC themes: Realistic, Investigative, Artistic, Social, Enterprising and Conventional. Your strongest three make up your Holland Code, for example IRA.</li>
          <li><strong>Personality:</strong> your working style, such as how you plan, connect with others and handle pressure.</li>
          <li><strong>Abilities:</strong> where your reasoning is naturally strongest today.</li>
          <li><strong>Emotional intelligence:</strong> how you read situations and manage yourself in them.</li>
          <li><strong>Work values:</strong> what you need from a job to feel it is worthwhile, such as achievement, independence or relationships.</li>
        </ul>
      </Section>
      <Section id="how" title="How the results are made">
        <p>Your answers are scored into a profile, and the profile is compared with what is known about each career: what the work demands and rewards. Large public databases such as O*NET, from the U.S. Department of Labor, describe hundreds of occupations in this way. Published methods, such as the Brown and Gore C-index for comparing interest codes, are used to judge how closely your profile and a career line up.</p>
      </Section>
      <Section id="can-cannot" title="What it can and cannot tell you">
        <p><strong>It can</strong> show patterns you may not have put into words, suggest careers you had not considered, and explain why some options suit you more than others.</p>
        <p><strong>It cannot</strong> predict your future, measure how hard you will work, or decide for you. Treat the results as a well-informed starting point for exploring, not a verdict.</p>
      </Section>
      <Section id="good-one" title="How to tell a good assessment from a quiz">
        <ul>
          <li>It names the research it is built on.</li>
          <li>Its questions fit your age.</li>
          <li>It checks for careless answering, such as giving the same answer to everything.</li>
          <li>It gives reasons for each suggestion and avoids false precision, such as a 93% match.</li>
          <li>It is open about its limits, for example when its comparison data is still provisional.</li>
          <li>It shows how each career is entered where you live: degrees, exams and costs.</li>
          <li>It asks for a parent’s consent before a child under 18 takes it, and says who will see the results.</li>
        </ul>
      </Section>
      <Section id="worth-it" title="Is it worth taking?">
        <p>Most useful before a big choice: picking a stream after Class 10, choosing a degree after Class 12, or changing direction in college. Taking one early, from Class 6 to 9, helps a student explore widely before the choices narrow.</p>
      </Section>
      <Section id="imenteo" title="How the iMenteo career assessment works">
        <p>The iMenteo assessment reads all five dimensions above (values unlock at college), in three age tracks: Class 6 to 9, Class 10 to 12, and college. A college-track student answers 332 questions over a few sittings. The report suggests careers from 483 mapped across 16 fields as bands (Strong fit, Good fit, Worth exploring) with reasons, and lists Indian entry routes, streams and exams. A Class 10 and above report runs to 35 to 40 pages. <Link to="/career-xray/">See the charts and the research</Link>.</p>
      </Section>
    </>
  );
}

export const GUIDES = {
  'how-to-choose-a-career-after-class-10': {
    answer: 'Choose in five steps: understand your interests, abilities, personality and values; explore careers that fit them; check how each is entered in India (stream, exams, degree and cost); talk it through with a parent, teacher or mentor; then pick the stream that keeps your top options open, and review your choice every year.',
    Body: ChooseCareer
  },
  'which-stream-to-choose-after-class-10': {
    answer: 'Choose the stream that fits the careers on your shortlist. Science (PCM) leads to engineering and technology, Science (PCB) to medicine and life sciences, Commerce to accounting, finance and business, and Arts or Humanities to law, psychology, media, design and the civil services. Many careers, such as law, design and management, are open from any stream.',
    Body: WhichStream
  },
  'what-is-a-career-assessment': {
    answer: 'A career assessment is a set of questions that measures your interests, personality, abilities and work values, then compares that profile with what different careers demand and reward. A good one names its research, explains its suggestions and treats the results as a starting point to explore, not a verdict.',
    Body: WhatIsAssessment
  }
};
