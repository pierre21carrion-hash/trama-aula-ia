import type { Block } from "@/lib/course";
export function Blocks({ data }: { data: Block[] }) {
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < data.length; i++) {
    const b = data[i];
    if ("rows" in b) {
      nodes.push(
        <div
          key={i}
          className="tableScroll"
          tabIndex={0}
          aria-label="Tabla del documento"
        >
          <table>
            <thead>
              <tr>
                {b.rows[0].map((c, j) => (
                  <th key={j} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.slice(1).map((r, k) => (
                <tr key={k}>
                  {r.map((c, j) => (
                    <td key={j}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (b.url) {
      nodes.push(
        <p key={i}>
          <a href={b.url} target="_blank" rel="noreferrer">
            {b.text} ↗
          </a>
        </p>,
      );
      continue;
    }
    const ordered = /^\d+\. /.test(b.text);
    if (ordered || b.bullet) {
      const items = [];
      const start = i;
      while (i < data.length) {
        const item = data[i];
        if (
          !("text" in item) ||
          (ordered ? !/^\d+\. /.test(item.text) : !item.bullet)
        )
          break;
        items.push(
          <li key={i}>
            {ordered ? item.text.replace(/^\d+\. /, "") : item.text}
          </li>,
        );
        i++;
      }
      i--;
      nodes.push(
        ordered ? (
          <ol key={start} start={parseInt(b.text)}>
            {items}
          </ol>
        ) : (
          <ul key={start}>{items}</ul>
        ),
      );
    } else nodes.push(<p key={i}>{b.text}</p>);
  }
  return <>{nodes}</>;
}
