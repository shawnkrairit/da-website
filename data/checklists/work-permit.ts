import type { BiChecklist, BiItem } from './bilingual'

/**
 * A work permit for a foreign employee of a Thai company, filed in Bangkok, on form บต.25: a first permit under
 * section 59 of the Emergency Decree on Foreigners' Working Management B.E. 2560, a renewal under section 67.
 * Researched 2 December 2026 and checked line by line the same day by an adversarial review against the sources
 * below (docs/internal/checklist-research-work-permit.md, checklist-review-work-permit.md). Thai text governs.
 *
 * Sources:
 * - FORM: the list printed in form บต.25, section 4, annexed to the Department of Employment's announcement on forms
 *   and documents of 30 September 2563 (Royal Gazette vol. 137, special 246 ง), as amended in 2565 and 2567. Binding.
 * - DOE: the Department's own checklist for บต.25 (first application and renewal), scan of 17 November 2020,
 *   doe.go.th pool_file 63703. It asks for more than the form.
 * - MANUAL: the Department's guidance manual on sections 59 and 60, August 2564 (guidance, not law).
 * - MR: Ministerial Regulation on applying for work permits B.E. 2563, clauses 5 and 20.
 * - CRIT: ระเบียบกรมการจัดหางานว่าด้วยหลักเกณฑ์การพิจารณาอนุญาตให้คนต่างด้าวทำงาน พ.ศ. 2568.
 * - WP46: form บต.46 and its note.
 */
