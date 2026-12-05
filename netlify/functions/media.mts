import type { Config, Context } from "@netlify/functions";
import { getBeusareStore } from "./_shared/utils.mts";

const SAFE_KEY_RE = /^cover\/[a-zA-Z0-9._-]+$/;

export default async (req: Request, context: Context): Promise<Response> => {
  if (req.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }

  const url = new URL(req.url);
  const key = (url.searchParams.get("key") || "").trim();

  if (!SAFE_KEY_RE.test(key)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const store = getBeusareStore(context, "media");
    const entry = await store.getWithMetadata(key, { type: "arrayBuffer" });
    if (entry === null || !entry.data) {
      return new Response("Not found", { status: 404 });
    }

    const meta = (entry.metadata || {}) as Record<string, unknown>;
    const rawType = typeof meta.contentType === "string" ? meta.contentType : "image/jpeg";
    const allowedType =
      rawType === "image/webp" || rawType === "image/png" || rawType === "image/jpeg"
        ? rawType
        : "image/jpeg";

    return new Response(entry.data, {
      status: 200,
      headers: {
        "Content-Type": allowedType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("GET /api/media error:", err);
    return new Response("Internal error", { status: 500 });
  }
};

export const config: Config = {
  path: "/api/media",
  method: ["GET"],
};
