// The tutor's whole doodle library: the drawings made by hand (doodles.hand.js, some coloured) and the Tabler Icons chosen for
// school subjects (doodles.generated.js, made by scripts/build-doodles.mjs). Every name here is one the server lets the tutor
// model ask for (server/services/tutor/doodles.json, written by the same script); a test checks the two match.
import { HAND_DOODLES } from './doodles.hand';
import { ICON_DOODLES, SUBJECTS } from './doodles.generated';

export const DOODLES = { ...ICON_DOODLES, ...HAND_DOODLES };
export const DOODLE_NAMES = Object.keys(DOODLES);
export { SUBJECTS };
