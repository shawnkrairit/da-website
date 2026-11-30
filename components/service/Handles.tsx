import { ChevronDown } from 'lucide-react'
import { keepNames } from './keep'
import s from './service.module.css'

type Row = { name: string; text: string[] }

/** What the firm handles, as one large ruled list: each rule draws and each name arrives as the page moves. */
export default function Handles({ rows }: { rows: Row[] }) {
    return (
        <ul className={s.handles}>
            {rows.map(r => (
                <li key={r.name} className={s.handle}>
                    <h3 className={s.handleName}>{keepNames(r.name)}</h3>
                    <div className={s.handleText}>{r.text.map(p => <p key={p}>{keepNames(p)}</p>)}</div>
                    {/* on a phone the list stays short: each text folds under its name */}
                    <details className={`group ${s.handleFold}`}>
                        <summary className={s.fold}>
                            <h3 className={s.foldName}>{keepNames(r.name)}</h3>
                            <ChevronDown size={20} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        <div className={s.foldText}>{r.text.map(p => <p key={p}>{keepNames(p)}</p>)}</div>
                    </details>
                </li>
            ))}
        </ul>
    )
}
