'use client'

import { ArrowUpRight, Mail, Printer } from 'lucide-react'
import CopyButton from '@/components/contact/CopyButton'
import s from './article.module.css'

type Props = {
    url: string
    title: string
    /** id of the element that shows the address: selected for the visitor when the browser refuses to copy */
    addressId: string
    labels: { copy: string; email: string; print: string; /** read out after "LinkedIn" */ linkedin: string }
}

/** Ways to keep the article or pass it on. Nothing is loaded from another site until a link is followed. */
export default function Tools({ url, title, addressId, labels }: Props) {
    return (
        <div className={s.tools}>
            <CopyButton text={url} label={labels.copy} target={addressId} labelled align="left" />
            <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}>
                <Mail size={18} strokeWidth={1.5} aria-hidden />{labels.email}
            </a>
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener">
                <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden />LinkedIn<span className="sr-only">{labels.linkedin}</span>
            </a>
            <span className="noscript:hidden">
                <button type="button" onClick={() => window.print()}><Printer size={18} strokeWidth={1.5} aria-hidden />{labels.print}</button>
            </span>
        </div>
    )
}
