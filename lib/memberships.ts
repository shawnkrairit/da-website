import { cache } from 'react'
import { MEMBERSHIPS, type Membership } from '@/data/memberships'
import { LOGO_EXT } from './logo-file'
import { contentInDatabase, retry } from './content'
import prisma from './prisma'

/**
 * The memberships the website shows, in the admin's order: from the back office with CONTENT_SOURCE=db, otherwise
 * from data/memberships.ts. A logo is shown only once it is uploaded and an admin has marked it cleared to use.
 */
type L = Membership['name']
const fill = (l: L): L => ({ en: l.en, th: l.th || l.en, cn: l.cn || l.en })

/** everything but the logo's bytes */
export const MEMBERSHIP_FIELDS = {
    key: true, order: true, short: true, name: true, whose: true, services: true, shown: true,
    logoType: true, logoWidth: true, logoHeight: true, logoHash: true, logoCleared: true, note: true, updatedAt: true, updatedBy: true,
} as const

type Row = { key: string; logoType: string | null; logoHash: string | null; logoWidth: number | null; logoHeight: number | null }

/** /logo/inta-3f9a0c1b2d4e.svg: the hash changes with the file, so a browser never keeps an old logo */
export function logoSrc(r: Row) {
    if (!r.logoHash || !r.logoType || !r.logoWidth || !r.logoHeight) return undefined
    const ext = LOGO_EXT[r.logoType as keyof typeof LOGO_EXT]
    return ext ? { src: `/logo/${r.key}-${r.logoHash}.${ext}`, width: r.logoWidth, height: r.logoHeight } : undefined
}

export const getMemberships = cache(async (): Promise<Membership[]> => {
    if (!contentInDatabase()) return MEMBERSHIPS
    const rows = await retry(() => prisma.webMembership.findMany({ where: { shown: true }, orderBy: { order: 'asc' }, select: MEMBERSHIP_FIELDS }))
    return rows.map(r => ({
        key: r.key, short: r.short, name: fill(r.name as L), whose: r.whose === 'people' ? 'people' : 'firm', services: r.services,
        ...(r.logoCleared && { logo: logoSrc(r) }),
    }))
})
