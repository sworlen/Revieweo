"use server";

export interface SeoResult {
  seoTitle: string;
  metaDescription: string;
}

function fallbackSeo(content: string): SeoResult {
  const plain = content.replace(/\s+/g, " ").trim();
  const base = plain.slice(0, 52) || "Revieweo článek";
  const description = (plain.slice(0, 160) || "Nový článek na Revieweo.").padEnd(20, ".");

  return {
    seoTitle: `${base} | Revieweo`,
    metaDescription: description.slice(0, 160),
  };
}

export async function generateSeoFromArticle(content: string): Promise<SeoResult> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || !content.trim()) {
    return fallbackSeo(content);
  }

  const prompt = `
Jsi SEO specialista pro mediální portál (games/movies/anime).
Z následujícího textu vytvoř:
1) SEO titulek (max 60 znaků)
2) Meta popis (max 160 znaků)

Vrať pouze validní JSON ve tvaru:
{"seoTitle":"...","metaDescription":"..."}

Text článku:
${content}
  `;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4 },
      }),
    },
  );

  if (!response.ok) {
    return fallbackSeo(content);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  try {
    const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(cleaned) as SeoResult;

    return {
      seoTitle: parsed.seoTitle.slice(0, 60),
      metaDescription: parsed.metaDescription.slice(0, 160),
    };
  } catch {
    return fallbackSeo(content);
  }
}
