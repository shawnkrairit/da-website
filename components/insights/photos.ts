import type { Topic } from "@/data/articles";

/** The photo of each topic, beside its name in the list of articles; the one its service page has, where it has its own. */
const TOPIC_PHOTOS: Record<Topic, string> = {
    corporate: 'bangkok-spiral-wide',
    litigation: 'litigation-columns',
    tax: 'calculator-tax',
    immigration: 'suvarnabhumi-hall',
    ip: 'brand-design',
    employment: 'bangkok-station-stairs',
    banking: 'finance-towers',
    realestate: 'condo',
    pdpa: 'architecture-columns',
    boi: 'chao-phraya-dusk-wide',
};

export const topicPhoto = (topic: Topic) => `/images/v3/${TOPIC_PHOTOS[topic]}.jpg`;
