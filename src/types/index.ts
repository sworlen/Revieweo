export type UserRole = "admin" | "editor" | "user";
export type ArticleCategory = "games" | "movies" | "anime";
export type ArticleStatus = "draft" | "published";

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  xp: number;
  level: number;
  discordId?: string;
  badges: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ArticleRating {
  score: number;
  pros: string[];
  cons: string[];
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  content: Record<string, unknown>;
  excerpt: string;
  coverImage?: string;
  authorId: string;
  category: ArticleCategory;
  tags: string[];
  rating: ArticleRating;
  chameleonColor: string;
  createdAt: string;
  updatedAt: string;
  status: ArticleStatus;
}

export type ReleaseType = "game" | "movie" | "anime";

export interface Release {
  id: string;
  title: string;
  releaseDate: string;
  platform: string;
  type: ReleaseType;
  externalId: string;
  source: "IGDB" | "TMDB" | "JIKAN";
}

export interface Comment {
  id: string;
  articleId: string;
  userId: string;
  parentId?: string;
  content: string;
  likesCount: number;
  createdAt: string;
  updatedAt: string;
}
