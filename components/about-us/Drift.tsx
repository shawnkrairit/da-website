'use client'

import { motion, useScroll, useTransform } from 'motion/react'
import { useRef, type ReactNode } from 'react'

/** Moves its content up a little, slower than the page, as it passes. Still without JavaScript or with reduced motion. */
export default function Drift({ children, from = '7%', className, inner }: { children: ReactNode; from?: string; className?: string; inner?: string }) {
    const ref = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
    const y = useTransform(scrollYProgress, [0, 1], [from, '0%'])
    return (
        <div ref={ref} className={className}>
            <motion.div data-parallax className={inner} style={{ y }}>{children}</motion.div>
        </div>
    )
}
