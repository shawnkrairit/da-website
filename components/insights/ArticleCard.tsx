import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Article } from "@/data/insights";

/** Whole card is one link; the photo zooms slightly on hover. */
function ArticleCard({ article, readLabel }: { article: Article; readLabel: string }) {
    const date = article.meta.find(m => /\d{4}/.test(m))
    return (
        <Link href={`/insight/${article.slug}`} className="group flex h-full flex-col">
            <div className="relative aspect-[3/2] overflow-hidden rounded-sm bg-stone">
                <Image
                    src={`/images/${article.image}.jpg`}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
            </div>
            <p className="mt-5 flex flex-wrap gap-x-3 text-[0.8125rem] text-ink-soft">
                <span className="font-medium text-ink">{article.category}</span>
                {date && <span>{date}</span>}
            </p>
            <h3 className="mt-2 text-h3 leading-[1.2] decoration-1 underline-offset-[5px] group-hover:underline">{article.title}</h3>
            <p className="mt-3 line-clamp-3 text-base leading-[1.6] text-ink-soft">{article.subtitle}</p>
            <span className="sr-only">{readLabel}</span>
        </Link>
    );
}

export default ArticleCard;
