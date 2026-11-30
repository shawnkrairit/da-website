import type { LocaleKey } from '@/data/practices'

/** In its own file so client components can use it without pulling in the service texts. */
export function asLocale(raw: string): LocaleKey {
    return raw === 'th' || raw === 'cn' ? raw : 'en'
}
