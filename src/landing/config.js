import { SITE } from '../seo/site';

// Where visitors can write to us: the site's support address (confirmed by the owner), unless a build sets VITE_CONTACT_EMAIL.
export const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || SITE.email).trim();

/** The hashtags on the landing page: each says something real about what iMenteo does. */
export const TAGS = ['#YourOrbit', '#ZeroToDream', '#StartAnywhere', '#DoubtsCleared', '#StudyPlan', '#AgenticAI', '#ParentVisibility', '#Class6ToCollege'];
