import { notFound } from "next/navigation";
import LocaleNotFound from "../not-found";
import { NOT_FOUND_PATH } from "@/lib/routes";

export { generateMetadata } from "../not-found";

/**
 * The 404 page. proxy.ts sends every address that is no page here, with status 404; anything that comes
 * another way is an error, so it can never answer 200.
 */
export default async function CatchAllPage({ params }: { params: Promise<{ rest: string[] }> }) {
    if ((await params).rest.join('/') !== NOT_FOUND_PATH) notFound();
    return <LocaleNotFound />;
}
