/** A title as the firm published it; a compound such as "Agri-Food" never breaks across lines at its hyphen. */
export default function ArticleTitle({ text }: { text: string }) {
    return text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part));
}
