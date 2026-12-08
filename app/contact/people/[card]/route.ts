import { CONTACT, plainAddress } from '@/data/contact'
import { shownTitle } from '@/data/people'
import { getContent } from '@/lib/content'
import { asLocale } from '@/data/services'
import { SITE_URL } from '@/lib/seo'

/** vCard text: commas, semicolons and backslashes are escaped, lines end in CRLF. */
const esc = (v: string) => v.replace(/[\;,]/g, m => `\\${m}`)

/** /contact/people/<slug>-<locale>.vcf: one person's contact card, as their page shows it. */
export async function GET(_: Request, { params }: { params: Promise<{ card: string }> }) {
    const [, slug, raw] = /^([a-z-]+)-(en|th|cn)\.vcf$/.exec((await params).card) ?? []
    const { people, profiles } = await getContent()
    const person = people.find(p => p.slug === slug)
    const profile = slug ? profiles[slug] : undefined
    if (!person || !profile) return new Response('Not found', { status: 404 })
    const locale = asLocale(raw)
    const name = (locale === 'th' && person.nameTh) || person.name
    const [given, ...family] = name.split(' ')
    const title = shownTitle(person, locale)
    const body = [
        'BEGIN:VCARD', 'VERSION:3.0',
        `N:${esc(family.join(' '))};${esc(given)};;;`,
        `FN:${esc(name)}`,
        `ORG:${esc(CONTACT.firmName[locale])}`,
        ...(title ? [`TITLE:${esc(title)}`] : []),
        `TEL;TYPE=WORK,VOICE:${profile.line === 'immigration' ? '+6626327364' : '+6622330055'}`,
        `EMAIL;TYPE=INTERNET,WORK:${profile.email}`,
        `ADR;TYPE=WORK:;;${esc(plainAddress(locale))};;;;`,
        `URL:${SITE_URL}/${locale}/about/people/${slug}`,
        'END:VCARD', '',
    ].join('\r\n')
    return new Response(body, { headers: { 'Content-Type': 'text/vcard; charset=utf-8', 'Content-Disposition': `inline; filename="${slug}.vcf"` } })
}
