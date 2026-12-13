/** At least six digits in any script, however they are separated: "(+66) 81 234 5678", "02 233 0055, 081 234 5678", full-width, Thai. */
export const isPhone = (v: string) => v.length <= 40 && (v.normalize('NFKC').match(/\p{Nd}/gu) ?? []).length >= 6

/** The shortest message worth sending; spaces around it do not count. */
export const MESSAGE_MIN = 10

/** The longest: a few pages of text, more than any enquiry needs. The forms say so before the server refuses it. */
export const MESSAGE_MAX = 10_000
