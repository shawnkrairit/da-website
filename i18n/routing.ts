import {defineRouting} from 'next-intl/routing';
 
export const routing = defineRouting({
  localeDetection: true,
  // page metadata (lib/seo.ts) owns hreflang; the HTTP Link header would contradict it
  alternateLinks: false,
  // A list of all locales that are supported
  locales: ['en', 'th', 'cn'],
 
  // Used when no locale matches
  defaultLocale: 'en'
});