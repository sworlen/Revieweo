export interface IgdbReleaseItem {
  id: number;
  name: string;
  first_release_date?: number;
  platforms?: Array<{ name: string }>;
}

const TWITCH_TOKEN_URL = "https://id.twitch.tv/oauth2/token";
const IGDB_API_URL = "https://api.igdb.com/v4/games";

async function getIgdbAccessToken(): Promise<string> {
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing IGDB_CLIENT_ID or IGDB_CLIENT_SECRET environment variables.");
  }

  const response = await fetch(
    `${TWITCH_TOKEN_URL}?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`,
    { method: "POST" },
  );

  if (!response.ok) {
    throw new Error(`Unable to get IGDB access token: ${response.status}`);
  }

  const payload = (await response.json()) as { access_token: string };
  return payload.access_token;
}

export async function fetchUpcomingIgdbReleases(limit = 30): Promise<IgdbReleaseItem[]> {
  const clientId = process.env.IGDB_CLIENT_ID;
  if (!clientId) {
    throw new Error("Missing IGDB_CLIENT_ID environment variable.");
  }

  const accessToken = await getIgdbAccessToken();
  const nowSeconds = Math.floor(Date.now() / 1000);

  const query = `
    fields id,name,first_release_date,platforms.name;
    where first_release_date > ${nowSeconds};
    sort first_release_date asc;
    limit ${limit};
  `;

  const response = await fetch(IGDB_API_URL, {
    method: "POST",
    headers: {
      "Client-ID": clientId,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "text/plain",
    },
    body: query,
  });

  if (!response.ok) {
    throw new Error(`IGDB request failed with status ${response.status}`);
  }

  return (await response.json()) as IgdbReleaseItem[];
}
