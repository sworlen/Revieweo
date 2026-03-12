"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { firebaseAuth } from "@/lib/firebase/config";
import { useChameleonTheme } from "@/lib/hooks/useChameleonTheme";
import { awardXpForActivity } from "@/services/xp";
import { ArticleComments } from "./ArticleComments";
import { ArticleVerdict } from "./ArticleVerdict";
import { TiptapJsonRenderer } from "./TiptapJsonRenderer";

type ArticleData = {
  title: string;
  excerpt?: string;
  coverImage?: string;
  chameleonColor?: string;
  content?: Record<string, unknown>;
  rating?: { score?: number; pros?: string[]; cons?: string[] };
};

export function ArticleDetailClient({ article }: { article: ArticleData }) {
  const [uid, setUid] = useState<string | null>(null);
  const [awarded, setAwarded] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [isPending, startTransition] = useTransition();
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useChameleonTheme(article.chameleonColor);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      setUid(user?.uid ?? null);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!uid || awarded || !sentinelRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry.isIntersecting) return;

        startTransition(async () => {
          try {
            const result = await awardXpForActivity(uid, "read_article");
            setAwarded(true);
            setMessage(result.leveledUp ? `+${result.delta} XP • Level up na ${result.level}!` : `+${result.delta} XP`);
          } catch {
            setMessage("XP se nepodařilo připsat.");
          }
        });
      },
      { threshold: 0.9 },
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [uid, awarded]);

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-8">
      <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <img
          src={article.coverImage || "https://placehold.co/1200x480/0f172a/e2e8f0?text=Article"}
          alt={article.title}
          className="mb-6 h-64 w-full rounded-xl object-cover"
        />
        <h1 className="text-3xl font-bold text-slate-100">{article.title}</h1>
        <p className="mt-2 text-slate-300">{article.excerpt}</p>

        <div className="mt-6">
          <TiptapJsonRenderer content={article.content} />
        </div>

        <ArticleVerdict
          score={article.rating?.score}
          pros={article.rating?.pros}
          cons={article.rating?.cons}
        />
        <ArticleComments />

        <div ref={sentinelRef} className="mt-8 h-4" />
        <p className="text-sm text-cyan-300">{isPending ? "Připisuji XP..." : message}</p>
      </article>
    </main>
  );
}
