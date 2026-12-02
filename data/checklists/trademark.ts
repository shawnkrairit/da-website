import type { BiChecklist } from './bilingual'

/**
 * A national trademark or service mark application at the Department of Intellectual Property (DIP), filed through
 * the firm as agent. Researched 2 December 2026 and checked line by line the same day by an adversarial review against
 * the sources below (docs/internal/checklist-research-trademark.md, checklist-review-trademark.md). Thai text governs.
 *
 * Sources:
 * - ACT: Trademark Act B.E. 2534 as amended (Office of the Council of State, version in force from 25 October 2023),
 *   ss.7 para.2 (6), (7) and para.3, 9, 12, 28, 28 bis, 51/1.
 * - REG: กฎกระทรวง (พ.ศ. 2535) as amended by ฉบับที่ 5 (พ.ศ. 2560), DIP consolidation, clauses 2–8, 11, 11 bis, 12,
 *   12 bis, 12 ter, 12 quater, 14.
 * - FORM: form ก.01 under the DIP announcement on forms of 10 January 2025, in force 1 February 2025.
 * - PRIO: DIP announcement on priority under s.28 of 31 August 2017.
 * - GUIDE: DIP citizen's guide to trademark registration (PDF of 26 September 2024).
 * - MANUAL: DIP examination manual 2565 (guidance, not law).
 */
