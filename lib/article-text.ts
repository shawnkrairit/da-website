import type { Block, Period } from '@/data/articles'

/**
 * A section of an article as the back office writes it: plain text a lawyer can type without learning a format.
 *
 *   A paragraph is text with an empty line after it.
 *   - Lines that start with a hyphen are a list.
 *   > A line that starts with ">" is a sentence repeated large (pull quote).
 *   [figure: The two time limits]
 *   90 days | 90 | to apply to set the award aside | from receiving the award
 *   note: Lengths to scale.
 *   [/figure]
 *
 * A figure line is: what the bar says | its length in days | what the time is for | when it starts.
 */
export const TEXT_HELP = [
    ['Paragraph', 'Text with an empty line after it'],
    ['List', 'Each line starts with "- "'],
    ['Quote shown large', 'A line that starts with "> "'],
    ['Time-limit figure', '[figure: Title], then one line per bar: 90 days | 90 | what it is for | when it starts, then [/figure]'],
] as const

export function blocksToText(blocks: Block[]): string {
    return blocks.map(b => {
        if ('p' in b) return b.p
        if ('list' in b) return b.list.map(i => `- ${i}`).join('\n')
        if ('pull' in b) return `> ${b.pull}`
        return [
            `[figure: ${b.title}]`,
            ...b.periods.map(p => [p.value, p.days, p.what, p.from].join(' | ')),
            ...(b.note ? [`note: ${b.note}`] : []),
            '[/figure]',
        ].join('\n')
    }).join('\n\n')
}

export function textToBlocks(text: string): { blocks: Block[]; errors: string[] } {
    const blocks: Block[] = []
    const errors: string[] = []
    const lines = text.replace(/\r\n?/g, '\n').split('\n')
    let para: string[] = []
    const endPara = () => { if (para.length) blocks.push({ p: para.join(' ').replace(/\s+/g, ' ').trim() }); para = [] }

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim()
        if (!line) { endPara(); continue }
        if (line.startsWith('- ')) {
            endPara()
            const list: string[] = []
            while (i < lines.length && lines[i].trim().startsWith('- ')) list.push(lines[i++].trim().slice(2).trim())
            i--
            blocks.push({ list: list.filter(Boolean) })
            continue
        }
        if (line.startsWith('>')) {
            endPara()
            const pull: string[] = []
            while (i < lines.length && lines[i].trim().startsWith('>')) pull.push(lines[i++].trim().slice(1).trim())
            i--
            blocks.push({ pull: pull.join(' ') })
            continue
        }
        const fig = /^\[figure:\s*(.+?)\s*\]$/i.exec(line)
        if (fig) {
            endPara()
            const periods: Period[] = []
            let note: string | undefined
            const start = i + 1
            i++
            for (; i < lines.length && !/^\[\/figure\]$/i.test(lines[i].trim()); i++) {
                const l = lines[i].trim()
                if (!l) continue
                if (/^note:/i.test(l)) { note = l.slice(5).trim() || undefined; continue }
                const parts = l.split('|').map(s => s.trim())
                const days = Number(parts[1]?.replace(/[, ]/g, ''))
                if (parts.length !== 4 || !parts[0] || !Number.isInteger(days) || days <= 0 || !parts[2] || !parts[3]) {
                    errors.push(`Line ${i + 1}: a figure line needs four parts, e.g. "90 days | 90 | what it is for | when it starts"`)
                    continue
                }
                periods.push({ value: parts[0], days, what: parts[2], from: parts[3] })
            }
            if (i >= lines.length) errors.push(`Line ${start}: the figure has no [/figure] line`)
            if (!periods.length) errors.push(`Line ${start}: the figure has no bars`)
            blocks.push({ title: fig[1], periods, ...(note && { note }) })
            continue
        }
        para.push(line)
    }
    endPara()
    return { blocks, errors }
}

/** lower-case words joined by hyphens, for a web address */
export const slugify = (s: string, max = 90) =>
    s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max).replace(/-+$/, '')
