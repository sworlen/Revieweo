import { Node, mergeAttributes } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    verdictBox: {
      setVerdictBox: (attrs?: {
        score?: number;
        pros?: string;
        cons?: string;
      }) => ReturnType;
    };
  }
}

export const VerdictBox = Node.create({
  name: "verdictBox",
  group: "block",
  atom: true,

  addAttributes() {
    return {
      score: { default: 85 },
      pros: { default: "Silné stránky..." },
      cons: { default: "Slabší stránky..." },
    };
  },

  parseHTML() {
    return [{ tag: "revieweo-verdict-box" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["revieweo-verdict-box", mergeAttributes(HTMLAttributes)];
  },

  addCommands() {
    return {
      setVerdictBox:
        (attrs = {}) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs,
          }),
    };
  },

  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("div");
      dom.className =
        "my-4 rounded-xl border border-emerald-600/40 bg-emerald-950/20 p-4";

      const score = Number(node.attrs.score ?? 0);
      const scoreRow = document.createElement("div");
      scoreRow.className = "mb-3 text-sm font-semibold text-emerald-300";
      scoreRow.textContent = `Verdict: ${score}%`;

      const columns = document.createElement("div");
      columns.className = "grid grid-cols-1 gap-3 md:grid-cols-2";

      const pros = document.createElement("div");
      pros.className = "rounded-lg border border-emerald-500/30 bg-black/20 p-3 text-sm text-slate-200";
      pros.innerHTML = `<p class='mb-2 text-xs uppercase tracking-wider text-emerald-300'>+ Plusy</p><p>${node.attrs.pros}</p>`;

      const cons = document.createElement("div");
      cons.className = "rounded-lg border border-rose-500/30 bg-black/20 p-3 text-sm text-slate-200";
      cons.innerHTML = `<p class='mb-2 text-xs uppercase tracking-wider text-rose-300'>− Mínusy</p><p>${node.attrs.cons}</p>`;

      columns.appendChild(pros);
      columns.appendChild(cons);

      dom.appendChild(scoreRow);
      dom.appendChild(columns);

      return { dom };
    };
  },
});
