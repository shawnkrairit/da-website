'use client'

import { useState } from "react";
import { useTranslations } from "next-intl";
import ArticleCard from "./ArticleCard";
import { ARTICLES, ARTICLE_CATEGORIES } from "@/data/insights";

/** Topic filter over the article grid. */
function InsightList() {
    const t = useTranslations('Site.insights');
    const [topic, setTopic] = useState<string | null>(null);
    const shown = topic ? ARTICLES.filter(a => a.category === topic) : ARTICLES;
    const chip = (on: boolean) =>
        `inline-flex min-h-11 cursor-pointer items-center rounded-sm border px-4 text-[0.9375rem] font-medium transition-colors duration-150 ${on ? 'border-brand bg-brand text-white' : 'border-rule-strong hover:border-brand'}`;

    return (
        <>
            <div role="group" aria-label={t('filter_all')} className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={topic === null} onClick={() => setTopic(null)} className={chip(topic === null)}>{t('filter_all')}</button>
                {ARTICLE_CATEGORIES.map(c => (
                    <button key={c} type="button" aria-pressed={topic === c} onClick={() => setTopic(c)} className={chip(topic === c)}>{c}</button>
                ))}
            </div>
            {/* announce the count, not every card */}
            <p className="sr-only" aria-live="polite">{t('showing', { count: shown.length })}</p>
            {/* a short fade so the grid doesn't change in one frame when the topic changes */}
            <ul key={topic ?? 'all'} className="mt-10 grid grid-cols-1 gap-x-6 gap-y-14 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map(a => <li key={a.slug}><ArticleCard article={a} readLabel={t('read')} /></li>)}
            </ul>
        </>
    );
}

export default InsightList;
