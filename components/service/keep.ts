const THAI = /[฀-๿]/
const words = new Intl.Segmenter('th', { granularity: 'word' })
const letters = new Intl.Segmenter('th', { granularity: 'grapheme' })
/** Word joiner: no line ends here. */
const WJ = '\u2060'

/** Thai prefixes the browser takes for words of their own; alone at the end of a line they leave half a word behind. */
const PREFIX = new Set(['การ', 'ความ', 'คำ', 'ผู้', 'นัก', 'เกี่ยว', 'ใบ', 'ไป'])
/** Thai terms the browser's dictionary would cut in two. Joined letter by letter: a term that is one word on its own (มหาวิทยาลัย) is still cut when an unknown word follows it (มหาวิทยาลัยคอร์เนล). */
const TERMS = ['จัดตั้ง', 'ควบรวม', 'จดทะเบียน', 'ใบอนุญาต', 'ไกล่เกลี่ย', 'ส่งเสริม', 'เครื่องหมายการค้า', 'ระหว่างประเทศ', 'สิทธิประโยชน์', 'สิทธิบัตร', 'ลิขสิทธิ์', 'ตรวจสอบ', 'ทรัพย์สินทางปัญญา', 'กรุงเทพมหานคร', 'บันทึกถ้อยคำ', 'อนุญาโตตุลาการ', 'มหาวิทยาลัย', 'คอร์เนล', 'หลอดเลือด']
    .map(term => [term, [...letters.segment(term)].map(g => g.segment).join(WJ)] as const)

const keepThai = (text: string) => {
    const kept = TERMS.reduce((t, [term, whole]) => t.replaceAll(term, whole), text)
        // a number stays with the unit or the month after it
        .replace(/(?<=\d) (?=[\u0E00-\u0E7F])/g, '\u00a0')
    return [...words.segment(kept)]
        .map(({ segment }, i, all) => (PREFIX.has(segment) && THAI.test(all[i + 1]?.segment ?? '') ? segment + WJ : segment))
        .join('')
}

/** Text from the practice files with the places a line must not end: at a hyphen (Dej-Udom, Non-B), in the firm's Thai name, inside a Thai term. */
export const keepNames = (text: string) => {
    const kept = text
        .replace(/(?<=\w)-(?=\w)/g, `-${WJ}`)
        .replace(/เดชอุดม แอนด์ แอสโซซิเอทส์/g, `เดชอุดม\u00a0แอนด์\u00a0แอส${WJ}โซ${WJ}ซิ${WJ}เอ${WJ}ทส์`)
    return THAI.test(kept) ? keepThai(kept) : kept
}
