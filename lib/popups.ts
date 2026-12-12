import { cache } from 'react'
import type { LocaleKey } from '@/data/practices'
import { readRaster } from './logo-file'
import { contentInDatabase, retry } from './content'
import { bangkokDay, pickToday } from './popup-days'
import prisma from './prisma'

/**
 * Popups: a picture the website shows once to each visitor, on the first page they open, while it is turned on and
 * today in Bangkok is within its dates (lib/popup-days.ts). The firm's tributes on royal occasions, or a notice such as
 * an office closure. Set in the back office (/admin/popups), so only with CONTENT_SOURCE=db.
 */
type L = Record<LocaleKey, string>

/**
 * Every visitor downloads it, many on a phone. The back office makes a bigger picture lighter in the browser before
 * sending it (components/desk/PopupCard.tsx), so this is rarely met; it also keeps an upload under the 1 MB a server
 * action accepts.
 */
export const POPUP_MAX_BYTES = 950 * 1024

/** everything but the picture's bytes */
export const POPUP_FIELDS = {
    id: true, title: true, imageText: true, startsOn: true, endsOn: true, active: true,
    imageType: true, imageWidth: true, imageHeight: true, imageHash: true, createdAt: true, updatedAt: true, updatedBy: true,
} as const

const EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }

/** /popup/kings-birthday-2026-3f9a0c1b2d4e.jpg: the hash changes with the picture, so a browser never keeps an old one */
export const popupSrc = (r: { id: string; imageType: string; imageHash: string }) => `/popup/${r.id}-${r.imageHash}.${EXT[r.imageType] ?? 'jpg'}`

export function readPopupImage(bytes: Buffer) {
    if (!bytes.length) return { problem: 'The file is empty.' }
    if (bytes.length > POPUP_MAX_BYTES) return { problem: `The picture is ${Math.round(bytes.length / 1024)} KB: keep it under ${Math.round(POPUP_MAX_BYTES / 1024)} KB. Save it as a JPEG about 1,200 pixels wide.` }
    return readRaster(bytes) ?? { problem: 'Use a JPEG, PNG or WebP picture.' }
}

/** what the visitor's browser is given: one popup, in the page's language */
export type SitePopupView = { key: string; src: string; width: number; height: number; title: string; imageText: string; startsOn: string | null; endsOn: string | null }

/** Today's popup, or none. Never stops a page: a fault here leaves the page without a popup. */
export const getPopup = cache(async (locale: LocaleKey): Promise<SitePopupView | null> => {
    if (!contentInDatabase()) return null
    try {
        const today = bangkokDay()
        const rows = await retry(() => prisma.webPopup.findMany({
            where: { active: true, OR: [{ endsOn: null }, { endsOn: { gte: today } }] },
            select: POPUP_FIELDS,
        }))
        const p = pickToday(rows, today)
        if (!p) return null
        const title = p.title as L
        return {
            // seen once per popup and its dates: the same popup moved to next year shows again
            key: `${p.id}:${p.startsOn ?? ''}`,
            src: popupSrc(p), width: p.imageWidth, height: p.imageHeight,
            title: title[locale] || title.en, imageText: p.imageText, startsOn: p.startsOn, endsOn: p.endsOn,
        }
    } catch (e) {
        console.error('popup', e)
        return null
    }
})
