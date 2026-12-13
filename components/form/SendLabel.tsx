import type { ReactNode } from 'react'

const label = 'col-start-1 row-start-1 transition-opacity duration-150 ease-out'

/**
 * The two labels of a Send button in one grid cell: the button is as wide as the longer one, so it keeps its size
 * while the label crossfades. Only the label shown is read out; `busy` is announced by the form's own status line.
 */
export default function SendLabel({ busy, idle, sending }: { busy: boolean; idle: ReactNode; sending: ReactNode }) {
    return (
        <span className="grid justify-items-center">
            <span aria-hidden={busy || undefined} className={`${label} ${busy ? 'opacity-0' : ''}`}>{idle}</span>
            <span aria-hidden={!busy || undefined} className={`${label} ${busy ? '' : 'opacity-0'}`}>{sending}</span>
        </span>
    )
}
