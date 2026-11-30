import type { ReactNode } from "react";
import OpenAtTop from "@/components/global/OpenAtTop";
import PageFade from "@/components/global/PageFade";

/** Page transitions (durations in globals.css) and the small-scroll fix, on every route. */
export default function LocaleTemplate({ children }: { children: ReactNode }) {
    return (
        <>
            <OpenAtTop />
            <PageFade>{children}</PageFade>
        </>
    );
}
