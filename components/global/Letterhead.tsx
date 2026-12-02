import Image from 'next/image'
import { CONTACT } from '@/data/contact'
import type { LocaleKey } from '@/data/practices'

/**
 * The firm's letterhead, on paper only: the logo, then the firm's Thai name, its address, phone, email and website,
 * over a green rule. Every printed page and every printed record uses this one, so they all match.
 * No tax ID and no bank details: those are given by phone (firm policy).
 */
export default function Letterhead({ locale, email = CONTACT.email }: { locale: LocaleKey; email?: string }) {
    return (
        <div className="letterhead">
            <Image src="/dejudom-associates-logo-ink.png" width={216} height={44} alt={CONTACT.firmName.en} loading="eager" unoptimized />
            <p>
                <span lang="th">{CONTACT.firmName.th}</span>
                <span>{CONTACT.address[locale]}</span>
                <span className="tabular-nums">{CONTACT.phoneDisplay[locale]} · {email} · dejudomlaw.com</span>
            </p>
        </div>
    )
}
