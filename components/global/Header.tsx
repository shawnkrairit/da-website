'use client'

import { Link, usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import LocaleSwitcher from "./LocaleSwitcher";
import SectionLink from "./SectionLink";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { ArrowRight, ChevronDown, Menu, Phone, Search, X } from "lucide-react";
import { useSearch } from "@/components/search/useSearch";
import { asLocale } from "@/lib/locale";
import type { SiteMenu } from "@/lib/menu";
import { CONTACT, telHref } from "@/data/contact";

const NAV = [
    { href: '/insight', key: 'insights' },
    { href: '/about',   key: 'about' },
    { href: '/careers', key: 'careers' },
] as const;

const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)]";

const linkCls =
    "relative inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap text-[0.9375rem] font-medium " +
    "after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-current " +
    "after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.23,1,0.32,1)] hover:after:scale-x-100 " +
    "aria-[current=page]:after:scale-x-100";

/** Everything behind the open phone menu: taken out of the tab order and screen reader while it is open. */
const BEHIND_MENU = ['a[href="#main"]', '#main', 'footer', '[data-action-bar]'];

/** A click that opens the link here, not in a new tab or window. */
const plain = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

function Header({ menu }: { menu: SiteMenu }) {
    const t = useTranslations('Site');
    const locale = asLocale(useLocale());
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [mega, setMega] = useState(false);
    const [atTop, setAtTop] = useState(true);
    const megaRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const hoverTimer = useRef<number | undefined>(undefined);
    const openedByHover = useRef(false);
    const arrivedAt = useRef(-Infinity);
    const clickedAt = useRef(-Infinity);

    // the search closes both menus; the focus goes back to whatever opened it, or to the menu's own button
    const search = useSearch(menu, from => {
        window.clearTimeout(hoverTimer.current);
        setOpen(false);
        setMega(false);
        if (menuRef.current?.contains(from)) return toggleRef.current;
        return megaRef.current?.contains(from) ? triggerRef.current : from;
    });
    const searchProps = {
        type: 'button',
        'aria-haspopup': 'dialog',
        onClick: (e: MouseEvent<HTMLButtonElement>) => search.open(e.currentTarget),
        onPointerEnter: search.preload,
        onFocus: search.preload,
    } as const;

    // close menus on navigation (adjust state during render, not in an effect)
    const [lastPath, setLastPath] = useState(pathname);
    if (lastPath !== pathname) {
        setLastPath(pathname);
        setOpen(false);
        setMega(false);
    }

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            if (megaRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
            if (menuRef.current?.contains(document.activeElement)) toggleRef.current?.focus();
            setOpen(false);
            setMega(false);
        };
        const onClick = (e: globalThis.MouseEvent) => {
            if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMega(false);
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('click', onClick);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('click', onClick);
            window.clearTimeout(hoverTimer.current);
        };
    }, []);

    // phone menu: lock scroll, make the page behind it inert, move focus into it
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        const behind = BEHIND_MENU.flatMap(s => [...document.querySelectorAll<HTMLElement>(s)]);
        behind.forEach(el => { el.inert = open; });
        if (open) menuRef.current?.querySelector<HTMLElement>('button, summary, a')?.focus();
        return () => {
            document.body.style.overflow = '';
            behind.forEach(el => { el.inert = false; });
        };
    }, [open]);

    // a tablet turned, or a window widened, past the width where one menu hands over to the other: neither stays open,
    // because the one left behind is invisible and would keep the page locked
    useEffect(() => {
        const wide = window.matchMedia('(min-width: 64rem)');
        const closeBoth = () => { setOpen(false); setMega(false); };
        wide.addEventListener('change', closeBoth);
        return () => wide.removeEventListener('change', closeBoth);
    }, []);

    // desktop mega menu: hover intent for a mouse only, so a pass across the nav doesn't flash it
    const hover = (e: PointerEvent, next: boolean) => {
        if (e.pointerType !== 'mouse') return;
        // what a click has just opened is not closed by a stray pointerleave (a page transition can cause one)
        if (!next && e.timeStamp - clickedAt.current < 300) return;
        if (next) arrivedAt.current = e.timeStamp;
        window.clearTimeout(hoverTimer.current);
        hoverTimer.current = window.setTimeout(() => {
            openedByHover.current = next;
            setMega(next);
        }, next ? 100 : 160);
    };
    const clickTrigger = (e: MouseEvent) => {
        window.clearTimeout(hoverTimer.current);
        // a click that comes with the pointer, or on a menu the pointer has opened, means "open": it never toggles it shut
        const opens = openedByHover.current || e.timeStamp - arrivedAt.current < 400;
        openedByHover.current = false;
        clickedAt.current = e.timeStamp;
        setMega(m => opens || !m);
    };

    // following a link closes the phone menu, also when it leads to the page already shown (the path does not change then)
    const followed = (e: MouseEvent) => {
        const link = (e.target as Element).closest('a');
        if (!link || !plain(e) || link.origin !== location.origin) return;
        setOpen(false);
        if (link.pathname === location.pathname && !link.hash) toggleRef.current?.focus({ preventScroll: true });
    };

    // on the homepage the header sits transparent over the hero photo until the page scrolls
    useEffect(() => {
        const onScroll = () => {
            // on the homepage the header turns solid, with its logo, as the hero's own logo reaches it
            const mark = document.querySelector('[data-hero-mark]');
            setAtTop(window.scrollY < 24 || (!!mark && mark.getBoundingClientRect().top > 84));
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [pathname]);
    const overHero = pathname === '/' && atTop && !open && !mega;

    const current = (href: string) => (pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined);

    // solid background: a backdrop-filter on the header would trap the fixed menus inside it
    return (
        <header
            style={{ viewTransitionName: 'site-header' }}
            className={`sticky top-0 z-50 w-full transition-[background-color,box-shadow,color] duration-300 ${EASE} ${
                overHero ? 'on-photo bg-transparent text-white' : 'bg-paper text-ink shadow-[inset_0_-1px_0_var(--color-rule)]'
            }`}
        >
            <div className="wrap flex h-(--nav-h) items-center gap-2 sm:gap-6 lg:gap-4 xl:gap-8">
                {/* over the hero the firm's name is already on screen at full width, so the header logo waits */}
                <Link
                    href="/"
                    onClick={followed}
                    className={`mr-auto shrink-0 transition-opacity duration-300 ${overHero ? 'pointer-events-none opacity-0 focus-visible:opacity-100' : 'opacity-100'}`}
                    aria-label={[CONTACT.firmName[locale], CONTACT.descriptor[locale]].filter(Boolean).join(', ')}
                >
                    <Image src={overHero ? '/dejudom-associates-logo-white.png' : '/dejudom-associates-logo-ink.png'} width={216} height={44} alt="" priority className="-ml-[3.4px] h-8 w-auto min-[21.875rem]:h-9 min-[23.375rem]:h-11 lg:h-9 xl:h-11" />
                </Link>

                <nav aria-label={t('nav.label')} className="hidden h-full items-center gap-3 lg:flex xl:gap-6 min-[87.5rem]:gap-7">
                    {/* full-height wrapper: no gap between the trigger and the panel for the pointer to fall through */}
                    <div
                        ref={megaRef}
                        className="relative flex h-full items-center"
                        onPointerEnter={e => hover(e, true)}
                        onPointerLeave={e => hover(e, false)}
                        onBlur={e => { if (!megaRef.current?.contains(e.relatedTarget as Node)) setMega(false); }}
                    >
                        <button
                            ref={triggerRef}
                            type="button"
                            className={`${linkCls} cursor-pointer gap-1`}
                            aria-expanded={mega}
                            aria-controls="mega-menu"
                            aria-current={current('/expertise')}
                            onClick={clickTrigger}
                        >
                            {t('nav.expertise')}
                            <ChevronDown size={16} strokeWidth={1.75} aria-hidden className={`transition-transform duration-200 ${EASE} ${mega ? 'rotate-180' : ''}`} />
                        </button>

                        {/* mega menu: every service, grouped by the client's situation; enters a touch slower than it leaves */}
                        <div
                            id="mega-menu"
                            className={`fixed inset-x-0 top-(--nav-h) border-b border-rule bg-paper shadow-[0_24px_40px_-24px_rgba(19,32,26,0.25)] transition-[opacity,translate,visibility] ${EASE} ${
                                mega ? 'visible translate-y-0 opacity-100 duration-200' : 'invisible -translate-y-1 opacity-0 duration-150'
                            }`}
                        >
                            <div className="wrap grid grid-cols-4 gap-8 py-10">
                                {menu.groups.map(g => (
                                    <div key={g.key}>
                                        <p className="font-heading text-[1.125rem]">{g.title}</p>
                                        <ul className="mt-3 border-t border-rule">
                                            {g.services.map(s => (
                                                <li key={s.key}>
                                                    <Link
                                                        href={`/expertise/${s.slug}`}
                                                        prefetch={mega ? null : false}
                                                        onClick={() => setMega(false)}
                                                        className="flex min-h-11 items-center border-b border-rule text-[0.9375rem] text-ink-soft transition-colors duration-150 hover:text-ink"
                                                    >
                                                        {s.title}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                            <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule py-5">
                                <span className="text-[0.9375rem] font-medium">{t('v3.online_title')}</span>
                                {menu.online.map(p => (
                                    <Link key={p.key} href={`/prescreen/${p.slug}`} prefetch={mega ? null : false} onClick={() => setMega(false)} className="inline-flex min-h-11 items-center text-[0.9375rem] text-ink-soft underline-offset-[5px] hover:text-ink hover:underline">
                                        {p.short}
                                    </Link>
                                ))}
                                <span className="ml-auto flex flex-wrap gap-x-6">
                                    <Link href="/start" prefetch={mega ? null : false} onClick={() => setMega(false)} className="inline-flex min-h-11 items-center text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                                        {t('finder.title')}
                                    </Link>
                                    <SectionLink path="/expertise" id="sectors" prefetch={mega ? null : false} onClick={() => setMega(false)} className="inline-flex min-h-11 items-center text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                                        {t('nav.sectors')}
                                    </SectionLink>
                                    <Link href="/expertise" prefetch={mega ? null : false} onClick={() => setMega(false)} className="inline-flex min-h-11 items-center text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                                        {t('nav.all_services')}
                                    </Link>
                                </span>
                            </div>
                        </div>
                    </div>

                    {NAV.map(({ href, key }) => (
                        <Link key={href} href={href} className={linkCls} aria-current={current(href)}>{t(`nav.${key}`)}</Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-1 lg:flex xl:gap-3 min-[87.5rem]:gap-5">
                    <button {...searchProps} aria-label={t('search.label')} aria-keyshortcuts="Control+K Meta+K" className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center min-[87.5rem]:-mr-2">
                        <Search size={19} strokeWidth={1.75} aria-hidden />
                    </button>
                    <LocaleSwitcher inverted={overHero} />
                    <a href={telHref} aria-label={CONTACT.phoneDisplay[locale]} className="inline-flex size-11 items-center justify-center lg:inline-flex xl:hidden">
                        <Phone size={18} strokeWidth={1.75} aria-hidden />
                    </a>
                    <a href={telHref} className="hidden min-h-11 items-center gap-2 whitespace-nowrap text-[0.9375rem] font-medium tabular-nums xl:inline-flex">
                        <Phone size={16} strokeWidth={1.75} aria-hidden />{CONTACT.phoneDisplay[locale]}
                    </a>
                    <Link
                        href="/contact"
                        className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-sm px-4 text-[0.9375rem] font-medium xl:px-5 transition-[background-color,color,scale] duration-150 ${EASE} active:scale-[0.97] ${overHero ? 'bg-white text-brand hover:bg-tint' : 'bg-brand text-white hover:bg-brand-hover'}`}
                    >
                        {t('nav.contact')}
                    </Link>
                </div>

                <div className="-mr-2.5 flex shrink-0 lg:hidden">
                    {/* the open menu has its own, larger Search row: this one steps aside rather than offer it twice */}
                    <button {...searchProps} aria-label={t('search.label')} className={`flex size-11 cursor-pointer items-center justify-center transition-[opacity,visibility] duration-150 ${EASE} ${open ? 'invisible opacity-0' : ''}`}>
                        <Search size={22} strokeWidth={1.5} aria-hidden />
                    </button>
                    <button
                        ref={toggleRef}
                        type="button"
                        className="relative flex size-11 cursor-pointer items-center justify-center"
                        onClick={() => setOpen(o => !o)}
                        aria-label={open ? t('menu_close') : t('menu_open')}
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                    >
                        {/* the two icons crossfade instead of swapping in one frame */}
                        <Menu size={24} strokeWidth={1.5} aria-hidden className={`absolute transition-[opacity,scale] duration-150 ${EASE} ${open ? 'scale-75 opacity-0' : 'scale-100 opacity-100'}`} />
                        <X size={24} strokeWidth={1.5} aria-hidden className={`absolute transition-[opacity,scale] duration-150 ${EASE} ${open ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`} />
                    </button>
                </div>
            </div>

            {/* phone menu: always mounted so aria-controls resolves; inert and invisible while closed. Not a modal dialog:
                its close button is the toggle in the header bar, and the page behind is inert while it is open */}
            <div
                ref={menuRef}
                id="mobile-menu"
                inert={!open}
                className={`fixed inset-x-0 bottom-0 top-(--nav-h) overflow-y-auto overscroll-contain bg-paper ${EASE} lg:hidden ${
                    // on open, visibility flips at once (so focus can land in it) and only the fade runs;
                    // on close, visibility waits for the fade to finish
                    open
                        ? 'visible translate-y-0 opacity-100 transition-[opacity,translate] duration-200'
                        : 'invisible -translate-y-2 opacity-0 transition-[opacity,translate,visibility] duration-150'
                }`}
            >
                <nav aria-label={t('nav.label')} onClick={followed} className="wrap flex flex-col pb-28 pt-2">
                    <button
                        {...searchProps}
                        onFocus={undefined}
                        className={`flex min-h-14 w-full cursor-pointer items-center justify-between border-b border-rule text-left font-heading text-2xl transition-[opacity,translate] duration-200 ${EASE} ${open ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`}
                    >
                        {t('search.short')}
                        <Search size={22} strokeWidth={1.5} aria-hidden />
                    </button>
                    <details className={`group border-b border-rule transition-[opacity,translate] duration-200 ${EASE} ${open ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`} style={{ transitionDelay: open ? '20ms' : '0ms' }}>
                        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-heading text-2xl [&::-webkit-details-marker]:hidden">
                            {t('nav.expertise')}
                            <ChevronDown size={22} strokeWidth={1.5} aria-hidden className={`transition-transform duration-200 ${EASE} group-open:rotate-180`} />
                        </summary>
                        <div className="flex flex-col gap-5 pb-6 pt-1">
                            {menu.groups.map(g => (
                                <div key={g.key}>
                                    <p className="text-[0.8125rem] font-medium text-ink-soft">{g.title}</p>
                                    {g.services.map(s => (
                                        <Link key={s.key} href={`/expertise/${s.slug}`} prefetch={open ? null : false} className="flex min-h-11 items-center">
                                            {s.title}
                                        </Link>
                                    ))}
                                </div>
                            ))}
                            <div>
                                <SectionLink path="/expertise" id="sectors" prefetch={open ? null : false} className="flex min-h-11 items-center font-medium underline underline-offset-[5px]">{t('nav.sectors')}</SectionLink>
                                <Link href="/expertise" prefetch={open ? null : false} className="flex min-h-11 items-center font-medium underline underline-offset-[5px]">{t('nav.all_services')}</Link>
                            </div>
                        </div>
                    </details>
                    {[...NAV, { href: '/contact', key: 'contact' } as const].map(({ href, key }, i) => (
                        <Link
                            key={href}
                            href={href}
                            prefetch={open ? null : false}
                            className={`flex min-h-14 items-center border-b border-rule font-heading text-2xl transition-[opacity,translate] duration-200 ${EASE} ${open ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`}
                            style={{ transitionDelay: open ? `${40 + i * 20}ms` : '0ms' }}
                        >
                            {t(`nav.${key}`)}
                        </Link>
                    ))}
                    <div className={`pt-6 transition-[opacity,translate] duration-200 ${EASE} ${open ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`} style={{ transitionDelay: open ? '120ms' : '0ms' }}>
                        <p className="text-[0.8125rem] font-medium text-ink-soft">{t('v3.online_title')}</p>
                        <ul className="mt-1">
                            {menu.online.map(p => (
                                <li key={p.key}>
                                    <Link href={`/prescreen/${p.slug}`} prefetch={open ? null : false} className="flex min-h-12 items-center border-b border-rule text-[1.0625rem]">{p.short}</Link>
                                </li>
                            ))}
                            <li>
                                <Link href="/start" prefetch={open ? null : false} className="flex min-h-12 items-center justify-between gap-4 border-b border-rule py-1 text-[1.0625rem] font-medium">
                                    {t('finder.title')}<ArrowRight size={20} strokeWidth={1.5} aria-hidden className="shrink-0" />
                                </Link>
                            </li>
                        </ul>
                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <SectionLink path="/contact" id="enquire" prefetch={open ? null : false} className="btn inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white hover:bg-brand-hover">{t('v3.cta_enquire')}</SectionLink>
                            <a href={telHref} className="inline-flex min-h-12 items-center gap-2 px-2 font-medium tabular-nums"><Phone size={16} strokeWidth={1.75} aria-hidden />{CONTACT.phoneDisplay[locale]}</a>
                        </div>
                        <Link href="/urgent" prefetch={open ? null : false} className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium underline decoration-gold underline-offset-[5px]">{t('urgent.link')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link>
                        <div className="mt-6"><LocaleSwitcher /></div>
                    </div>
                </nav>
            </div>

            {search.dialog}
        </header>
    );
}

export default Header;
