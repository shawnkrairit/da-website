import type { LocaleKey } from './practices'

/**
 * The firm's published articles, read by script from the listing on dejudomlaw.com on 30 November 2026
 * (60 articles, seven pages, checked in English, Thai and Chinese). Titles are the site's own, unedited.
 * Metadata only: every article opens on the live site. Newest first; on the same day, in the site's own order.
 */

/** The site's ten topics, as service keys in data/services.ts. */
export type Topic = 'corporate' | 'boi' | 'realestate' | 'banking' | 'immigration' | 'employment' | 'ip' | 'pdpa' | 'tax' | 'litigation'

export type LiveArticle = {
    slug: string
    /** publication date, ISO */
    date: string
    /** in the site's own order, the main one first */
    topics: Topic[]
    title: string
    /** a title in Thai or Chinese, where the live listing has one; today none does */
    th?: string
    cn?: string
}

export const LIVE_ARTICLES: LiveArticle[] = [
    { slug: 'what-the-24-november-2026-cabinet-means-for-importers-chemical-users-payment-firms-and-cloud-vendors-in-thailand', date: '2026-11-26', topics: ['corporate', 'tax', 'litigation'], title: "What the 24 November 2026 Cabinet Means for Agri-Food Importers, Chemical Users, Payment Companies, Cloud Vendors and Rail Operators in Thailand" },
    { slug: '17-november-2026-cabinet-thailand-dual-use-export-licences-flood-tax-relief-data-centres-one-map', date: '2026-11-18', topics: ['litigation', 'tax', 'immigration'], title: "What the 17 November 2026 Cabinet Means for Exporters, Flood-Hit Businesses, Data Centre Developers and Landholders in Thailand" },
    { slug: '10-november-2026-cabinet-data-centre-developers-durian-exporters-steel-pipe-makers-importers-thailand', date: '2026-11-11', topics: ['corporate', 'litigation', 'tax', 'immigration'], title: "What the 10 November 2026 Cabinet Means for Data Centre Developers, Durian Exporters and Steel Pipe Makers and Importers in Thailand" },
    { slug: 'what-the-3-november-2026-cabinet-means-for-ev-sellers-employers-franchisors-thailand', date: '2026-11-04', topics: ['corporate', 'tax', 'ip', 'immigration'], title: "What the 3 November 2026 Cabinet Means for EV and Hybrid Car Sellers, Employers, Franchisors and Data Exporters in Thailand" },
    { slug: 'what-the-27-october-2026-cabinet-means-for-solar-installers-power-equipment-suppliers-and-contractors-in-thailand', date: '2026-10-28', topics: ['corporate', 'tax'], title: "What the 27 October 2026 Cabinet Means for Solar Installers, Power Equipment Suppliers and Infrastructure Contractors in Thailand" },
    { slug: 'what-pharmaceutical-companies-should-know-about-thailands-proposed-civil-servant-drug-reimbursement-reform', date: '2026-10-22', topics: ['corporate', 'ip'], title: "What Pharmaceutical Companies Should Know About Thailand's Proposed Civil Servant Drug Reimbursement Reform" },
    { slug: 'what-the-20-october-2026-cabinet-means-for-flood-hit-businesses-ev-importers-and-pak-chong-landowners-in-thailand', date: '2026-10-22', topics: ['corporate', 'tax'], title: "What the 20 October 2026 Cabinet Means for Flood-Hit Businesses, EV Importers and Pak Chong Landowners in Thailand" },
    { slug: 'what-the-14-october-2026-cabinet-means-for-employers-steel-importers-government-suppliers-and-landowners-in-thailand', date: '2026-10-20', topics: ['employment', 'corporate', 'litigation'], title: "What the 14 October 2026 Cabinet Means for Employers, Steel Importers, Government Suppliers and Landowners in Thailand" },
    { slug: 'bangkok-1991-to-bangkok-2026-what-the-imf-world-bank-annual-meetings-should-deliver-for-thailand-and-asean', date: '2026-10-07', topics: ['banking', 'realestate', 'pdpa'], title: "Bangkok 1991 to Bangkok 2026: What the IMF–World Bank Annual Meetings Should Deliver for Thailand and ASEAN" },
    { slug: 'what-the-6-october-2026-cabinet-means-for-trade-fair-exhibitors-eec-investors-rail-operators-and-financial-institutions', date: '2026-10-07', topics: ['tax', 'litigation', 'corporate'], title: "What the 6 October 2026 Cabinet Means for Trade Fair Exhibitors, EEC Investors, Rail Operators and Financial Institutions in Thailand" },
    { slug: 'what-the-29-september-2026-cabinet-means-for-solar-and-battery-importers-online-businesses-and-investors-in-thailand', date: '2026-09-30', topics: ['corporate', 'tax', 'ip', 'litigation'], title: "What the 29 September 2026 Cabinet Means for Solar and Battery Importers, Online Businesses and Investors in Thailand" },
    { slug: 'thai-cabinet-confirms-that-state-subsidies-are-administrative-permissions-not-contracts-decisions-of-22-september-2026', date: '2026-09-23', topics: ['tax', 'corporate', 'employment', 'ip'], title: "Thai Cabinet Confirms That State Subsidies Are Administrative Permissions, Not Contracts: Decisions of 22 September 2026" },
    { slug: 'what-the-15-september-cabinet-means-for-investors-energy-companies-and-traders-in-thailand', date: '2026-09-15', topics: ['realestate', 'corporate', 'tax', 'banking'], title: "What the 15 September Cabinet Means for Investors, Energy Companies, and Traders in Thailand" },
    { slug: 'what-the-8-september-cabinet-means-for-companies-investors-and-employers-in-thailand', date: '2026-09-09', topics: ['corporate', 'banking', 'immigration', 'litigation'], title: "What the 8 September Cabinet Means for Companies, Investors, and Employers in Thailand" },
    { slug: 'thailand-ends-the-60-day-visa-exemption-30-days-tourism-only-from-15-september-2026', date: '2026-09-02', topics: ['immigration', 'employment'], title: "Thailand Ends the 60-Day Visa Exemption: 30 Days, Tourism Only, From 15 September 2026" },
    { slug: 'cabinet-meeting-of-1-september-2026-key-measures-affecting-business-in-thailand', date: '2026-09-02', topics: ['boi', 'realestate', 'corporate'], title: "Cabinet Meeting of 1 September 2026: Key Measures Affecting Business in Thailand" },
    { slug: 'thailand-brings-its-deportation-law-to-life-new-regulation-effective-28-august-2026', date: '2026-08-28', topics: ['immigration'], title: "Thailand Brings Its Deportation Law to Life: New Regulation Effective 28 August 2026" },
    { slug: 'what-the-25-august-cabinet-means-for-business-in-thailand', date: '2026-08-25', topics: ['corporate', 'boi'], title: "What the 25 August Cabinet Means for Business in Thailand" },
    { slug: 'what-the-18-august-cabinet-means-for-foreign-investors-employers-and-cross-border-businesses-in-thailand', date: '2026-08-20', topics: ['corporate', 'litigation', 'employment'], title: "What the 18 August Cabinet Means for Foreign Investors, Employers, and Cross-Border Businesses in Thailand" },
    { slug: 'thailands-ip-development-plan-20262027-the-distance-between-intention-and-instrument', date: '2026-08-13', topics: ['ip'], title: "Thailand's IP Development Plan 2026–2027: The Distance Between Intention and Instrument" },
    { slug: 'thailands-digital-compliance-trail-how-tdac-tm30-and-90-day-reporting-now-connect', date: '2026-08-13', topics: ['immigration', 'boi'], title: "Thailand's Digital Compliance Trail: How TDAC, TM.30 and 90-Day Reporting Now Connect" },
    { slug: 'new-bank-statement-requirements-from-1-august-2026', date: '2026-08-13', topics: ['corporate', 'boi', 'banking'], title: "New Bank Statement Requirements From 1 August 2026" },
    { slug: 'what-the-11-august-cabinet-means-for-foreign-investors-in-house-counsel-and-financial-services-firms-in-thailand', date: '2026-08-12', topics: ['corporate', 'boi', 'banking'], title: "What the 11 August Cabinet Means for Foreign Investors, In-House Counsel, and Financial-Services Firms in Thailand" },
    { slug: 'boi-promotion-for-software-and-platform-businesses-in-thailand', date: '2026-08-11', topics: ['boi', 'corporate'], title: "BOI Promotion for Software and Platform Businesses in Thailand" },
    { slug: 'what-the-5-august-cabinet-means-for-data-centre-investors-companies-and-cross-border-employers-in-thailand', date: '2026-08-06', topics: ['corporate', 'pdpa'], title: "What the 5 August Cabinet Means for Data-Centre Investors, Companies, and Cross-Border Employers in Thailand" },
    { slug: 'clinic-advertising-in-thailand-approval-comes-first', date: '2026-08-03', topics: ['corporate'], title: "Clinic Advertising in Thailand: Approval Comes First" },
    { slug: 'what-the-27-july-cabinet-means-for-taxpayers-digital-economy-investors-and-exporters-in-thailand', date: '2026-07-30', topics: ['corporate', 'pdpa', 'boi'], title: "What the 27 July Cabinet Means for Taxpayers, Digital-Economy Investors, and Exporters in Thailand" },
    { slug: 'hire-purchase-in-thailand-repossess-by-the-rules-or-not-at-all', date: '2026-07-24', topics: ['litigation'], title: "Hire-Purchase in Thailand: Repossess by the Rules, or Not at All" },
    { slug: 'sale-and-purchase-disputes-characterise-the-contract-or-lose-at-the-threshold', date: '2026-07-24', topics: ['litigation'], title: "Sale and Purchase Disputes: Characterise the Contract, or Lose at the Threshold" },
    { slug: 'in-a-thai-land-dispute-the-title-deed-decides-the-case-before-it-starts', date: '2026-07-24', topics: ['litigation'], title: "In a Thai Land Dispute, the Title Deed Decides the Case Before It Starts" },
    { slug: 'winning-a-thai-arbitration-is-only-half-the-job-how-to-enforce-and-protect-your-award', date: '2026-07-24', topics: ['litigation'], title: "Winning a Thai Arbitration Is Only Half the Job: How to Enforce, and Protect, Your Award" },
    { slug: 'what-the-21-july-cabinet-means-for-taxpayers-landowners-and-china-facing-businesses-in-thailand', date: '2026-07-22', topics: ['corporate', 'tax', 'immigration', 'ip', 'boi'], title: "What the 21 July Cabinet Means for Taxpayers, Landowners, and China-Facing Businesses in Thailand" },
    { slug: 'what-the-14-july-cabinet-means-for-employers-of-migrant-workers-and-foreign-investors-in-thailand', date: '2026-07-15', topics: ['immigration', 'corporate', 'ip'], title: "What the 14 July Cabinet Means for Employers of Migrant Workers and Foreign Investors in Thailand" },
    { slug: 'what-the-7-july-cabinet-means-for-contractors-and-foreign-investors-in-thailand-standfirst', date: '2026-07-09', topics: ['corporate', 'litigation', 'banking'], title: "What the 7 July Cabinet Means for Contractors and Foreign Investors in Thailand Standfirst" },
    { slug: 'using-ai-and-software-in-thailand-your-legal-rights-and-obligations', date: '2026-07-06', topics: ['pdpa', 'ip'], title: "Using AI and Software in Thailand: Your Legal Rights and Obligations" },
    { slug: 'what-the-30-june-cabinet-means-for-property-buyers-landowners-and-employers-in-thailand', date: '2026-07-01', topics: ['corporate', 'ip', 'litigation', 'tax', 'immigration'], title: "What the 30 June Cabinet Means for Property Buyers, Landowners, and Employers in Thailand." },
    { slug: 'what-the-23-june-cabinet-means-for-foreign-employers-importers-and-sellers-in-thailand', date: '2026-06-24', topics: ['corporate', 'employment', 'tax'], title: "What the 23 June Cabinet Means for Foreign Employers, Importers, and Sellers in Thailand" },
    { slug: 'the-thailand-privilege-visa-in-2026-membership-tiers-costs-and-how-it-compares', date: '2026-06-24', topics: ['immigration'], title: "The Thailand Privilege Visa in 2026: Membership Tiers, Costs, and How It Compares" },
    { slug: 'patent-protection-in-thailand-what-businesses-need-to-know', date: '2026-06-22', topics: ['ip'], title: "Patent Protection in Thailand: What Businesses Need to Know" },
    { slug: 'registering-a-trademark-in-thailand-what-businesses-need-to-know', date: '2026-06-22', topics: ['ip'], title: "Registering a Trademark in Thailand: What Businesses Need to Know" },
    { slug: 'thailands-long-term-resident-ltr-visa-after-the-2025-reforms-who-now-qualifies', date: '2026-06-22', topics: ['employment', 'immigration', 'boi'], title: "Thailand's Long-Term Resident (LTR) Visa After the 2025 Reforms: Who Now Qualifies" },
    { slug: 'what-the-16-june-cabinet-means-for-manufacturers-sellers-and-multinational-tax-teams-in-thailand', date: '2026-06-17', topics: ['tax', 'corporate', 'litigation'], title: "What the 16 June Cabinet Means for Manufacturers, Sellers, and Multinational Tax Teams in Thailand" },
    { slug: 'the-compliance-map-for-health-and-fitness-businesses-in-thailand', date: '2026-06-16', topics: ['corporate', 'pdpa', 'employment', 'boi'], title: "The Compliance Map for Health and Fitness Businesses in Thailand" },
    { slug: 'what-the-10-june-cabinet-means-for-traders-concession-holders-and-commercial-tenants-in-thailand', date: '2026-06-14', topics: ['realestate', 'corporate'], title: "What the 10 June Cabinet Means for Traders, Concession Holders, and Commercial Tenants in Thailand" },
    { slug: 'thailands-nominee-crackdown-a-shared-crime-and-a-rule-of-law-that-must-cut-both-ways', date: '2026-06-10', topics: ['corporate', 'boi', 'realestate', 'litigation'], title: "Thailand's Nominee Crackdown: A Shared Crime, and a Rule of Law That Must Cut Both Ways" },
    { slug: 'thailands-1-july-compliance-wall-three-obligations-land-on-the-same-day-two-more-follow', date: '2026-06-07', topics: ['corporate', 'immigration', 'employment'], title: "Thailand's 1 July Compliance Wall: Three Obligations Land on the Same Day, Two More Follow" },
    { slug: 'what-the-2-june-cabinet-means-for-state-suppliers-traders-and-employers-in-thailand', date: '2026-06-03', topics: ['corporate', 'employment', 'pdpa', 'realestate'], title: "What the 2 June Cabinet Means for State Suppliers, Traders, and Employers in Thailand" },
    { slug: 'what-the-26-may-cabinet-means-for-donors-employers-and-investors-in-thailand', date: '2026-05-28', topics: ['tax', 'employment', 'boi'], title: "What the 26 May Cabinet Means for Donors, Employers, and Investors in Thailand" },
    { slug: 'nine-changes-that-have-reshaped-how-thailand-taxes-your-business-in-2026', date: '2026-05-27', topics: ['tax', 'corporate'], title: "Nine Changes That Have Reshaped How Thailand Taxes Your Business in 2026" },
    { slug: 'thailand-approves-major-overhaul-of-visa-exemption-and-visa-on-arrival-regime', date: '2026-05-22', topics: ['immigration'], title: "Thailand Approves Major Overhaul of Visa Exemption and Visa on Arrival Regime" },
    { slug: 'what-the-19-may-cabinet-means-for-manufacturers-employers-and-exporters', date: '2026-05-20', topics: ['corporate', 'employment', 'immigration'], title: "What the 19 May Cabinet Means for Manufacturers, Employers, and Exporters" },
    { slug: 'eu-adopts-visa-cascade-for-thailand-schengen-multi-entry-visas-of-up-to-five-years-for-eligible-thai-citizens', date: '2026-05-18', topics: ['corporate', 'immigration'], title: "EU Adopts Visa Cascade for Thailand: Schengen Multi-Entry Visas of Up to Five Years for Eligible Thai Citizens" },
    { slug: 'what-influencers-can-and-cannot-promote-in-thailand', date: '2026-05-17', topics: ['litigation'], title: "What Influencers Can and Cannot Promote in Thailand" },
    { slug: 'two-legal-questions-shaping-foreign-investment-in-thailands-automotive-sector-in-2026', date: '2026-05-17', topics: ['corporate', 'boi', 'immigration', 'employment'], title: "Two Legal Questions Shaping Foreign Investment in Thailand's Automotive Sector in 2026" },
    { slug: 'trademark-registration-in-thailand-what-foreign-companies-need-to-know', date: '2026-05-17', topics: ['ip'], title: "Trademark Registration in Thailand: What Foreign Companies Need to Know" },
    { slug: 'five-cabinet-decisions-that-may-affect-your-thailand-operations', date: '2026-05-17', topics: ['boi', 'corporate'], title: "Five Cabinet Decisions That May Affect Your Thailand Operations" },
    { slug: 'vat-and-customs-duties-in-thailand', date: '2026-04-28', topics: ['tax'], title: "VAT and Customs Duties in Thailand" },
    { slug: 'thailand-foreign-business-act-a-practical-guide-for-foreign-investors', date: '2026-04-26', topics: ['corporate', 'boi'], title: "Thailand Foreign Business Act: A Practical Guide for Foreign Investors" },
    { slug: 'boi-promotion-for-foreign-investors-incentives-eligibility-application', date: '2024-08-20', topics: ['corporate', 'tax', 'boi'], title: "BOI Promotion for Foreign Investors: Incentives, Eligibility & Application" },
    { slug: 'thailand-ltr-visa-a-complete-guide-for-foreign-professionals', date: '2024-03-01', topics: ['immigration', 'boi'], title: "Thailand LTR Visa: A Complete Guide for Foreign Professionals" },
]

