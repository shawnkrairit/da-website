import type { LiveArticle, Topic } from "@/data/live-insights";

const CABINET = 'city-dusk-wide';

// the first of each is the photo of the topic's service page, where that page has one of its own
const TOPIC_PHOTOS: Record<Topic, [string, ...string[]]> = {
    corporate: ['bangkok-spiral-wide', 'office-lobby'],
    litigation: ['litigation-columns', 'architecture-columns'],
    tax: ['calculator-tax'],
    immigration: ['suvarnabhumi-hall', 'suvarnabhumi-concourse'],
    ip: ['brand-design'],
    employment: ['bangkok-station-stairs'],
    banking: ['finance-towers'],
    realestate: ['condo'],
    pdpa: ['architecture-columns'],
    boi: ['chao-phraya-dusk-wide'],
};

const path = (name: string) => `/images/v3/${name}.jpg`;

export function topicPhoto(topic: Topic) {
    return path(TOPIC_PHOTOS[topic][0]);
}

/**
 * One photo per article, chosen by its topics in order. No photo repeats within the set or one the page
 * already shows (`taken`). The first article on a Cabinet meeting takes a photo of the city, since several
 * weeks of them can stand side by side.
 */
export function photosFor(articles: LiveArticle[], taken: string[] = []): string[] {
    const used = new Set(taken);
    return articles.map(a => {
        const choice = [...(/cabinet/i.test(a.title) ? [CABINET] : []), ...a.topics.flatMap(k => TOPIC_PHOTOS[k])].map(path);
        const photo = choice.find(p => !used.has(p)) ?? choice[0];
        used.add(photo);
        return photo;
    });
}
