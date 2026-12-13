/**
 * A title as the firm published it; a compound such as "Agri-Food" moves to the next line whole, and breaks at its
 * own hyphen only when it is wider than the line (a narrow phone), so it never runs past the page's edge.
 * The compound carries the underline of a link or heading around it, which a box would not otherwise show.
 */
export default function ArticleTitle({ text }: { text: string }) {
    return text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="inline-block max-w-full [text-decoration:inherit]">{part}</span> : part));
}
