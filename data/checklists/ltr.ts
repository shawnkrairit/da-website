import type { LocaleKey } from '../practices'

type L = Record<LocaleKey, string>

/**
 * What the BOI asks LTR visa applicants to upload for the qualification endorsement, per category. Taken from the
 * BOI LTR Visa Unit's "Required Documents" lists, "As of 06 Nov 2025", the versions ltr.boi.go.th still links on
 * 2 December 2026 (byte for byte the same as the copies in the firm's knowledge base). The BOI publishes them in English
 * only; its Thai checklist is dated 8 August 2022 and predates the 2025 changes, so it is not used. The WGC list names
 * USD 500,000 in Thailand only inside its global-asset sentence; that it is a minimum of its own is from BOI Announcement
 * No. Por. 3/2568, cl. 3.1.1 (the BOI's English translation, read 2 December 2026).
 * Checked line by line against the five PDFs by two independent reviews on 2 December 2026.
 * Category names follow the BOI and the LTR prescreen (data/prescreens.ts). The items stay in the BOI's English.
 * Re-check against ltr.boi.go.th/page/required-documents.html before any change.
 */
export const LTR_SOURCE = {
    url: 'https://ltr.boi.go.th/page/required-documents.html',
    asOf: '2025-11-06',
    checked: '2026-12-02',
}

export type CheckItem = { id: string; title: string; details?: string[]; /** information to write in the enquiry, not a file to add */ info?: true }
export type CheckGroup = {
    id: string
    title: string
    /** how the items combine, in the BOI's terms; none when the group is conditional (its note says when) */
    pick?: 'one' | 'one-or-more' | 'all'
    /** what the group must show, or when it applies */
    note?: string
    /** the BOI lets it be filed later, with a signed Document Request Acknowledgement Form */
    later?: boolean
    items: CheckItem[]
}
export type LtrCategory = { key: 'wgc' | 'wp' | 'wft' | 'hsp' | 'dependants'; name: L; groups: CheckGroup[] }

/** The income band in which a qualification or other document must be added. */
const BAND = 'average income over the past 2 years of at least USD 40,000 but less than USD 80,000 a year'
const EXAMPLES = 'The BOI gives these as examples.'

const personal: CheckGroup = {
    id: 'personal',
    title: 'Personal documents',
    pick: 'all',
    items: [
        {
            id: 'passport',
            title: 'Passport',
            details: [
                'A copy of the current passport that will be used for the LTR visa stamp, with at least 6 months of validity left and at least 2 blank pages for the LTR visa and stay permit stamps.',
                'One PDF with the biodata page and every page with a Thai immigration stamp, in date order, as double-page spreads.',
                'If you have a TM.47 form, scan it as a separate PDF.',
                'Old passports may be asked for. The Immigration Bureau will not accept a damaged passport (water damage, heavy wear or tears, missing pages, unofficial markings) on the appointment day.',
            ],
        },
        {
            id: 'photo',
            title: 'Photograph',
            details: [
                'Clear passport-size photo on a white background, taken within the last 6 months, no larger than 2 MB.',
                'Formal or business attire (no T-shirts); no glasses, headgear or accessories.',
            ],
        },
        {
            id: 'arrival',
            title: 'Arrival record (if it applies)',
            details: [
                'Thailand Digital Arrival Card (TDAC): only if you entered Thailand after 1 May 2025.',
                'T.M.6 card: only if you entered Thailand before 1 July 2022, or entered through a land border checkpoint and were given a T.M.6 card.',
            ],
        },
    ],
}

const police: CheckGroup = {
    id: 'police',
    title: 'Criminal record check',
    pick: 'one',
    note: 'Asked for case by case: the authorities may ask for the letter, the certificate or both.',
    later: true,
    items: [
        { id: 'police-letter', title: 'Letter of verification', details: ['From a police station in your country of nationality or residence, stating that you have no criminal record. No older than 3 months.'] },
        { id: 'police-thai', title: 'Thai police certificate', details: ['Issued by the Police Clearance Certificate Center, Special Branch, Royal Thai Police.'] },
    ],
}

