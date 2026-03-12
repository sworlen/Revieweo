export interface TmdbMovieReleaseItem {
  id: number;
  title: string;
  release_date: string;
}

const TMDB_API_BASE_URL = "https://api.themoviedb.org/3";

export async function fetchUpcomingTmdbReleases(page = 1): Promise<TmdbMovieReleaseItem[]> {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    throw new Error("Missing TMDB_API_KEY environment variable.");
  }

  const response = await fetch(
    `${TMDB_API_BASE_URL}/movie/upcoming?api_key=${apiKey}&language=cs-CZ&page=${page}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
    },
  );

  if (!response.ok) {
    throw new Error(`TMDB request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as { results: TmdbMovieReleaseItem[] };
  return payload.results;
}
