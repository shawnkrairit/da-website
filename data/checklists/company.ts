import type { BiChecklist } from './bilingual'

/**
 * Registering a Thai private limited company with the Department of Business Development (DBD), memorandum and
 * company on the same day (Biz Regist annex row 9). Researched 2 December 2026 and checked line by line the same day by
 * an adversarial review against the sources below (docs/internal/checklist-research-company.md, checklist-review-company.md).
 * Thai text governs.
 *
 * Sources:
 * - WALKIN: DBD home-page notice, paper (walk-in) registration of partnerships and companies ends 1 พ.ย. 2569.
 * - BIZ: ระเบียบ…ผ่านระบบจดทะเบียนนิติบุคคลดิจิทัล (DBD Biz Regist) พ.ศ. 2567, annex row 9, ข้อ 5, 7 (as replaced by
 *   ฉบับที่ 2 พ.ศ. 2568), 23–25 and 31.
 * - REG: ระเบียบ…ว่าด้วยการจดทะเบียนห้างหุ้นส่วนและบริษัท พ.ศ. 2561, ข้อ 20, 22, 25–26.
 * - GUIDE: DBD guide การจดทะเบียนหนังสือบริคณห์สนธิและจัดตั้งบริษัทจำกัด (ภายในวันเดียว), file of 6 October 2026;
 *   memorandum guide of July 2025 (promoters).
 * - O2/2569, O1/2567, O4/2568: orders of the Central Partnership and Company Registration Office.
 * - CCC: Civil and Commercial Code ss.1096, 1097, 1099, 1100, 1108, 1110, 1111, 1117.
 */
const HAVE_READY = { en: 'Have these ready: we ask for them once we have agreed to act for you.', th: 'เตรียมข้อมูลเหล่านี้ไว้ เราจะขอเมื่อตกลงรับดำเนินการให้แล้ว' }

