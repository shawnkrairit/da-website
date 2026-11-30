/** Texts carry layout characters (word joiners, non-breaking hyphens and spaces) that do not belong in an email or on paper. */
export const plain = (s: string) => s.replace(/⁠/g, '').replace(/‑/g, '-').replace(/ /g, ' ')

/** The long word of the firm's Thai name never breaks inside; where there is room the whole name stays on one line. */
export const keepWord = (s: string) => s.replace(/แอสโซซิเอทส์/g, 'แอส\u2060โซ\u2060ซิ\u2060เอ\u2060ทส์')
export const keepFirm = (s: string) => keepWord(s.replace(/เดชอุดม แอนด์ (?=แอสโซซิเอทส์)/g, 'เดชอุดม\u00a0แอนด์\u00a0'))