/** The article on the firm's live site. */
export function liveUrl(a: LiveArticle, locale: LocaleKey) {
    return `https://dejudomlaw.com/${locale}/insight/${a.slug}`
}

/** The title and the language it is written in. */
export function liveTitle(a: LiveArticle, locale: LocaleKey): { text: string; lang?: 'en' } {
    const own = locale === 'en' ? a.title : a[locale]
    return own ? { text: own } : { text: a.title, lang: 'en' }
}

// Thai uses the Buddhist calendar, e.g. 26 พฤศจิกายน 2569
const DATE_LOCALE: Record<LocaleKey, string> = { en: 'en-GB', th: 'th-TH-u-ca-buddhist', cn: 'zh-CN' }

function format(a: LiveArticle, locale: LocaleKey, options: Intl.DateTimeFormatOptions) {
    return new Intl.DateTimeFormat(DATE_LOCALE[locale], { ...options, timeZone: 'UTC' }).format(new Date(`${a.date}T00:00:00Z`))
}

/** e.g. 26 November 2026 */
export const liveDate = (a: LiveArticle, locale: LocaleKey) => format(a, locale, { day: 'numeric', month: 'long', year: 'numeric' })

/** e.g. November, พฤศจิกายน, 11月 */
export const liveMonth = (a: LiveArticle, locale: LocaleKey) => format(a, locale, { month: locale === 'cn' ? 'numeric' : 'long' })

/** e.g. 26 November */
export const liveDay = (a: LiveArticle, locale: LocaleKey) => format(a, locale, { day: 'numeric', month: 'long' })

/** The year as the visitor's calendar counts it: 2026, 2569, 2026年. */
export function liveYear(a: LiveArticle, locale: LocaleKey) {
    const year = Number(a.date.slice(0, 4))
    return locale === 'th' ? String(year + 543) : locale === 'cn' ? `${year}年` : String(year)
}
