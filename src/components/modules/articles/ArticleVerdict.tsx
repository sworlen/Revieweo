interface ArticleVerdictProps {
  score?: number;
  pros?: string[];
  cons?: string[];
}

export function ArticleVerdict({ score = 0, pros = [], cons = [] }: ArticleVerdictProps) {
  return (
    <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <h3 className="text-lg font-semibold text-slate-100">Verdikt</h3>
      <p className="mt-2 text-sm text-cyan-300">Hodnocení: {score}%</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-emerald-600/30 bg-emerald-950/20 p-3">
          <p className="mb-2 text-xs uppercase text-emerald-300">Plusy</p>
          <ul className="list-disc space-y-1 pl-4 text-sm text-slate-200">
            {pros.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-rose-600/30 bg-rose-950/20 p-3">
          <p className="mb-2 text-xs uppercase text-rose-300">Mínusy</p>
          <ul className="list-disc space-y-1 pl-4 text-sm text-slate-200">
            {cons.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
