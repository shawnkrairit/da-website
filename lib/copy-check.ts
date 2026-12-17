/**
 * Words to look at again before publishing. Not a block: each is fine in some sentences ("court fees", "free trade
 * zone"), so the back office shows them and the person publishing decides.
 *
 * The rules behind them: the Lawyers Council's conduct rules (B.E. 2529) forbid advertising fees or free work
 * (clause 17(1)), boastful or soliciting presentation (17(2)), promising an outcome, claiming to be better than
 * other lawyers, and suggesting access to officials (clause 10). The firm's own style has no em dashes.
 */
const CHECKS: { test: RegExp; why: string }[] = [
    { test: /—/, why: 'An em dash (—): the website uses a comma, colon or full stop instead' },
    // not "visa-free" or "duty-free": a word ending in "-free" describes a rule, it offers nothing
    { test: /(?<!-)\bfree\b|ฟรี|免费/i, why: '"Free": the Lawyers Council rules forbid offering free work' },
    { test: /\b(fees?|THB|baht)\b|฿|ค่าบริการ|ค่าธรรมเนียม|费用/i, why: 'A fee or price: the rules forbid advertising fees' },
    { test: /\b(best|leading|top|premier|foremost|unrivall?ed|unmatched|number one|no\.? ?1|#1)\b|ดีที่สุด|อันดับ ?1|ชั้นนำ|最好|第一|领先/i, why: 'A claim to be better than others: the rules forbid it' },
    { test: /\b(guarantee[sd]?|assured?|promise[sd]?|always win|100 ?%)\b|รับประกัน|รับรองผล|保证/i, why: 'A promise of an outcome: the rules forbid it' },
    { test: /\b(experts?|specialists?|renowned|famous|award-winning)\b|ผู้เชี่ยวชาญ|专家/i, why: 'Praise of the lawyer: the rules forbid boastful presentation' },
    { test: /\b(connections?|close relationships?|contacts? (in|at|with) (the )?(government|ministry|court|department))\b|เส้นสาย|人脉|走后门/i, why: 'Access to officials: the rules forbid suggesting it' },
    { test: /\[CONFIRM\]/i, why: '[CONFIRM] is still in the text: a fact not yet confirmed' },
]

export type Warning = { where: string; why: string; text: string }

/** `parts`: [where, text] pairs, e.g. ['Biography, paragraph 2 (Thai)', '...'] */
export function copyCheck(parts: [string, string | undefined][]): Warning[] {
    const out: Warning[] = []
    for (const [where, text] of parts) {
        if (!text) continue
        for (const c of CHECKS) {
            const m = c.test.exec(text)
            if (!m) continue
            const from = Math.max(0, m.index - 30)
            out.push({ where, why: c.why, text: `${from ? '…' : ''}${text.slice(from, m.index + m[0].length + 30).trim()}${m.index + m[0].length + 30 < text.length ? '…' : ''}` })
        }
    }
    return out
}
