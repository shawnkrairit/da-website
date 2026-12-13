import { ViewTransition, type ReactNode } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/global/Breadcrumb";
import { CONTACT, telHref } from "@/data/contact";
import { needsInGroup, type FinderState } from "@/data/finder";
import { prescreenBySlug } from "@/data/prescreens";
import { GROUPS, SERVICES, type Service } from "@/data/services";
import StepFocus from "./StepFocus";
import "./finder.css";

type Locale = 'en' | 'th' | 'cn';
type Photo = { src: string; focus?: string; panorama?: boolean };
/** no id: the answer is not one of the choices, so it leaves the finder */
type Answer = { id?: string; href: string; label: string; sub?: string; photo?: Photo };

const QUESTION = 'finder-question';
/** shown before anything is chosen */
const OPENING: Photo = { src: '/images/v3/bangkok-spiral-wide.jpg', focus: '26% 50%' };

const photoOf = (s: Service): Photo => ({ src: `/images/${s.image}.jpg`, focus: s.focus, panorama: s.panorama });
/** the same photo may be shared by a group and one of its services */
const groupPhoto = (src: string) => SERVICES.map(photoOf).find(p => p.src === src) ?? { src };

/** A prescreen's short name inside a sentence: "Company set-up" becomes "company set-up", "LTR visa" stays. */
const inSentence = (name: string) => /^[A-Z][a-z]/.test(name) ? name[0].toLowerCase() + name.slice(1) : name;

/** Hyphens that do not end a line: no "re-" above "entry" at this size. */
const unbroken = (text: string) => text.replace(/(\w)-(\w)/g, '$1\u2011$2');

/** Forward links slide the next question in from the right, Change from the left; Back and Forward only fade. */
const STEP_MOTION = { 'finder-next': 'finder-next', 'finder-back': 'finder-back', default: 'finder-fade' };

/** The chosen answer keeps its name from row to line, so it travels there. */
function AnswerText({ id, children }: { id: string; children: ReactNode }) {
    return <ViewTransition name={`finder-answer-${id}`} share="finder-answer" default="none"><span className="inline-block">{children}</span></ViewTransition>;
}

function AnswerRow({ answer, photo }: { answer: Answer; photo?: number }) {
    return (
        <li className="border-b border-rule-strong">
            <Link
                href={answer.href}
                scroll={answer.id ? false : undefined}
                transitionTypes={answer.id ? ['finder-next'] : undefined}
                data-photo={photo}
                className="group relative flex min-h-14 items-center justify-between gap-6 py-3 sm:min-h-18 sm:py-3.5 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-300 hover:after:scale-x-100 active:bg-tint"
            >
                <span className="min-w-0 transition-[translate] duration-200 group-hover:translate-x-1.5">
                    <span className="block text-pretty text-[1.25rem] font-medium leading-snug sm:text-[1.5rem] sm:leading-tight">{answer.id ? <AnswerText id={answer.id}>{answer.label}</AnswerText> : answer.label}</span>
                    {answer.sub && <span className="mt-0.5 block text-pretty text-[0.875rem] leading-[1.45] text-ink-soft sm:mt-1 sm:text-[0.9375rem]">{answer.sub}</span>}
                </span>
                <ArrowRight size={22} strokeWidth={1.5} aria-hidden className="shrink-0 text-brand transition-[translate] duration-200 group-hover:translate-x-1" />
            </Link>
        </li>
    );
}

/** One answered question: what was asked, what was chosen, and a link back to it. */
function AnsweredLine({ question, id, answer, change, href }: { question: string; id: string; answer: string; change: string; href: string }) {
    return (
        <ViewTransition enter="finder-fade" exit="finder-fade" default="none">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 border-b border-rule py-2.5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto] sm:py-1">
                <dt className="text-[0.9375rem] leading-snug text-ink-soft">{question}</dt>
                <dd className="col-start-1 font-medium leading-snug sm:col-start-auto"><AnswerText id={id}>{answer}</AnswerText></dd>
                <dd className="col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1">
                    <Link href={href} scroll={false} transitionTypes={['finder-back']} className="inline-flex min-h-11 items-center underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                        {change}<span className="sr-only"> {question}</span>
                    </Link>
                </dd>
            </div>
        </ViewTransition>
    );
}

