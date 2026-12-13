'use client'

import { ViewTransition, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'

type Props = {
    groupKey: string
    image: string
    title: string
    summary: string
    services: { key: string; title: string; slug: string }[]
}

/**
 * One photo tile. Only the tile being opened names its photo, so on the next page just that photo
 * morphs into the group header instead of every photo flying at once.
 */
function SituationTile({ groupKey, image, title, summary, services }: Props) {
    const [opening, setOpening] = useState(false)
    const arm = () => setOpening(true)

    return (
        <div
            // a press shows at once on the tile itself, before the next page arrives
            className="tile on-photo group relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-sm bg-ink text-white transition-opacity duration-100 has-[a:active]:opacity-90"
            onPointerDown={arm}
            onKeyDown={arm}
        >
            <ViewTransition name={opening ? `group-${groupKey}` : undefined} share="photo" default="none">
                <div className="tile-photo relative aspect-[2/1] overflow-hidden sm:aspect-[16/10]">
                    <Image
                        src={image}
                        alt=""
                        fill
                        quality={60}
                        sizes="(min-width: 1280px) 56vw, (min-width: 640px) 80vw, 100vw"
                        className="photo-zoom object-cover"
                    />
                </div>
            </ViewTransition>
            {/* mouse only: the whole tile is a link and shows a short title over the photo until the panel opens */}
            <Link href={`/expertise#${groupKey}`} tabIndex={-1} aria-hidden className="tile-base absolute inset-0 z-0 bg-[linear-gradient(to_top,rgba(10,22,16,0.85)_0%,rgba(10,22,16,0.35)_45%,transparent_75%)]" />
            <p aria-hidden className="tile-base pointer-events-none absolute inset-x-0 bottom-0 items-end justify-between gap-3 p-6 text-[1.5rem] font-medium leading-tight transition-opacity duration-100 group-hover:opacity-0">
                {title}
                <ArrowUpRight size={22} strokeWidth={1.5} className="mb-0.5 shrink-0" />
            </p>

            {/* phones: one link over the whole tile instead of the service list */}
            <Link href={`/expertise#${groupKey}`} tabIndex={-1} aria-hidden className="absolute inset-0 z-20 sm:hidden" />

            <div className="tile-panel z-10 flex-1 bg-brand p-6">
                <Link href={`/expertise#${groupKey}`} className="block text-[1.375rem] font-medium leading-tight underline-offset-[4px] hover:underline">
                    {title}
                </Link>
                {/* the one-line summary and full list show where there is room; on phones the tile is one link */}
                <p className="tile-summary mt-1.5 text-[0.9375rem] text-white/85">{summary}</p>
                <ul className="tile-services mt-4 border-t border-white/25 pt-2 max-sm:hidden">
                    {services.map(s => (
                        <li key={s.key}>
                            <Link href={`/expertise/${s.slug}`} className="flex min-h-10 items-center text-[0.9375rem] text-white underline-offset-[4px] hover:underline">
                                {s.title}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}

export default SituationTile
