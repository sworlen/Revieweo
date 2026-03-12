import * as admin from "firebase-admin";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { logger } from "firebase-functions";

type ReleaseType = "game" | "movie" | "anime";

interface NormalizedRelease {
  id: string;
  title: string;
  releaseDate: string;
  platform: string;
  type: ReleaseType;
  externalId: string;
  source: "IGDB" | "TMDB";
  updatedAt: FirebaseFirestore.FieldValue;
}

interface IgdbReleaseItem {
  id: number;
  name: string;
  first_release_date?: number;
  platforms?: Array<{ name: string }>;
}

interface TmdbMovieReleaseItem {
  id: number;
  title: string;
  release_date: string;
}

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

async function fetchIgdbAccessToken(): Promise<string> {
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing IGDB credentials in Cloud Functions environment.");
  }

  const response = await fetch(
    `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`,
    { method: "POST" },
  );

  if (!response.ok) {
    throw new Error(`IGDB token error: ${response.status}`);
  }

  const payload = (await response.json()) as { access_token: string };
  return payload.access_token;
}

async function fetchIgdbReleases(): Promise<IgdbReleaseItem[]> {
  const clientId = process.env.IGDB_CLIENT_ID;
  if (!clientId) {
    throw new Error("Missing IGDB_CLIENT_ID.");
  }

  const accessToken = await fetchIgdbAccessToken();
  const nowSeconds = Math.floor(Date.now() / 1000);

  const query = `
    fields id,name,first_release_date,platforms.name;
    where first_release_date > ${nowSeconds};
    sort first_release_date asc;
    limit 40;
  `;

  const response = await fetch("https://api.igdb.com/v4/games", {
    method: "POST",
    headers: {
      "Client-ID": clientId,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "text/plain",
    },
    body: query,
  });

  if (!response.ok) {
    throw new Error(`IGDB releases error: ${response.status}`);
  }

  return (await response.json()) as IgdbReleaseItem[];
}

async function fetchTmdbReleases(): Promise<TmdbMovieReleaseItem[]> {
  const tmdbApiKey = process.env.TMDB_API_KEY;
  if (!tmdbApiKey) {
    throw new Error("Missing TMDB_API_KEY.");
  }

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/upcoming?api_key=${tmdbApiKey}&language=cs-CZ&page=1`,
  );

  if (!response.ok) {
    throw new Error(`TMDB releases error: ${response.status}`);
  }

  const payload = (await response.json()) as { results: TmdbMovieReleaseItem[] };
  return payload.results;
}

function mapIgdbRelease(item: IgdbReleaseItem): NormalizedRelease | null {
  if (!item.first_release_date) return null;

  return {
    id: `igdb_${item.id}`,
    title: item.name,
    releaseDate: new Date(item.first_release_date * 1000).toISOString().slice(0, 10),
    platform: item.platforms?.map((p) => p.name).join(", ") || "TBA",
    type: "game",
    externalId: String(item.id),
    source: "IGDB",
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
}

function mapTmdbRelease(item: TmdbMovieReleaseItem): NormalizedRelease {
  return {
    id: `tmdb_${item.id}`,
    title: item.title,
    releaseDate: item.release_date,
    platform: "Cinema",
    type: "movie",
    externalId: String(item.id),
    source: "TMDB",
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
}

async function upsertReleases(releases: NormalizedRelease[]) {
  const batch = db.batch();

  releases.forEach((release) => {
    const docRef = db.collection("releases").doc(release.id);
    batch.set(docRef, release, { merge: true });
  });

  await batch.commit();
}

export const syncReleases = onSchedule(
  {
    schedule: "every day 06:00",
    timeZone: "Europe/Prague",
    memory: "256MiB",
    region: "europe-west1",
  },
  async () => {
    logger.info("Starting daily releases sync...");

    const [igdbItems, tmdbItems] = await Promise.all([fetchIgdbReleases(), fetchTmdbReleases()]);

    const normalized = [
      ...igdbItems.map(mapIgdbRelease).filter((item): item is NormalizedRelease => item !== null),
      ...tmdbItems.map(mapTmdbRelease),
    ];

    await upsertReleases(normalized);
    logger.info("Releases sync completed", { count: normalized.length });
  },
);
