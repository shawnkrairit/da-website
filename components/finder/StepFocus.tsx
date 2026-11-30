'use client'

import { useLayoutEffect, useRef } from 'react'

/**
 * Each answer opens a new question: start it at the top and move focus to it, so keyboard and screen
 * reader users land there too. Photos stay still until the pointer moves again, because the cursor
 * rests over a row of the new question by accident.
 */
function StepFocus({ step, target }: { step: string; target: string }) {
    const shown = useRef(step)
    // before paint, so the view transition captures the new question already at the top
    useLayoutEffect(() => {
        if (shown.current === step) return
        shown.current = step
        window.scrollTo({ top: 0, behavior: 'instant' })
        const heading = document.getElementById(target)
        heading?.focus({ preventScroll: true })
        const root = heading?.closest<HTMLElement>('.finder')
        root?.setAttribute('data-still', '')
        const wake = () => root?.removeAttribute('data-still')
        window.addEventListener('pointermove', wake, { once: true })
        return () => window.removeEventListener('pointermove', wake)
    }, [step, target])
    return null
}

export default StepFocus
