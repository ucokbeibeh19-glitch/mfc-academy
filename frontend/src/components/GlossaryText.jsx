import { useMemo, useState } from "react";
import glossaryTerms from "@/data/glossaryTerms";

const termsByLength = [...glossaryTerms].sort((a, b) => b.term.length - a.term.length);
const termsByName = new Map(termsByLength.map((entry) => [entry.term.toLocaleLowerCase(), entry]));
const glossaryPatternSource =
  `(^|[^\\p{L}\\p{N}_])(${termsByLength.map(({ term }) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?=$|[^\\p{L}\\p{N}_])`;

function TermPopover({ term }) {
  const [open, setOpen] = useState(false);
  return (
    <span className={`glossary-term-wrap${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="glossary-term"
        aria-expanded={open}
        aria-label={`Pengertian ${term.term}`}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        {term.term}
      </button>
      <span className="glossary-popover" role="tooltip">
        <strong>{term.term}</strong>
        <span>{term.shortDesc}</span>
        <em>Analogi: {term.analogy}</em>
      </span>
    </span>
  );
}

export default function GlossaryText({ text }) {
  const pieces = useMemo(() => {
    const result = [];
    let cursor = 0;
    const matcher = new RegExp(glossaryPatternSource, "giu");
    for (const match of text.matchAll(matcher)) {
      const termStart = match.index + match[1].length;
      const term = termsByName.get(match[2].toLocaleLowerCase());
      if (!term) continue;
      if (termStart > cursor) result.push(text.slice(cursor, termStart));
      result.push(<TermPopover key={`${termStart}-${term.term}`} term={term} />);
      cursor = termStart + match[2].length;
    }
    if (cursor < text.length) result.push(text.slice(cursor));
    return result;
  }, [text]);

  return <>{pieces}</>;
}
