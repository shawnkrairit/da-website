/**
 * One rule for the forms and the API routes, so a page never accepts an address the server refuses. Same pattern as
 * zod's email(), kept here because importing zod in the browser brings its 48 language packs (about 57 KB).
 */
const EMAIL = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/

export const isEmail = (v: string) => { const s = v.trim(); return s.length <= 200 && EMAIL.test(s) }
