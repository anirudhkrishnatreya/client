// The whiteboard tutor is on unless the build says VITE_TUTOR=off. It answers only while the server has TUTOR on (the default) and a
// model key; without one the page plays its built-in demo lesson.
export const TUTOR_ENABLED = import.meta.env.VITE_TUTOR !== 'off';