export const COMPANY: BiChecklist = {
    key: 'company',
    title: 'Company set-up',
    source: { url: 'https://www.dbd.go.th/storage/law/230fe6c7-e674-41a4-bc20-ddb51511226c.pdf', asOf: '2024-06-06', checked: '2026-12-02' },
    general: [
        { en: 'From 1 November 2026 (1 พ.ย. 2569) the Department of Business Development no longer accepts paper (walk-in) registration applications; companies are registered through DBD Biz Regist.', th: 'ตั้งแต่วันที่ 1 พฤศจิกายน 2569 กรมพัฒนาธุรกิจการค้ายุติการให้บริการจดทะเบียนห้างหุ้นส่วนและบริษัทจำกัดแบบ Walk In (ยื่นกระดาษ) ทุกประเภทคำขอ โดยให้ยื่นจดทะเบียนผ่านระบบ DBD Biz Regist' },
        { en: "Every applicant and person concerned signs the registration Consent Form: electronically, after verifying their identity (DBD e-Service, ThaID, NDID, Krungthai Paotang, or in person at a registration office), or by hand on a printed copy.", th: 'ผู้ขอจดทะเบียนและผู้เกี่ยวข้องทุกคนลงลายมือชื่อในแบบคำรับรองการจดทะเบียน (Consent Form) โดยลงลายมือชื่ออิเล็กทรอนิกส์หลังพิสูจน์และยืนยันตัวตน (DBD e-Service, ThaID, NDID, เป๋าตัง หรือที่สำนักงานทะเบียน) หรือลงลายมือชื่อในแบบที่พิมพ์ออกมา' },
        { en: 'Each file sent is signed as a true copy by at least one applicant or by the person the document belongs to.', th: 'เอกสารประกอบที่แนบต้องลงลายมือชื่อรับรองความถูกต้องโดยผู้ขอจดทะเบียนอย่างน้อยหนึ่งคน หรือเจ้าของเอกสาร' },
        { en: 'A supporting document in a foreign language needs a Thai translation, certified as correct by the translator as the law on administrative procedure requires.', th: 'เอกสารประกอบคำขอจดทะเบียนที่เป็นภาษาต่างประเทศ ให้จัดทำคำแปลเป็นภาษาไทยและให้ผู้แปลรับรองความถูกต้องของคำแปลตามกฎหมายว่าด้วยวิธีปฏิบัติราชการทางปกครอง' },
    ],
    categories: [
        {
            key: 'company',
            name: { en: 'Private limited company', th: 'บริษัทจำกัด', cn: '私人有限公司' },
            groups: [
                {
                    id: 'about',
                    title: { en: 'About the company', th: 'ข้อมูลบริษัท' },
                    note: HAVE_READY,
                    items: [
                        { id: 'name', info: true, title: { en: 'Company name', th: 'ชื่อบริษัท' }, details: { en: ['Reserved online with the Department, in Thai and English. The company must be registered within 30 days of the reservation.'], th: ['จองชื่อทางออนไลน์กับกรมพัฒนาธุรกิจการค้า ทั้งภาษาไทยและภาษาอังกฤษ ต้องจดทะเบียนภายในสามสิบวันนับแต่วันที่จองชื่อได้'] }, src: 'GUIDE A1; REG ข้อ 25–26' },
                        { id: 'office', info: true, title: { en: 'Head office', th: 'ที่ตั้งสำนักงานแห่งใหญ่' }, details: { en: ['The head-office address with its house-registration code, any branches, an email address, a phone number of the company or a director, and any website used for the business.'], th: ['ที่ตั้งสำนักงานแห่งใหญ่และสาขา (ถ้ามี) พร้อมเลขรหัสประจำบ้าน อีเมล หมายเลขโทรศัพท์ของบริษัทหรือกรรมการ และชื่อหรือที่อยู่เว็บไซต์ (URL) (ถ้ามี)'] }, src: 'GUIDE A2' },
                        { id: 'objects', info: true, title: { en: 'Business objects', th: 'วัตถุที่ประสงค์' }, details: { en: ['What the company will do.'], th: ['กิจการที่บริษัทจะประกอบ'] }, src: 'GUIDE A3' },
                        { id: 'capital', info: true, title: { en: 'Registered capital', th: 'ทุนจดทะเบียน' }, details: { en: ['The amount, divided into shares of equal value of at least 5 baht each, and how much of each share is paid up; shares paid in money must be paid at least 25% of their value.'], th: ['จำนวนทุน แบ่งเป็นหุ้นมีมูลค่าเท่า ๆ กัน หุ้นละไม่ต่ำกว่า 5 บาท และจำนวนเงินที่เรียกชำระแล้ว โดยหุ้นที่ชำระเป็นเงินต้องเรียกชำระไม่น้อยกว่าร้อยละ 25 ของมูลค่าหุ้น'] }, src: 'GUIDE A4, A9; CCC ss.1096, 1110, 1117' },
                        { id: 'auditor', info: true, title: { en: 'Auditor', th: 'ผู้สอบบัญชี' }, details: { en: ["The name and registration number of a licensed auditor, and the auditor's fee."], th: ['ชื่อและเลขทะเบียนของผู้สอบบัญชีรับอนุญาต และค่าตอบแทน'] }, src: 'GUIDE A12' },
                    ],
                },
                {
                    id: 'people',
                    title: { en: 'The people', th: 'บุคคลที่เกี่ยวข้อง' },
                    note: HAVE_READY,
                    items: [
                        { id: 'promoters', info: true, title: { en: 'Promoters', th: 'ผู้เริ่มก่อการ' }, details: { en: ['At least 2 individuals (a company cannot be a promoter), aged 12 or over, each subscribing at least 1 share: name, address, age, phone number, ID card number (for a foreigner, a passport or other identity document number), occupation and number of shares subscribed.'], th: ['อย่างน้อย 2 คน ต้องเป็นบุคคลธรรมดา อายุตั้งแต่ 12 ปีขึ้นไป และจองซื้อหุ้นอย่างน้อยคนละ 1 หุ้น: ชื่อ ที่อยู่ อายุ หมายเลขโทรศัพท์ เลขที่บัตรประชาชน หรือบัตรอื่น ๆ (กรณีเป็นชาวต่างชาติ) อาชีพ และจำนวนหุ้นที่จองซื้อ'] }, src: 'GUIDE A5; memorandum guide; CCC ss.1097, 1100' },
                        { id: 'witnesses', info: true, title: { en: 'Two witnesses', th: 'พยาน 2 คน' }, details: { en: ['Name, address, age, phone number and ID card number (for a foreigner, another identity document number).'], th: ['ชื่อ ที่อยู่ อายุ หมายเลขโทรศัพท์ เลขที่บัตรประชาชน หรือบัตรอื่น ๆ (กรณีเป็นชาวต่างชาติ)'] }, src: 'GUIDE A6; CCC s.1099' },
                        { id: 'directors', info: true, title: { en: 'Directors', th: 'กรรมการ' }, details: { en: ['Name, address, age, nationality, occupation, phone number and ID card number (for a foreigner, a passport or other identity document number); the names or number of directors who can sign for the company, and whether a company seal is used.'], th: ['ชื่อ ที่อยู่ อายุ สัญชาติ อาชีพ หมายเลขโทรศัพท์ เลขที่บัตรประชาชน หรือบัตรอื่น ๆ (กรณีเป็นชาวต่างชาติ) รายชื่อหรือจำนวนกรรมการที่มีอำนาจลงชื่อแทนบริษัท และดวงตราสำคัญ (ถ้ามี)'] }, src: 'GUIDE A10, A11, A14; CCC s.1111(5)' },
                        { id: 'shareholders', info: true, title: { en: 'Shareholders', th: 'ผู้ถือหุ้น' }, details: { en: ['Name, address, nationality, occupation, ID card number (for a foreigner, a passport or other identity document number; for a company shareholder, its registration number) and number of shares.'], th: ['ชื่อ ที่อยู่ สัญชาติ อาชีพ เลขที่บัตรประชาชน หรือบัตรอื่น ๆ (กรณีเป็นชาวต่างชาติ) และจำนวนหุ้นของผู้ถือหุ้นแต่ละคน'] }, src: 'GUIDE A13' },
                    ],
                },
                {
                    id: 'documents',
                    title: { en: 'Documents', th: 'เอกสาร' },
                    items: [
                        { id: 'foreign-ids', title: { en: 'Identity document of each non-Thai promoter and director', th: 'บัตรประจำตัวของผู้เริ่มก่อการและกรรมการที่ไม่มีสัญชาติไทย' }, details: { en: ['A copy of an unexpired identity document such as a passport, only for those who have not registered and verified their identity in DBD Biz Regist.'], th: ['สำเนาบัตรประจำตัวที่ยังไม่หมดอายุ เฉพาะกรณีที่ยังไม่ได้ลงทะเบียนสมัครสมาชิกและพิสูจน์ยืนยันตัวตนในระบบ'] }, src: 'BIZ row 9(12); REG ข้อ 22' },
                        { id: 'minutes', title: { en: 'Minutes of the statutory meeting', th: 'รายงานการประชุมจัดตั้งบริษัท' }, details: { en: ['A copy, certified by a director. The meeting approves the articles (if any), the promoters\' contracts and expenses, and any shares paid other than in money, and elects the first directors and auditor.'], th: ['สำเนา ที่กรรมการรับรอง ที่ประชุมพิจารณาข้อบังคับ (ถ้ามี) สัญญาและค่าใช้จ่ายของผู้เริ่มก่อการ หุ้นที่ชำระด้วยสิ่งอื่นนอกจากตัวเงิน (ถ้ามี) และเลือกตั้งกรรมการและผู้สอบบัญชีชุดแรก'] }, src: 'BIZ row 9(5); CCC ss.1108, 1111' },
                        { id: 'articles', title: { en: 'Articles of association (if any)', th: 'ข้อบังคับ (ถ้ามี)' }, details: { en: ['A copy, with 200 baht stamp duty.'], th: ['สำเนา ชำระอากรแสตมป์ 200 บาท'] }, src: 'BIZ row 9(6)' },
                        { id: 'receipts', title: { en: 'Share payment receipts', th: 'ใบสำคัญรับชำระเงินค่าหุ้น' }, details: { en: ['Issued by the company to each shareholder.'], th: ['ที่บริษัทออกให้แก่ผู้ถือหุ้นแต่ละราย'] }, src: 'BIZ row 9(8)' },
                        { id: 'premises', title: { en: 'Consent to use the head office (if it applies)', th: 'หนังสือยินยอมให้ใช้สถานที่ (ถ้ามี)' }, details: { en: ['If the registrar finds that 5 or more registered partnerships or companies already use the same head-office address: consent from the person entitled to let the premises be used as the head office, and a copy of the evidence of the right to use it.'], th: ['กรณีที่ตั้งสำนักงานแห่งใหญ่เป็นสถานที่เดียวกันกับห้างหุ้นส่วนหรือบริษัทจำกัดที่จดทะเบียนไว้แล้วตั้งแต่ 5 ราย: หนังสือยินยอมของผู้มีสิทธิให้ใช้สถานที่ตั้งสำนักงานแห่งใหญ่ และสำเนาเอกสารหลักฐานแสดงสิทธิการใช้ที่ตั้งดังกล่าว'] }, src: 'O4/2568 ข้อ 2' },
                        { id: 'approval', title: { en: 'Consent, approval or licence from the authority concerned (if it applies)', th: 'หลักฐานการให้ความเห็นชอบ/อนุมัติ/อนุญาตจากหน่วยงานที่เกี่ยวข้อง (ถ้ามี)' }, details: { en: ['Only for a company whose business or name is controlled by a special law.'], th: ['เฉพาะบริษัทที่ประกอบธุรกิจหรือใช้ชื่อนิติบุคคลที่มีกฎหมายพิเศษควบคุม'] }, src: 'BIZ row 9(11)' },
                    ],
                },
                {
                    id: 'foreign',
                    title: { en: 'Foreign shareholding under 50%, or a foreign signing director', th: 'กรณีมีคนต่างด้าวร่วมลงทุนหรือเป็นกรรมการผู้มีอำนาจลงนาม' },
                    note: { en: 'Where foreigners hold shares amounting to less than 50% of the registered capital, or where no foreigner holds shares but a foreigner is a director who signs, or co-signs, for the company.', th: 'กรณีผู้ถือหุ้นที่เป็นคนต่างด้าวถือหุ้นรวมกันไม่ถึงร้อยละ 50 ของทุนจดทะเบียน หรือกรณีไม่มีคนต่างด้าวเป็นผู้ถือหุ้น แต่คนต่างด้าวเป็นกรรมการผู้มีอำนาจลงนามหรือร่วมลงนามผูกพันบริษัท' },
                    items: [
                        { id: 'explanation', title: { en: 'Investment explanation form', th: 'หนังสือชี้แจงการลงทุน' }, details: { en: ['On the form attached to Central Registrar Order 2/2569, signed by the applicants.'], th: ['ตามแบบแนบท้ายคำสั่งสำนักงานทะเบียนหุ้นส่วนบริษัทกลาง ที่ 2/2569 ลงลายมือชื่อโดยผู้ขอจดทะเบียน'] }, src: 'O2/2569 ข้อ 3' },
                        { id: 'thai-statements', title: { en: "Thai shareholders' bank statements", th: 'รายการเดินบัญชีของผู้ถือหุ้นสัญชาติไทย' }, details: { en: ['For each Thai shareholder, from the account used to pay for the shares: a statement issued by the bank, going back 3 months from the date of payment, showing a withdrawal or transfer that corresponds with the amount and date paid.'], th: ['ของบัญชีที่ผู้ถือหุ้นสัญชาติไทยแต่ละคนใช้ชำระค่าหุ้น ที่ธนาคารออกให้ ย้อนหลัง 3 เดือนนับแต่วันชำระเงินค่าหุ้น ซึ่งต้องปรากฏรายการถอนหรือโอนเงินสอดคล้องกับจำนวนเงินและวันที่ชำระ'] }, src: 'O2/2569 ข้อ 3(1)' },
                        { id: 'director-statement', title: { en: 'Bank statement of the director who received the share money', th: 'รายการเดินบัญชีของกรรมการผู้รับเงินค่าหุ้น' }, details: { en: ["Issued by the bank, showing money received that corresponds with the amount and date of every shareholder's payment.", 'If the director pays for their own shares from that same account, also a statement of it going back 3 months from the date the share money was received.'], th: ['ที่ธนาคารออกให้ แสดงการรับเงินที่สอดคล้องกับจำนวนเงินและวันที่ชำระของผู้ถือหุ้นทุกราย', 'กรณีกรรมการชำระค่าหุ้นของตนเองจากบัญชีเดียวกันนั้น ให้ส่งรายการเดินบัญชีที่ธนาคารออกให้ ย้อนหลัง 3 เดือนนับแต่วันรับชำระเงินค่าหุ้นด้วย'] }, src: 'O2/2569 ข้อ 3(2)' },
                    ],
                },
                {
                    id: 'capital',
                    title: { en: 'Capital over 5 million baht', th: 'ทุนจดทะเบียนเกิน 5 ล้านบาท' },
                    note: { en: 'Only if the registered capital is more than 5 million baht.', th: 'เฉพาะกรณีทุนจดทะเบียนเกิน 5 ล้านบาท' },
                    items: [
                        { id: 'bank', title: { en: 'Bank evidence of the share money', th: 'หลักฐานจากธนาคาร' }, details: { en: ["A bank document showing that a director received the share money, with the director's confirmation that it is share money.", "If these cannot be sent with the application because all directors are foreigners or the company is promoted by an investment-promotion body such as the BOI or IEAT: a letter explaining why, then within 15 days of registration a bank document showing the company received the share money, with the company's confirmation. If it is not sent, the registrar notes this on the company's certificate."], th: ['เอกสารจากธนาคารแสดงว่ากรรมการได้รับเงินค่าหุ้น พร้อมหนังสือยืนยันของกรรมการว่าเป็นเงินค่าหุ้น', 'กรณีไม่สามารถส่งเอกสารข้างต้นพร้อมคำขอได้ เนื่องจากกรรมการทุกคนเป็นชาวต่างชาติ หรือได้รับการส่งเสริมการลงทุน เช่น BOI หรือ กนอ.: หนังสือชี้แจงเหตุ และภายใน 15 วันนับแต่วันที่นายทะเบียนมีคำสั่งรับจดทะเบียน ให้ส่งเอกสารหลักฐานที่ธนาคารออกให้แสดงว่าบริษัทได้รับเงินค่าหุ้นตามจำนวนที่ชำระไว้แล้ว พร้อมหนังสือยืนยันจากบริษัท หากไม่ส่ง นายทะเบียนจะหมายเหตุไว้ในหนังสือรับรอง'] }, src: 'O1/2567 ข้อ 2.1, ข้อ 5' },
                        { id: 'property', title: { en: 'Shares paid with property (if it applies)', th: 'กรณีชำระค่าหุ้นด้วยทรัพย์สิน (ถ้ามี)' }, details: { en: ["The owner's confirmation that the property will be transferred, with its details, and a copy of the document of title for registered property."], th: ['หนังสือยืนยันของผู้เป็นเจ้าของกรรมสิทธิ์ว่าจะโอนทรัพย์สิน พร้อมแสดงรายละเอียด และสำเนาเอกสารแสดงกรรมสิทธิ์กรณีเป็นทรัพย์สินมีทะเบียน'] }, src: 'O1/2567 ข้อ 2.2' },
                    ],
                },
            ],
        },
    ],
}
