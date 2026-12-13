import { getTranslations } from 'next-intl/server'
import { X } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'
import CopyButton from '@/components/contact/CopyButton'
import { CONTACT, type Chat } from '@/data/contact'

/**
 * One chat app, wherever the site lists the ways to reach the firm. LINE and WhatsApp open the app at the firm's
 * account in a new tab. WeChat has no web link: it opens a small card with the ID to copy (and the QR code, if the
 * firm has given one). An app whose account is not set yet only shows on a localhost preview, marked as such.
 * `where` keeps the card's id unique when one page lists the apps twice (the contact page and its closing band).
 */
export default async function ChatLink({ chat, where, className, children }: { chat: Chat; where: string; className: string; children: ReactNode }) {
    const t = await getTranslations('Site.social')
    if (chat.pending) {
        return <span className={`${className} cursor-default opacity-70`} title={t('pending')}>{children}</span>
    }
    if (chat.href) {
        return <a href={chat.href} target="_blank" rel="noopener" className={className}>{children}</a>
    }
    const card = `chat-${chat.key}-${where}`
    return (
        <>
            <button type="button" popoverTarget={card} className={`${className} cursor-pointer text-left`}>{children}</button>
            <div id={card} popover="auto" className="m-auto w-[min(22rem,calc(100vw-32px))] rounded-sm border border-rule-strong bg-paper p-6 text-ink shadow-xl backdrop:bg-ink/30">
                <div className="flex items-start justify-between gap-4">
                    <p className="font-medium">{chat.label}</p>
                    <button type="button" popoverTarget={card} popoverTargetAction="hide" className="-m-2 inline-flex size-11 items-center justify-center text-ink-soft hover:text-ink" aria-label={t('close')}>
                        <X size={20} strokeWidth={1.5} aria-hidden />
                    </button>
                </div>
                <p className="mt-3 text-[0.9375rem] text-ink-soft">{t('wechat_id')}</p>
                <p className="mt-1 flex items-center gap-2 text-[1.375rem] leading-tight">
                    <span id={`${card}-id`} lang="en">{chat.id}</span>
                    <CopyButton text={chat.id!} label={t('copy_id')} target={`${card}-id`} />
                </p>
                {CONTACT.wechatQr && <Image src={CONTACT.wechatQr} alt="" width={200} height={200} className="mt-4 size-[200px] border border-rule" />}
                <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-soft">{t(CONTACT.wechatQr ? 'wechat_how' : 'wechat_how_id')}</p>
            </div>
        </>
    )
}