/**
 * Two questions, one at a time, then the service they lead to. Every answer is a plain link
 * (?g= and ?n=), so it works without JavaScript and the Back button goes back one question.
 */
async function Finder({ state, locale }: { state: FinderState; locale: Locale }) {
    const t = await getTranslations('Site');
    const { group, need, service } = state;
    const step = need ? `n-${need.id}` : group ? `g-${group.key}` : 'start';

    const unsure: Answer = { href: '/contact#enquire', label: t('finder.unsure') };
    const answers: Answer[] = service ? [] : group
        ? needsInGroup(group.key).map(x => ({ id: x.need.id, href: `/start?g=${group.key}&n=${x.need.id}`, label: x.need.label[locale], photo: photoOf(x.service) }))
        : GROUPS.map(g => ({ id: g.key, href: `/start?g=${g.key}`, label: g.title[locale], sub: g.summary[locale], photo: groupPhoto(g.image) }));

    const base = service ? photoOf(service) : group ? groupPhoto(group.image) : OPENING;
    // one layer per different photo among the answers
    const layers = answers.map(a => a.photo!).filter((p, i, all) => p.src !== base.src && all.findIndex(q => q.src === p.src) === i);

    return (
        <section className="finder pb-[clamp(56px,7vw,96px)] sm:pt-[clamp(20px,2.4vw,32px)]">
            <StepFocus step={step} target={QUESTION} />
            <div className="wrap">
                {/* on a phone every answer should fit the first screen: the photo is a plain band, the question is the headline, the logo is the way home */}
                <div className="mb-4 max-sm:hidden">
                    <Breadcrumb items={[{ label: t('service.home'), href: '/' }, { label: t('finder.title') }]} />
                </div>
                <div className="grid grid-cols-1 items-start gap-x-6 gap-y-5 sm:gap-y-7 lg:grid-cols-12">
                    <div className="lg:sticky lg:top-[calc(var(--nav-h)+24px)] lg:order-2 lg:col-span-5">
                        <ViewTransition update="finder-photo" default="none">
                            <div className="relative isolate flex h-[34vw] max-sm:-mx-(--gut) sm:h-[clamp(128px,22svh,240px)] items-end overflow-hidden sm:rounded-sm bg-ink text-white lg:aspect-square lg:h-auto lg:max-h-[calc(100svh-var(--nav-h)-56px)] lg:w-full">
                                {[base, ...layers].map((p, i) => (
                                    <Image
                                        key={p.src}
                                        src={p.src}
                                        alt=""
                                        fill
                                        priority={i === 0}
                                        quality={60}
                                        fetchPriority={i === 0 ? 'high' : 'low'}
                                        sizes={p.panorama ? "(min-width: 1024px) 110vw, 160vw" : "(min-width: 1024px) 56vw, 100vw"}
                                        data-layer={i === 0 ? 'base' : i - 1}
                                        className="finder-layer object-cover"
                                        style={{ objectPosition: p.focus }}
                                    />
                                ))}
                                {/* shade under the title: from the left on the low banner, from below on the tall photo */}
                                <div aria-hidden className="absolute inset-0 z-2 max-sm:hidden bg-[linear-gradient(to_right,rgba(10,22,16,0.8),rgba(10,22,16,0.7)_50%,rgba(10,22,16,0.56)_78%,rgba(10,22,16,0.15))] lg:bg-[linear-gradient(to_top,rgba(10,22,16,0.84)_0%,rgba(10,22,16,0.62)_30%,rgba(10,22,16,0.12)_70%)]" />
                                <h1 className="band-title relative z-3 max-w-[14em] p-5 text-title max-sm:sr-only lg:p-8">{t('finder.title')}</h1>
                            </div>
                        </ViewTransition>
                    </div>

                    <div className="lg:col-span-7 lg:pr-[clamp(24px,4vw,72px)]">
                        {group && <ViewTransition enter="finder-fade" exit="finder-fade" default="none">
                            <dl className="border-t border-rule">
                                <AnsweredLine question={t('finder.q_about')} id={group.key} answer={group.title[locale]} change={t('finder.change')} href="/start" />
                                {need && <AnsweredLine question={t('finder.q_need')} id={need.id} answer={need.label[locale]} change={t('finder.change')} href={`/start?g=${group.key}`} />}
                            </dl>
                        </ViewTransition>}
                        <ViewTransition key={step} enter={STEP_MOTION} exit={STEP_MOTION} default="none">
                            <div className={group ? 'mt-[clamp(20px,3.4vw,44px)]' : undefined}>
                                {service ? <Result service={service} prescreen={need.prescreen} locale={locale} /> : (
                                    <>
                                        <h2 id={QUESTION} tabIndex={-1} className="text-title outline-none">{t(group ? 'finder.q_need' : 'finder.q_about')}</h2>
                                        <ul aria-labelledby={QUESTION} className="mt-[clamp(12px,1.8vw,24px)] border-t border-rule-strong">
                                            {[...answers, unsure].map(a => {
                                                const photo = layers.findIndex(p => p.src === a.photo?.src);
                                                return <AnswerRow key={a.href} answer={a} photo={photo < 0 ? undefined : photo} />;
                                            })}
                                        </ul>
                                    </>
                                )}
                                <p className="mt-6 text-[0.9375rem] text-ink-soft">{t('finder.note')}</p>
                            </div>
                        </ViewTransition>
                    </div>
                </div>
            </div>
        </section>
    );
}

