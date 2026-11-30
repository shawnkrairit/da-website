import { Fragment, type CSSProperties } from 'react'
import type { LocaleKey } from '@/data/practices'
import type { Service } from '@/data/services'
import s from './service.module.css'

/** A service's name in pieces that stay whole; with `rise` each piece comes up from behind its own baseline. */
export default function Title({ service, locale, rise = false }: { service: Service; locale: LocaleKey; rise?: boolean }) {
    return service.pieces[locale].map((piece, i) => (
        <Fragment key={i}>
            {i > 0 && locale === 'en' && ' '}
            <span className={rise ? s.window : s.piece}>
                {rise ? <span className={s.rise} style={{ '--i': i } as CSSProperties}>{piece}</span> : piece}
            </span>
        </Fragment>
    ))
}
