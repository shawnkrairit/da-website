import { getLocale, getTranslations } from 'next-intl/server'
import { FOUNDER } from '@/data/founder'
import { LIBRARY_URL, bookUrl } from '@/data/library'
import { asLocale } from '@/data/services'
import ShelfView, { type Book, type Subject } from './ShelfView'
import { width } from './split'

/** The spines' colours, in shelf order, so that no two neighbours match. E-books are drawn in outline instead. */
const TONES = ['stone', 'green', 'paper', 'brass', 'paper', 'green', 'stone', 'moss', 'brass', 'stone', 'paper', 'green', 'brass', 'moss', 'stone', 'brass', 'paper'] as const
/** A longer title needs a thicker, taller book; the last digit only keeps the skyline uneven. */
const JITTER = [0, 5, 2, 7, 0, 4, 1, 6, 0, 3, 6, 1, 5, 2, 7, 1, 4]

/** Books at the end of a group that lean on their neighbour. */
const LEAN = [4, 13]

/** Prepares the bookshelf: what each drawn spine looks like follows from its place and the length of its title. */
export default async function Shelf() {
    const [t, lib, raw] = await Promise.all([getTranslations('Site.founder'), getTranslations('Site.library'), getLocale()])
    const locale = asLocale(raw)

    const subjects: Subject[] = []
    FOUNDER.publications.forEach((p, i) => {
        const local = locale === 'th' ? null : (locale === 'cn' && p.titleCn) || p.titleEn
        const lines = Math.min(3, Math.ceil(width(p.titleTh) / 34))
        // a work in several volumes is drawn as that many volumes
        const set = p.titleTh.match(/^(.*?)\s*เล่ม\s*(\d)-(\d)$/)
        const book: Book = {
            id: i,
            titleTh: p.titleTh,
            thai: /[฀-๿]/.test(p.titleTh),
            title: local === p.titleTh ? null : local,
            year: p.year?.[locale] ?? null,
            foot: p.year?.[locale].match(/\d{4}/)?.[0] ?? null,
            note: p.note?.[locale] ?? null,
            ebook: /e-book/i.test(p.note?.en ?? ''),
            tone: TONES[i % TONES.length],
            w: set ? 2.3 : [1, 1.42, 1.9][lines - 1],
            h: Math.min(100, [78, 86, 93][lines - 1] + JITTER[i % JITTER.length]),
            href: bookUrl(p.titleTh),
            lean: LEAN.includes(i),
            volumes: set ? { title: set[1], numbers: Array.from({ length: +set[3] - +set[2] + 1 }, (_, k) => String(+set[2] + k)) } : null,
        }
        const last = subjects[subjects.length - 1]
        if (last?.id === p.subjectId) last.books.push(book)
        else subjects.push({ id: p.subjectId, label: p.subject[locale], books: [book] })
    })

    return (
        <ShelfView
            subjects={subjects}
            text={{
                title: t('shelf_title'),
                note: t('shelf_note'),
                intro: FOUNDER.publicationsIntro?.[locale] ?? '',
                label: t('shelf_label'),
                keys: t('shelf_keys'),
                show: t('show_list'),
                hide: t('hide_list'),
                listLabel: t('list_label'),
                library: lib('title'),
                libraryUrl: LIBRARY_URL,
                read: lib('read'),
                newTab: lib('new_tab'),
            }}
        />
    )
}
