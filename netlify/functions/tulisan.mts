import type { Config, Context } from "@netlify/functions";
import {
  ALLOWED_FONT_STYLES,
  ALLOWED_TEXT_ALIGNS,
  checkContentSafety,
  cleanMultiline,
  cleanText,
  estimateReadTime,
  formatDateId,
  getBeusareStore,
  htmlToParagraphs,
  parseAndValidateImageDataUrl,
  sanitizeRichHtml,
  slugify,
  TULISAN_CATEGORY_LABELS,
} from "./_shared/utils.mts";

export type TulisanStatus = "pending" | "approved" | "rejected";

export interface StoredTulisan {
  id: string;
  key?: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  categoryLabel: string;
  author: string;
  authorRole: string;
  origin: string;
  kontak: string; // Disimpan privat di server, tidak dikirim ke API publik
  date: string;
  readTime: string;
  excerpt: string;
  paragraphs: string[];
  contentHtml?: string;
  fontStyle?: string;
  textAlign?: string;
  coverImage?: string;
  coverMediaKey?: string;
  coverCaption?: string;
  status: TulisanStatus;
  moderationFlags?: string[];
  catatanAdmin?: string;
  reviewedAt?: string;
  createdAt: string;
}

type PublicTulisan = Omit<
  StoredTulisan,
  "kontak" | "key" | "coverMediaKey" | "status" | "moderationFlags" | "catatanAdmin" | "reviewedAt"
>;

function toPublicArticle(item: StoredTulisan): PublicTulisan {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    subtitle: item.subtitle,
    category: item.category,
    categoryLabel: item.categoryLabel,
    author: item.author,
    authorRole: item.authorRole,
    origin: item.origin,
    date: item.date,
    readTime: item.readTime,
    excerpt: item.excerpt,
    paragraphs: item.paragraphs,
    contentHtml: item.contentHtml || undefined,
    fontStyle: item.fontStyle || "sans",
    textAlign: item.textAlign || "justify",
    coverImage: item.coverImage || undefined,
    coverCaption: item.coverCaption || undefined,
    createdAt: item.createdAt,
  };
}

