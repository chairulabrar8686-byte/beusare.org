import type { Config, Context } from "@netlify/edge-functions";

interface Pillar {
  id: string;
  name: string;
  summary: string;
}

interface Program {
  id: string;
  pillar: string;
  name: string;
  description: string;
}

const PILLARS: Pillar[] = [
  {
    id: "peduli",
    name: "Beusare Peduli",
    summary: "Aksi sosial, bantuan kemanusiaan, respons bencana, dan kepedulian masyarakat.",
  },
  {
    id: "cerdas",
    name: "Beusare Cerdas",
    summary: "Pendidikan, literasi, beasiswa, pelatihan, dan pendampingan belajar.",
  },
  {
    id: "berdaya",
    name: "Beusare Berdaya",
    summary: "UMKM, kewirausahaan, ekonomi kreatif, dan peningkatan keterampilan.",
  },
  {
    id: "sinergi",
    name: "Beusare Sinergi",
    summary: "Kepemimpinan, forum gagasan, pengembangan kapasitas, dan jejaring kolaborasi.",
  },
  {
    id: "lestari",
    name: "Beusare Lestari",
    summary: "Kebersihan lingkungan, penghijauan, dan pelestarian alam Aceh.",
  },
];

const PROGRAMS: Program[] = [
  {
    id: "turun-tangan",
    pillar: "peduli",
    name: "Beusare Turun Tangan",
    description:
      "Gerakan relawan yang hadir langsung membantu masyarakat di lapangan, termasuk dalam situasi bencana dan kondisi darurat.",
  },
  {
    id: "berbagi",
    pillar: "peduli",
    name: "Beusare Berbagi",
    description:
      "Aksi solidaritas kolektif melalui penyaluran bantuan sosial, pangan, dan pemenuhan kebutuhan dasar warga.",
  },
  {
    id: "mengajar",
    pillar: "cerdas",
    name: "Beusare Mengajar",
    description:
      "Pendampingan belajar, kelas pengayaan, dan kegiatan literasi bagi anak-anak serta pelajar di wilayah yang membutuhkan.",
  },
  {
    id: "berkarya",
    pillar: "berdaya",
    name: "Beusare Berkarya",
    description:
      "Pelatihan keterampilan praktis, kewirausahaan, ekonomi kreatif, dan pendampingan pengembangan potensi ekonomi warga.",
  },
  {
    id: "menanam",
    pillar: "lestari",
    name: "Beusare Menanam",
    description:
      "Gerakan penghijauan, aksi kebersihan lingkungan, pengelolaan ruang hidup, dan pelestarian alam Aceh.",
  },
  {
    id: "berdiskusi",
    pillar: "sinergi",
    name: "Beusare Berdiskusi",
    description:
      "Ruang rembuk terbuka bagi masyarakat untuk membahas persoalan daerah secara jernih dan merumuskan solusi bersama.",
  },
  {
    id: "academy",
    pillar: "sinergi",
    name: "Beusare Academy",
    description:
      "Sekolah singkat kepemimpinan, komunikasi publik, manajemen kegiatan, dan pengembangan kapasitas penggerak komunitas.",
  },
  {
    id: "connect",
    pillar: "sinergi",
    name: "Beusare Connect",
    description:
      "Jaringan kolaborasi relawan, simpul daerah, dan lintas komunitas se-Aceh untuk memperkuat dampak kerja bersama.",
  },
];

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

export default async (request: Request, _context: Context): Promise<Response> => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const pillarParam = url.searchParams.get("pillar")?.trim().toLowerCase() ?? "";

  if (pillarParam && !PILLARS.some((p) => p.id === pillarParam)) {
    return jsonResponse(
      {
        error: "Invalid pillar parameter",
        validPillars: PILLARS.map((p) => p.id),
      },
      400,
      { "Cache-Control": "no-store" }
    );
  }

  const filteredPrograms = pillarParam
    ? PROGRAMS.filter((item) => item.pillar === pillarParam)
    : PROGRAMS;

  const payload = {
    movement: {
      name: "beusare.org",
      tagline: "Dari Kita, Oleh Kita, Untuk Aceh.",
      motto: "Meusapat dalam gagasan, bersatu dalam tindakan, dan bermanfaat bagi sesama.",
      palette: {
        navy: "#152F4B",
        emerald: "#1B7A54",
        gold: "#D9A243",
      },
    },
    filter: pillarParam || "all",
    counts: {
      pillars: PILLARS.length,
      programs: filteredPrograms.length,
    },
    pillars: pillarParam ? PILLARS.filter((p) => p.id === pillarParam) : PILLARS,
    programs: filteredPrograms,
  };

  return jsonResponse(payload, 200, {
    "Cache-Control": "public, max-age=300",
    "Netlify-CDN-Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    "Netlify-Vary": "query=pillar",
  });
};

export const config: Config = {
  path: "/api/programs",
  method: ["GET", "OPTIONS"],
  cache: "manual",
};
