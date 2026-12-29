import type { Config, Context } from "@netlify/edge-functions";
import { getStore } from "@netlify/blobs";

interface ArticleMeta {
  slug: string;
  title: string;
  subtitle?: string;
  excerpt?: string;
  author?: string;
  origin?: string;
  categoryLabel?: string;
  coverImage?: string;
  coverMediaKey?: string;
  status?: string;
}

const STATIC_SEED_ARTICLES: ArticleMeta[] = [
  {
    slug: "aceh-tidak-kekurangan-gagasan-kita-hanya-butuh-ruang",
    title: "Aceh Tidak Kekurangan Gagasan, Kita Hanya Butuh Ruang untuk Menuliskannya",
    subtitle:
      "Catatan pembuka Redaksi Beusare untuk menyambut penulis muda, pelajar, mahasiswa, dan warga dari seluruh 23 kabupaten/kota di Aceh.",
    author: "Redaksi Beusare",
    origin: "Banda Aceh",
    categoryLabel: "Opini & Gagasan",
    status: "approved",
  },
];

const SAFE_COVER_FILE_RE = /^cover\/([a-zA-Z0-9._-]+)$/;
const OG_START_MARKER = "<!-- OG_META_START -->";
const OG_END_MARKER = "<!-- OG_META_END -->";

