'use client'

import { motion, useScroll, useTransform } from 'motion/react'
import Image from 'next/image'
import { useRef } from 'react'

/**
 * A photo that drifts slower than the page. The layer overscans by 20% each side and moves by
 * at most 10%, so no edge is ever exposed. Static without JavaScript or with reduced motion.
 */
export function ParallaxImage({ src, alt, className, strength = 10 }: { src: string; alt: string; className?: string; strength?: number }) {
    const ref = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
    const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`])

    return (
        <div ref={ref} className={`relative w-full overflow-hidden ${className ?? ''}`}>
            <motion.div data-parallax className="absolute inset-x-0 -inset-y-[20%]" style={{ y }}>
                {/* portrait screens need a taller crop, so request a bigger source there */}
                <Image src={src} alt={alt} fill sizes="(max-aspect-ratio: 1/1) 200vw, 100vw" className="object-cover" />
            </motion.div>
        </div>
    )
}
