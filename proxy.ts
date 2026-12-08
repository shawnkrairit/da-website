import { NextRequest, NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { auth } from "./lib/auth";
import { contentHas } from "./lib/content";
import { contentPage, isPage, NOT_FOUND_PATH } from "./lib/routes";

const intlMiddleware = createIntlMiddleware(routing);

/**
 * The Chinese pages live under /cn, which no browser asks for: it says zh-CN, zh-TW or zh. When Chinese is the
 * first of our languages it would rather read, the language detection is told "cn".
 */
function prefersChinese(header: string | null) {
    const first = (header ?? "").split(",")
        .map((part, i) => {
            const [tag, ...rest] = part.trim().toLowerCase().split(";");
            const q = Number(rest.map(r => r.trim()).find(r => r.startsWith("q="))?.slice(2) ?? 1);
            return { lang: tag.trim().split("-")[0], q: Number.isNaN(q) ? 0 : q, i };
        })
        .filter(x => x.q > 0 && ["en", "th", "zh"].includes(x.lang))
        .sort((a, b) => b.q - a.q || a.i - b.i)[0];
    return first?.lang === "zh";
}

function localised(request: NextRequest) {
    if (!prefersChinese(request.headers.get("accept-language"))) return intlMiddleware(request);
    const headers = new Headers(request.headers);
    headers.set("accept-language", "cn");
    return intlMiddleware(new NextRequest(request, { headers }));
}

export default async function proxy(request: NextRequest) {
    let { pathname } = request.nextUrl;
    try { pathname = decodeURI(pathname); } catch { return NextResponse.next(); } // not an address at all: Next answers 400

    if (pathname.startsWith("/api")) {
        return NextResponse.next();
    }

    if (pathname.startsWith("/admin")) {
        // nobody can sign themselves up: there is no sign-up page (lib/auth.ts)
        const publicAdminRoutes = ["/admin/login", "/admin/forgot-password"];
        if (publicAdminRoutes.includes(pathname)) {
            return NextResponse.next();
        }

        const session = await auth.api.getSession({ headers: request.headers });

        if (!session) {
            const loginUrl = new URL("/admin/login", request.url);
            loginUrl.searchParams.set("callbackUrl", pathname);
            return NextResponse.redirect(loginUrl);
        }

        return NextResponse.next();
    }

    // there is no prescreen index page: the list lives on the homepage
    const prescreen = /^\/(en|th|cn)\/prescreen\/?$/.exec(pathname);
    if (prescreen) {
        return NextResponse.redirect(new URL(`/${prescreen[1]}#online`, request.url));
    }

    // the language the address names, or the one the visitor will be sent to
    const response = localised(request);
    const prefix = /^\/(en|th|cn)(?=\/|$)/i.exec(pathname)?.[0] ?? "";
    const target = response.headers.get("location");
    const locale = prefix.slice(1).toLowerCase() || (target && new URL(target, request.url).pathname.split("/")[1]) || routing.defaultLocale;
    const path = pathname.slice(prefix.length);

    // /about/<name> without a language goes on to the old profile redirects (next.config.ts), which need one
    if (isPage(path) || (!prefix && /^\/(about\/[^/]+|prescreen)\/?$/.test(path))) return response;
    // a person or an article: published, or a draft while a member of the team previews it (draft mode)
    const content = contentPage(path);
    if (content && await contentHas(content.kind, content.slug, request.cookies.has("__prerender_bypass")).catch(() => false)) return response;

    // an address that is no page: the 404 page in that language, as a real page, so it has text, a title and a language
    // without JavaScript (notFound() alone is sent as an empty document)
    const headers = new Headers(request.headers);
    headers.set("X-NEXT-INTL-LOCALE", locale);
    return NextResponse.rewrite(new URL(`/${locale}/${NOT_FOUND_PATH}`, request.url), { status: 404, request: { headers } });
}

export const config = {
    // under a language every address comes through here, also one with a dot in it; elsewhere a dot means a file.
    // /api/ is left out: the proxy passes it on anyway, and here it would cut a request body at 10 MB (documents, app/api/documents)
    matcher: ["/((?!api/|_next|_vercel|.*\\..*).*)", "/(en|th|cn)/:path*"],
};
