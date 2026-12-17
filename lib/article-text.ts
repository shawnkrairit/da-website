import type { Bar, Block, Period } from '@/data/articles'
import { PICTURE_FILE } from './insight-picture'

/**
 * A section of an article as the back office writes it: plain text a lawyer can type without learning a format.
 *
 *   A paragraph is text with an empty line after it.
 *   - Lines that start with a hyphen are a list.
 *   1. Lines that start with a number and a full stop are a numbered list.
 *   ## A line that starts with "##" is a heading inside the section.
 *   > A line that starts with ">" is a sentence repeated large (pull quote).
 *   [quote]
 *   Words quoted from a law or an announcement, paragraphs apart by an empty line.
 *   [/quote]
 *   [table]
 *   Head | Head
 *   Cell | Cell
 *   [/table]
 *   \A line that starts with a backslash is a paragraph, whatever follows it.
 *   [figure: The two time limits]
 *   90 days | 90 | to apply to set the award aside | from receiving the award
 *   note: Lengths to scale.
 *   [/figure]
 *
 * A figure line is: what the bar says | its length in days | what the time is for | when it starts.
 *
 *   [chart: Companies registered, by year]
 *   2024 | 1,250
 *   2025 | 1,480
 *   unit: %          (optional: follows each number)
 *   note: Source: Department of Business Development.   (optional)
 *   [/chart]
 *
 *   [picture: 3f9a0c21b7e4-1600x900.jpg]     (put in by the editor's "Picture" button)
 *   words: What the picture shows, for readers who cannot see it
 *   caption: A line shown under it   (optional)
 *   [/picture]
 */
/**
 * A block's words as plain text: for reading time, the copy check and the search check. Here, not in data/articles.ts,
 * so that the back office's browser code does not carry every article with it.
 */
export function blockText(b: Block): string {
    if ('p' in b) return b.p
    if ('list' in b) return b.list.join(' ')
    if ('pull' in b) return b.pull
    if ('h' in b) return b.h
    if ('quote' in b) return b.quote
    if ('rows' in b) return [...b.head, ...b.rows.flat()].join(' ')
    if ('bars' in b) return [b.title, ...b.bars.map(x => x.label), b.note].filter(Boolean).join(' ')
    if ('picture' in b) return [b.alt, b.caption].filter(Boolean).join(' ')
    return [b.title, b.note, ...b.periods.map(p => `${p.value} ${p.what} ${p.from}`)].filter(Boolean).join(' ')
}

export const TEXT_HELP = [
    ['Paragraph', 'Text with an empty line after it'],
    ['List', 'Each line starts with "- "'],
    ['Numbered list', 'The first line starts with "1. ", the next with "2. " and so on'],
    ['Heading inside a section', 'A line that starts with "## "'],
    ['Quote shown large', 'A line that starts with "> "'],
    ['Quotation from a law or announcement', '[quote], the quoted words, then [/quote]'],
    ['Table', '[table], the head row, then one line a row, cells apart by " | ", then [/table]'],
    ['A paragraph that starts like one of these', 'Start it with "\\"'],
    ['Chart', '[chart: Title], then one line per bar: what it is | its number, then unit: and note: if wanted, then [/chart]'],
    ['Picture', 'The Picture button puts it in. Write what it shows after "words:", and a line under it after "caption:" if wanted'],
    ['Time-limit figure', '[figure: Title], then one line per bar: 90 days | 90 | what it is for | when it starts, then [/figure]'],
] as const

/** A number as the chart writes it: 1,480 or 12.5 */
export const chartNumber = (n: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 }).format(n)