const medical: BiItem = {
    id: 'medical',
    title: { en: 'Medical certificate', th: 'ใบรับรองแพทย์' },
    details: {
        en: [
            'From a medical practitioner licensed under the law on the medical profession, certifying that the employee is not of unsound mind or mentally infirm and has none of the diseases listed in the ministerial regulation under section 64/1.',
            "The Department's checklist says: not more than 1 month, or as the doctor specifies.",
        ],
        th: [
            'ใบรับรองของผู้ประกอบวิชาชีพเวชกรรมตามกฎหมายว่าด้วยวิชาชีพเวชกรรม รับรองว่าไม่เป็นบุคคลวิกลจริตหรือมีจิตฟั่นเฟือนไม่สมประกอบ และไม่เป็นโรคตามที่กำหนดไว้ในกฎกระทรวงซึ่งออกตามความในมาตรา 64/1',
            'รายการของกรมการจัดหางานระบุว่า ไม่เกิน 1 เดือน หรือตามที่แพทย์ระบุ',
        ],
    },
    src: 'FORM 4.6; DOE first 6, renewal 6',
}
const licence: BiItem = {
    id: 'licence',
    title: { en: 'Professional licence (only where the law requires one)', th: 'ใบอนุญาตประกอบวิชาชีพ (เฉพาะงานที่กฎหมายกำหนด)' },
    details: {
        en: ['A copy, only where the law requires a licence or certification for the work.'],
        th: ['สำเนา เฉพาะกรณีที่กฎหมายกำหนดให้งานนั้นต้องได้รับอนุญาตหรือการรับรองให้ประกอบวิชาชีพ'],
    },
    src: 'FORM 4.4; DOE first 5, renewal 5',
}
const employeePoa: BiItem = {
    id: 'poa-employee',
    title: { en: "Employee's power of attorney (if someone files for them)", th: 'หนังสือมอบอำนาจจากลูกจ้าง (กรณีไม่ได้ยื่นด้วยตนเอง)' },
    details: { en: ['With a 10-baht duty stamp.'], th: ['ติดอากรแสตมป์ 10 บาท'] },
    src: 'DOE first 7, renewal 8',
}
const wp46: BiItem = {
    id: 'wp46',
    title: { en: 'Employment certificate (form บต.46)', th: 'หนังสือรับรองการจ้าง (แบบ บต.46)' },
    details: {
        en: [
            'Completed in full, giving the reason for not hiring a Thai national, and signed by a person with authority to bind the employer or a person authorised to act for them.',
            "The form asks for the company's paid-up capital (or money brought in from abroad), last year's income and tax, the numbers of Thai and foreign employees, and the employee's wage, benefits, education and experience.",
        ],
        th: [
            'กรอกข้อมูลครบถ้วน ระบุเหตุผลที่ไม่จ้างบุคคลสัญชาติไทย และลงนามโดยผู้มีอำนาจลงชื่อผูกพันสถานประกอบการ หรือผู้ได้รับมอบอำนาจให้ทำการแทน',
            'แบบนี้ขอข้อมูลทุนจดทะเบียนที่ชำระแล้ว (หรือเงินที่นำเข้ามาจากต่างประเทศ) รายได้และภาษีปีที่ผ่านมา จำนวนลูกจ้างคนไทยและคนต่างด้าว และค่าจ้าง สวัสดิการ การศึกษา และประสบการณ์ของลูกจ้าง',
        ],
    },
    src: 'FORM 4.5; DOE first 2, renewal 3; WP46 note and fields',
}
const company: BiItem = {
    id: 'company',
    title: { en: 'Company certificate and shareholder list', th: 'หนังสือรับรองการจดทะเบียนนิติบุคคลและบัญชีรายชื่อผู้ถือหุ้น' },
    details: {
        en: [
            'Copies, each issued no more than 6 months before.',
            "For an alien juristic person, the Department's checklist asks for a copy of its Foreign Business Licence and evidence of money brought in from abroad to spend in Thailand.",
        ],
        th: [
            'สำเนา ออกให้ไม่เกิน 6 เดือน',
            'กรณีนิติบุคคลต่างด้าว รายการของกรมการจัดหางานระบุให้ใช้สำเนาใบอนุญาตประกอบธุรกิจของคนต่างด้าว พร้อมหลักฐานการนำเงินจากต่างประเทศเข้ามาใช้จ่ายในประเทศไทย',
        ],
    },
    src: 'DOE first 1.1, renewal 1.1; MANUAL ch.4; FORM 4.9 (form needs only one of shareholder list, corporate tax return or social security form)',
}
const signatory: BiItem = {
    id: 'signatory',
    title: { en: "ID of the employer's signatory", th: 'บัตรประจำตัวของผู้มีอำนาจลงนามของนายจ้าง' },
    details: {
        en: [
            'A copy of the Thai ID card of a Thai authorised signatory, or of the work permit of a foreign signatory.',
            "If a foreign signatory does not work in Thailand and has no work permit, the power of attorney appointing a director or another person to sign in their place must be certified by a notary public and a Thai embassy (the Department's 2021 manual says embassy or consulate).",
        ],
        th: [
            'สำเนาบัตรประจำตัวประชาชนของผู้มีอำนาจลงนามที่เป็นคนไทย หรือสำเนาใบอนุญาตทำงานของผู้มีอำนาจลงนามที่เป็นคนต่างด้าว',
            'หากผู้มีอำนาจลงนามเป็นคนต่างด้าวที่ไม่ได้ทำงานในประเทศไทยและไม่มีใบอนุญาตทำงาน ต้องให้ Notary Public และสถานทูตไทยรับรองการมอบอำนาจให้กรรมการหรือบุคคลใดบุคคลหนึ่งลงนามแทน (คู่มือของกรม พ.ศ. 2564 ระบุสถานทูตไทยหรือสถานกงสุลไทย)',
        ],
    },
    src: 'DOE first 8, renewal 9; MANUAL ch.4',
}
const applicationForm: BiItem = {
    id: 'form',
    info: true,
    title: { en: 'Application form (บต.25)', th: 'แบบคำขอ (บต.25)' },
    details: { en: ['Signed by the employee as the applicant.'], th: ['ลงลายมือชื่อโดยคนต่างด้าวผู้ยื่นคำขอ'] },
    src: 'DOE first 1, renewal 1; FORM signature line',
}

