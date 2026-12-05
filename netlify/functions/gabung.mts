import type { Config, Context } from "@netlify/functions";
import {
  ALLOWED_GABUNG_PERAN,
  ALLOWED_PILAR,
  checkContentSafety,
  cleanMultiline,
  cleanText,
  GABUNG_REGIONS,
  getBeusareStore,
} from "./_shared/utils.mts";

export type GabungStatus = "baru" | "dihubungi" | "aktif";

export interface StoredGabung {
  id: string;
  key?: string;
  nama: string;
  kontak: string;
  daerah: string;
  pilar: string;
  peran: string;
  pesan: string;
  status: GabungStatus;
  moderationFlags?: string[];
  catatanAdmin?: string;
  reviewedAt?: string;
  createdAt: string;
}

export default async (req: Request, context: Context): Promise<Response> => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed." }, { status: 405 });
  }

  let body: Record<string, unknown>;
  const contentType = req.headers.get("content-type") || "";
  try {
    if (contentType.includes("application/json")) {
      body = (await req.json()) as Record<string, unknown>;
    } else {
      const form = await req.formData();
      body = Object.fromEntries(form.entries());
    }
  } catch {
    return Response.json({ error: "Format data pendaftaran tidak valid." }, { status: 400 });
  }

  // Honeypot anti-spam check
  const botField = cleanText(body["bot-field"] || body.website, 100);
  if (botField.length > 0) {
    return Response.json({ ok: true }, { status: 200 });
  }

  const nama = cleanText(body.nama, 90);
  const kontak = cleanText(body.kontak, 110);
  const daerah = cleanText(body.daerah, 70);
  const pilar = cleanText(body.pilar, 50);
  const peran = cleanText(body.peran, 70);
  const pesan = cleanMultiline(body.pesan, 900);

  if (nama.length < 2) {
    return Response.json({ error: "Nama lengkap wajib diisi." }, { status: 400 });
  }
  if (kontak.length < 5) {
    return Response.json({ error: "Nomor WhatsApp atau email wajib diisi." }, { status: 400 });
  }
  if (!GABUNG_REGIONS.has(daerah)) {
    return Response.json({ error: "Pilih wilayah Kabupaten/Kota atau Diaspora Aceh." }, { status: 400 });
  }
  if (!ALLOWED_PILAR.has(pilar)) {
    return Response.json({ error: "Pilih salah satu pilar Beusare." }, { status: 400 });
  }
  if (!ALLOWED_GABUNG_PERAN.has(peran)) {
    return Response.json({ error: "Pilih bentuk peran yang tersedia." }, { status: 400 });
  }

  const safety = checkContentSafety([nama, pesan]);
  if (safety.blocked) {
    return Response.json(
      {
        error:
          "Pendaftaran ditolak otomatis karena terdeteksi kata kasar atau spam. Mohon gunakan bahasa yang santun.",
      },
      { status: 400 }
    );
  }

  const store = getBeusareStore(context, "gabung");
  const now = new Date();
  const rand = crypto.randomUUID().slice(0, 8);
  const id = `${now.getTime()}-${rand}`;
  const key = `entry/${now.toISOString().replace(/[:.]/g, "-")}-${rand}`;

  const record: StoredGabung = {
    id,
    nama,
    kontak,
    daerah,
    pilar,
    peran,
    pesan,
    status: "baru",
    moderationFlags: safety.reasons.length > 0 ? safety.reasons : undefined,
    createdAt: now.toISOString(),
  };

  try {
    const { modified } = await store.setJSON(key, record, {
      onlyIfNew: true,
      metadata: {
        daerah,
        pilar,
        status: "baru",
        createdAt: record.createdAt,
      },
    });

    if (!modified) {
      return Response.json({ error: "Terjadi duplikasi data, coba kirim ulang." }, { status: 409 });
    }

    return Response.json(
      {
        ok: true,
        id,
        message: "Pendaftaran Anda telah berhasil disimpan. Tim simpul wilayah Beusare akan segera menghubungi Anda.",
      },
      {
        status: 201,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    console.error("POST /api/gabung error:", err);
    return Response.json({ error: "Gagal menyimpan pendaftaran. Silakan coba lagi." }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/gabung",
  method: ["POST"],
  rateLimit: {
    action: "rate_limit",
    aggregateBy: "ip",
    windowSize: 300,
    windowLimit: 15,
  },
};
