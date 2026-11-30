'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import s from './about.module.css'

type Row = { key: string; title: string; summary: string; photo: string; focus?: string }

/** Four client situations as one typographic list; the photograph beside it follows the pointer or the keyboard. */
export default function Situations({ rows }: { rows: Row[] }) {
    const [[active, last], setActive] = useState<[number, number]>([0, 0])
    const show = (i: number) => setActive(([a, l]) => (a === i ? [a, l] : [i, a]))

    return (
        <div className={s.what}>
            <ul className={s.whatList}>
                {rows.map((r, i) => (
                    <li key={r.key}>
                        <Link
                            href={`/expertise#${r.key}`}
                            className={s.whatRow}
                            data-active={active === i || undefined}
                            onPointerEnter={e => { if (e.pointerType === 'mouse') show(i) }}
                            onFocus={() => show(i)}
                        >
                            <span className={s.whatText}>
                                <span className={s.whatTitle}>{r.title}</span>
                                <span className={s.whatSummary}>{r.summary}</span>
                            </span>
                            <span className={s.whatThumb}>
                                <Image src={r.photo} alt="" fill sizes="112px" className="object-cover" style={{ objectPosition: r.focus }} />
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            <div className={s.whatFrame} aria-hidden>
                {rows.map((r, i) => (
                    <div key={r.key} className={s.shot} data-state={active === i ? 'on' : last === i ? 'under' : 'off'}>
                        <Image src={r.photo} alt="" fill sizes="(min-width: 1024px) 60vw, 1px" className="object-cover" style={{ objectPosition: r.focus }} />
                    </div>
                ))}
            </div>
        </div>
    )
}
