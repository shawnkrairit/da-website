import articles from './generated/insights.json'

/** The three articles published on the firm's site, carried over word for word (English only). */
export type Article = {
    slug: string
    image: string
    category: string
    title: string
    subtitle: string
    meta: string[]
    brief: string
    body: string
}

export const ARTICLES = articles as Article[]

export function articleBySlug(slug: string) {
    return ARTICLES.find(a => a.slug === slug)
}

export const ARTICLE_CATEGORIES = Array.from(new Set(ARTICLES.map(a => a.category)))
