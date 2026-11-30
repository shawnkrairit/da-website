'use client'

import { Printer } from 'lucide-react'
import s from './founder.module.css'

/** Prints the page (see the print rules in the module: name, summary, record and list of works). */
export default function PrintButton({ label }: { label: string }) {
    return (
        <button type="button" onClick={() => window.print()} className={s.print}>
            <Printer size={18} strokeWidth={1.5} aria-hidden />{label}
        </button>
    )
}
