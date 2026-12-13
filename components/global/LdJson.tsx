/**
 * One block of structured data (JSON-LD) for search engines and AI assistants. It says only what the page itself
 * shows. `<` is escaped so text from the back office can never close the script.
 */
export default function LdJson({ data }: { data: object }) {
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
