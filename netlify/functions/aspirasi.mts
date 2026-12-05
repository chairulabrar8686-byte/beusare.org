import type { Config, Context } from "@netlify/functions";
import {
  ACEH_23_REGIONS,
  ALLOWED_JENIS,
  ALLOWED_PILAR,
  checkContentSafety,
  cleanMultiline,
  cleanText,
  getBeusareStore,
} from "./_shared/utils.mts";

export type AspirasiStatus = "pending" | "approved" | "rejected";
export type AspirasiProgress = "menunggu" | "ditinjau" | "dijadwalkan" | "tuntas";

export interface StoredAspirasi {
  id: string;
  key?: string;
  daerah: string;
  kecamatan: string;
  jenis: string;
  pilar: string;
  judul: string;
  persoalan: string;
  solusi: string;
  nama: string;
  peran: string;
  kontak: string; // Disimpan privat di server, tidak dikirim ke API publik
  status: AspirasiStatus;
  progress: AspirasiProgress;
  moderationFlags?: string[];
  catatanAdmin?: string;
  reviewedAt?: string;
  createdAt: string;
}

type PublicAspirasi = Omit<
  StoredAspirasi,
  "kontak" | "key" | "moderationFlags" | "catatanAdmin" | "reviewedAt"
>;

function toPublicItem(item: StoredAspirasi): PublicAspirasi {
  return {
    id: item.id,
    daerah: item.daerah,
    kecamatan: item.kecamatan,
    jenis: item.jenis,
    pilar: item.pilar,
    judul: item.judul,
    persoalan: item.persoalan,
    solusi: item.solusi,
    nama: item.nama,
    peran: item.peran,
    status: item.status || "pending",
    progress: item.progress || "ditinjau",
    createdAt: item.createdAt,
  };
}

export default async (req: Request, context: Context): Promise<Response> => {
  const store = getBeusareStore(context, "aspirasi");

  if (req.method === "GET") {
    try {
      const { blobs } = await store.list({ prefix: "entry/" });
      const recentKeys = blobs
        .map((b) => b.key)
        .sort()
        .reverse()
        .slice(0, 120);

      const loaded = await Promise.all(
        recentKeys.map(async (key) => {
          const item = (await store.get(key, { type: "json" })) as StoredAspirasi | null;
          if (!item) return null;
          // Hanya tampilkan yang sudah disetujui admin (status === "approved")
          if (item.status !== "approved") return null;
          return toPublicItem(item);
        })
      );

      const items = loaded.filter((x): x is PublicAspirasi => x !== null).slice(0, 60);
      return Response.json(
        { items },
        {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        }
      );
    } catch (err) {
      console.error("GET /api/aspirasi error:", err);
      return Response.json({ error: "Gagal memuat daftar aspirasi.", items: [] }, { status: 500 });
    }
  }

  if (req.method === "POST") {
    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "Format data tidak valid." }, { status: 400 });
    }

    // Honeypot anti-spam check
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return Response.json({ ok: true, status: "pending" }, { status: 200 });
    }

    const daerah = cleanText(body.daerah, 60);
    const kecamatan = cleanText(body.kecamatan, 80);
    const jenis = cleanText(body.jenis, 40);
    const pilar = cleanText(body.pilar, 40);
    const judul = cleanText(body.judul, 140);
    const persoalan = cleanMultiline(body.persoalan, 900);
    const solusi = cleanMultiline(body.solusi, 900);
    const nama = cleanText(body.nama, 80);
    const peran = cleanText(body.peran, 60) || "Warga Aceh";
    const kontak = cleanText(body.kontak, 100);

    if (!ACEH_23_REGIONS.has(daerah)) {
      return Response.json({ error: "Pilih salah satu dari 23 Kabupaten/Kota di Aceh." }, { status: 400 });
    }
    if (!ALLOWED_JENIS.has(jenis)) {
      return Response.json({ error: "Jenis masukan tidak valid." }, { status: 400 });
    }
    if (!ALLOWED_PILAR.has(pilar)) {
      return Response.json({ error: "Pilih pilar Beusare yang sesuai." }, { status: 400 });
    }
    if (judul.length < 6) {
      return Response.json({ error: "Judul usulan minimal 6 karakter." }, { status: 400 });
    }
    if (persoalan.length < 15) {
      return Response.json({ error: "Ceritakan persoalan atau kebutuhan daerah minimal 15 karakter." }, { status: 400 });
    }
    if (solusi.length < 15) {
      return Response.json({ error: "Tuliskan ide solusi atau usulan event minimal 15 karakter." }, { status: 400 });
    }
    if (nama.length < 2) {
      return Response.json({ error: "Nama pengusul wajib diisi." }, { status: 400 });
    }
    if (kontak.length < 5) {
      return Response.json({ error: "Kontak WhatsApp atau email wajib diisi (disimpan privat)." }, { status: 400 });
    }

    const safety = checkContentSafety([judul, persoalan, solusi, nama, kecamatan]);
    if (safety.blocked) {
      return Response.json(
        {
          error:
            "Kiriman tidak dapat diproses karena terdeteksi bahasa tidak pantas atau spam. Mohon gunakan bahasa yang santun dan konstruktif.",
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const rand = crypto.randomUUID().slice(0, 8);
    const id = `${now.getTime()}-${rand}`;
    const key = `entry/${now.toISOString().replace(/[:.]/g, "-")}-${rand}`;

    const record: StoredAspirasi = {
      id,
      daerah,
      kecamatan,
      jenis,
      pilar,
      judul,
      persoalan,
      solusi,
      nama,
      peran,
      kontak,
      status: "pending", // Wajib disetujui admin sebelum tampil ke publik
      progress: "menunggu",
      moderationFlags: safety.reasons.length > 0 ? safety.reasons : undefined,
      createdAt: now.toISOString(),
    };

    try {
      const { modified } = await store.setJSON(key, record, {
        onlyIfNew: true,
        metadata: {
          daerah,
          jenis,
          pilar,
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
            "Usulan Anda telah diterima dan masuk antrean peninjauan tim moderasi Beusare sebelum ditampilkan di Papan Aspirasi.",
        },
        {
          status: 201,
          headers: { "Cache-Control": "no-store" },
        }
      );
    } catch (err) {
      console.error("POST /api/aspirasi error:", err);
      return Response.json({ error: "Gagal menyimpan aspirasi. Coba lagi sesaat lagi." }, { status: 500 });
    }
  }

  return Response.json({ error: "Method not allowed." }, { status: 405 });
};

export const config: Config = {
  path: "/api/aspirasi",
  method: ["GET", "POST"],
  rateLimit: {
    action: "rate_limit",
    aggregateBy: "ip",
    windowSize: 300,
    windowLimit: 15,
  },
};
