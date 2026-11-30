import type { LocaleKey } from './practices'

/**
 * The Dej-Udom Library: Prof. Dej-Udom Krairit's books, published by the founder at dejudomlibrary.com (a shelf of
 * e-books kept on AnyFlip). The site itself is the link to give; single books open on AnyFlip.
 */
export const LIBRARY_URL = 'https://www.dejudomlibrary.com/home'
export const LIBRARY_NAME = 'Dej-Udom Library'

/**
 * The works on the Founder page that are in the library, by the title on their spine, each matched by cover, edition
 * and page count (30 November 2026). The other works are not linked one by one.
 */
const BOOKS: Record<string, string> = {
    'E-book พระราชบัญญัติสิทธิบัตร พ.ศ. ๒๕๒๒': 'onul',
    'E-book พระราชบัญญัติเครื่องหมายการค้า พ.ศ. ๒๕๓๔': 'hpth',
    'E-book คำอธิบายเรียงมาตราพระราชบัญญัติลิขสิทธิ์ พ.ศ. ๒๕๓๗': 'yjay',
    'คู่มือทนายความในการดำเนินคดีแพ่ง': 'dzmo',
    'คำอธิบายลักษณะของการกระทำความผิดเกี่ยวกับคอมพิวเตอร์': 'hokd',
    'คำอธิบายเรียงมาตราพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. ๒๕๖๒': 'ukcj',
    'คำอธิบายพระราชบัญญัติแก้ไขเพิ่มเติมประมวลกฎหมายแพ่งและพาณิชย์ (ฉบับที่ ๒๐) พ.ศ. ๒๕๕๗ และ (ฉบับที่ ๒๑) พ.ศ. ๒๕๕๘': 'gnot',
    'คำอธิบายพระราชบัญญัติการทวงถามหนี้ พ.ศ. ๒๕๕๘': 'aerw',
    'คำอธิบายเรียงมาตราพระราชบัญญัติแก้ไขเพิ่มเติมประมวลกฎหมายแพ่งและพาณิชย์ พ.ศ. ๒๕๖๗ (สมรสเท่าเทียม)': 'wqva',
    'E-book พระราชบัญญัติให้ใช้บทบัญญัติแห่งประมวลรัษฎากร พ.ศ. 2481 แก้ไขเพิ่มเติมปี 2482 จนถึง (ฉบับที่ 53) พ.ศ. 2564': 'cjdx',
    'Taxation in Thailand 2026': 'smwh',
    'คำอธิบายเรียงมาตราพระราชบัญญัติจัดตั้งศาลอาญาคดีทุจริตและประพฤติมิชอบ พ.ศ. ๒๕๕๙': 'xrrq',
    'คำอธิบายเรียงมาตราพระราชบัญญัติการอำนวยความสะดวกในการพิจารณาอนุญาตของทางราชการ พ.ศ. ๒๕๕๘': 'shmt',
}

/** Where a work opens, or null where the library does not have that edition. */
export const bookUrl = (titleTh: string) => (BOOKS[titleTh] ? `https://online.anyflip.com/otajk/${BOOKS[titleTh]}/` : null)

/** What the site search says about the library, and the words that find it. */
export const LIBRARY_NOTE: Record<LocaleKey, string> = { en: 'Law books and commentaries', th: 'หนังสือและคำอธิบายกฎหมาย', cn: '法律著作与释义' }
export const LIBRARY_TERMS = [
    'library', 'books', 'book', 'e-book', 'ebook', 'commentary', 'publications', 'dejudomlibrary',
    'ห้องสมุด', 'หนังสือ', 'อีบุ๊ก', 'คำอธิบายกฎหมาย', 'คำอธิบายเรียงมาตรา', 'ผลงาน', '图书馆', '图书', '著作', '电子书', '法律书',
]
