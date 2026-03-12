import { notFound } from "next/navigation";

import { ArticleDetailClient } from "@/components/modules/articles/ArticleDetailClient";
import { adminDb } from "@/lib/firebase/admin";

export default async function ArticleDetailPage({ params }: { params: { slug: string } }) {
  const snap = await adminDb
    .collection("articles")
    .where("slug", "==", params.slug)
    .limit(1)
    .get();

  const doc = snap.docs[0];
  if (!doc) {
    notFound();
  }

  const data = doc.data() as {
    title: string;
    excerpt?: string;
    coverImage?: string;
    chameleonColor?: string;
    content?: Record<string, unknown>;
    rating?: { score?: number; pros?: string[]; cons?: string[] };
  };

  return <ArticleDetailClient article={data} />;
}
