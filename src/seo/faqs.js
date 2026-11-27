// Question-and-answer text shown on the site. The pages render these and the FAQPage structured data is built from the
// same arrays, so the visible answers and the schema can never drift apart (search engines require them to match).
// Plain module: no JSX and no import.meta, so the build scripts in scripts/ can import it too.

/** The home page questions. Pricing answers depend on whether payments are switched on for the build. */
export function homeFaq(payEnabled) {
  return [
    ['What is iMenteo?', 'iMenteo is a career assessment and learning platform for students from Class 6 to college. It finds your starting point, builds the course up, hands you what to study, answers your doubts, and tracks every step on the way, with real mentors and parents in the loop.'],
    ['Does it really handle everything?', 'Your assessment, report, goal, tasks and starting library are there today. Learning paths, doubt answering and adaptive practice are rolling out in stages, so you may see parts of it before others.'],
    ['Who is it for?', 'Students from Class 6 to college. The assessment has three tracks: Class 6 to 9, Class 10 to 12 and college, so the questions fit the age.'],
    ['How long does the assessment take?', 'It takes a few sittings, depending on the track. You can pause and carry on later, and your answers are saved as you go.'],
    ['Why do you ask for a parent’s email?', 'Up to Class 12, a parent gets their own account so they can follow progress and reports. For under-18s, a parent’s consent is also needed before the student starts.'],
    ['Who sees my results?', 'You do. Your mentor and your parent can see your report and progress. Your school only sees an individual report if your parent agrees.'],
    ['Will AI replace teachers and mentors?', 'No. The platform handles the daily work of planning, practice and doubts. People guide the big decisions and review what the AI writes.'],
    ...(payEnabled ? [
      ['How much does it cost?', 'You can buy the Career Assessment on its own, or a plan of 1, 3, 6 or 12 months with a one-to-one mentor session every week. You pay once, by UPI, card, net banking or wallet, and nothing renews on its own. Current prices are on the pricing page.'],
      ['Can I get a refund?', 'Yes. Within 7 days of buying, if you have not started the assessment or used the plan, write to us for a full refund to the way you paid.'],
      ['My school gave me a code. What do I do?', 'Log in, open My plan and enter the code. Your plan opens at once, with nothing to pay.']
    ] : [['How much does it cost?', 'Pricing is still being finalised. Take the assessment first and see how it works.']])
  ];
}

/** Career X-Ray page: the science behind the assessment. */
export const XRAY_FAQ = [
  ['Is this a real psychometric assessment?', 'It is built on established frameworks from career and organisational psychology — Holland’s RIASEC model, published interest-comparison methods and work-values research — scored by a consistent, auditable engine rather than a human’s best guess.'],
  ['What is a Holland Code?', 'A three-letter summary of your strongest interest themes, such as IRA for Investigative, Realistic and Artistic. It is the oldest and most widely used shorthand in career guidance, and your report shows yours in plain language.'],
  ['Why don’t you show percentages for careers?', 'A percentage implies more precision than any assessment like this can honestly claim. We show a band — Strong fit, Good fit or Worth exploring — and the specific reasons behind it instead.'],
  ['How many careers do you cover?', '483 at the moment: 480 drawn from O*NET and adapted for India, plus 3 India-specific additions not in the international database. They sit across 16 broad fields.'],
  ['Is the India-specific guidance reviewed?', 'It is being reviewed in stages. Until a career’s entry guidance is confirmed, its page says so plainly, and we ask you to check exams and eligibility on the official sites before deciding.'],
  ['Does the assessment ever say I am not good enough for something?', 'No. Where your abilities do not fully match a career yet, the report calls it “building” or “a stretch” and lists what to work on — the wording that would rule you out is explicitly banned from how we write results.']
];

/** The full FAQ page, grouped. Every answer here describes how the product actually works today. */
export function fullFaq(payEnabled, email) {
  const write = email ? `write to ${email}` : 'write to us';
  return [
    { id: 'basics', title: 'The basics', items: homeFaq(payEnabled).filter(([q]) => ['What is iMenteo?', 'Does it really handle everything?', 'Who is it for?', 'Will AI replace teachers and mentors?'].includes(q)) },
    { id: 'assessment', title: 'The career assessment', items: [
      ['How long does the assessment take?', 'It takes a few sittings, depending on the track. You can pause and carry on later, and your answers are saved as you go.'],
      ['What does the career assessment measure?', 'Five things: your interests, personality, abilities and emotional intelligence, plus work values for college students. Together they show where you stand today and which careers suit you.'],
      ['How many questions are there?', 'It depends on the track. A college-track student answers 332 questions, spread over a few sittings.'],
      ['What do I get at the end?', 'A full report on screen the moment you finish, also as a PDF you can download or have emailed, with a copy for a parent. A Class 10 and above report runs to 35 to 40 pages and includes career matches with Indian entry routes, streams and exams.'],
      ...XRAY_FAQ.filter(([q]) => ['What is a Holland Code?', 'Why don’t you show percentages for careers?', 'How many careers do you cover?'].includes(q))
    ] },
    { id: 'parents', title: 'Parents and privacy', items: [
      ['Why do you ask for a parent’s email?', 'Up to Class 12, a parent gets their own account so they can follow progress and reports. For under-18s, a parent’s consent is also needed before the student starts.'],
      ['Who sees my results?', 'You do. Your mentor and your parent can see your report and progress. Your school only sees an individual report if your parent agrees.'],
      ['Can a parent follow more than one child?', 'Yes. A parent can follow more than one child with the same login.'],
      ['Can consent be withdrawn, and data deleted?', `Yes. A parent can withdraw consent at any time, which stops new attempts and school sharing and records a request to delete the data. You can also ${write} to ask for deletion.`],
      ['Do you sell student data or show ads?', 'No. We collect only what is needed to guide a student, we do not sell it, and we do not use it for advertising.']
    ] },
    { id: 'schools', title: 'Schools', items: [
      ['How do schools use iMenteo?', 'Students join with a class code, so they land in the right group. Counsellors see who has started and finished, class by class.'],
      ['Can a school see an individual student’s report?', 'Only when the parent, or an adult student, agrees. The default is no.'],
      ['When do class summaries appear?', 'Only once at least 10 students in the class have finished, so no one can be singled out.']
    ] },
    { id: 'plans', title: 'Plans and payment', items: homeFaq(payEnabled).filter(([q]) => ['How much does it cost?', 'Can I get a refund?', 'My school gave me a code. What do I do?'].includes(q)).concat(payEnabled ? [
      ['Does a plan renew automatically?', 'No. You pay once for the length you choose, and nothing renews on its own.'],
      ['What is in a plan?', 'Weekly plans built around your real week, practice questions on what you were taught, weekly assessments that adapt your next week, and a 30-minute one-to-one mentor session every week. Parents get a view and a weekly digest.']
    ] : []) }
  ];
}

/** Flattens grouped questions for the FAQPage schema. */
export const flatFaq = groups => groups.flatMap(g => g.items);