export default async (req: Request, context: Context): Promise<Response> => {
  const store = getBeusareStore(context, "tulisan");

  if (req.method === "GET") {
    try {
      const { blobs } = await store.list({ prefix: "entry/" });
      const recentKeys = blobs
        .map((b) => b.key)
        .sort()
        .reverse()
        .slice(0, 100);

      const loaded = await Promise.all(
        recentKeys.map(async (key) => {
          const item = (await store.get(key, { type: "json" })) as StoredTulisan | null;
          if (!item || item.status !== "approved") return null;
          return toPublicArticle(item);
        })
      );

      const articles = loaded.filter((x): x is PublicTulisan => x !== null).slice(0, 50);
      return Response.json(
        { articles },
        {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        }
      );
    } catch (err) {
      console.error("GET /api/tulisan error:", err);
      return Response.json({ error: "Gagal memuat tulisan Ruang Beusare.", articles: [] }, { status: 500 });
    }
  }

  if (req.method === "POST") {
    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "Format data naskah tidak valid." }, { status: 400 });
    }

    // Honeypot anti-spam
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return Response.json({ ok: true, status: "pending" }, { status: 200 });
    }

    const title = cleanText(body.title, 150);
    const subtitle = cleanText(body.subtitle, 240);
    const category = cleanText(body.category, 30).toLowerCase();
    const author = cleanText(body.author, 80);
    const authorRole = cleanText(body.authorRole, 90) || "Kontributor Ruang Beusare";
    const origin = cleanText(body.origin, 80);
    const kontak = cleanText(body.kontak, 110);
    const coverCaption = cleanText(body.coverCaption, 140);
    const rawFontStyle = cleanText(body.fontStyle, 20).toLowerCase();
    const rawTextAlign = cleanText(body.textAlign, 20).toLowerCase();
    const fontStyle = ALLOWED_FONT_STYLES.has(rawFontStyle) ? rawFontStyle : "sans";
    const textAlign = ALLOWED_TEXT_ALIGNS.has(rawTextAlign) ? rawTextAlign : "justify";

    const rawHtml = typeof body.contentHtml === "string" ? sanitizeRichHtml(body.contentHtml, 45000) : "";
    const rawContent = cleanMultiline(body.content, 16000);

    const categoryLabel = TULISAN_CATEGORY_LABELS[category];
    if (!categoryLabel) {
      return Response.json({ error: "Pilih kategori tulisan yang tersedia." }, { status: 400 });
    }
    if (title.length < 8) {
      return Response.json({ error: "Judul tulisan minimal 8 karakter." }, { status: 400 });
    }
    if (author.length < 2) {
      return Response.json({ error: "Nama penulis wajib diisi." }, { status: 400 });
    }
    if (origin.length < 2) {
      return Response.json({ error: "Asal kabupaten/kota atau domisili wajib diisi." }, { status: 400 });
    }
    if (kontak.length < 5) {
      return Response.json({ error: "Kontak WhatsApp atau email wajib diisi (disimpan privat)." }, { status: 400 });
    }

    const paragraphs = rawHtml
      ? htmlToParagraphs(rawHtml)
      : rawContent
          .split(/\n{2,}|\n/)
          .map((p) => p.replace(/\s+/g, " ").trim())
          .filter((p) => p.length > 0);

    const plainTextLength = paragraphs.join(" ").length;
    if (plainTextLength < 200 || paragraphs.length < 1) {
      return Response.json(
        { error: "Isi tulisan minimal 200 karakter agar layak ditinjau redaksi Ruang Beusare." },
        { status: 400 }
      );
    }

    const safety = checkContentSafety([title, subtitle, author, origin, coverCaption, paragraphs.join("\n")]);
    if (safety.blocked) {
      return Response.json(
        {
          error:
            "Naskah tidak dapat dikirim karena terdeteksi kata kasar atau spam. Mohon gunakan bahasa yang santun dan konstruktif.",
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const rand = crypto.randomUUID().slice(0, 6);
    const id = `${now.getTime()}-${rand}`;
    const baseSlug = slugify(title) || "tulisan-beusare";
    const slug = `${baseSlug}-${rand}`;
    const key = `entry/${now.toISOString().replace(/[:.]/g, "-")}-${rand}`;
    const excerpt = (subtitle || paragraphs[0]).slice(0, 240);

    let coverImage: string | undefined;
    let coverMediaKey: string | undefined;

    if (typeof body.coverImageData === "string" && body.coverImageData.trim().length > 0) {
      let parsed;
      try {
        parsed = parseAndValidateImageDataUrl(body.coverImageData);
      } catch (imgErr) {
        return Response.json(
          { error: imgErr instanceof Error ? imgErr.message : "Gambar sampul tidak valid." },
          { status: 400 }
        );
      }

      const mediaStore = getBeusareStore(context, "media");
      coverMediaKey = `cover/${now.getTime()}-${rand}.${parsed.ext}`;
      try {
        const bytes = new Uint8Array(parsed.buffer);
        await mediaStore.set(coverMediaKey, bytes.buffer, {
          metadata: { contentType: parsed.contentType, articleId: id },
        });
        coverImage = `/api/media?key=${encodeURIComponent(coverMediaKey)}`;
      } catch (err) {
        console.error("Upload cover image error:", err);
        return Response.json({ error: "Gagal menyimpan gambar sampul. Coba lagi." }, { status: 500 });
      }
    }

    const record: StoredTulisan = {
      id,
      slug,
      title,
      subtitle: subtitle || excerpt,
      category,
      categoryLabel,
      author,
      authorRole,
      origin,
      kontak,
      date: formatDateId(now.toISOString()),
      readTime: estimateReadTime(paragraphs),
      excerpt,
      paragraphs,
      contentHtml: rawHtml || undefined,
      fontStyle,
      textAlign,
      coverImage,
      coverMediaKey,
      coverCaption: coverCaption || undefined,
      status: "pending", // Wajib disetujui redaksi di Panel Admin sebelum tayang
      moderationFlags: safety.reasons.length > 0 ? safety.reasons : undefined,
      createdAt: now.toISOString(),
    };

    try {
      const { modified } = await store.setJSON(key, record, {
        onlyIfNew: true,
        metadata: {
          category,
          status: "pending",
          createdAt: record.createdAt,
        },
      });

      if (!modified) {
        return Response.json({ error: "Terjadi duplikasi data, coba kirim ulang." }, { status: 409 });
      }

      return Response.json(
        {
          ok: true,
          status: "pending",
          message:
            "Naskah Anda berhasil diterima dan masuk antrean kurasi Redaksi Ruang Beusare. Setelah disetujui, tulisan akan otomatis tayang di beusare.org.",
        },
        {
          status: 201,
          headers: { "Cache-Control": "no-store" },
        }
      );
    } catch (err) {
      console.error("POST /api/tulisan error:", err);
      return Response.json({ error: "Gagal mengirim naskah. Coba lagi sesaat lagi." }, { status: 500 });
    }
  }

  return Response.json({ error: "Method not allowed." }, { status: 405 });
};

export const config: Config = {
  path: "/api/tulisan",
  method: ["GET", "POST"],
  rateLimit: {
    action: "rate_limit",
    aggregateBy: "ip",
    windowSize: 300,
    windowLimit: 10,
  },
};
