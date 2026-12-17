import {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
 
/**
 * Profile pages of the previous website. Each one now opens that person's page here.
 * Frozen list: do not derive it from data/people.ts, where people come and go.
 */
const PROFILE_ROWS = [
    'worawut-krairit', 'shawn-krairit',
    'benjawan-rasdusade', 'maneenuch-chansiricharoengul', 'nipa-pakdeechanuan', 'orapin-piriyapanyaporn', 'rachod-chankaew', 'saranarat-wisesla',
    'chanon-koaykul', 'kamol-kongpientam', 'kittitad-rattanakuha', 'montri-pumingsri', 'nattapas-kempusit', 'titinun-pholnangen', 'wanchai-kijchanpaiboon',
    'jirarat-jundee', 'khunlarpus-srisombulananont', 'orawan-samuseneeto',
    'narut-siriphattrasophon', 'suwanan-chongcharoen',
];
/** Profiles of the previous website that have no row on the People page (Hataichanok: off the website for now, 13 December 2026). */
const PROFILE_NO_ROW = ['phongpat-laogotee', 'arpamon-sueaim', 'kasamarat-sapsomboon', 'hataichanok-porramasetanatikul'];
const LOCALE = ':locale(en|th|cn)';

const nextConfig: NextConfig = {
    devIndicators: false,
    // React view transitions on route changes (cross-fade, shared photos between pages)
    experimental: { viewTransition: true },
    // on any address but dejudomlaw.com (the test address, localhost) search engines are told to stay away: SITE_HOST in lib/seo.ts
    async headers() {
        return [{ source: '/:path*', missing: [{ type: 'host', value: 'dejudomlaw\\.com' }], headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
    },
    async redirects() {
        return [
            { source: `/${LOCALE}/about/dej-udom-krairit`, destination: '/:locale/about/founder', permanent: false },
            ...PROFILE_ROWS.map(slug => ({ source: `/${LOCALE}/about/${slug}`, destination: `/:locale/about/people/${slug}`, permanent: false })),
            ...PROFILE_NO_ROW.map(slug => ({ source: `/${LOCALE}/about/${slug}`, destination: '/:locale/about/people', permanent: false })),
        ];
    },
    images: {
        formats: ['image/avif', 'image/webp'],
        // 60 for photos that lie under a shade, 75 for the rest
        qualities: [60, 75],
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'placehold.co',
                port: '',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: '*.r2.dev',
                port: '',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'flagcdn.com',
                port: '',
                pathname: '/**',
            },
        ]
    }
};
 
const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);