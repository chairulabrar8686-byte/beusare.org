import type { Config, Context } from "@netlify/functions";
import {
  ALLOWED_FONT_STYLES,
  ALLOWED_TEXT_ALIGNS,
  cleanText,
  estimateReadTime,
  getBeusareStore,
  htmlToParagraphs,
  parseAndValidateImageDataUrl,
  sanitizeRichHtml,
  type StoreKind,
  TULISAN_CATEGORY_LABELS,
  verifyAdminAuth,
} from "./_shared/utils.mts";
import type { AspirasiProgress, AspirasiStatus, StoredAspirasi } from "./aspirasi.mts";
import type { GabungStatus, StoredGabung } from "./gabung.mts";
import type { StoredTulisan, TulisanStatus } from "./tulisan.mts";

const VALID_TYPES = new Set<StoreKind>(["aspirasi", "gabung", "tulisan"]);
const VALID_ASPIRASI_STATUS = new Set<AspirasiStatus>(["pending", "approved", "rejected"]);
const VALID_ASPIRASI_PROGRESS = new Set<AspirasiProgress>(["menunggu", "ditinjau", "dijadwalkan", "tuntas"]);
const VALID_GABUNG_STATUS = new Set<GabungStatus>(["baru", "dihubungi", "aktif"]);
const VALID_TULISAN_STATUS = new Set<TulisanStatus>(["pending", "approved", "rejected"]);

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, private",
  "X-Robots-Tag": "noindex, nofollow",
};

async function listEntries<T extends { status?: string }>(
  context: Context,
  kind: StoreKind,
  limit = 300
): Promise<Array<T & { key: string }>> {
  const store = getBeusareStore(context, kind);
  const { blobs } = await store.list({ prefix: "entry/" });
  const keys = blobs
    .map((b) => b.key)
    .sort()
    .reverse()
    .slice(0, limit);

  const items = await Promise.all(
    keys.map(async (key) => {
      const data = (await store.get(key, { type: "json" })) as T | null;
      if (!data) return null;
      return { ...data, key };
    })
  );

  return items.filter((item): item is T & { key: string } => item !== null);
}

