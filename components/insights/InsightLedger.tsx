'use client'

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import ArticleTitle from "./ArticleTitle";

export type LedgerRow = {
    href: string
    title: string
    lang?: 'en'
    /** ISO */
    date: string
    /** the date written out, then its parts, all in the visitor's language and calendar */
    full: string
    short: string
    year: string
    month: string
    day: string
    topics: string[]
}
export type LedgerTopic = {
    key: string
    label: string
    /** the topic's Thai and Chinese words, so a search in either finds it although the titles are in English */
    terms: string
    /** its service page, and that page's photo */
    href: string
    photo: string
    focus?: string
}

type Props = {
    /** newest first */
    rows: LedgerRow[]
    topics: LedgerTopic[]
    /** href of the article already shown large above the list: left out until a filter is on */
    featured: string
    /** that article's photo, already on the page: a topic with the same photo shows its name without it (a photo shows once on a page) */
    featuredPhoto?: string
};

const STEP = 20;

/** Lower case, accents and curly quotes ignored, hyphens read as spaces. */
const fold = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[‘’]/g, "'").replace(/[-‐-―]/g, ' ').toLowerCase();

/** A Latin word is matched from the start of a word, Thai and Chinese anywhere. */
function holds(text: string, word: string) {
    const latin = /^[\x20-\x7e]+$/.test(word);
    for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + 1)) {
        if (!latin || i === 0 || !/[a-z0-9]/.test(text[i - 1])) return true;
    }
    return false;
}

/**
 * The published articles as a dated ledger, with a topic index and a word filter beside it. Every row is in the HTML.
 * The filter lives in the address (?topic=, ?q=, ?show=), so it is the same after Back and in a shared link.
 */