/** Where the two answers lead: the service, then the ways to start, the most specific first. */
async function Result({ service, prescreen: slug, locale }: { service: Service; prescreen?: string; locale: Locale }) {
    const t = await getTranslations('Site');
    const prescreen = slug ? prescreenBySlug(slug) : undefined;
    const primary = "btn inline-flex min-h-13 items-center justify-center rounded-sm bg-brand px-6 py-2.5 text-center font-medium text-white hover:bg-brand-hover max-sm:w-full";
    const secondary = "inline-flex min-h-13 items-center justify-center rounded-sm border border-brand px-6 py-2.5 text-center font-medium text-brand transition-[background-color,scale] duration-150 hover:bg-tint active:scale-[0.97] max-sm:w-full";
    const plain = "inline-flex min-h-11 items-center gap-2 font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current";

    return (
        <>
            <h2 id={QUESTION} tabIndex={-1} className="outline-none">
                <span className="block text-lead font-normal leading-normal tracking-normal text-ink-soft">{t('finder.result')}</span>
                {/* a Thai service name fills its line before it wraps: balancing splits compound words */}
                <span className="mt-1.5 block text-title [:lang(th)_&]:[text-wrap:wrap]">{service.title[locale]}</span>
            </h2>
            <p className="mt-4 max-w-[52ch] text-lead leading-[1.55] text-ink-soft">{unbroken(service.line[locale])}</p>
            <div className="mt-8 flex flex-wrap gap-3">
                {prescreen && (
                    <Link href={`/prescreen/${prescreen.slug}${prescreen.service === service.key ? '' : `?from=${service.slug}`}`} className={primary}>
                        {t('prescreen.cta_start_named', { name: inSentence(prescreen.short[locale]) })}
                    </Link>
                )}
                <Link href={`/contact?service=${service.key}#enquire`} className={prescreen ? secondary : primary}>{t('service.discuss')}</Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-1 border-t border-rule pt-4">
                <Link href={`/expertise/${service.slug}`} className={plain}>
                    {t('finder.about_service')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden />
                </Link>
                <a href={telHref} className={`${plain} tabular-nums`}>
                    <Phone size={16} strokeWidth={1.75} aria-hidden /><span className="sr-only">{t('contact.call')} </span>{CONTACT.phoneDisplay[locale]}
                </a>
            </div>
        </>
    );
}

export default Finder;
