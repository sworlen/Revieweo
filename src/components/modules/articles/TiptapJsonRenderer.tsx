interface TiptapNode {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
}

function renderInline(nodes: TiptapNode[] = [], keyPrefix = "inline") {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;

    if (node.type === "text") {
      return <span key={key}>{node.text}</span>;
    }

    if (node.type === "hardBreak") {
      return <br key={key} />;
    }

    if (node.type === "image") {
      const src = String(node.attrs?.src ?? "");
      return <img key={key} src={src} alt="article" className="my-3 rounded-lg" />;
    }

    if (node.type === "youtube") {
      const src = String(node.attrs?.src ?? "");
      return (
        <iframe
          key={key}
          src={src}
          className="my-4 h-64 w-full rounded-lg"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      );
    }

    return <span key={key}>{renderInline(node.content, key)}</span>;
  });
}

export function TiptapJsonRenderer({ content }: { content?: Record<string, unknown> }) {
  const root = content as { content?: TiptapNode[] } | undefined;

  return (
    <div className="space-y-4">
      {root?.content?.map((node, index) => {
        const key = `block-${index}`;

        if (node.type === "heading") {
          const level = Number(node.attrs?.level ?? 2);
          if (level === 1) {
            return <h1 key={key} className="text-3xl font-bold text-slate-100">{renderInline(node.content, key)}</h1>;
          }
          return <h2 key={key} className="text-2xl font-semibold text-slate-100">{renderInline(node.content, key)}</h2>;
        }

        if (node.type === "bulletList") {
          return (
            <ul key={key} className="list-disc space-y-2 pl-6 text-slate-200">
              {(node.content ?? []).map((item, i) => (
                <li key={`${key}-${i}`}>{renderInline(item.content, `${key}-${i}`)}</li>
              ))}
            </ul>
          );
        }

        if (node.type === "paragraph") {
          return <p key={key} className="text-slate-200">{renderInline(node.content, key)}</p>;
        }

        return <div key={key}>{renderInline(node.content, key)}</div>;
      })}
    </div>
  );
}
