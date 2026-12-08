'use client'

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import ConfirmPanel, { type Ask } from '@/components/global/ConfirmPanel'

/** The back office's "Are you sure?": the firm's panel (components/global/ConfirmPanel.tsx) in place of the browser's grey box. */

export type { Ask }

const Ctx = createContext<(a: Ask) => Promise<boolean>>(async a => window.confirm(a.body ? `${a.title} ${a.body}` : a.title))

/** `const confirm = useConfirm(); if (!(await confirm({ title, body, yes }))) return` */
export const useConfirm = () => useContext(Ctx)

export function ConfirmProvider({ children }: { children: ReactNode }) {
    const [ask, setAsk] = useState<Ask | null>(null)
    const answer = useRef<((yes: boolean) => void) | null>(null)
    const confirm = useCallback((a: Ask) => new Promise<boolean>(resolve => {
        answer.current?.(false)
        answer.current = resolve
        setAsk(a)
    }), [])
    return (
        <Ctx.Provider value={confirm}>
            {children}
            <ConfirmPanel ask={ask} onAnswer={yes => { answer.current?.(yes); answer.current = null; setAsk(null) }} />
        </Ctx.Provider>
    )
}
