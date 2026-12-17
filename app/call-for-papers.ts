// DCM2027 call for papers announcement (issue #120). Delete this file and CallForPapers.tsx
// once the meeting has passed; until then nothing shows after the deadline.
export const CFP_DEADLINE = Date.parse("2026-12-23T23:59:59-08:00"); // 11:59 PM PST, December 23
export const CFP_CALL = "https://dcm2027.org/call-for-papers";
export const CFP_FORM = "https://forms.cloud.microsoft/e/3KbQNsxn0d&language=en";
// Read once when the site is built: builds after the deadline leave the card out entirely.
export const CFP_OPEN_AT_BUILD = Date.now() < CFP_DEADLINE;
