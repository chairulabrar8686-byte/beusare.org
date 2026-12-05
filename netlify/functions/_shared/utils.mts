import crypto from "node:crypto";
import type { Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

export const ACEH_23_REGIONS = new Set([
  "Kota Banda Aceh",
  "Kabupaten Aceh Besar",
  "Kota Sabang",
  "Kabupaten Pidie",
  "Kabupaten Pidie Jaya",
  "Kabupaten Bireuen",
  "Kota Lhokseumawe",
  "Kabupaten Aceh Utara",
  "Kabupaten Aceh Timur",
  "Kota Langsa",
  "Kabupaten Aceh Tamiang",
  "Kabupaten Bener Meriah",
  "Kabupaten Aceh Tengah",
  "Kabupaten Gayo Lues",
  "Kabupaten Aceh Tenggara",
  "Kabupaten Aceh Jaya",
  "Kabupaten Aceh Barat",
  "Kabupaten Nagan Raya",
  "Kabupaten Aceh Barat Daya",
  "Kabupaten Aceh Selatan",
  "Kota Subulussalam",
  "Kabupaten Aceh Singkil",
  "Kabupaten Simeulue",
]);

export const GABUNG_REGIONS = new Set([
  ...ACEH_23_REGIONS,
  "Diaspora Aceh / Luar Aceh",
]);

export const ALLOWED_PILAR = new Set([
  "Beusare Peduli",
  "Beusare Cerdas",
  "Beusare Berdaya",
  "Beusare Sinergi",
  "Beusare Lestari",
]);

export const ALLOWED_JENIS = new Set([
  "Usulan Event Daerah",
  "Persoalan & Solusi",
  "Kolaborasi Komunitas",
]);

export const ALLOWED_GABUNG_PERAN = new Set([
  "Relawan Lapangan",
  "Kolaborator Komunitas",
  "Kontributor Gagasan & Pengajar",
  "Mitra & Pendukung Program",
]);

export const TULISAN_CATEGORY_LABELS: Record<string, string> = {
  opini: "Opini & Gagasan",
  pendidikan: "Pendidikan",
  budaya: "Budaya & Sejarah",
  daerah: "Cerita Daerah",
};

export const ALLOWED_FONT_STYLES = new Set(["sans", "serif", "display"]);
export const ALLOWED_TEXT_ALIGNS = new Set(["justify", "left"]);

const ALLOWED_HTML_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "h2",
  "h3",
  "blockquote",
  "ul",
  "ol",
  "li",
  "div",
  "span",
]);

const VOID_HTML_TAGS = new Set(["br"]);

export function sanitizeRichHtml(raw: unknown, maxLen = 45000): string {
  if (typeof raw !== "string") return "";
  let html = raw.slice(0, maxLen);

  // Strip dangerous container tags and their entire contents
  html = html.replace(/<(script|style|iframe|object|embed|svg|math|noscript)[^>]*>[\s\S]*?<\/\1>/gi, "");
  html = html.replace(/<!--[\s\S]*?-->/g, "");

  // Normalize every remaining HTML tag against strict allowlist
  html = html.replace(/<\s*(\/?)\s*([a-z0-9]+)([^>]*)>/gi, (_match, slash: string, rawTag: string, attrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_HTML_TAGS.has(tag)) return "";
    if (slash) {
      return VOID_HTML_TAGS.has(tag) ? "" : `</${tag}>`;
    }
    if (VOID_HTML_TAGS.has(tag)) return "<br>";

    // Only allow safe text-align inside style attribute
    let safeAttr = "";
    const styleMatch = attrs.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (styleMatch) {
      const styleBody = styleMatch[1] || styleMatch[2] || "";
      const alignMatch = styleBody.match(/\btext-align\s*:\s*(left|center|right|justify)\b/i);
      if (alignMatch) {
        safeAttr = ` style="text-align:${alignMatch[1].toLowerCase()};"`;
      }
    } else {
      const alignAttr = attrs.match(/\balign\s*=\s*(?:"(left|center|right|justify)"|'(left|center|right|justify)'|(left|center|right|justify))/i);
      if (alignAttr) {
        const val = (alignAttr[1] || alignAttr[2] || alignAttr[3] || "").toLowerCase();
        safeAttr = ` style="text-align:${val};"`;
      }
    }

    return `<${tag}${safeAttr}>`;
  });

  return html.trim();
}

export function htmlToParagraphs(html: string): string[] {
  const withBreaks = html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*(p|div|h2|h3|blockquote|li)\s*>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  return withBreaks
    .split(/\n{2,}|\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length > 0);
}

export type StoreKind = "aspirasi" | "gabung" | "tulisan" | "media";

export function getBeusareStore(context: Context, kind: StoreKind) {
  const isProd = context.deploy?.context === "production";
  const names: Record<StoreKind, [string, string]> = {
    aspirasi: ["beusare-aspirasi-23-daerah", "beusare-aspirasi-preview"],
    gabung: ["beusare-gabung-relawan", "beusare-gabung-preview"],
    tulisan: ["beusare-ruang-tulisan", "beusare-tulisan-preview"],
    media: ["beusare-ruang-media", "beusare-media-preview"],
  };
  const [prodName, previewName] = names[kind];
  return getStore({ name: isProd ? prodName : previewName, consistency: "strong" });
}

export interface ParsedImageUpload {
  buffer: Buffer;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  ext: "jpg" | "png" | "webp";
}

const MAX_IMAGE_BYTES = 1_500_000; // 1.5 MB max after client compression