export const TRADEMARK: BiChecklist = {
    key: 'trademark',
    title: 'Trademark registration',
    source: { url: 'https://www.ipthailand.go.th/wp-content/uploads/2026/05/1.TM_CitizenGuide.pdf', asOf: '2024-09-26', checked: '2026-12-02' },
    general: [
        { en: 'The application is completed in Thai. A document in another language needs a Thai translation, with the translator certifying that it is correct.', th: 'กรอกคำขอเป็นภาษาไทย เอกสารที่เป็นภาษาต่างประเทศต้องมีคำแปลเป็นภาษาไทย โดยมีคำรับรองของผู้แปลว่าเป็นคำแปลที่ถูกต้อง' },
        { en: 'Copies are certified as correct by the applicant.', th: 'สำเนาเอกสารต้องรับรองความถูกต้องโดยผู้ขอ' },
        { en: 'The registrar may ask for more documents or explanations, or order foreign-language documents to be translated into Thai. Not complying without good reason is treated as abandoning the application.', th: 'นายทะเบียนอาจเรียกให้ชี้แจงหรือส่งเอกสารหรือหลักฐานเพิ่มเติม หรือสั่งให้แปลเอกสารที่เป็นภาษาต่างประเทศเป็นภาษาไทย หากไม่ปฏิบัติตามโดยไม่มีเหตุอันสมควร ให้ถือว่าละทิ้งคำขอจดทะเบียน' },
        { en: 'This list covers trademarks and service marks. Certification and collective marks need more: rules for use of the mark, or a list of users and evidence of their relationship.', th: 'รายการนี้ใช้กับเครื่องหมายการค้าและเครื่องหมายบริการ เครื่องหมายรับรองและเครื่องหมายร่วมต้องมีเอกสารเพิ่มเติม ได้แก่ ข้อบังคับการใช้เครื่องหมาย หรือรายชื่อผู้ใช้และหลักฐานความสัมพันธ์' },
    ],
    categories: [
        {
            key: 'application',
            name: { en: 'Trademark application', th: 'คำขอจดทะเบียนเครื่องหมายการค้า', cn: '商标注册申请' },
            groups: [
                {
                    id: 'mark',
                    title: { en: 'The mark', th: 'เครื่องหมาย' },
                    items: [
                        { id: 'image', title: { en: 'The mark itself', th: 'รูปเครื่องหมาย' }, details: { en: ['A clear image of the mark as it is to be registered. The form has a 5 × 5 cm box for it.', 'Changing the mark in an important way after filing needs a new application.'], th: ['ภาพเครื่องหมายที่ชัดเจน ตามที่จะขอจดทะเบียน แบบคำขอมีช่องขนาด 5 x 5 เซนติเมตร', 'หากต้องการแก้ไขเปลี่ยนแปลงเครื่องหมายในสาระสำคัญหลังยื่นคำขอแล้ว ต้องยื่นคำขอจดทะเบียนใหม่'] }, src: 'REG cl.11, cl.14; FORM 4.1' },
                        { id: 'reading', info: true, title: { en: 'Reading and meaning of foreign words (if it applies)', th: 'คำอ่านและคำแปล (ถ้ามี)' }, details: { en: ['For any foreign-language letters or words in the mark: how they are read, written in Thai, and their meaning in Thai, unless they are not something that can be translated. For Chinese: the reading in both Mandarin and Teochew, and the meaning. The applicant certifies that the reading and meaning are correct.'], th: ['กรณีเครื่องหมายมีอักษรหรือข้อความภาษาต่างประเทศ: คำอ่านและคำแปลเป็นภาษาไทย เว้นแต่ข้อความนั้นมิใช่กรณีที่จะจัดทำคำแปลได้ กรณีเป็นภาษาจีน ให้ระบุคำอ่านสำเนียงจีนกลางและจีนแต้จิ๋ว และคำแปล โดยผู้ขอรับรองว่าคำอ่านและคำแปลถูกต้อง'] }, src: 'REG cl.12; FORM 5' },
                        { id: 'colours', info: true, title: { en: 'Colour combination (if it applies)', th: 'กลุ่มของสี (ถ้ามี)' }, details: { en: ['For a mark that is a combination of two or more colours: which colours it is made of, and how each is arranged.'], th: ['กรณีเครื่องหมายที่เป็นกลุ่มของสี (สีตั้งแต่ 2 สีขึ้นไป): ประกอบด้วยสีใด และแต่ละสีจัดวางอยู่ในลักษณะใด'] }, src: 'REG cl.11 para.2; FORM 7' },
                        { id: 'shape-sound', title: { en: 'Shape or sound marks (if it applies)', th: 'เครื่องหมายรูปร่างหรือเสียง (ถ้ามี)' }, details: { en: ["A shape: an image showing all the essential features of the shape, with the front view in the form's image box and other views if any. A written description is optional.", 'A sound: a clear description of the sound, and a clear recording of it.'], th: ['รูปร่างหรือรูปทรงของวัตถุ: ภาพที่แสดงรูปร่างหรือรูปทรงของวัตถุอันเป็นสาระสำคัญทั้งหมด โดยแสดงภาพด้านหน้าในช่องภาพเครื่องหมาย ส่วนภาพด้านอื่น ๆ (ถ้ามี) และจะบรรยายรูปร่างหรือรูปทรงด้วยก็ได้', 'เสียง: คำบรรยายเสียงที่ชัดเจน และสิ่งบันทึกเสียงที่ชัดเจน'] }, src: 'REG cl.11 para.3, cl.11 bis; FORM 4.2, 8' },
                        { id: 'consent', title: { en: "Consent to use another person's signature or picture (if it applies)", th: 'หนังสืออนุญาตให้ใช้ลายมือชื่อหรือภาพของบุคคลอื่น (ถ้ามี)' }, details: { en: ["Written consent of the person whose signature or picture it is (the original), with a copy of the consenting person's government-issued ID. For the picture of a person who has died: the consent of that person's ascendants, descendants and spouse, if any."], th: ['หนังสืออนุญาตของเจ้าของลายมือชื่อหรือของบุคคลในภาพ ฉบับจริง พร้อมสำเนาบัตรประจำตัวที่ทางราชการออกให้ของผู้ให้ความยินยอม กรณีภาพของบุคคลที่ตายแล้ว ต้องได้รับอนุญาตจากบุพการี ผู้สืบสันดาน และคู่สมรสของบุคคลนั้น ถ้ามี'] }, src: 'ACT s.7 para.2(6),(7); FORM 12; GUIDE items 8–9' },
                        { id: 'use', info: true, title: { en: 'Use of the mark before filing', th: 'การใช้เครื่องหมายก่อนยื่นคำขอ' }, details: { en: ['Whether the mark has been used, or others allowed to use it, by sale, distribution or advertising before filing: the form asks this. Evidence that the mark has become distinctive through that use may be filed with the application.'], th: ['ได้ใช้หรืออนุญาตให้ผู้อื่นใช้เครื่องหมายโดยการจำหน่าย เผยแพร่ หรือโฆษณา ก่อนยื่นคำขอหรือไม่ (แบบคำขอถามข้อนี้) เอกสารหลักฐานการนำสืบลักษณะบ่งเฉพาะที่เกิดจากการใช้ดังกล่าว ยื่นพร้อมคำขอได้'] }, src: 'FORM 9, 12; ACT s.7 para.3' },
                    ],
                },
                {
                    id: 'goods',
                    title: { en: 'Goods and services', th: 'สินค้าและบริการ' },
                    items: [
                        { id: 'list', title: { en: 'List of goods and services', th: 'รายการสินค้าหรือบริการ' }, details: { en: ['Each item of goods or services stated clearly, grouped by class under the Ministry of Commerce notice on classes of goods and services in force when the application is filed. One application may cover one class or several.', 'Goods or services cannot be added after filing: adding them needs a new application.'], th: ['ระบุรายการสินค้าหรือบริการที่ประสงค์จะขอรับความคุ้มครองแต่ละอย่างโดยชัดแจ้ง แยกตามจำพวกตามประกาศกระทรวงพาณิชย์ เรื่อง การกำหนดจำพวกสินค้าและบริการ ที่ใช้บังคับในวันยื่นคำขอ คำขอเดียวจะระบุสินค้าจำพวกเดียวหรือหลายจำพวกก็ได้', 'หากต้องการเพิ่มเติมรายการสินค้าหรือบริการหลังยื่นคำขอแล้ว ต้องยื่นคำขอจดทะเบียนใหม่'] }, src: 'ACT s.9; REG cl.12 quater, cl.14' },
                    ],
                },
                {
                    id: 'applicant',
                    title: { en: 'The applicant', th: 'ผู้ขอจดทะเบียน' },
                    items: [
                        { id: 'details', info: true, title: { en: "The applicant's details", th: 'ข้อมูลผู้ขอ' }, details: { en: ['Name, address, nationality, occupation, phone number, email, and ID, company registration or tax number.'], th: ['ชื่อ ที่อยู่ สัญชาติ อาชีพ โทรศัพท์ อีเมล และเลขประจำตัวประชาชน เลขทะเบียนนิติบุคคล หรือเลขประจำตัวผู้เสียภาษีอากร'] }, src: 'FORM 1' },
                        { id: 'declaration', info: true, title: { en: 'Ownership and truth of the facts', th: 'การรับรองความเป็นเจ้าของและข้อเท็จจริง' }, details: { en: ['The application declares that the applicant is the owner of the mark or lawfully entitled to it, and that all the facts given are true.'], th: ['คำขอระบุว่าผู้ขอเป็นเจ้าของหรือเป็นผู้มีสิทธิโดยชอบด้วยกฎหมาย และข้อเท็จจริงทั้งปวงที่ให้ไว้ถูกต้อง'] }, src: 'FORM 13' },
                        { id: 'individual', title: { en: 'An individual: ID', th: 'บุคคลธรรมดา: บัตรประจำตัว' }, details: { en: ["A copy of a national ID card or other government-issued ID card, an alien certificate (DIP's guide asks for proof of an address in Thailand with it), or a passport."], th: ['สำเนาบัตรประจำตัวประชาชนหรือบัตรประจำตัวอื่นที่ทางราชการออกให้ สำเนาใบสำคัญประจำตัวคนต่างด้าว (คู่มือสำหรับประชาชนของกรมฯ ระบุให้แนบหลักฐานแสดงที่อยู่ในประเทศไทยด้วย) หรือสำเนาหนังสือเดินทาง'] }, src: 'REG cl.3(1); GUIDE item 3' },
                        { id: 'company', title: { en: 'A company: company certificate', th: 'นิติบุคคล: หนังสือรับรองนิติบุคคล' }, details: { en: ["A current company certificate issued by the competent authority no more than 6 months before the application is filed. The regulation and the form accept a copy; DIP's citizen's guide lists the original.", 'A company formed under foreign law need not file one if its power of attorney, certified abroad as below, also carries a statement certifying that it is a juristic person under foreign law.'], th: ['หนังสือรับรองนิติบุคคลฉบับปัจจุบันที่ผู้มีอำนาจตามกฎหมายออกให้ไม่เกิน 6 เดือนก่อนวันยื่นคำขอ กฎกระทรวงและแบบคำขอให้ใช้สำเนาได้ ส่วนคู่มือสำหรับประชาชนของกรมฯ ระบุฉบับจริง', 'นิติบุคคลที่จัดตั้งตามกฎหมายต่างประเทศไม่ต้องส่งหนังสือรับรองนิติบุคคล หากหนังสือมอบอำนาจที่ได้รับการรับรองในต่างประเทศตามข้างล่างนี้ มีข้อความรับรองการเป็นนิติบุคคลในต่างประเทศไว้ด้วยแล้ว'] }, src: 'REG cl.3(2), cl.5; FORM 12; GUIDE item 2' },
                    ],
                },
                {
                    id: 'agent',
                    title: { en: 'Filing through us', th: 'การยื่นผ่านตัวแทน' },
                    items: [
                        { id: 'poa', title: { en: 'Power of attorney', th: 'หนังสือมอบอำนาจ' }, details: { en: ['Appointing us to act for the applicant, with the date it is made, and signed by all those needed to sign for the applicant (for a company, as its company certificate shows).', 'Signed outside Thailand: certified in the country where it is signed, either (a) for the signature only, by an authorised officer of the Thai embassy or consulate in that country, or (b) for the signature or the appointment, by the head of a Ministry of Commerce office in that country, a notary public, or a person whom local law designates as authorised to witness documents.', 'Signed in Thailand by someone who does not reside in Thailand: a copy of their passport or temporary residence certificate, or other evidence, showing they were in Thailand when they signed.', "DIP's citizen's guide asks for a 30-baht duty stamp for each attorney."], th: ['แต่งตั้งตัวแทน ระบุวัน เดือน ปี ที่มอบอำนาจ และลงลายมือชื่อผู้มอบอำนาจให้ครบตามอำนาจ (กรณีนิติบุคคล ตามที่ระบุในหนังสือรับรองนิติบุคคล)', 'กรณีตั้งตัวแทนหรือมอบอำนาจในต่างประเทศ: ต้องมีการรับรองในประเทศที่มีการตั้งตัวแทนหรือมอบอำนาจ โดย (1) กรณีรับรองลายมือชื่อเพียงอย่างเดียว ให้เจ้าหน้าที่ผู้มีอำนาจของสถานทูตไทยหรือสถานกงสุลไทยซึ่งประจำอยู่ ณ ประเทศนั้นเป็นผู้รับรอง หรือ (2) กรณีรับรองลายมือชื่อหรือรับรองการตั้งตัวแทนหรือมอบอำนาจ ให้หัวหน้าสำนักงานสังกัดกระทรวงพาณิชย์ซึ่งประจำอยู่ ณ ประเทศนั้น โนตารีปับลิก หรือบุคคลซึ่งกฎหมายแห่งท้องถิ่นระบุให้เป็นผู้มีอำนาจเป็นพยานในเอกสาร เป็นผู้รับรอง', 'กรณีตั้งตัวแทนหรือมอบอำนาจในประเทศไทย โดยผู้มอบอำนาจมิได้มีถิ่นที่อยู่ในประเทศไทย: ภาพถ่ายหนังสือเดินทาง หรือภาพถ่ายหนังสือรับรองถิ่นที่อยู่ชั่วคราว หรือหลักฐานอื่นที่แสดงว่าในขณะมอบอำนาจ ผู้นั้นได้เข้ามาในประเทศไทยจริง', 'คู่มือสำหรับประชาชนของกรมฯ ระบุให้ติดอากรแสตมป์ 30 บาทต่อตัวแทนหรือผู้รับมอบอำนาจ 1 คน'] }, src: 'REG cl.4, cl.5; GUIDE items 4; MANUAL 2565 §1.3' },
                    ],
                },
                {
                    id: 'priority',
                    title: { en: 'Claiming priority', th: 'การขอถือวันยื่นคำขอนอกราชอาณาจักร' },
                    note: { en: 'Only if the Thai application is filed within 6 months of the date the mark was first filed abroad, and you ask for that first filing date to count as the Thai filing date. The applicant must also meet one of the conditions in section 28, for example nationality of a country that is party to a trademark convention to which Thailand is also party.', th: 'เฉพาะกรณีที่ยื่นคำขอในราชอาณาจักรภายในหกเดือนนับแต่วันที่ได้ยื่นคำขอนอกราชอาณาจักรเป็นครั้งแรก และขอให้ถือวันที่ยื่นครั้งแรกนั้นเป็นวันยื่นคำขอในราชอาณาจักร โดยผู้ขอต้องมีคุณสมบัติอย่างใดอย่างหนึ่งตามมาตรา 28 เช่น มีสัญชาติของประเทศที่เป็นภาคีแห่งอนุสัญญาหรือความตกลงระหว่างประเทศเกี่ยวกับการคุ้มครองเครื่องหมายการค้าซึ่งประเทศไทยเป็นภาคีอยู่ด้วย' },
                    items: [
                        { id: 'first', title: { en: 'Copy of the first application', th: 'สำเนาคำขอที่ยื่นนอกราชอาณาจักรครั้งแรก' }, details: { en: ['Certified as a true copy by the trademark office where it was filed.'], th: ['ซึ่งมีการรับรองสำเนาถูกต้องโดยผู้มีอำนาจหน้าที่ที่รับจดทะเบียนในประเทศนั้น'] }, src: 'ACT s.28; PRIO 2.1' },
                        { id: 'statement', title: { en: "Applicant's statement about the first application", th: 'หนังสือรับรองของผู้ขอจดทะเบียน' }, details: { en: ['Certifying that the first application has never been refused, withdrawn or abandoned. If it was, and the mark was filed again in that country within the 6 months, a further statement under section 28, third paragraph, is needed.'], th: ['รับรองว่าคำขอที่ยื่นนอกราชอาณาจักรครั้งแรกยังไม่เคยถูกปฏิเสธ หรือถูกถอนคืนหรือละทิ้งคำขอมาก่อน หากเคยถูกปฏิเสธ ถอนคืน หรือละทิ้ง และได้ยื่นคำขอซ้ำในประเทศนั้นภายในหกเดือน ต้องมีหนังสือรับรองเพิ่มเติมตามมาตรา 28 วรรคสาม'] }, src: 'PRIO 2.2; ACT s.28 para.3' },
                        { id: 'eligibility', title: { en: 'Proof of eligibility (if it applies)', th: 'หลักฐานแสดงคุณสมบัติ (ถ้ามี)' }, details: { en: ['Needed for some of the section 28 conditions. If documents are not ready, DIP can allow up to 60 days; if they are not filed in time, the application continues without priority.'], th: ['สำหรับคุณสมบัติบางประการตามมาตรา 28 หากยังไม่พร้อม กรมฯ อาจผ่อนผันได้ไม่เกิน 60 วัน หากไม่ยื่นภายในกำหนด ถือว่าผู้ขอไม่ประสงค์จะขอใช้สิทธิตามมาตรา 28'] }, src: 'PRIO 2.3–2.5, 3 (medium on the 60-day start)' },
                    ],
                },
                {
                    id: 'other',
                    title: { en: 'Less common cases', th: 'กรณีอื่น' },
                    items: [
                        { id: 'fair', title: { en: 'Priority from a trade fair (if it applies)', th: 'การขอถือวันที่นำสินค้าออกแสดงในงานแสดงสินค้า (ถ้ามี)' }, details: { en: ['Evidence that the goods were shown at the fair, a certificate of the fair from the Thai government or the organising state body, a certified copy of any first foreign application, and Thai translations.'], th: ['หลักฐานการนำสินค้าออกแสดงในงาน หนังสือรับรองงานแสดงสินค้าจากรัฐบาลไทยหรือหน่วยงานของรัฐผู้จัดงาน สำเนาคำขอที่ยื่นนอกราชอาณาจักรครั้งแรกที่รับรองแล้ว (ถ้ามี) และคำแปลภาษาไทย'] }, src: 'ACT s.28 bis; REG cl.12 bis, 12 ter' },
                        { id: 'transfer', title: { en: 'Consent of earlier owners (if it applies)', th: 'หนังสือยินยอมของผู้โอนหรือผู้รับโอน (ถ้ามี)' }, details: { en: ['Where the applicant files a mark similar to one it has assigned or received, consent from every transferor, transferee or heir concerned.'], th: ['กรณีผู้ขอยื่นจดทะเบียนเครื่องหมายที่คล้ายกับเครื่องหมายที่ได้โอนหรือรับโอนมา ต้องมีหนังสือยินยอมของผู้โอน ผู้รับโอน หรือทายาททุกราย'] }, src: 'ACT s.51/1; GUIDE item 13; FORM 12' },
                    ],
                },
            ],
        },
    ],
}