/** a paragraph that would read back as something else keeps a backslash in front */
const MARKED = /^(- |\d+\. |##|>|\[|\\)/

export function blocksToText(blocks: Block[]): string {
    return blocks.map(b => {
        if ('p' in b) return MARKED.test(b.p) ? `\\${b.p}` : b.p
        if ('list' in b) return b.list.map((i, n) => (b.ordered ? `${n + 1}. ${i}` : `- ${i}`)).join('\n')
        if ('pull' in b) return `> ${b.pull}`
        if ('h' in b) return `## ${b.h}`
        if ('quote' in b) return ['[quote]', b.quote, '[/quote]'].join('\n')
        if ('rows' in b) return ['[table]', ...[b.head, ...b.rows].map(r => r.join(' | ')), '[/table]'].join('\n')
        if ('bars' in b) return [
            `[chart: ${b.title}]`,
            ...b.bars.map(x => `${x.label} | ${chartNumber(x.value)}`),
            ...(b.unit ? [`unit: ${b.unit}`] : []),
            ...(b.note ? [`note: ${b.note}`] : []),
            '[/chart]',
        ].join('\n')
        if ('picture' in b) return [`[picture: ${b.picture}]`, `words: ${b.alt}`, ...(b.caption ? [`caption: ${b.caption}`] : []), '[/picture]'].join('\n')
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
        if (line.startsWith('\\')) { para.push(line.slice(1)); continue }
        if (line.startsWith('##')) {
            endPara()
            const h = line.replace(/^#+/, '').trim()
            if (h) blocks.push({ h })
            continue
        }
        // only a "1. " that starts a block opens a numbered list: a wrapped line that starts "2026. " stays in its paragraph
        if (!para.length && /^1\. /.test(line)) {
            const list: string[] = []
            while (i < lines.length && /^\d+\. /.test(lines[i].trim())) list.push(lines[i++].trim().replace(/^\d+\. /, '').trim())
            i--
            blocks.push({ list: list.filter(Boolean), ordered: true })
            continue
        }
        if (/^\[quote\]$/i.test(line)) {
            endPara()
            const start = i + 1
            const paras: string[] = []
            let cur: string[] = []
            for (i++; i < lines.length && !/^\[\/quote\]$/i.test(lines[i].trim()); i++) {
                const l = lines[i].trim()
                if (!l) { if (cur.length) paras.push(cur.join(' ')); cur = []; continue }
                cur.push(l.startsWith('\\') ? l.slice(1) : l)
            }
            if (cur.length) paras.push(cur.join(' '))
            if (i >= lines.length) errors.push(`Line ${start}: the quotation has no [/quote] line`)
            if (paras.length) blocks.push({ quote: paras.join('\n\n') })
            else errors.push(`Line ${start}: the quotation is empty`)
            continue
        }
        if (/^\[table\]$/i.test(line)) {
            endPara()
            const start = i + 1
            const rows: string[][] = []
            for (i++; i < lines.length && !/^\[\/table\]$/i.test(lines[i].trim()); i++) {
                const l = lines[i].trim()
                if (l) rows.push(l.split('|').map(c => c.trim()))
            }
            if (i >= lines.length) errors.push(`Line ${start}: the table has no [/table] line`)
            const [head, ...body] = rows
            if (!head || !body.length) errors.push(`Line ${start}: a table needs a head row and at least one row`)
            else if (body.some(r => r.length !== head.length)) errors.push(`Line ${start}: every row of the table needs ${head.length} cells, as many as the head`)
            else blocks.push({ head, rows: body })
            continue
        }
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
        const chart = /^\[chart:\s*(.+?)\s*\]$/i.exec(line)
        if (chart) {
            endPara()
            const bars: Bar[] = []
            let unit: string | undefined, note: string | undefined
            const start = i + 1
            for (i++; i < lines.length && !/^\[\/chart\]$/i.test(lines[i].trim()); i++) {
                const l = lines[i].trim()
                if (!l) continue
                if (/^unit:/i.test(l)) { unit = l.slice(5).trim() || undefined; continue }
                if (/^note:/i.test(l)) { note = l.slice(5).trim() || undefined; continue }
                const parts = l.split('|').map(x => x.trim())
                const value = Number(parts[1]?.replace(/[, ]/g, ''))
                if (parts.length !== 2 || !parts[0] || !parts[1] || !Number.isFinite(value) || value < 0) {
                    errors.push(`Line ${i + 1}: a chart line needs what the bar is and its number, e.g. "2025 | 1,480"`)
                    continue
                }
                bars.push({ label: parts[0], value })
            }
            if (i >= lines.length) errors.push(`Line ${start}: the chart has no [/chart] line`)
            if (!bars.length) errors.push(`Line ${start}: the chart has no bars`)
            else if (bars.length > 12) errors.push(`Line ${start}: a chart takes up to 12 bars`)
            else if (!bars.some(x => x.value > 0)) errors.push(`Line ${start}: every bar of the chart is 0`)
            else blocks.push({ bars, title: chart[1], ...(unit && { unit }), ...(note && { note }) })
            continue
        }
        const pic = /^\[picture:\s*(.+?)\s*\]$/i.exec(line)
        if (pic) {
            endPara()
            let alt = '', caption: string | undefined
            const start = i + 1
            for (i++; i < lines.length && !/^\[\/picture\]$/i.test(lines[i].trim()); i++) {
                const l = lines[i].trim()
                if (/^words:/i.test(l)) alt = l.slice(6).trim()
                else if (/^caption:/i.test(l)) caption = l.slice(8).trim() || undefined
                else if (l) errors.push(`Line ${i + 1}: inside a picture, start the line with "words:" or "caption:"`)
            }
            if (i >= lines.length) errors.push(`Line ${start}: the picture has no [/picture] line`)
            if (!PICTURE_FILE.test(pic[1])) errors.push(`Line ${start}: this is not a picture added here. Use the Picture button to add it`)
            else if (!alt) errors.push(`Line ${start}: after "words:", write what the picture shows, for readers who cannot see it`)
            else blocks.push({ picture: pic[1], alt, ...(caption && { caption }) })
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