const health = (deposit: string, card = 'the SSO card'): CheckGroup => ({
    id: 'health',
    title: 'Health insurance',
    pick: 'one',
    later: true,
    items: [
        {
            id: 'insurance',
            title: 'Health insurance',
            details: [
                'Covers hospitalisation and medical treatment in Thailand for the whole stay, for at least USD 50,000, with at least 10 months of cover left.',
                'A group policy must give at least USD 50,000 per person.',
                'Not accepted: life insurance without health insurance, and travel insurance.',
            ],
        },
        {
            id: 'sso',
            title: 'Social security (SSO)',
            details: [`Evidence of valid SSO benefits covering hospitalisation and medical treatment in Thailand: the latest month’s SSO payment receipt, the employee name list the company submitted for SSO, and ${card}.`],
        },
        { id: 'deposit', title: 'Financial evidence or bank statement', details: [`A deposit of at least ${deposit}, held for at least 12 months at the time of application.`] },
    ],
})

const investment = (id: string, note: string): CheckGroup => ({
    id,
    title: 'Investment in Thailand',
    pick: 'one-or-more',
    note,
    items: [
        { id: `${id}-bond`, title: 'Thai government bond', details: ['A copy, in your name, with at least 5 years left to maturity.'] },
        {
            id: `${id}-company`,
            title: 'Company shares or direct investment',
            details: [
                'Shareholder list (Bor.Or.Jor. 5, no more than 3 months old) and the latest audited financial reports.',
                'For investments in venture companies: the Securities Business License from the Securities and Exchange Commission.',
                'For shares listed on the SET: a letter from a broker certifying that you have owned them for at least 1 year at the application date.',
            ],
        },
        {
            id: `${id}-property`,
            title: 'Property in Thailand',
            details: [
                'Freehold: the sale and purchase agreement and the condominium title deed issued by the Department of Lands, each copy no older than 6 months.',
                'Leasehold: the leasehold agreement issued by the Department of Lands, with a remaining lease term of at least 10 years, and the title deed issued by the Department of Lands, each copy no older than 6 months.',
                'Other property, such as a villa: the construction agreement showing the purchase value of the property, and the construction permit issued by the Department of Lands.',
            ],
        },
    ],
})

/** Income tax returns; the payroll alternative is on the professional lists only (a pensioner's salary does not count). */
const taxReturn = (forms: string, payroll: boolean): CheckItem => ({
    id: 'tax-return',
    title: 'Individual income tax returns',
    details: [
        `As filed with the tax authorities, for example ${forms}.`,
        ...(payroll ? ['If you worked where income tax is not required: payroll slips and bank statements instead. They may need to be notarised.'] : []),
    ],
})

const cv: CheckItem = { id: 'cv', title: 'CV', details: ['Your expertise, education and professional background related to your work or current position.'] }

