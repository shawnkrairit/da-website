'use client'

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { GROUPS, SERVICES, asLocale, type GroupKey } from "@/data/services";

/**
 * Services grouped by the client's situation. Pick a situation (tabs), then a
 * service; the panel on the right previews it. On phones it is a plain list.
 */
function ServiceExplorer() {
    const t = useTranslations('Site.explore');
    const locale = asLocale(useLocale());
    const [group, setGroup] = useState<GroupKey>('grow');
    const inGroup = SERVICES.filter(s => s.group === group);
    const [selected, setSelected] = useState(inGroup[0].key);
    const active = SERVICES.find(s => s.key === selected && s.group === group) ?? inGroup[0];

    const hoverTimer = useRef<number | undefined>(undefined);
    const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    const chooseGroup = (g: GroupKey) => {
        setGroup(g);
        setSelected(SERVICES.find(s => s.group === g)!.key);
    };

    // tabs pattern: arrow keys, Home and End move between situations
    const onTabKey = (e: KeyboardEvent) => {
        const i = GROUPS.findIndex(g => g.key === group);
        const n = GROUPS.length;
        const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        const g = GROUPS[next].key;
        chooseGroup(g);
        tabRefs.current[g]?.focus();
    };

    // a mouse resting on a service previews it; a short delay stops a diagonal pass from flicking through the list
    const previewOnHover = (key: string) => (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        window.clearTimeout(hoverTimer.current);
        hoverTimer.current = window.setTimeout(() => setSelected(key), 90);
    };

    return (
        <section id="services" className="bg-tint py-[clamp(72px,9vw,128px)]">
            <div className="wrap">
                <div className="grid grid-cols-1 items-end gap-x-6 gap-y-4 lg:grid-cols-12">
                    <h2 className="text-h2 lg:col-span-6">{t('title')}</h2>
                    <p className="max-w-[44ch] text-lead text-ink-soft lg:col-span-6 lg:col-start-7">{t('lead')}</p>
                </div>

                {/* situations */}
                <div role="tablist" aria-label={t('title')} onKeyDown={onTabKey} className="mt-[clamp(32px,4vw,56px)] grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    {GROUPS.map(g => {
                        const on = g.key === group
                        return (
                            <button
                                key={g.key}
                                ref={el => { tabRefs.current[g.key] = el; }}
                                type="button"
                                role="tab"
                                tabIndex={on ? 0 : -1}
                                id={`tab-${g.key}`}
                                aria-selected={on}
                                aria-controls="explorer-panel"
                                onClick={() => chooseGroup(g.key)}
                                className={`min-h-12 cursor-pointer rounded-sm border px-4 py-2 text-left leading-snug sm:px-5 text-[0.9375rem] font-medium transition-colors duration-150 ${
                                    on ? 'border-brand bg-brand text-white' : 'border-rule-strong bg-paper hover:border-brand'
                                }`}
                            >
                                {g.title[locale]}
                            </button>
                        )
                    })}
                </div>

                <div id="explorer-panel" role="tabpanel" aria-labelledby={`tab-${group}`} className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-12">
                    {/* service list */}
                    <div className="lg:col-span-5">
                        <p className="text-ink-soft">{GROUPS.find(g => g.key === group)!.summary[locale]}</p>
                        <ul className="mt-5 border-t border-rule-strong">
                            {inGroup.map(s => {
                                const on = s.key === active.key
                                return (
                                    <li key={s.key} className="border-b border-rule">
                                        {/* desktop: preview on the right; phones: go straight to the page */}
                                        <button
                                            type="button"
                                            aria-pressed={on}
                                            onClick={() => setSelected(s.key)}
                                            onPointerEnter={previewOnHover(s.key)}
                                            onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
                                            className={`hidden w-full cursor-pointer items-center justify-between gap-4 py-4.5 text-left font-heading text-[clamp(1.375rem,1.2rem+0.6vw,1.75rem)] leading-tight transition-colors duration-150 lg:flex ${
                                                on ? 'text-ink' : 'text-ink-soft hover:text-ink'
                                            }`}
                                        >
                                            {s.title[locale]}
                                            <ArrowRight size={20} strokeWidth={1.5} aria-hidden className={`shrink-0 transition-[opacity,translate] duration-200 ${on ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0'}`} />
                                        </button>
                                        <Link href={`/expertise/${s.slug}`} className="flex min-h-14 items-center justify-between gap-4 py-3 font-heading text-[1.375rem] leading-tight lg:hidden">
                                            {s.title[locale]}
                                            <ArrowRight size={20} strokeWidth={1.5} aria-hidden className="shrink-0" />
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>

                    {/* preview */}
                    {/* stays mounted; the photos crossfade (interruptible) rather than replaying a keyframe on every hover */}
                    <article className="hidden overflow-hidden rounded-sm bg-paper lg:col-span-6 lg:col-start-7 lg:grid lg:grid-rows-[240px_1fr]">
                        <div className="relative bg-stone">
                            {inGroup.map(s => (
                                <Image
                                    key={s.key}
                                    src={`/images/${s.image}.jpg`}
                                    alt=""
                                    fill
                                    sizes="45vw"
                                    className={`object-cover transition-opacity duration-200 ${s.key === active.key ? 'opacity-100' : 'opacity-0'}`}
                                />
                            ))}
                        </div>
                        <div className="flex flex-col p-8">
                            <h3 className="text-h3">{active.title[locale]}</h3>
                            <p className="mt-3 text-ink-soft">{active.summary[locale]}</p>
                            {active.detail[locale].services.length > 0 && (
                                <>
                                    <p className="mt-6 text-[0.8125rem] font-medium text-ink-soft">{t('includes')}</p>
                                    <ul className="mt-2 grid grid-cols-2 gap-x-6 text-[0.9375rem]">
                                        {active.detail[locale].services.slice(0, 6).map(x => (
                                            <li key={x.name} className="border-b border-rule py-2">{x.name}</li>
                                        ))}
                                    </ul>
                                </>
                            )}
                            <Link
                                href={`/expertise/${active.slug}`}
                                className="group mt-8 inline-flex min-h-12 w-fit items-center gap-2 rounded-sm bg-brand px-6 font-medium text-white transition-[background-color,scale] duration-150 hover:bg-brand-hover active:scale-[0.97]"
                            >
                                {t('view')}
                                <ArrowRight size={18} strokeWidth={1.75} aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5" />
                            </Link>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    );
}

export default ServiceExplorer;
