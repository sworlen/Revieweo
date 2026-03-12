"use client";

import { commandScore } from "command-score";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type CommandItem = {
  id: string;
  title: string;
  subtitle?: string;
  href?: string;
  action?: () => void;
};

const BASE_COMMANDS: CommandItem[] = [
  { id: "games", title: "Hry", subtitle: "Kategorie článků", href: "/?category=games" },
  { id: "movies", title: "Filmy", subtitle: "Kategorie článků", href: "/?category=movies" },
  { id: "anime", title: "Anime", subtitle: "Kategorie článků", href: "/?category=anime" },
  { id: "new-article", title: "Nový článek", subtitle: "Editor", href: "/admin/editor" },
  { id: "releases", title: "Kalendář vydání", subtitle: "Očekávané pecky", href: "/#releases" },
];

interface CommandBarProps {
  showTrigger?: boolean;
}

export function CommandBar({ showTrigger = true }: CommandBarProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

      if (isCmdK) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }

      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return BASE_COMMANDS;

    return BASE_COMMANDS
      .map((item) => ({ item, score: commandScore(item.title + " " + (item.subtitle ?? ""), query) }))
      .filter((row) => row.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((row) => row.item);
  }, [query]);

  return (
    <>
      {showTrigger ? (
        <button
          type="button"
          className="fixed right-4 top-4 z-30 inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-2 text-sm text-slate-200 hover:border-cyan-500"
          onClick={() => setOpen(true)}
        >
          <Search size={16} /> Cmd+K
        </button>
      ) : null}

      {open ? (
        <div className="fixed inset-0 z-40 bg-black/60 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div
            className="mx-auto mt-24 w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-900 p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              autoFocus
              placeholder="Hledat příkazy..."
              className="mb-3 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <ul className="max-h-80 space-y-1 overflow-y-auto">
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <li key={item.id}>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="block w-full rounded-md border border-transparent px-3 py-2 text-left hover:border-slate-700 hover:bg-slate-800"
                        onClick={() => setOpen(false)}
                      >
                        <p className="text-sm font-medium text-slate-100">{item.title}</p>
                        {item.subtitle ? <p className="text-xs text-slate-400">{item.subtitle}</p> : null}
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="w-full rounded-md border border-transparent px-3 py-2 text-left hover:border-slate-700 hover:bg-slate-800"
                        onClick={() => {
                          item.action?.();
                          setOpen(false);
                        }}
                      >
                        <p className="text-sm font-medium text-slate-100">{item.title}</p>
                        {item.subtitle ? <p className="text-xs text-slate-400">{item.subtitle}</p> : null}
                      </button>
                    )}
                  </li>
                ))
              ) : (
                <li className="px-3 py-2 text-sm text-slate-400">Nenalezeny žádné výsledky.</li>
              )}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
