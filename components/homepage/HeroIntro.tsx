import type { CSSProperties, ReactNode } from 'react'
import Image from 'next/image'

/**
 * The hero composes itself with CSS only, so it works before (and without) JavaScript: the photo
 * settles from a slight zoom, the logo rises letter by letter, a brass line draws across, then the
 * text and the buttons. Reduced motion shows the final state at once.
 */
export function HeroPhoto({ src, alt }: { src: string; alt: string }) {
    return (
        <div className="hero-photo absolute inset-0">
            {/* a portrait phone shows a tall crop of a wide photo: ask for a larger source there. Under the shade, quality 60 looks the same as 75 */}
            <Image src={src} alt={alt} fill priority quality={60} sizes="(max-aspect-ratio: 1/1) 200vw, 100vw" className="object-cover" />
        </div>
    )
}

/** Fades up after the logo; `step` sets its place in the sequence. */
export function HeroFade({ children, step, className }: { children: ReactNode; step: number; className?: string }) {
    return <div className={`hero-fade ${className ?? ''}`} style={{ '--step': step } as CSSProperties}>{children}</div>
}