function escapeAttr(value: string): string {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanSnippet(value: string, maxLen = 220): string {
  const normalized = String(value || "").replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}

function extractCoverFileName(article: ArticleMeta): string | null {
  if (typeof article.coverMediaKey === "string") {
    const match = article.coverMediaKey.trim().match(SAFE_COVER_FILE_RE);
    if (match) return match[1];
  }
  if (typeof article.coverImage === "string") {
    const raw = article.coverImage.trim();
    const keyParamMatch = raw.match(/[?&]key=([^&]+)/);
    if (keyParamMatch) {
      try {
        const decoded = decodeURIComponent(keyParamMatch[1]).trim();
        const match = decoded.match(SAFE_COVER_FILE_RE);
        if (match) return match[1];
      } catch {
        // Ignore malformed percent-encoding
      }
    }
    const directPathMatch = raw.match(/\/api\/media\/cover\/([a-zA-Z0-9._-]+)$/);
    if (directPathMatch) return directPathMatch[1];
  }
  return null;
}

function resolveOgImageUrl(article: ArticleMeta, siteOrigin: string): string {
  const coverFile = extractCoverFileName(article);
  if (coverFile) {
    // Clean .jpg URL served through Netlify Image CDN (1200x630 JPEG, ~80-160 KB)
    // so WhatsApp, Telegram, Facebook, and X always render a crisp large thumbnail.
    return `${siteOrigin}/og/cover/${encodeURIComponent(coverFile)}/preview.jpg`;
  }

  if (typeof article.coverImage === "string" && article.coverImage.trim()) {
    const raw = article.coverImage.trim();
    if (/^https?:\/\//i.test(raw)) return raw;
    if (raw.startsWith("/")) return `${siteOrigin}${raw}`;
  }

  return `${siteOrigin}/assets/og-beusare.jpg`;
}

async function findApprovedArticleBySlug(
  slug: string,
  context: Context
): Promise<ArticleMeta | null> {
  const isProd = context.deploy?.context === "production";
  const storeName = isProd ? "beusare-ruang-tulisan" : "beusare-tulisan-preview";

  try {
    const store = getStore({ name: storeName, consistency: "strong" });
    const { blobs } = await store.list({ prefix: "entry/" });
    const recentKeys = blobs
      .map((b) => b.key)
      .sort()
      .reverse()
      .slice(0, 120);

    // Fast path: match the 6-char random suffix appended to both slug and blob key
    const suffixMatch = slug.match(/-([a-z0-9]{6})$/i);
    if (suffixMatch) {
      const suffix = `-${suffixMatch[1].toLowerCase()}`;
      const candidateKeys = recentKeys.filter((k) => k.toLowerCase().endsWith(suffix));
      for (const key of candidateKeys) {
        const item = (await store.get(key, { type: "json" })) as ArticleMeta | null;
        if (item && item.status === "approved" && item.slug === slug) {
          return item;
        }
      }
    }

    // Fallback scan for articles whose slug suffix differs from blob key
    const checked = new Set<string>(
      suffixMatch
        ? recentKeys.filter((k) => k.toLowerCase().endsWith(`-${suffixMatch[1].toLowerCase()}`))
        : []
    );
    const remainingKeys = recentKeys.filter((k) => !checked.has(k));

    const loaded = await Promise.all(
      remainingKeys.map(async (key) => {
        const item = (await store.get(key, { type: "json" })) as ArticleMeta | null;
        if (!item || item.status !== "approved" || item.slug !== slug) return null;
        return item;
      })
    );

    const found = loaded.find((item): item is ArticleMeta => item !== null);
    if (found) return found;
  } catch (err) {
    console.error("tulisan-og blob lookup error:", err);
  }

  return STATIC_SEED_ARTICLES.find((a) => a.slug === slug) ?? null;
}

function buildMetaBlock(article: ArticleMeta, requestUrl: URL, siteOrigin: string): string {
  const title = cleanSnippet(article.title || "Ruang Beusare", 150);
  const fullTitle = `${title} — Ruang Beusare | beusare.org`;

  const rawDesc = cleanSnippet(article.subtitle || article.excerpt || "", 190);
  const authorLine = article.author ? `Oleh ${article.author.trim()} · Ruang Beusare` : "Ruang Beusare · beusare.org";
  const description = rawDesc ? `${rawDesc} (${authorLine})` : authorLine;

  const canonicalUrl = `${siteOrigin}${requestUrl.pathname}?slug=${encodeURIComponent(article.slug)}`;
  const ogImageUrl = resolveOgImageUrl(article, siteOrigin);

  return [
    OG_START_MARKER,
    `  <title>${escapeAttr(fullTitle)}</title>`,
    `  <meta name="description" content="${escapeAttr(description)}">`,
    `  <link rel="canonical" href="${escapeAttr(canonicalUrl)}">`,
    `  <meta property="og:type" content="article">`,
    `  <meta property="og:locale" content="id_ID">`,
    `  <meta property="og:site_name" content="Ruang Beusare — beusare.org">`,
    `  <meta property="og:url" content="${escapeAttr(canonicalUrl)}">`,
    `  <meta property="og:title" content="${escapeAttr(title)}">`,
    `  <meta property="og:description" content="${escapeAttr(description)}">`,
    `  <meta property="og:image" content="${escapeAttr(ogImageUrl)}">`,
    `  <meta property="og:image:secure_url" content="${escapeAttr(ogImageUrl)}">`,
    `  <meta property="og:image:type" content="image/jpeg">`,
    `  <meta property="og:image:width" content="1200">`,
    `  <meta property="og:image:height" content="630">`,
    `  <meta property="og:image:alt" content="${escapeAttr(title)}">`,
    `  <meta name="twitter:card" content="summary_large_image">`,
    `  <meta name="twitter:title" content="${escapeAttr(title)}">`,
    `  <meta name="twitter:description" content="${escapeAttr(description)}">`,
    `  <meta name="twitter:image" content="${escapeAttr(ogImageUrl)}">`,
    `  ${OG_END_MARKER}`,
  ].join("\n");
}

export default async (request: Request, context: Context): Promise<Response | undefined> => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return;
  }

  const url = new URL(request.url);
  const slug = (url.searchParams.get("slug") || "").trim();

  // No slug -> skip edge work completely and serve static tulisan.html directly
  if (!slug || slug.length > 160) {
    return;
  }

  const article = await findApprovedArticleBySlug(slug, context);
  if (!article) {
    return;
  }

  const originResponse = await context.next();
  const contentType = originResponse.headers.get("content-type") || "";
  if (!originResponse.ok || !contentType.toLowerCase().includes("text/html")) {
    return originResponse;
  }

  const siteOrigin = context.deploy?.context === "production" ? "https://beusare.org" : url.origin;
  const html = await originResponse.text();
  const startIdx = html.indexOf(OG_START_MARKER);
  const endIdx = html.indexOf(OG_END_MARKER);

  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    return new Response(request.method === "HEAD" ? null : html, originResponse);
  }

  const nextMeta = buildMetaBlock(article, url, siteOrigin);
  const updatedHtml =
    html.slice(0, startIdx) + nextMeta + html.slice(endIdx + OG_END_MARKER.length);

  const headers = new Headers(originResponse.headers);
  headers.delete("content-length");
  headers.delete("etag");
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set("cache-control", "public, max-age=0, must-revalidate");

  return new Response(request.method === "HEAD" ? null : updatedHtml, {
    status: originResponse.status,
    statusText: originResponse.statusText,
    headers,
  });
};

export const config: Config = {
  path: ["/tulisan", "/tulisan.html"],
  onError: "bypass",
};
