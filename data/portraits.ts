/**
 * The people who have a portrait. From the firm's own website (dejudomlaw.com), 13 December 2026, cropped by face
 * detection (docs/internal/portraits-20261213) so they match: public/images/people/<slug>.webp, 1200 x 1500, for the
 * person's page, the face about 38% of the width (more for the four photographs taken closer) and the eyes 36% down;
 * thumbs/<slug>.webp, 480 x 600, for the People list, where they sit side by side, all exactly alike: the face 46% of
 * the width, the eyes 40% down. White grounds, multiplied onto stone on the page as the founder's is.
 */
const WITH_PORTRAIT = new Set([
    'arpamon-sueaim',
    'benjawan-rasdusade',
    'chanon-koaykul',
    'jirarat-jundee',
    'kamol-kongpientam',
    'kasamarat-sapsomboon',
    'khunlarpus-srisombulananont',
    'kittitad-rattanakuha',
    'maneenuch-chansiricharoengul',
    'montri-pumingsri',
    'narut-siriphattrasophon',
    'nattapas-kempusit',
    'nipa-pakdeechanuan',
    'orapin-piriyapanyaporn',
    'orawan-samuseneeto',
    'phongpat-laogotee',
    'rachod-chankaew',
    'saranarat-wisesla',
    'shawn-krairit',
    'suwanan-chongcharoen',
    'titinun-pholnangen',
    'wanchai-kijchanpaiboon',
    'worawut-krairit',
])

export const PORTRAIT_SIZE = { width: 1200, height: 1500 }
export const portraitOf = (slug: string) => (WITH_PORTRAIT.has(slug) ? `/images/people/${slug}.webp` : undefined)
export const thumbOf = (slug: string) => (WITH_PORTRAIT.has(slug) ? `/images/people/thumbs/${slug}.webp` : undefined)