export function parseAndValidateImageDataUrl(input: unknown): ParsedImageUpload {
  if (typeof input !== "string" || !input.startsWith("data:image/")) {
    throw new Error("Format gambar tidak valid. Gunakan JPG, PNG, atau WebP.");
  }

  const match = input.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) {
    throw new Error("Format gambar tidak didukung. Gunakan file JPG, PNG, atau WebP.");
  }

  const base64Body = match[2].replace(/\s+/g, "");
  const buffer = Buffer.from(base64Body, "base64");

  if (buffer.length < 32) {
    throw new Error("File gambar terlalu kecil atau rusak.");
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Ukuran gambar terlalu besar (maksimal 1,5 MB setelah kompresi).");
  }

  // Verify actual binary magic bytes (prevent spoofed MIME types / XSS)
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";

  if (isWebp) {
    return { buffer, contentType: "image/webp", ext: "webp" };
  }
  if (isJpeg) {
    return { buffer, contentType: "image/jpeg", ext: "jpg" };
  }
  if (isPng) {
    return { buffer, contentType: "image/png", ext: "png" };
  }

  throw new Error("File tidak dikenali sebagai gambar JPG, PNG, atau WebP yang valid.");
}

export function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLen);
}

export function cleanMultiline(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim().slice(0, maxLen);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72);
}

export function formatDateId(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    });
  } catch {
    return "";
  }
}

export function estimateReadTime(paragraphs: string[]): string {
  const words = paragraphs
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  const mins = Math.max(2, Math.ceil(words / 200));
  return `${mins} menit baca`;
}

// ==========================================================================
// CONTENT SAFETY: PROFANITY & SPAM FILTER (ID / ACEH / EN + JUDOL)
// ==========================================================================
const HARD_BLOCK_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern:
      /\b(anjing|anjg|anjir+|anjay|bangsat|bgst|bajingan|kontol|kntl|memek|mmk|ngentot|ngentod|entot|pepek|perek|pelacur|lonte|sundal|jalang|jembut|jancok|jancuk|cok|goblok|goblog|tolol|bego|idiot|keparat|brengsek|bajing|tai|taik|kampret|pantek|pukimak|kimak|pantat|titit|colmek|coli|bokep|porno|porn|fuck|fck|shit|bitch|asshole|cunt|dick|whore)\b/i,
    reason: "Mengandung kata kasar atau tidak pantas",
  },
  {
    pattern:
      /\b(slot\s*gacor|judi\s*online|judol|situs\s*slot|maxwin|zeus\s*slot|togel|sbobet|bandar\s*togel|depo\s*receh|scatter\s*hitam|rtp\s*live|pragmatic\s*play|pinjol\s*ilegal)\b/i,
    reason: "Terdeteksi spam judi online atau promosi ilegal",
  },
  {
    pattern: /\b(aneuk\s*haram|aneuk\s*bui|aneuk\s*asee|asee\s*kareng|pukima|bui\s*darat|kaphe\s*laknat)\b/i,
    reason: "Mengandung umpatan atau ujaran kasar",
  },
];

function normalizeForModeration(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/@/g, "a")
    .replace(/\$/g, "s")
    .replace(/([a-z])\1{2,}/g, "$1$1")
    .replace(/[^a-z0-9\s.:/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface ContentSafetyResult {
  blocked: boolean;
  flagged: boolean;
  reasons: string[];
}

export function checkContentSafety(texts: string[]): ContentSafetyResult {
  const rawCombined = texts.filter(Boolean).join(" \n ");
  const normalized = normalizeForModeration(rawCombined);
  const reasons: string[] = [];
  let blocked = false;
  let flagged = false;

  for (const rule of HARD_BLOCK_PATTERNS) {
    if (rule.pattern.test(rawCombined) || rule.pattern.test(normalized)) {
      blocked = true;
      if (!reasons.includes(rule.reason)) {
        reasons.push(rule.reason);
      }
    }
  }

  const urlMatches = rawCombined.match(/https?:\/\/[^\s]+/gi) || [];
  if (urlMatches.length >= 3) {
    flagged = true;
    reasons.push("Mengandung banyak tautan (perlu cek spam)");
  }

  const lettersOnly = rawCombined.replace(/[^a-zA-Z]/g, "");
  if (lettersOnly.length >= 30) {
    const upperCount = (lettersOnly.match(/[A-Z]/g) || []).length;
    if (upperCount / lettersOnly.length > 0.78) {
      flagged = true;
      reasons.push("Dominan huruf kapital (perlu cek nada tulisan)");
    }
  }

  return { blocked, flagged, reasons };
}

// ==========================================================================
// ADMIN AUTHENTICATION (FAIL-CLOSED, CONSTANT-TIME COMPARE)
// ==========================================================================
function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyAdminAuth(req: Request): { ok: true } | { ok: false; status: number; error: string } {
  const configuredSecret = (Netlify.env.get("BEUSARE_ADMIN_KEY") || "").trim();
  if (!configuredSecret) {
    return {
      ok: false,
      status: 503,
      error: "BEUSARE_ADMIN_KEY belum diatur di Environment Variables Netlify.",
    };
  }

  const authHeader = req.headers.get("authorization") || "";
  const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  const candidate = (bearerMatch ? bearerMatch[1] : req.headers.get("x-admin-key") || "").trim();

  if (!candidate) {
    return {
      ok: false,
      status: 401,
      error: "Masukkan password Admin Beusare terlebih dahulu.",
    };
  }

  const expectedHash = sha256Buffer(configuredSecret);
  const actualHash = sha256Buffer(candidate);

  if (!crypto.timingSafeEqual(expectedHash, actualHash)) {
    return {
      ok: false,
      status: 401,
      error: "Password admin tidak sesuai.",
    };
  }

  return { ok: true };
}