function InsightLedger({ rows, topics, featured, featuredPhoto }: Props) {
    const t = useTranslations('Site.insights');
    const tSite = useTranslations('Site');
    const address = useSearchParams();
    const asked = () => {
        const key = address.get('topic') ?? '';
        return {
            topic: topics.some(x => x.key === key) ? key : '',
            query: (address.get('q') ?? '').slice(0, 80),
            shown: Math.max(STEP, Number.parseInt(address.get('show') ?? '', 10) || 0),
        };
    };
    const [topic, setTopic] = useState(() => asked().topic);
    const [value, setValue] = useState(() => asked().query);
    // what is filtered for: while a Chinese or Thai input method is composing it waits for the finished word
    const [query, setQuery] = useState(() => asked().query);
    const [shown, setShown] = useState(() => asked().shown);
    const [touched, setTouched] = useState(false);
    const [status, setStatus] = useState('');
    const input = useRef<HTMLInputElement>(null);
    const list = useRef<HTMLDivElement>(null);
    const timer = useRef<number | undefined>(undefined);
    /** what this component itself put in the address and has not yet seen come back */
    const own = useRef<string[]>([]);
    const seen = useRef(address.toString());

    const texts = useMemo(() => {
        const topicText = new Map(topics.map(x => [x.key, `${x.label} ${x.terms}`]));
        return new Map(rows.map(r => [r.href, fold([r.title, r.full, r.month, ...r.topics.map(k => topicText.get(k) ?? '')].join(' | '))]));
    }, [rows, topics]);

    const words = fold(query).split(/\s+/).filter(Boolean);
    const byWord = rows.filter(r => words.every(w => holds(texts.get(r.href) ?? '', w)));
    const filtered = topic !== '' || words.length > 0;
    // unfiltered, the article shown large above is left out, unless it is the only one
    const found = filtered ? byWord.filter(r => !topic || r.topics.includes(topic)) : rows.length > 1 ? rows.filter(r => r.href !== featured) : rows;
    const total = filtered ? found.length : rows.length;
    const years = [...new Set(found.map(r => r.year))];
    const rest = Math.min(STEP, found.length - shown);
    const label = (key: string) => topics.find(x => x.key === key)?.label ?? '';
    const chosen = topics.find(x => x.key === topic);
    const pictured = chosen && chosen.photo !== featuredPhoto;

    // read out once the typing pauses, and only after the visitor has filtered
    const message = touched ? (total ? t('showing', { count: total }) : t('none')) : '';
    useEffect(() => {
        const id = window.setTimeout(() => setStatus(message), 400);
        return () => window.clearTimeout(id);
    }, [message]);

    /** Writes the filter into the address, at once for a choice and after a pause while typing. */
    const put = (next: { topic: string; query: string; shown: number }, wait = 0) => {
        window.clearTimeout(timer.current);
        const write = () => {
            const u = new URL(window.location.href);
            const set = (k: string, v: string) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k));
            set('topic', next.topic);
            set('q', next.query.trim());
            set('show', next.shown > STEP ? String(next.shown) : '');
            if (u.search === window.location.search) return;
            const now = u.searchParams.toString();
            own.current = now === seen.current ? [] : [...own.current, now];
            window.history.replaceState(null, '', u);
        };
        if (wait) timer.current = window.setTimeout(write, wait); else write();
    };
    useEffect(() => () => window.clearTimeout(timer.current), []);

    /** Once the visitor is down among the rows, a new filter starts them at the top of the result. */
    const settle = () => {
        const el = list.current;
        if (el && el.getBoundingClientRect().top < (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) - 1) el.scrollIntoView({ block: 'start', behavior: 'instant' });
    };

    const choose = (key: string) => {
        flushSync(() => { setTopic(key); setShown(STEP); setTouched(true); });
        put({ topic: key, query, shown: STEP });
        settle();
    };

    const type = (text: string, composing: boolean) => {
        setValue(text);
        if (composing) return;
        flushSync(() => { setQuery(text); setShown(STEP); setTouched(true); });
        put({ topic, query: text, shown: STEP }, 300);
        settle();
    };

    const reset = () => {
        flushSync(() => { setTopic(''); setValue(''); setQuery(''); setShown(STEP); setTouched(true); });
        put({ topic: '', query: '', shown: STEP });
        settle();
        input.current?.focus({ preventScroll: true });
    };

    /** The focus goes to the first of the rows it adds. */
    const more = () => {
        flushSync(() => { setShown(shown + STEP); setTouched(true); });
        put({ topic, query, shown: shown + STEP });
        list.current?.querySelectorAll<HTMLElement>('[data-row] a')[shown]?.focus({ preventScroll: true });
    };

    // the address changed by something other than this filter (a link to this page, Back, Forward): follow it
    useEffect(() => {
        const now = address.toString();
        if (now === seen.current) return;
        seen.current = now;
        const mine = own.current.indexOf(now);
        if (mine >= 0) { own.current.splice(0, mine + 1); return; }
        window.clearTimeout(timer.current);
        const next = asked();
        queueMicrotask(() => { setTopic(next.topic); setValue(next.query); setQuery(next.query); setShown(next.shown); });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new address is followed
    }, [address]);

    // a word typed before the scripts arrived is looked up now
    useEffect(() => {
        const early = input.current?.value ?? '';
        if (early !== value) queueMicrotask(() => type(early, false));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
    }, []);

    const index = [{ key: '', label: t('filter_all') }, ...topics].map(x => ({
        key: x.key,
        label: x.label,
        count: (words.length ? byWord : rows).filter(r => !x.key || r.topics.includes(x.key)).length,
    }));

    return (
        <div className="grid grid-cols-1 gap-x-[clamp(32px,4vw,72px)] gap-y-10 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
            <div role="search" className="lg:sticky lg:top-[calc(var(--nav-h)+8px)] lg:max-h-[calc(100dvh-var(--nav-h)-16px)] lg:self-start lg:overflow-y-auto lg:pb-4 lg:pt-2 lg:scrollbar-none">
                <div className="grid grid-cols-1 gap-x-6 gap-y-3 noscript:hidden sm:grid-cols-2 lg:block">
                    <div className="flex items-center gap-3 border-b border-rule-strong transition-[border-color,box-shadow] duration-150 focus-within:border-brand focus-within:shadow-[inset_0_-1px_0_var(--color-brand)]">
                        <Search size={18} strokeWidth={1.5} aria-hidden className="shrink-0 text-ink-soft" />
                        <input
                            ref={input}
                            type="text"
                            inputMode="search"
                            enterKeyHint="search"
                            autoComplete="off"
                            spellCheck={false}
                            aria-label={t('word_label')}
                            placeholder={t('word_label')}
                            value={value}
                            onChange={e => type(e.target.value, (e.nativeEvent as InputEvent).isComposing)}
                            onCompositionEnd={e => type(e.currentTarget.value, false)}
                            onKeyDown={e => { if (e.key === 'Escape' && value) { e.preventDefault(); type('', false); } }}
                            className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-soft"
                        />
                        {value && (
                            <button type="button" onClick={() => { type('', false); input.current?.focus(); }} aria-label={t('clear')} className="-mr-2.5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center text-ink-soft transition-colors duration-150 hover:text-ink">
                                <X size={18} strokeWidth={1.5} aria-hidden />
                            </button>
                        )}
                    </div>

                    {/* phones and tablets: the browser's own list */}
                    <div className="relative border-b border-rule-strong transition-[border-color,box-shadow] duration-150 focus-within:border-brand focus-within:shadow-[inset_0_-1px_0_var(--color-brand)] lg:hidden">
                        <select
                            aria-label={t('filter_label')}
                            value={topic}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) => choose(e.target.value)}
                            className="h-12 w-full cursor-pointer appearance-none bg-transparent pr-8 text-base text-ellipsis outline-none"
                        >
                            {index.map(x => <option key={x.key} value={x.key}>{`${x.label} (${x.count})`}</option>)}
                        </select>
                        <ChevronDown size={18} strokeWidth={1.5} aria-hidden className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-ink-soft" />
                    </div>

                    {/* wide screens: the index itself */}
                    <div role="group" aria-label={t('filter_label')} className="mt-5 hidden lg:block">
                        {index.map(x => {
                            const on = topic === x.key;
                            return (
                                <button
                                    key={x.key}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => choose(x.key)}
                                    className={`relative flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 border-b border-rule py-1.5 pl-4 text-left text-[0.9375rem] leading-[1.4] transition-colors duration-150 focus-visible:-outline-offset-2 ${on ? 'font-medium text-ink' : 'text-ink-soft hover:text-ink'}`}
                                >
                                    <span aria-hidden className={`absolute inset-y-2 left-0 w-0.5 origin-center bg-gold transition-transform duration-200 ${on ? '' : 'scale-y-0'}`} />
                                    <span>{x.label}</span>
                                    <span className="text-[0.875rem] tabular-nums">{x.count}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
                <p className="mt-5 text-[0.875rem] leading-[1.6] tabular-nums">{t('count', { count: total })}</p>
                <p role="status" className="sr-only">{status}</p>
            </div>

            <div ref={list} className="min-w-0 scroll-mt-[calc(var(--nav-h)+16px)] lg:min-h-[70svh]">
                <div key={topic} className={touched ? 'motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200' : undefined}>
                    {chosen && (
                        <section aria-labelledby="topic-title" className={`mb-12 grid grid-cols-1 overflow-hidden rounded-sm bg-brand text-white ${pictured ? 'sm:min-h-52 sm:grid-cols-2' : ''}`}>
                            <div className="on-dark relative order-2 flex flex-col justify-between gap-6 p-6 sm:order-1 sm:p-8">
                                <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-gold" />
                                <h2 id="topic-title" className="[text-wrap:pretty] text-title">{chosen.label}</h2>
                                <Link href={chosen.href} className="group/service inline-flex min-h-11 w-fit items-center gap-2 font-medium underline decoration-white/40 decoration-1 underline-offset-[6px] hover:decoration-current">
                                    {tSite('explore.view')}
                                    <ArrowRight size={18} strokeWidth={1.5} aria-hidden className="transition-transform duration-200 group-hover/service:translate-x-1" />
                                </Link>
                            </div>
                            {pictured && <div className="relative order-1 aspect-[5/2] overflow-hidden sm:order-2 sm:aspect-auto">
                                <Image
                                    src={chosen.photo}
                                    alt=""
                                    fill
                                    loading="eager"
                                    sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                                    style={{ objectPosition: chosen.focus }}
                                    className="object-cover motion-safe:animate-in motion-safe:duration-700 motion-safe:zoom-in-105"
                                />
                            </div>}
                        </section>
                    )}
                    {years.map(year => {
                        const first = found.findIndex(r => r.year === year);
                        const inYear = found.filter(r => r.year === year);
                        return (
                            <section key={year} aria-labelledby={`year-${year}`} className={`${first >= shown ? 'hidden noscript:block' : ''} ${first > 0 ? 'mt-14' : ''}`}>
                                <h2 id={`year-${year}`} className="border-b-2 border-ink pb-3 text-title tabular-nums">{year}</h2>
                                <ul>
                                    {inYear.map((r, i) => {
                                        const at = first + i;
                                        const newMonth = i === 0 || inYear[i - 1].month !== r.month;
                                        // the chosen topic first, then the site's own order; two are enough to place an article
                                        const named = [...r.topics].sort((a, b) => Number(b === topic) - Number(a === topic)).slice(0, 2);
                                        return (
                                            <li
                                                key={r.href}
                                                data-row
                                                className={`group relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-1.5 border-t py-5 sm:grid-cols-[5.5rem_2rem_minmax(0,1fr)_auto] xl:grid-cols-[6.5rem_2.5rem_minmax(0,1fr)_auto] 2xl:grid-cols-[7.5rem_3rem_minmax(0,1fr)_17rem_auto] ${i === 0 ? 'border-transparent' : newMonth ? 'border-rule-strong' : 'border-rule'} ${at >= STEP ? 'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300' : ''} ${at >= shown ? 'hidden noscript:grid' : ''}`}
                                            >
                                                <time dateTime={r.date} className="contents">
                                                    <span className="sr-only">{r.full}</span>
                                                    <span aria-hidden className={`text-[0.9375rem] leading-[1.75rem] max-sm:hidden ${newMonth ? 'font-medium' : 'text-transparent'}`}>{newMonth ? r.month : ''}</span>
                                                    <span aria-hidden className="text-[0.9375rem] leading-[1.75rem] whitespace-nowrap tabular-nums text-ink-soft max-sm:hidden">{r.day}</span>
                                                    <span aria-hidden className="text-[0.875rem] tabular-nums text-ink-soft sm:hidden">{r.short}</span>
                                                </time>
                                                <h3 lang={r.lang} className="line-clamp-4 max-w-[60ch] font-heading max-sm:col-span-2 max-sm:row-start-2 text-[1.125rem] leading-[1.4] tracking-[-0.01em] [text-wrap:pretty] sm:col-start-3 sm:row-start-1 sm:text-[1.1875rem] sm:leading-[1.75rem]">
                                                    <Link
                                                        href={r.href}
                                                        className="decoration-1 underline-offset-[5px] after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand group-hover:underline"
                                                    >
                                                        <ArticleTitle text={r.title} />
                                                    </Link>
                                                </h3>
                                                <ul className="flex flex-wrap gap-x-4 text-[0.875rem] leading-[1.6] text-ink-soft max-sm:col-span-2 sm:col-start-3 2xl:col-start-4 2xl:row-start-1 2xl:block 2xl:leading-[1.75rem]">
                                                    {named.map(k => <li key={k} className={k === topic ? 'font-medium text-ink' : undefined}>{label(k)}</li>)}
                                                </ul>
                                                <ArrowRight
                                                    size={20}
                                                    strokeWidth={1.5}
                                                    aria-hidden
                                                    className="text-ink-soft max-sm:col-start-2 max-sm:row-start-1 transition-[color,transform] duration-200 group-hover:translate-x-1 group-hover:text-brand sm:col-start-4 sm:row-start-1 sm:mt-1 2xl:col-start-5"
                                                />
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        );
                    })}

                    {found.length === 0 && (
                        <div className="border-t-2 border-ink pt-6">
                            <p className="text-title">{t('none')}</p>
                            <button type="button" onClick={reset} className="btn mt-6 inline-flex min-h-12 cursor-pointer items-center rounded-sm border border-rule-strong px-6 font-medium hover:border-brand">{t('clear')}</button>
                        </div>
                    )}
                    {rest > 0 && (
                        <div className="border-t border-rule-strong pt-8 noscript:hidden sm:pl-[calc(7.5rem+2.5rem)] xl:pl-[calc(9rem+2.5rem)] 2xl:pl-[calc(10.5rem+2.5rem)]">
                            <button type="button" onClick={more} className="btn inline-flex min-h-12 cursor-pointer items-center rounded-sm border border-rule-strong px-6 font-medium tabular-nums hover:border-brand">{t('more', { count: rest })}</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default InsightLedger;
