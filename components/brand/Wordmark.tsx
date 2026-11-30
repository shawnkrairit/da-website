import type { CSSProperties } from 'react'
import { DESCRIPTOR, WORDMARK } from './wordmark-paths'

/**
 * The firm's logo as live vector: the letters rise one by one behind a mask, then the descriptor fades in.
 * Decorative: the page heading carries the name as text. Colour follows currentColor.
 */
export default function Wordmark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 896 141.3" aria-hidden focusable="false" fill="currentColor" className={className}>
            {/* nested viewport: clips the letters while they rise */}
            <svg x="0" y="0" width="896" height="92" viewBox="0 0 896 92" overflow="hidden">
                {WORDMARK.map((d, i) => <path key={i} d={d} className="wm-letter" style={{ '--i': i } as CSSProperties} />)}
            </svg>
            <g className="wm-descriptor">
                {DESCRIPTOR.map((d, i) => <path key={i} d={d} />)}
            </g>
        </svg>
    )
}
