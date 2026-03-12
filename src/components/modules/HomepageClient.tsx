"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";

import { firebaseDb } from "@/lib/firebase/config";

type ArticleItem = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: string;
  category?: string;
  createdAt?: string;
};

type ReleaseItem = {
  id: string;
  title: string;
  releaseDate?: string;
  platform?: string;
  type?: string;
};

function SkeletonCard() {
  return <div className="h-40 animate-pulse rounded-xl bg-slate-800/80" />;
}

export function HomepageClient({ category }: { category?: string }) {
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [releases, setReleases] = useState<ReleaseItem[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoadingArticles(true);

      const articlesRef = collection(firebaseDb, "articles");
      const articlesQuery = category
        ? query(
            articlesRef,
            where("status", "==", "published"),
            where("category", "==", category),
            orderBy("createdAt", "desc"),
            limit(12),
          )
        : query(articlesRef, where("status", "==", "published"), orderBy("createdAt", "desc"), limit(12));

      const releasesQuery = query(collection(firebaseDb, "releases"), orderBy("releaseDate", "asc"), limit(8));

      const [articleSnap, releaseSnap] = await Promise.all([getDocs(articlesQuery), getDocs(releasesQuery)]);

      setArticles(articleSnap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<ArticleItem, "id">) })));
      setReleases(releaseSnap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<ReleaseItem, "id">) })));
      setLoadingArticles(false);
    };

    void load();
  }, [category]);

  const heroArticle = useMemo(() => articles[0], [articles]);
  const gridArticles = useMemo(() => articles.slice(1), [articles]);

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
      >
        {heroArticle ? (
          <Link href={`/articles/${heroArticle.slug}`} className="block">
            <img
              src={heroArticle.coverImage || "https://placehold.co/1200x480/0f172a/e2e8f0?text=Revieweo+Hero"}
              alt={heroArticle.title}
              className="h-64 w-full object-cover md:h-80"
            />
            <div className="p-5">
              <p className="text-xs uppercase tracking-[0.15em] text-cyan-300">Hero článek</p>
              <h1 className="mt-2 text-2xl font-semibold text-slate-100">{heroArticle.title}</h1>
              <p className="mt-2 text-slate-300">{heroArticle.excerpt}</p>
            </div>
          </Link>
        ) : (
          <div className="p-5">
            <SkeletonCard />
          </div>
        )}
      </motion.section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section>
          <h2 className="mb-3 text-lg font-semibold text-slate-100">Nejnovější novinky</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {loadingArticles
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : gridArticles.map((article) => (
                  <Link
                    key={article.id}
                    href={`/articles/${article.slug}`}
                    className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-cyan-500"
                  >
                    <p className="text-xs uppercase tracking-wide text-cyan-300">{article.category ?? "news"}</p>
                    <h3 className="mt-2 text-base font-semibold text-slate-100">{article.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{article.excerpt}</p>
                  </Link>
                ))}
          </div>
        </section>

        <aside id="releases" className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="text-lg font-semibold text-slate-100">Očekávané pecky</h2>
          <ul className="mt-3 space-y-2">
            {releases.map((release) => (
              <li key={release.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <p className="text-sm font-medium text-slate-100">{release.title}</p>
                <p className="text-xs text-slate-400">
                  {release.releaseDate} • {release.platform ?? release.type}
                </p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  );
}
