'use client'

import { Link, usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import LocaleSwitcher from "./LocaleSwitcher";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { GROUPS, asLocale, servicesInGroup } from "@/data/services";

const NAV = [
    { href: '/insight', key: 'insights' },
    { href: '/about',   key: 'about' },
    { href: '/careers', key: 'careers' },
] as const;

const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)]";

const linkCls =
    "relative inline-flex min-h-11 items-center whitespace-nowrap text-[0.9375rem] font-medium " +
    "after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-current " +
    "after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.23,1,0.32,1)] hover:after:scale-x-100 " +
    "aria-[current=page]:after:scale-x-100";

/** Everything behind the open phone menu: taken out of the tab order and screen reader while it is open. */
const BEHIND_MENU = ['#main', 'footer', '[data-action-bar]'];

function Header() {
    const t = useTranslations('Site');
    const locale = asLocale(useLocale());
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [mega, setMega] = useState(false);
    const megaRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const hoverTimer = useRef<number | undefined>(undefined);
    const openedByHover = useRef(false);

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
        const onClick = (e: MouseEvent) => {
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
        if (open) menuRef.current?.querySelector<HTMLElement>('summary, a')?.focus();
        return () => {
            document.body.style.overflow = '';
            behind.forEach(el => { el.inert = false; });
        };
    }, [open]);

    // desktop mega menu: hover intent for a mouse only, so a pass across the nav doesn't flash it
    const hover = (next: boolean) => (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        window.clearTimeout(hoverTimer.current);
        hoverTimer.current = window.setTimeout(() => {
            if (next) openedByHover.current = true;
            setMega(next);
        }, next ? 100 : 160);
    };
    const clickTrigger = () => {
        window.clearTimeout(hoverTimer.current);
        // the click that follows a hover-open keeps the menu open instead of toggling it shut
        if (openedByHover.current && mega) { openedByHover.current = false; return; }
        openedByHover.current = false;
        setMega(m => !m);
    };

    const current = (href: string) => (pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined);

    // solid background: a backdrop-filter on the header would trap the fixed menus inside it
    return (
        <header className="sticky top-0 z-50 w-full border-b border-rule bg-paper">
            <div className="wrap flex h-(--nav-h) items-center gap-6 xl:gap-8">
                <Link href="/" className="mr-auto shrink-0" aria-label="Dej-Udom & Associates, Attorneys at Law">
                    <Image
                        src="/dejudom-associates-logo-ink.png"
                        width={236}
                        height={48}
                        alt=""
                        className="h-11 w-auto"
                        priority
                    />
                </Link>

                <nav aria-label={t('nav.label')} className="hidden h-full items-center gap-5 lg:flex xl:gap-7">
                    {/* full-height wrapper: no gap between the trigger and the panel for the pointer to fall through */}
                    <div
                        ref={megaRef}
                        className="relative flex h-full items-center"
                        onPointerEnter={hover(true)}
                        onPointerLeave={hover(false)}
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
                                {GROUPS.map(g => (
                                    <div key={g.key}>
                                        <p className="font-heading text-[1.125rem]">{g.title[locale]}</p>
                                        <ul className="mt-3 border-t border-rule">
                                            {servicesInGroup(g.key).map(s => (
                                                <li key={s.key}>
                                                    <Link
                                                        href={`/expertise/${s.slug}`}
                                                        className="flex min-h-11 items-center border-b border-rule text-[0.9375rem] text-ink-soft transition-colors duration-150 hover:text-ink"
                                                    >
                                                        {s.title[locale]}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                            <div className="wrap flex justify-end pb-8">
                                <Link href="/expertise" className="inline-flex min-h-11 items-center text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                                    {t('nav.all_services')}
                                </Link>
                            </div>
                        </div>
                    </div>

                    {NAV.map(({ href, key }) => (
                        <Link key={href} href={href} className={linkCls} aria-current={current(href)}>{t(`nav.${key}`)}</Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-5 lg:flex">
                    <LocaleSwitcher />
                    <Link
                        href="/contact"
                        className={`inline-flex min-h-10 items-center whitespace-nowrap rounded-sm bg-brand px-5 text-[0.9375rem] font-medium text-white transition-[background-color,scale] duration-150 ${EASE} hover:bg-brand-hover active:scale-[0.97]`}
                    >
                        {t('nav.contact')}
                    </Link>
                </div>

                <button
                    ref={toggleRef}
                    type="button"
                    className="relative flex size-11 cursor-pointer items-center justify-center lg:hidden"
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

            {/* phone menu: always mounted so aria-controls resolves; inert and invisible while closed */}
            <div
                ref={menuRef}
                id="mobile-menu"
                role="dialog"
                aria-modal="true"
                aria-label={t('menu_label')}
                inert={!open}
                className={`fixed inset-x-0 bottom-0 top-(--nav-h) overflow-y-auto overscroll-contain bg-paper ${EASE} lg:hidden ${
                    // on open, visibility flips at once (so focus can land in it) and only the fade runs;
                    // on close, visibility waits for the fade to finish
                    open
                        ? 'visible translate-y-0 opacity-100 transition-[opacity,translate] duration-200'
                        : 'invisible -translate-y-2 opacity-0 transition-[opacity,translate,visibility] duration-150'
                }`}
            >
                <nav aria-label={t('nav.label')} className="wrap flex flex-col pb-28 pt-2">
                    <details className="group border-b border-rule">
                        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-heading text-2xl [&::-webkit-details-marker]:hidden">
                            {t('nav.expertise')}
                            <ChevronDown size={22} strokeWidth={1.5} aria-hidden className={`transition-transform duration-200 ${EASE} group-open:rotate-180`} />
                        </summary>
                        <div className="flex flex-col gap-5 pb-6 pt-1">
                            {GROUPS.map(g => (
                                <div key={g.key}>
                                    <p className="text-[0.8125rem] font-medium text-ink-soft">{g.title[locale]}</p>
                                    {servicesInGroup(g.key).map(s => (
                                        <Link key={s.key} href={`/expertise/${s.slug}`} className="flex min-h-11 items-center">
                                            {s.title[locale]}
                                        </Link>
                                    ))}
                                </div>
                            ))}
                            <Link href="/expertise" className="flex min-h-11 items-center font-medium underline underline-offset-[5px]">{t('nav.all_services')}</Link>
                        </div>
                    </details>
                    {[...NAV, { href: '/contact', key: 'contact' } as const].map(({ href, key }) => (
                        <Link key={href} href={href} className="flex min-h-14 items-center border-b border-rule font-heading text-2xl">
                            {t(`nav.${key}`)}
                        </Link>
                    ))}
                    <div className="pt-5">
                        <LocaleSwitcher />
                    </div>
                </nav>
            </div>
        </header>
    );
}

export default Header;
