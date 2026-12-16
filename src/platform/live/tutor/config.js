// The whiteboard tutor is off unless the build says VITE_TUTOR=on, and it only works once the server runs TUTOR=on.
export const TUTOR_ENABLED = import.meta.env.VITE_TUTOR === 'on';