export const LTR_CHECKLISTS: LtrCategory[] = [
    {
        key: 'wgc',
        name: { en: 'Wealthy Global Citizens', th: 'ผู้มีความมั่งคั่งสูง (Wealthy Global Citizen)', cn: '全球富裕公民（Wealthy Global Citizen）' },
        groups: [
            personal,
            police,
            investment('investment', 'You must invest at least USD 500,000 in Thailand, in your own name. It may count towards the USD 1 million in global assets below.'),
            {
                id: 'assets',
                title: 'Global assets',
                pick: 'one-or-more',
                note: 'Assets worldwide of at least USD 1 million, which may include your investments in Thailand. Not accepted: cryptocurrencies, tokens, gold futures, amulets, art, designer items, watches and jewellery.',
                items: [
                    { id: 'portfolio', title: 'Investment portfolio', details: ['The latest investment portfolio report.'] },
                    { id: 'account', title: 'Deposit account', details: ['The latest bank statement.'] },
                    { id: 'overseas', title: 'Property outside Thailand', details: ['The title deed and the land register extract.'] },
                ],
            },
            health('USD 100,000'),
        ],
    },
    {
        key: 'wp',
        name: { en: 'Wealthy Pensioners', th: 'ผู้เกษียณอายุที่มีรายได้สูง (Wealthy Pensioner)', cn: '富裕退休人士（Wealthy Pensioner）' },
        groups: [
            { ...personal, note: 'You must be at least 50 years old.' },
            police,
            {
                id: 'passive',
                title: 'Passive income',
                pick: 'one-or-more',
                note: `At least USD 80,000 a year, or at least USD 40,000 a year together with an investment in Thailand (below). Only unearned or passive income counts, such as interest, dividends, royalties, rental income or other passive income. Income from employment or self-employment, such as salaries, director’s fees, allowances or benefits, in cash or in kind, is not accepted. The documents below are the BOI’s examples.`,
                items: [
                    taxReturn('P.N.D. 90/91, BIR60, Form 1040, SA100 or T1 General', false),
                    { id: 'pension', title: 'Pension certificate', details: ['Bank statements for the past 12 months.'] },
                    { id: 'dividends', title: 'Dividends', details: ['The company’s audited financial report, the minutes of the meeting and the company’s shareholder list.'] },
                ],
            },
            investment('investment', 'Only if your passive income is less than USD 80,000 but at least USD 40,000 a year: an investment in Thailand of at least USD 250,000, in your name.'),
            health('USD 100,000'),
        ],
    },
    {
        key: 'wft',
        name: { en: 'Work-from-Thailand Professionals', th: 'ผู้ทำงานจากประเทศไทย (Work-from-Thailand Professional)', cn: '在泰远程工作专业人士（Work-from-Thailand Professional）' },
        groups: [
            personal,
            police,
            {
                id: 'income',
                title: 'Income',
                pick: 'all',
                note: 'Personal income of at least USD 80,000 a year in the past 2 years. With an average of less than USD 80,000 but at least USD 40,000: also one document from "If your income is USD 40,000 to under USD 80,000" below.',
                items: [taxReturn('P.N.D. 90/91, BIR60, Form 1040, Form W-2, SA100 or T1 General', true)],
            },
            { id: 'professional', title: 'Professional documents', pick: 'all', items: [cv] },
            {
                id: 'forty',
                title: 'If your income is USD 40,000 to under USD 80,000',
                pick: 'one',
                note: `Only with an ${BAND}. ${EXAMPLES}`,
                items: [
                    { id: 'degree', title: 'Degree', details: ['A copy of your university certificate for a master’s degree, an equivalent degree or higher.'] },
                    { id: 'ip', title: 'Intellectual property', details: ['Evidence of full and complete ownership: trademark licences, proof of patent, copyright ownership documents or similar.'] },
                    { id: 'funding', title: 'Series A funding', details: ['Evidence of Series A funding received of at least USD 1 million.'] },
                ],
            },
            {
                id: 'employment',
                title: 'Employment and the company',
                pick: 'all',
                items: [
                    {
                        id: 'letter',
                        title: 'Employment letter and remote-work permission',
                        details: [
                            'An employment letter signed by an authorised person: current position, date of employment, and date of termination if any.',
                            'And a letter or document from the company allowing you to work remotely from Thailand or other countries.',
                            'Issued no more than 3 months before you submit.',
                            'In some cases the authorities may ask for a letter or document confirming that, while in Thailand, you will only work remotely for the overseas employer and will not conduct any business activities or provide services on behalf of or for the company.',
                        ],
                    },
                    {
                        id: 'company',
                        title: 'Evidence of the company: one of these',
                        details: [
                            'It is listed on a stock exchange.',
                            'An audited annual financial statement or financial report showing revenue of more than USD 50 million in the last 3 years.',
                            'It is wholly owned (100%) by a company of either kind: evidence of that ownership, for example a certified shareholder list, together with the evidence above for the parent company.',
                        ],
                    },
                    { id: 'contract', title: 'Employment contract', details: ['Your full employment contract with the overseas company, signed by authorised persons: position, duration, income, and termination date if any.'] },
                ],
            },
            health('USD 100,000', 'the valid SSO card'),
        ],
    },
    {
        key: 'hsp',
        name: { en: 'Highly-Skilled Professionals', th: 'ผู้มีทักษะสูง (Highly-Skilled Professional)', cn: '高技能专业人士（Highly-Skilled Professional）' },
        groups: [
            personal,
            police,
            {
                id: 'income',
                title: 'Income',
                pick: 'all',
                note: 'Personal income of at least USD 80,000 a year in the past 2 years. With an average of less than USD 80,000 but at least USD 40,000: also a master’s degree, an equivalent degree or higher in science and technology (below).',
                items: [taxReturn('P.N.D. 90/91, BIR60, Form 1040, Form W-2, SA100 or T1 General', true)],
            },
            { id: 'professional', title: 'Professional documents', pick: 'all', items: [cv] },
            {
                id: 'qualification',
                title: 'Qualification (case by case)',
                note: `Required only with an ${BAND}: a master’s degree in science and technology. At USD 80,000 a year or more it is not required, but it supports the application.`,
                items: [{ id: 'degree', title: 'University certificate', details: ['For example a copy of your certificate for a master’s degree or higher, in a related field.'] }],
            },
            {
                id: 'supporting',
                title: 'Supporting documents',
                note: 'If you have them.',
                items: [
                    { id: 'previous', title: 'Previous employment', details: ['A letter from your current or a previous employer showing experience in a related position in the targeted industries or expertise.'] },
                    {
                        id: 'achievements',
                        title: 'Achievements',
                        details: [
                            'Research projects, publications, intellectual property, awards, professional certificates or certificates in a related field of expertise.',
                            'If you apply under a targeted expertise, an international certificate of professional qualification or a certificate in a related area of expertise supports your proof of expertise.',
                        ],
                    },
                ],
            },
            {
                id: 'employment',
                title: 'Employment and the company in Thailand',
                pick: 'all',
                items: [
                    {
                        id: 'letter',
                        title: 'Evidence of employment (one or more, such as)',
                        details: [
                            'Government agency, higher education, research or specialised training institution: a letter of employment or employment contract stating your work in Thailand, with an organisation listed in the targeted industries.',
                            'Private sector: an employment letter from your current Thai company, signed by an authorised person: current position, date of employment and date of termination. If your employment has not started yet: the signed employment agreement.',
                            'The letter must be issued no more than 3 months before you submit.',
                        ],
                    },
                    { id: 'profile', title: 'Company profile', details: ['Required: the nature of the company’s business and its workflow or operations, in any format.', 'If available: the annual report, brochures or catalogues.'] },
                    { id: 'financials', title: 'Company financial statements', details: ['The most recent audited annual financial statement or official financial report.'] },
                ],
            },
            {
                id: 'workpermit',
                title: 'Work permit',
                pick: 'all',
                items: [
                    { id: 'wp46', title: 'Employment certificate form (WP.46)', details: ['Signed by the company’s director or an authorised person, with a copy of that person’s ID card, or work permit if they are a foreigner.'] },
                    {
                        id: 'wp-or-company',
                        title: 'Your current work permit, or company documents',
                        details: [
                            'A copy of your current work permit, if you have one.',
                            'Or: the company affidavit and shareholder list (no older than 6 months); VAT registration certificate (P.P.01); VAT amendment form (P.P.09); factory licence (R.N.4) or industrial estate land use permit, if any; corporate income tax return (P.N.D. 50); BOI promotion certificate, if any; and for a service company, its licence (for example a hotel, transport or warehouse licence).',
                        ],
                    },
                ],
            },
            health('USD 100,000', 'the valid SSO card'),
        ],
    },
    {
        key: 'dependants',
        name: { en: 'Dependants', th: 'ผู้ติดตาม (Dependants)', cn: '随行家属（Dependants）' },
        groups: [
            personal,
            {
                id: 'consent',
                title: 'Sponsorship',
                pick: 'all',
                items: [
                    { id: 'consent-form', title: 'Consent form for sponsorship of a dependant', details: ['Sign the Consent Form for Sponsorship of a Dependent to confirm your relationship with the main LTR applicant, who will be fully responsible for your financial support, accommodation, health care and all other necessary expenses during your stay in Thailand. The form is on the BOI’s LTR website under Application Forms (file name: "Consent Form for Sponsorship of Dependent").'] },
                ],
            },
            {
                id: 'medical',
                title: 'Medical certificate',
                note: 'Only if asked for, case by case.',
                items: [{ id: 'medical', title: 'Medical certificate', details: ['From a hospital or medical centre, showing that the dependant needs a primary caregiver’s help with daily living. No older than 6 months.'] }],
            },
            {
                id: 'relationship',
                title: 'Relationship',
                pick: 'one',
                items: [
                    {
                        id: 'spouse',
                        title: 'Spouse: marriage certificate',
                        details: [
                            'Valid in the country that issued the passport. The copy must be no older than 6 months.',
                            'If it was issued more than 6 months before the application: have it notarised by your country’s embassy or consulate, legalised by your country’s Ministry of Foreign Affairs, then certified by the Legalization Division, Department of Consular Affairs, Ministry of Foreign Affairs of Thailand.',
                        ],
                    },
                    {
                        id: 'child',
                        title: 'Child under 20',
                        details: [
                            'Only children under 20 can be dependants; the visa becomes invalid when the child turns 20.',
                            'Legitimate child: birth certificate.',
                            'Adopted child: birth certificate, adoption certificate and court order of adoption.',
                            'Stepchild: birth certificate; the court order of adoption if the main applicant is the stepfather or stepmother; and the marriage certificate between the child’s father or mother and the main applicant.',
                        ],
                    },
                ],
            },
            health('USD 25,000'),
        ],
    },
]

/** On every list. */
export const LTR_GENERAL = [
    'Documents not in English or Thai need a certified or notarised translation into English or Thai.',
    'The officer may ask for more documents.',
]
