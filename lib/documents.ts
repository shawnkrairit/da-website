/**
 * Documents sent from a checklist page (/prepare/*): what may be attached, and how much.
 * The browser checks these to explain a refusal at once; the server checks them again (app/api/documents).
 * Shawn Krairit, 2 December 2026: visitors upload each document on the checklist and send them with their name and enquiry.
 */

/**
 * Documents from someone who does not become a client are deleted within this many days of arriving
 * (Shawn Krairit, 2 December 2026). The send form says so; the delivery channel must make it true (lib/enquiries.ts).
 */
export const KEEP_DAYS = 30

export const MAX_FILE_MB = 10
export const MAX_TOTAL_MB = 40
export const MAX_FILES = 30
export const MAX_FILE = MAX_FILE_MB * 1024 * 1024
export const MAX_TOTAL = MAX_TOTAL_MB * 1024 * 1024

/** PDF, JPEG, PNG and the HEIC photos an iPhone takes */
export const ACCEPT = 'application/pdf,image/jpeg,image/png,image/heic,image/heif,.pdf,.jpg,.jpeg,.png,.heic,.heif'
const EXT = /\.(pdf|jpe?g|png|hei[cf])$/i

/** A first look in the browser, by name and stated type; the server reads the file itself. */
export const looksAllowed = (f: { name: string; type: string }) =>
    EXT.test(f.name) || ['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif'].includes(f.type)

/** What the file really is, from its first bytes; null for anything else. */
export function sniff(b: Uint8Array): 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/heic' | null {
    // a PDF may carry a few bytes before its header
    const head = String.fromCharCode(...b.subarray(0, 1024))
    if (head.includes('%PDF-')) return 'application/pdf'
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg'
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png'
    const box = String.fromCharCode(...b.subarray(4, 12))
    if (box.startsWith('ftyp') && /^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(box.slice(4))) return 'image/heic'
    return null
}

/** A file name safe to show in an email: no path, no control characters, not too long. */
export const cleanName = (name: string) => {
    const base = name.split(/[\\/]/).pop() ?? ''
    const clean = base.replace(/[\u0000-\u001f\u007f<>"]/g, '').trim()
    return (clean.length > 120 ? clean.slice(0, 60) + '…' + clean.slice(-59) : clean) || 'file'
}

/** 1.2 MB, 340 KB */
export const fileSize = (bytes: number) =>
    bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
