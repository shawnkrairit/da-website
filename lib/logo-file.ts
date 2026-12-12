/**
 * What an uploaded logo is, read from its bytes (never from its name or the browser's word): PNG, JPEG, WebP or SVG,
 * and its size, so the website can reserve its space before it loads.
 */
export type LogoFile = { type: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/svg+xml'; ext: 'png' | 'jpg' | 'webp' | 'svg'; width: number; height: number }

export const LOGO_MAX_BYTES = 600 * 1024
export const LOGO_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg' } as const

const ok = (w: number, h: number) => w > 0 && h > 0 && w <= 20000 && h <= 20000

function png(b: Buffer) {
    if (b.length < 24 || b.readUInt32BE(0) !== 0x89504e47 || b.toString('latin1', 12, 16) !== 'IHDR') return null
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) }
}

function jpeg(b: Buffer) {
    if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null
    let i = 2
    while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i++; continue }
        const m = b[i + 1]
        if (m === 0xff) { i++; continue }
        if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue }
        const len = b.readUInt16BE(i + 2)
        // start of frame (not DHT c4, JPG c8, DAC cc)
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) }
        i += 2 + len
    }
    return null
}

function webp(b: Buffer) {
    if (b.length < 30 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null
    const chunk = b.toString('latin1', 12, 16)
    if (chunk === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff }
    if (chunk === 'VP8L') {
        const [b0, b1, b2, b3] = [b[21], b[22], b[23], b[24]]
        return { width: 1 + (((b1 & 0x3f) << 8) | b0), height: 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)) }
    }
    if (chunk === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) }
    return null
}

const num = (v?: string) => { const n = v ? parseFloat(v) : NaN; return Number.isFinite(n) && n > 0 ? n : 0 }

/** SVG: its viewBox, or width and height. Anything that could run (scripts, event handlers, embedded pages) is refused. */
function svg(b: Buffer): { width: number; height: number } | string | null {
    const text = b.toString('utf8')
    const head = text.slice(0, 2000).replace(/^﻿/, '').trimStart()
    if (!/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(head)) return null
    if (/<script|<foreignObject|<iframe|<embed|<object|\son[a-z]+\s*=|javascript:|<!ENTITY/i.test(text)) return 'This SVG has scripts or embedded content in it. Export it again as a plain SVG, or use a PNG.'
    const tag = /<svg\b[^>]*>/i.exec(text)?.[0] ?? ''
    const attr = (n: string) => new RegExp(`\\s${n}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag)?.[1]
    const box = attr('viewBox')?.trim().split(/[\s,]+/).map(Number)
    if (box && box.length === 4 && box[2] > 0 && box[3] > 0) return { width: Math.round(box[2] * 100) / 100, height: Math.round(box[3] * 100) / 100 }
    const w = num(attr('width')), h = num(attr('height'))
    return w && h ? { width: w, height: h } : 'This SVG has no size (no viewBox). Export it again with one, or use a PNG.'
}

/** A PNG, JPEG or WebP, from its first bytes: its type and size; a size that makes no sense is a problem. Logos and popups. */
export function readRaster(bytes: Buffer): Omit<LogoFile, 'type' | 'ext'> & { type: 'image/png' | 'image/jpeg' | 'image/webp'; ext: 'png' | 'jpg' | 'webp' } | { problem: string } | null {
    const raster = ([['image/png', png], ['image/jpeg', jpeg], ['image/webp', webp]] as const)
        .map(([type, read]) => ({ type, size: read(bytes) })).find(x => x.size)
    if (!raster?.size) return null
    if (!ok(raster.size.width, raster.size.height)) return { problem: 'The picture\'s size could not be read.' }
    return { type: raster.type, ext: LOGO_EXT[raster.type], ...raster.size }
}

export function readLogo(bytes: Buffer): LogoFile | { problem: string } {
    if (!bytes.length) return { problem: 'The file is empty.' }
    if (bytes.length > LOGO_MAX_BYTES) return { problem: `The file is ${Math.round(bytes.length / 1024)} KB: keep a logo under ${LOGO_MAX_BYTES / 1024} KB (an SVG, or a PNG about 600 pixels wide).` }
    const raster = readRaster(bytes)
    if (raster) return raster
    const v = svg(bytes)
    if (typeof v === 'string') return { problem: v }
    if (v && ok(v.width, v.height)) return { type: 'image/svg+xml', ext: 'svg', ...v }
    return { problem: 'Use an SVG, PNG, JPEG or WebP file.' }
}

/** Advice, not a refusal: a small raster logo looks soft on sharp screens. */
export function logoAdvice(l: Pick<LogoFile, 'type' | 'width' | 'height'>) {
    if (l.type === 'image/svg+xml') return ''
    const tall = 48 * 2, wide = 180 * 2
    return l.height < tall && l.width < wide ? `Only ${l.width} × ${l.height} pixels: it may look soft on sharp screens. An SVG, or a PNG at least ${wide} pixels wide, is better.` : ''
}
