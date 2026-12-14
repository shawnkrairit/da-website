const THAI = /[฀-๿]/
const words = new Intl.Segmenter('th', { granularity: 'word' })
const letters = new Intl.Segmenter('th', { granularity: 'grapheme' })
/** Word joiner: no line ends here. */
const WJ = '⁠'
/** Zero-width space: a line may end here. */
const ZW = '​'

/** Thai prefixes the browser takes for words of their own; alone at the end of a line they leave half a word behind. */
const PREFIX = new Set(['การ', 'ความ', 'คำ', 'ผู้', 'นัก', 'เกี่ยว', 'ใบ', 'ไป'])
/** Thai terms the browser's dictionary would cut in two. Joined letter by letter: a term that is one word on its own (มหาวิทยาลัย) is still cut when an unknown word follows it (มหาวิทยาลัยคอร์เนล). */
const TERMS = ['จัดตั้ง', 'ควบรวม', 'จดทะเบียน', 'ใบอนุญาต', 'ไกล่เกลี่ย', 'ส่งเสริม', 'เครื่องหมายการค้า', 'ระหว่างประเทศ', 'สิทธิประโยชน์', 'สิทธิบัตร', 'ลิขสิทธิ์', 'ตรวจสอบ', 'ทรัพย์สินทางปัญญา', 'กรุงเทพมหานคร', 'บันทึกถ้อยคำ', 'อนุญาโตตุลาการ', 'มหาวิทยาลัย', 'คอร์เนล', 'หลอดเลือด', 'รับผิดชอบ', 'รวมถึง', 'คณะกรรมการ', 'เร่งด่วน', 'ลูกความ', 'ประสานงาน', 'ตลอดจน', 'ระยะเวลา', 'เกษียณอายุ', 'ประกันสังคม', 'ต่างประเทศ', 'ทางไกล']
    .map(term => [term, [...letters.segment(term)].map(g => g.segment).join(WJ)] as const)

const keepThai = (text: string) => {
    // A joined term is marked off at both ends. Without the marks the browser takes the term's first letter for the end
    // of the word before it, and cuts that word instead (ดูแลงา|นทรัพย์สินทางปัญญา).
    const kept = TERMS.reduce((t, [term, whole]) => t.replaceAll(term, ZW + whole + ZW), text)
        // a number stays with the unit or the month after it
        .replace(/(?<=\d) (?=[฀-๿])/g, ' ')
    const parts = [...words.segment(kept)].map(({ segment }) => segment)
    return parts
        .map((segment, i) => {
            const before = parts[i - 1] ?? ''
            const next = parts.slice(i + 1).find(s => s !== ZW) ?? ''
            if (segment !== ZW) return PREFIX.has(segment) && THAI.test(next) ? segment + WJ : segment
            // a mark stays only between Thai letters, once, and not after a prefix, which is already joined (การ + จดทะเบียน)
            return before === ZW || PREFIX.has(before) || !THAI.test(before.slice(-1)) || !THAI.test(next[0] ?? '') ? '' : ZW
        })
        .join('')
}

/** Text from the practice files with the places a line must not end: at a hyphen (Dej-Udom, Non-B), in the firm's Thai name, inside a Thai term. */
export const keepNames = (text: string) => {
    const kept = text
        .replace(/(?<=\w)-(?=\w)/g, `-${WJ}`)
        .replace(/เดชอุดม แอนด์ แอสโซซิเอทส์/g, `เดชอุดม\u00a0แอนด์\u00a0แอส${WJ}โซ${WJ}ซิ${WJ}เอ${WJ}ทส์`)
    return THAI.test(kept) ? keepThai(kept) : kept
}
