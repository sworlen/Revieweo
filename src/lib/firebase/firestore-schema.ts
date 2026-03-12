import type { Article, Release, User } from "@/types";

/**
 * Firestore kolekce a doporučená struktura dokumentů pro Revieweo Infinity.
 */
export const COLLECTIONS = {
  articles: "articles",
  users: "users",
  releases: "releases",
} as const;

export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS];

/**
 * Kolekce `articles/{id}`
 */
export const articleDocumentExample: Article = {
  id: "gta-vi-review",
  title: "GTA VI Recenze",
  slug: "gta-vi-recenze",
  content: {
    blocks: [
      { type: "heading", data: { text: "Úvod" } },
      { type: "paragraph", data: { text: "Obsah článku ve strukturovaném JSON." } },
    ],
  },
  excerpt: "První dojmy a hluboká analýza GTA VI.",
  coverImage: "https://cdn.revieweo.com/articles/gta-vi-cover.jpg",
  authorId: "uid_editor_1",
  category: "games",
  tags: ["gta", "rockstar", "open-world"],
  rating: {
    score: 9.4,
    pros: ["Silný příběh", "Technický skok"],
    cons: ["Občasné framedropy"],
  },
  chameleonColor: "#4F46E5",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  status: "published",
};

/**
 * Kolekce `users/{uid}`
 */
export const userDocumentExample: User = {
  uid: "uid_user_1",
  email: "user@revieweo.com",
  displayName: "NeonOtaku",
  photoURL: "https://cdn.revieweo.com/avatars/neonotaku.png",
  role: "user",
  xp: 340,
  level: 3,
  discordId: "5522441199",
  badges: ["night-reader", "poll-master"],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

/**
 * Kolekce `releases/{id}`
 */
export const releaseDocumentExample: Release = {
  id: "igdb_12345",
  title: "GTA VI",
  releaseDate: "2026-10-12",
  platform: "PS5, Xbox Series X|S",
  type: "game",
  externalId: "12345",
  source: "IGDB",
};
