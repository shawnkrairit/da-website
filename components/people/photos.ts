import type { PeopleGroup } from '@/data/people'

/** The photo each practice has everywhere on this site, beside its department's names and on its people's pages. Never a face. */
export const PEOPLE_PHOTOS: Record<PeopleGroup, { image: string; focus?: string }> = {
    executive: { image: '/images/v3/chao-phraya-dusk-wide.jpg', focus: '88% 50%' },
    corporate: { image: '/images/v3/bangkok-spiral-wide.jpg', focus: '30% 50%' },
    litigation: { image: '/images/v3/litigation-columns.jpg', focus: '24% 50%' },
    ip: { image: '/images/v3/brand-design.jpg', focus: '45% 50%' },
    immigration: { image: '/images/v3/suvarnabhumi-hall.jpg', focus: '50% 50%' },
}
