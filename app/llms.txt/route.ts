import { getTranslations } from 'next-intl/server'
import { CONTACT } from '@/data/contact'
import { HOURS } from '@/data/hours'
import { SERVICES } from '@/data/services'
import { PRESCREENS } from '@/data/prescreens'
import { PREPARE_PAGES } from '@/data/checklists'
import { TRUST } from '@/data/trust'
import { articleDate, articlePath } from '@/data/articles'
import { personName, shownTitle } from '@/data/people'
import { getContent } from '@/lib/content'
import { pageUrl } from '@/lib/seo'

/**
 * /llms.txt: the site in one plain-text page for AI assistants (llmstxt.org). It is built from the same data as the
 * pages and says nothing they do not, so it stays true when the back office changes people or articles. English
 * only, with each page's English address; the Thai and Chinese versions sit at /th and /cn.
 */
export const revalidate = 3600

export async function GET() {
    const [meta, t, { people, articles }] = await Promise.all([
        getTranslations({ locale: 'en', namespace: 'Metadata' }),
        getTranslations({ locale: 'en', namespace: 'Site' }),
        getContent(),
    ])
    const url = (path: string) => pageUrl('en', path)
    /** ordinary spaces for the no-break ones the pages use */
    const plain = (text: string) => text.replaceAll('\u00a0', ' ').replaceAll('\u2060', '')
    const link = (text: string, path: string, note?: string) => `- [${text}](${url(path)})${note ? `: ${note}` : ''}`
    const prepare = (msg: string) => (msg === 'ltr' ? { title: t('prepare.title'), lead: t('prepare.lead') } : { title: t(`prepare.${msg}_title`), lead: t(`prepare.${msg}_lead`) })

    const text = [
        `# ${CONTACT.firmName.en}`,
        '',
        `> ${meta('description')}`,
        '',
        '- Prof. Dej-Udom Krairit established the practice in Bangkok in 1986.',
        `- Office: ${plain(CONTACT.address.en)}. Telephone ${CONTACT.phoneDisplay.en}, email ${CONTACT.email}.`,
        `- Office hours Monday to Friday, ${HOURS.open}:00 to ${HOURS.close}:00 Bangkok time. ${plain(t('contact.lead'))}`,
        ...(TRUST.immigration.listing ? [`- ${TRUST.immigration.listing.en}`] : []),
        `- Every page is in English (${url('')}), Thai (${pageUrl('th', '')}) and Simplified Chinese (${pageUrl('cn', '')}).`,
        `- ${t('service.general_info')} See the [legal notice](${url('/legal')}).`,
        '',
        '## Services',
        '',
        ...SERVICES.map(s => link(s.title.en, `/expertise/${s.slug}`, s.summary.en)),
        '',
        '## Start online',
        '',
        t('prescreen.cta_lead'),
        '',
        ...PRESCREENS.map(p => link(p.title.en, `/prescreen/${p.slug}`, p.description?.en ?? p.intro.en)),
        '',
        '## Document checklists',
        '',
        ...PREPARE_PAGES.map(p => { const { title, lead } = prepare(p.msg); return link(title, `/prepare/${p.slug}`, lead) }),
        '',
        '## People',
        '',
        ...people.filter(p => !p.href).map(p => link(personName(p, 'en'), `/about/people/${p.slug}`, shownTitle(p, 'en') || undefined)),
        '',
        '## Insights',
        '',
        ...articles.map(a => link(a.title, articlePath(a), `${articleDate(a, 'en')}. ${a.standfirst}`)),
        '',
        '## About and contact',
        '',
        link('About the firm', '/about'),
        link('The founder', '/about/founder'),
        link('Contact', '/contact'),
        link('Urgent matters', '/urgent', 'what to do first, and how to reach the firm'),
        '',
    ].join('\n')

    return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