export const WORK_PERMIT: BiChecklist = {
    key: 'work-permit',
    title: 'Work permit',
    source: { url: 'https://www.doe.go.th/prd/download/download_by_pool_file/63703', asOf: '2020-11-17', checked: '2026-12-02' },
    general: [
        { en: "Forms are completed in Thai. A document in another language needs a Thai translation certified as correct; for a first application the Department's checklist says by a licence holder or a government agency.", th: 'กรอกแบบเป็นภาษาไทย เอกสารที่เป็นภาษาต่างประเทศให้จัดทำคำแปลเป็นภาษาไทยและรับรองความถูกต้อง สำหรับการขอครั้งแรก รายการของกรมการจัดหางานระบุให้รับรองความถูกต้องโดยผู้มีใบอนุญาต/หน่วยราชการ' },
        { en: "Every copy is signed to certify it: the employer's by its authorised signatory, with the company seal if it has one, or by its attorney; the employee's by the employee or the employee's attorney.", th: 'สำเนาเอกสารทุกฉบับต้องลงลายมือชื่อรับรอง เอกสารของนายจ้างให้ผู้มีอำนาจลงนามผูกพันลงลายมือชื่อและประทับตราบริษัท (ถ้ามี) หรือผู้รับมอบอำนาจ เอกสารของคนต่างด้าวให้คนต่างด้าวลงลายมือชื่อ หรือผู้รับมอบอำนาจ' },
        { en: 'If a document is missing or incorrect, the officer asks for it and may set a deadline; if it is not supplied in time, the application is treated as abandoned.', th: 'หากเอกสารหรือหลักฐานไม่ถูกต้องหรือไม่ครบถ้วน เจ้าหน้าที่จะแจ้งให้แก้ไขหรือยื่นเพิ่มเติม และอาจกำหนดระยะเวลา หากไม่ดำเนินการภายในระยะเวลาที่กำหนด ถือว่าไม่ประสงค์จะดำเนินการต่อ และนายทะเบียนจะจำหน่ายเรื่อง' },
    ],
    categories: [
        {
            key: 'first',
            name: { en: 'First work permit', th: 'ขอใบอนุญาตทำงานครั้งแรก', cn: '首次申请工作许可' },
            groups: [
                {
                    id: 'employee',
                    title: { en: 'From the employee', th: 'เอกสารของลูกจ้างต่างชาติ' },
                    note: { en: 'Also for a new permit after the previous one has lapsed.', th: 'ใช้กับกรณีที่ใบอนุญาตเดิมขาดต่ออายุจึงต้องขอใหม่ด้วย' },
                    items: [
                        applicationForm,
                        {
                            id: 'passport',
                            title: { en: 'Passport', th: 'หนังสือเดินทาง' },
                            details: {
                                en: ['A copy, with the original.', 'Or a copy of a document used in place of a passport, or copies of the Alien Registration Book and the Certificate of Residence.'],
                                th: ['สำเนา พร้อมฉบับจริง', 'หรือสำเนาเอกสารใช้แทนหนังสือเดินทาง หรือสำเนาใบสำคัญประจำตัวคนต่างด้าวและสำเนาใบสำคัญถิ่นที่อยู่'],
                            },
                            src: 'FORM 4.1; DOE first 3',
                        },
                        {
                            id: 'entry',
                            title: { en: 'Visa and entry stamp', th: 'วีซ่าและตราประทับการเดินทางเข้า' },
                            details: {
                                en: ['A copy of the permission to enter Thailand.', 'Section 59 covers a foreigner who has residence in Thailand, or who was permitted to enter temporarily other than as a tourist or transit passenger.'],
                                th: ['สำเนาหลักฐานการอนุญาตให้เข้ามาในราชอาณาจักร', 'มาตรา 59 ใช้กับคนต่างด้าวที่มีถิ่นที่อยู่ในราชอาณาจักร หรือได้รับอนุญาตให้เข้ามาในราชอาณาจักรเป็นการชั่วคราว โดยมิใช่ได้รับอนุญาตให้เข้ามาในฐานะนักท่องเที่ยวหรือผู้เดินทางผ่าน'],
                            },
                            src: 'FORM 4.2; DOE qualification 1 (DECREE s.59)',
                        },
                        {
                            id: 'photos',
                            title: { en: 'Photographs', th: 'รูปถ่าย' },
                            details: {
                                en: ['Three photos, 3 × 4 cm, taken within the last 6 months, facing the front, without a hat or glasses.'],
                                th: ['ขนาด 3 x 4 เซนติเมตร จำนวน 3 รูป ถ่ายไม่เกิน 6 เดือน หน้าตรง ไม่สวมหมวก ไม่สวมแว่นตา'],
                            },
                            src: 'FORM 4.7; DOE first 1',
                        },
                        {
                            id: 'qualification',
                            title: { en: 'Education or experience', th: 'วุฒิการศึกษาหรือประสบการณ์' },
                            details: {
                                en: [
                                    'One of these: a copy of a qualification issued by the institution; a letter from a former employer stating the work and how long it lasted; or a letter from the new employer certifying that the employee has the knowledge and experience for the job.',
                                    "The Department's checklist also accepts its own education and work-experience certificate form, signed by the employee, the employer and two witnesses.",
                                ],
                                th: [
                                    'อย่างใดอย่างหนึ่ง: สำเนาเอกสารแสดงคุณวุฒิการศึกษาที่ออกโดยสถานศึกษา หนังสือรับรองของนายจ้างเดิมที่ระบุลักษณะงานและระยะเวลาการทำงาน หรือหนังสือรับรองของนายจ้างใหม่ว่ามีความรู้และประสบการณ์เหมาะสมกับงาน',
                                    'รายการของกรมการจัดหางานระบุว่าอาจกรอกข้อมูลตามแบบที่กำหนดแทน (แบบหนังสือรับรองวุฒิการศึกษาและประสบการณ์การทำงาน) ซึ่งลงนามโดยผู้ยื่นคำขอ นายจ้าง และพยาน 2 คน',
                                ],
                            },
                            src: 'FORM 4.3; DOE first 4 and its form',
                        },
                        licence,
                        medical,
                        employeePoa,
                    ],
                },
                {
                    id: 'employer',
                    title: { en: 'From the employer', th: 'เอกสารของนายจ้าง' },
                    items: [
                        wp46,
                        company,
                        {
                            id: 'vat',
                            title: { en: "VAT registration (ภ.พ.01, as the Department's checklist names it)", th: 'ทะเบียนภาษีมูลค่าเพิ่ม (ภ.พ.01 ตามรายการของกรมการจัดหางาน)' },
                            details: {
                                en: ['A copy showing the type of business, and the ภ.พ.09 if the type of business has changed or been added to.'],
                                th: ['สำเนาที่ระบุประเภทกิจการ และ ภ.พ.09 หากมีการเปลี่ยนหรือเพิ่มประเภทกิจการ'],
                            },
                            src: 'DOE first 1.2',
                        },
                        {
                            id: 'licences',
                            title: { en: 'Business licences (if the business needs one)', th: 'ใบอนุญาตประกอบกิจการ (ถ้ากิจการต้องได้รับอนุญาต)' },
                            details: {
                                en: ['Copies of licences under other laws, such as a factory or hotel licence.'],
                                th: ['สำเนาใบอนุญาตตามกฎหมายอื่น เช่น ใบอนุญาตประกอบกิจการโรงงานหรือโรงแรม'],
                            },
                            src: 'DOE first 1.3',
                        },
                        {
                            id: 'finance',
                            title: { en: 'Financial records to show', th: 'เอกสารทางการเงินที่ต้องแสดง' },
                            details: {
                                en: ['Proof of social security payment (1 month), the latest financial statements, and VAT returns (ภ.พ.30) for 3 months.', "The Department's checklist says they are returned after checking."],
                                th: ['หลักฐานการจ่ายเงินประกันสังคม (1 เดือน) สำเนางบการเงินปีล่าสุด และ ภ.พ.30 (3 เดือน)', 'รายการของกรมการจัดหางานระบุว่าเมื่อตรวจสอบแล้วส่งคืน'],
                            },
                            src: 'DOE first 1.4',
                        },
                        {
                            id: 'criteria',
                            title: { en: 'Evidence for another criterion (if it applies)', th: 'หลักฐานตามหลักเกณฑ์อื่น (ถ้ามี)' },
                            details: {
                                en: ["The Department's 2025 criteria look for paid-up capital of at least 2 million baht for each permit, or half that where the employee is lawfully married to, and lives with, a Thai national. Where the company relies on another criterion instead, copies of the documents that show it."],
                                th: ['หลักเกณฑ์ของกรมการจัดหางาน พ.ศ. 2568 กำหนดทุนจดทะเบียนที่ชำระแล้วไม่น้อยกว่า 2 ล้านบาทต่อใบอนุญาตหนึ่งใบ หรือครึ่งหนึ่งกรณีคนต่างด้าวมีคู่สมรสเป็นคนไทยซึ่งจดทะเบียนสมรสโดยถูกต้องตามกฎหมายและอยู่กินร่วมกัน หากใช้หลักเกณฑ์อื่นแทน ให้ยื่นสำเนาเอกสารตามหลักเกณฑ์นั้น'],
                            },
                            src: 'CRIT (Thai juristic person); MANUAL ch.4 (medium)',
                        },
                        signatory,
                        {
                            id: 'poa-employer',
                            title: { en: "Employer's power of attorney", th: 'หนังสือมอบอำนาจจากนายจ้าง' },
                            details: {
                                en: ["With a 10-baht duty stamp. The Department's checklist lists it; its 2021 manual asks for it where the employer authorises someone else to sign or amend the documents."],
                                th: ['ติดอากรแสตมป์ 10 บาท รายการของกรมการจัดหางานระบุไว้ คู่มือของกรม พ.ศ. 2564 ระบุว่าใช้ในกรณีนายจ้างมอบอำนาจให้บุคคลอื่นลงนาม เปลี่ยนแปลง หรือแก้ไขข้อความในเอกสาร'],
                            },
                            src: 'DOE first 8; MANUAL ch.4',
                        },
                    ],
                },
            ],
        },
        {
            key: 'renewal',
            name: { en: 'Renewal', th: 'ต่ออายุใบอนุญาตทำงาน', cn: '续签工作许可' },
            groups: [
                {
                    id: 'employee',
                    title: { en: 'From the employee', th: 'เอกสารของลูกจ้างต่างชาติ' },
                    note: { en: 'Apply before the current permit expires.', th: 'ต้องยื่นคำขอต่ออายุก่อนใบอนุญาตทำงานสิ้นอายุ' },
                    items: [
                        applicationForm,
                        {
                            id: 'permit',
                            title: { en: 'Current work permit', th: 'ใบอนุญาตทำงาน' },
                            details: { en: ['The original, with a copy.'], th: ['ฉบับจริง พร้อมสำเนา'] },
                            src: 'FORM 4.8; DOE renewal 2',
                        },
                        {
                            id: 'passport',
                            title: { en: 'Passport with the renewed visa, or Certificate of Residence and Alien Registration Book', th: 'หนังสือเดินทางที่ต่ออายุวีซ่าใหม่แล้ว หรือใบสำคัญถิ่นที่อยู่และใบสำคัญประจำตัวคนต่างด้าว' },
                            details: { en: ['The original, with a copy.'], th: ['ฉบับจริง พร้อมสำเนา'] },
                            src: 'DOE renewal 4',
                        },
                        licence,
                        medical,
                        {
                            id: 'conditions',
                            title: { en: "Documents the permit's conditions ask for (if any)", th: 'เอกสารตามเงื่อนไขที่กำหนดในใบอนุญาตทำงาน (ถ้ามี)' },
                            src: 'DOE renewal 7',
                        },
                        {
                            id: 'tax',
                            title: { en: "The employee's personal income tax return", th: 'แบบแสดงรายการภาษีเงินได้บุคคลธรรมดาของคนต่างด้าว' },
                            details: {
                                en: ["A copy of the latest ภ.ง.ด.90 or ภ.ง.ด.91. The Department's checklist lists it with the employer's documents."],
                                th: ['สำเนา ภ.ง.ด.90 หรือ 91 ปีล่าสุด รายการของกรมการจัดหางานระบุไว้ในเอกสารของนายจ้าง'],
                            },
                            src: 'DOE renewal employer 1.2',
                        },
                        employeePoa,
                    ],
                },
                {
                    id: 'employer',
                    title: { en: 'From the employer', th: 'เอกสารของนายจ้าง' },
                    items: [
                        wp46,
                        company,
                        {
                            id: 'finance',
                            title: { en: 'Financial records to show', th: 'เอกสารทางการเงินที่ต้องแสดง' },
                            details: {
                                en: ['The latest financial statements and VAT returns (ภ.พ.30) for 3 months.', "The Department's checklist says they are returned after checking."],
                                th: ['สำเนางบการเงินปีล่าสุด และ ภ.พ.30 (3 เดือน)', 'รายการของกรมการจัดหางานระบุว่าเมื่อตรวจสอบแล้วส่งคืน'],
                            },
                            src: 'DOE renewal employer 1.2',
                        },
                        signatory,
                    ],
                },
            ],
        },
    ],
}
