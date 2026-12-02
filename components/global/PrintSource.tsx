'use client'

import { useTranslations } from 'next-intl'
import { useSyncExternalStore } from 'react'

const never = () => () => {}

/** On paper only: where the page came from, and that it is general information. The address is read in the browser. */
export default function PrintSource({ note }: { note: string }) {
    const t = useTranslations('Site.letterhead')
    const address = useSyncExternalStore(never, () => location.host + location.pathname, () => '')
    return <p className="print-source">{address && <span>{t('source', { address })}</span>}<span>{note}</span></p>
}