export default async (req: Request, context: Context): Promise<Response> => {
  const auth = verifyAdminAuth(req);
  if (!auth.ok) {
    return Response.json({ error: auth.error }, { status: auth.status, headers: NO_STORE_HEADERS });
  }

  if (req.method === "GET") {
    try {
      const [gabung, aspirasiRaw, tulisanRaw] = await Promise.all([
        listEntries<StoredGabung>(context, "gabung"),
        listEntries<StoredAspirasi>(context, "aspirasi"),
        listEntries<StoredTulisan>(context, "tulisan"),
      ]);

      // Normalize legacy entries (before moderation was added) as pending
      const aspirasi = aspirasiRaw.map((a) => ({
        ...a,
        status: a.status || "pending",
        progress: a.progress || "menunggu",
      }));
      const tulisan = tulisanRaw.map((t) => ({
        ...t,
        status: t.status || "pending",
      }));
      const gabungNorm = gabung.map((g) => ({
        ...g,
        status: g.status || "baru",
      }));

      const stats = {
        gabungTotal: gabungNorm.length,
        gabungBaru: gabungNorm.filter((g) => g.status === "baru").length,
        aspirasiTotal: aspirasi.length,
        aspirasiPending: aspirasi.filter((a) => a.status === "pending").length,
        aspirasiApproved: aspirasi.filter((a) => a.status === "approved").length,
        tulisanTotal: tulisan.length,
        tulisanPending: tulisan.filter((t) => t.status === "pending").length,
        tulisanApproved: tulisan.filter((t) => t.status === "approved").length,
      };

      return Response.json(
        {
          ok: true,
          deployContext: context.deploy?.context || "unknown",
          stats,
          gabung: gabungNorm,
          aspirasi,
          tulisan,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    } catch (err) {
      console.error("GET /api/admin error:", err);
      return Response.json({ error: "Gagal memuat data panel admin." }, { status: 500, headers: NO_STORE_HEADERS });
    }
  }

  if (req.method === "PATCH") {
    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "Body JSON tidak valid." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const type = cleanText(body.type, 20) as StoreKind;
    const key = cleanText(body.key, 180);

    if (!VALID_TYPES.has(type) || !key.startsWith("entry/")) {
      return Response.json({ error: "Parameter type atau key tidak valid." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const store = getBeusareStore(context, type);
    const existing = (await store.get(key, { type: "json" })) as Record<string, unknown> | null;
    if (!existing) {
      return Response.json({ error: "Data tidak ditemukan." }, { status: 404, headers: NO_STORE_HEADERS });
    }

    const next = { ...existing, reviewedAt: new Date().toISOString() };

    if (typeof body.catatanAdmin === "string") {
      next.catatanAdmin = cleanText(body.catatanAdmin, 300);
    }

    if (type === "aspirasi") {
      if (typeof body.status === "string") {
        const s = body.status as AspirasiStatus;
        if (!VALID_ASPIRASI_STATUS.has(s)) {
          return Response.json({ error: "Status aspirasi tidak valid." }, { status: 400, headers: NO_STORE_HEADERS });
        }
        next.status = s;
        if (s === "approved" && (!next.progress || next.progress === "menunggu")) {
          next.progress = "ditinjau";
        }
      }
      if (typeof body.progress === "string") {
        const p = body.progress as AspirasiProgress;
        if (!VALID_ASPIRASI_PROGRESS.has(p)) {
          return Response.json({ error: "Status progres tidak valid." }, { status: 400, headers: NO_STORE_HEADERS });
        }
        next.progress = p;
      }
    } else if (type === "gabung") {
      if (typeof body.status === "string") {
        const s = body.status as GabungStatus;
        if (!VALID_GABUNG_STATUS.has(s)) {
          return Response.json({ error: "Status pendaftar tidak valid." }, { status: 400, headers: NO_STORE_HEADERS });
        }
        next.status = s;
      }
    } else if (type === "tulisan") {
      if (typeof body.status === "string") {
        const s = body.status as TulisanStatus;
        if (!VALID_TULISAN_STATUS.has(s)) {
          return Response.json({ error: "Status tulisan tidak valid." }, { status: 400, headers: NO_STORE_HEADERS });
        }
        next.status = s;
      }

      if (typeof body.coverCaption === "string") {
        next.coverCaption = cleanText(body.coverCaption, 140) || undefined;
      }

      if (typeof body.title === "string") {
        const t = cleanText(body.title, 150);
        if (t.length < 4) {
          return Response.json({ error: "Judul tulisan minimal 4 karakter." }, { status: 400, headers: NO_STORE_HEADERS });
        }
        next.title = t;
      }
      if (typeof body.subtitle === "string") {
        const sub = cleanText(body.subtitle, 240);
        next.subtitle = sub;
        if (sub) next.excerpt = sub;
      }
      if (typeof body.category === "string") {
        const cat = cleanText(body.category, 30).toLowerCase();
        const label = TULISAN_CATEGORY_LABELS[cat];
        if (!label) {
          return Response.json({ error: "Kategori tulisan tidak valid." }, { status: 400, headers: NO_STORE_HEADERS });
        }
        next.category = cat;
        next.categoryLabel = label;
      }
      if (typeof body.author === "string") {
        const a = cleanText(body.author, 80);
        if (a.length >= 2) next.author = a;
      }
      if (typeof body.authorRole === "string") {
        next.authorRole = cleanText(body.authorRole, 90) || "Kontributor Ruang Beusare";
      }
      if (typeof body.origin === "string") {
        const o = cleanText(body.origin, 80);
        if (o.length >= 2) next.origin = o;
      }
      if (typeof body.fontStyle === "string") {
        const fs = cleanText(body.fontStyle, 20).toLowerCase();
        if (ALLOWED_FONT_STYLES.has(fs)) next.fontStyle = fs;
      }
      if (typeof body.textAlign === "string") {
        const ta = cleanText(body.textAlign, 20).toLowerCase();
        if (ALLOWED_TEXT_ALIGNS.has(ta)) next.textAlign = ta;
      }
      if (typeof body.contentHtml === "string") {
        const cleanedHtml = sanitizeRichHtml(body.contentHtml, 45000);
        const paras = htmlToParagraphs(cleanedHtml);
        if (paras.length === 0) {
          return Response.json({ error: "Isi tulisan tidak boleh kosong." }, { status: 400, headers: NO_STORE_HEADERS });
        }
        next.contentHtml = cleanedHtml;
        next.paragraphs = paras;
        next.readTime = estimateReadTime(paras);
        if (!next.subtitle || String(next.subtitle).trim().length === 0) {
          next.excerpt = paras[0].slice(0, 240);
        }
      }

      if (body.removeCover === true) {
        const oldMediaKey = typeof existing.coverMediaKey === "string" ? existing.coverMediaKey : "";
        if (oldMediaKey.startsWith("cover/")) {
          const mediaStore = getBeusareStore(context, "media");
          await mediaStore.delete(oldMediaKey).catch(() => {});
        }
        delete next.coverImage;
        delete next.coverMediaKey;
      } else if (typeof body.coverImageData === "string" && body.coverImageData.trim().length > 0) {
        let parsed;
        try {
          parsed = parseAndValidateImageDataUrl(body.coverImageData);
        } catch (imgErr) {
          return Response.json(
            { error: imgErr instanceof Error ? imgErr.message : "Gambar sampul tidak valid." },
            { status: 400, headers: NO_STORE_HEADERS }
          );
        }
        const mediaStore = getBeusareStore(context, "media");
        const oldMediaKey = typeof existing.coverMediaKey === "string" ? existing.coverMediaKey : "";
        const newMediaKey = `cover/${Date.now()}-${crypto.randomUUID().slice(0, 6)}.${parsed.ext}`;
        const bytes = new Uint8Array(parsed.buffer);
        await mediaStore.set(newMediaKey, bytes.buffer, {
          metadata: { contentType: parsed.contentType, articleKey: key },
        });
        next.coverMediaKey = newMediaKey;
        next.coverImage = `/api/media?key=${encodeURIComponent(newMediaKey)}`;
        if (oldMediaKey.startsWith("cover/")) {
          await mediaStore.delete(oldMediaKey).catch(() => {});
        }
      }
    }

    try {
      await store.setJSON(key, next, {
        metadata: {
          status: String(next.status || ""),
          reviewedAt: String(next.reviewedAt || ""),
        },
      });
      return Response.json({ ok: true, item: { ...next, key } }, { status: 200, headers: NO_STORE_HEADERS });
    } catch (err) {
      console.error("PATCH /api/admin error:", err);
      return Response.json({ error: "Gagal memperbarui data." }, { status: 500, headers: NO_STORE_HEADERS });
    }
  }

  if (req.method === "DELETE") {
    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "Body JSON tidak valid." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const type = cleanText(body.type, 20) as StoreKind;
    const key = cleanText(body.key, 180);

    if (!VALID_TYPES.has(type) || !key.startsWith("entry/")) {
      return Response.json({ error: "Parameter type atau key tidak valid." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    try {
      const store = getBeusareStore(context, type);
      if (type === "tulisan") {
        const existing = (await store.get(key, { type: "json" })) as StoredTulisan | null;
        if (existing?.coverMediaKey && existing.coverMediaKey.startsWith("cover/")) {
          const mediaStore = getBeusareStore(context, "media");
          await mediaStore.delete(existing.coverMediaKey).catch(() => {});
        }
      }
      await store.delete(key);
      return Response.json({ ok: true, deleted: key }, { status: 200, headers: NO_STORE_HEADERS });
    } catch (err) {
      console.error("DELETE /api/admin error:", err);
      return Response.json({ error: "Gagal menghapus data." }, { status: 500, headers: NO_STORE_HEADERS });
    }
  }

  return Response.json({ error: "Method not allowed." }, { status: 405, headers: NO_STORE_HEADERS });
};

export const config: Config = {
  path: "/api/admin",
  method: ["GET", "PATCH", "DELETE"],
  rateLimit: {
    action: "rate_limit",
    aggregateBy: "ip",
    windowSize: 60,
    windowLimit: 40,
  },
};
