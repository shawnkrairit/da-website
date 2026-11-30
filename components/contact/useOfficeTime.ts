'use client'

import { useSyncExternalStore } from 'react'
import { zoneOf } from '@/data/hours'

const MINUTE = 60_000
const everyMinute = (notify: () => void) => {
    const id = window.setInterval(notify, MINUTE / 2)
    return () => window.clearInterval(id)
}
const never = () => () => {}

/** The current minute and the visitor's own time zone. Both are empty on the server and until the page is hydrated. */
export function useOfficeTime() {
    const now = useSyncExternalStore(everyMinute, () => Math.floor(Date.now() / MINUTE) * MINUTE, () => 0)
    const zone = useSyncExternalStore(never, () => zoneOf(Intl.DateTimeFormat().resolvedOptions().timeZone), () => '')
    return now && zone ? { now, zone } : null
}
