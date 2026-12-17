/**
 * A picture in an insight, added in the back office. Its file name carries its size, so a page lays it out without
 * asking the database: 3f9a0c21b7e4-1600x900.jpg (a random id, then width x height). Read by the back office's
 * browser code too, so nothing here touches the database.
 */
export const PICTURE_FILE = /^([0-9a-f]{12})-(\d{1,5})x(\d{1,5})\.(jpg|png|webp)$/

export const pictureSrc = (file: string) => `/insight-image/${file}`

export function pictureSize(file: string) {
    const m = PICTURE_FILE.exec(file)
    return m ? { id: m[1], width: Number(m[2]), height: Number(m[3]), ext: m[4] } : null
}

/** every picture file an article's sections name */
export const picturesOf = (sections: { blocks: object[] }[]) =>
    sections.flatMap(s => s.blocks.flatMap(b => ('picture' in b && typeof b.picture === 'string' ? [b.picture] : [])))
