/** A picture chosen in the back office, made lighter in the browser before it is sent. */
export type Picture = { file: File; url: string; width: number; height: number; note: string }

export const kb = (n: number) => n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`

/** what a picture is made to weigh at most: the server takes up to 950 KB */
const AIM = 900 * 1024

/**
 * A picture wider or taller than `max` pixels, or heavier than 900 KB, is redrawn as a JPEG that size: sharp on a
 * sharp screen, and light for a visitor on a phone. A clear background becomes white. A small one goes as it is.
 */
export async function lighten(f: File, max: number): Promise<Picture> {
    const bmp = await createImageBitmap(f)
    const { width, height } = bmp
    const scale = Math.min(1, max / width, max / height)
    if (f.size <= AIM && scale === 1) { bmp.close(); return { file: f, url: URL.createObjectURL(f), width, height, note: '' } }
    const c = document.createElement('canvas')
    c.width = Math.round(width * scale); c.height = Math.round(height * scale)
    const g = c.getContext('2d')
    if (!g) { bmp.close(); return { file: f, url: URL.createObjectURL(f), width, height, note: '' } }
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height)
    g.drawImage(bmp, 0, 0, c.width, c.height)
    bmp.close()
    for (const q of [0.88, 0.8, 0.7]) {
        const blob = await new Promise<Blob | null>(res => c.toBlob(res, 'image/jpeg', q))
        if (blob && blob.size <= AIM) {
            const file = new File([blob], `${f.name.replace(/\.[^.]+$/, '') || 'picture'}.jpg`, { type: 'image/jpeg' })
            return { file, url: URL.createObjectURL(file), width: c.width, height: c.height, note: `Made lighter for phones: ${kb(f.size)} to ${kb(blob.size)}, ${c.width} × ${c.height} pixels.` }
        }
    }
    return { file: f, url: URL.createObjectURL(f), width, height, note: '' }
}
