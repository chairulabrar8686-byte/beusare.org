// ==========================================================================
// BEUSARE.ORG — Shared Cover Image Helper (Upload Compression + Auto Editorial Art)
// ==========================================================================
(function () {
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hashString(input) {
    let h = 2166136261;
    const s = String(input || "beusare");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  // Category-aware editorial palettes so different topics & titles look distinct
  const PALETTES = {
    opini: [
      { bg: "linear-gradient(135deg, #0E2136 0%, #152F4B 55%, #1E4D6B 100%)", accent: "#D9A243", soft: "rgba(217,162,67,0.18)" },
      { bg: "linear-gradient(135deg, #152F4B 0%, #1B4A6A 52%, #1B7A54 100%)", accent: "#F3C669", soft: "rgba(243,198,105,0.18)" },
      { bg: "linear-gradient(135deg, #10253B 0%, #243B55 58%, #34526E 100%)", accent: "#E6B555", soft: "rgba(230,181,85,0.16)" }
    ],
    pendidikan: [
      { bg: "linear-gradient(135deg, #0E3B2B 0%, #146042 54%, #1B7A54 100%)", accent: "#F3C669", soft: "rgba(243,198,105,0.2)" },
      { bg: "linear-gradient(135deg, #113847 0%, #175B62 55%, #1B7A54 100%)", accent: "#D9A243", soft: "rgba(217,162,67,0.2)" },
      { bg: "linear-gradient(135deg, #142F4B 0%, #165258 55%, #1F7A5A 100%)", accent: "#F7D382", soft: "rgba(247,211,130,0.18)" }
    ],
    budaya: [
      { bg: "linear-gradient(135deg, #2D1E12 0%, #5B3A1D 52%, #8C5A22 100%)", accent: "#F7D07A", soft: "rgba(247,208,122,0.22)" },
      { bg: "linear-gradient(135deg, #152F4B 0%, #3E3330 55%, #7A5423 100%)", accent: "#F3C669", soft: "rgba(243,198,105,0.2)" },
      { bg: "linear-gradient(135deg, #2B1F2E 0%, #4E3436 55%, #875C27 100%)", accent: "#F5CA6F", soft: "rgba(245,202,111,0.2)" }
    ],
    daerah: [
      { bg: "linear-gradient(135deg, #0D2D3A 0%, #145369 52%, #1B7A54 100%)", accent: "#F2C464", soft: "rgba(242,196,100,0.2)" },
      { bg: "linear-gradient(135deg, #123326 0%, #1E5A46 52%, #2B7A69 100%)", accent: "#E9B957", soft: "rgba(233,185,87,0.2)" },
      { bg: "linear-gradient(135deg, #132C47 0%, #1B526E 55%, #2D7A6E 100%)", accent: "#F5C96B", soft: "rgba(245,201,107,0.18)" }
    ]
  };

  function getMotifSvg(variant, accent) {
    if (variant === 0) {
      // Bungong Infinity radial petal geometry
      return `
        <svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;opacity:0.18;pointer-events:none;">
          <g transform="translate(475,170)" fill="none" stroke="${accent}" stroke-width="2">
            <circle r="130" stroke-opacity="0.45"/>
            <circle r="92" stroke-opacity="0.7"/>
            <circle r="54" stroke-opacity="0.9"/>
            <ellipse rx="135" ry="44" transform="rotate(0)"/>
            <ellipse rx="135" ry="44" transform="rotate(60)"/>
            <ellipse rx="135" ry="44" transform="rotate(120)"/>
          </g>
          <circle cx="80" cy="48" r="110" fill="${accent}" fill-opacity="0.1"/>
        </svg>`;
    }
    if (variant === 1) {
      // Pintoe Aceh architectural arches
      return `
        <svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;opacity:0.18;pointer-events:none;">
          <g fill="none" stroke="${accent}" stroke-width="2">
            <path d="M360,340 L360,150 Q460,30 560,150 L560,340"/>
            <path d="M395,340 L395,168 Q460,78 525,168 L525,340" stroke-opacity="0.7"/>
            <path d="M430,340 L430,188 Q460,126 490,188 L490,340" stroke-opacity="0.45"/>
            <line x1="0" y1="286" x2="600" y2="286" stroke-opacity="0.35"/>
          </g>
        </svg>`;
    }
    if (variant === 2) {
      // Rhythmic coastal waves
      return `
        <svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;opacity:0.19;pointer-events:none;">
          <g fill="none" stroke="${accent}" stroke-width="2.2">
            <path d="M-20,240 Q90,170 200,235 T420,230 T640,210"/>
            <path d="M-20,275 Q95,205 210,270 T430,265 T640,245" stroke-opacity="0.7"/>
            <path d="M-20,310 Q100,240 220,305 T440,300 T640,280" stroke-opacity="0.4"/>
          </g>
          <circle cx="510" cy="84" r="46" fill="${accent}" fill-opacity="0.22"/>
        </svg>`;
    }
    // Architectural grid + diamond motif
    return `
      <svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;opacity:0.17;pointer-events:none;">
        <g fill="none" stroke="${accent}" stroke-width="1.8">
          <rect x="405" y="42" width="136" height="136" transform="rotate(45 473 110)"/>
          <rect x="430" y="67" width="86" height="86" transform="rotate(45 473 110)" stroke-opacity="0.7"/>
          <line x1="320" y1="0" x2="600" y2="280" stroke-opacity="0.35"/>
          <line x1="250" y1="0" x2="590" y2="340" stroke-opacity="0.25"/>
        </g>
      </svg>`;
  }

  function renderCoverHtml(article, opts) {
    const options = opts || {};
    const size = options.size || "card"; // "card" | "reader" | "home" | "admin"
    const title = String(article.title || "Ruang Beusare");
    const cat = String(article.category || "opini").toLowerCase();
    const catLabel = String(article.categoryLabel || "Ruang Beusare");
    const origin = String(article.origin || "Aceh");
    const caption = String(article.coverCaption || "");

    const heightMap = {
      card: "210px",
      home: "220px",
      reader: "360px",
      admin: "180px"
    };
    const height = heightMap[size] || "210px";

    if (article.coverImage) {
      const captionHtml =
        size === "reader" && caption
          ? `<figcaption style="font-size:0.8rem;color:#4A6078;margin-top:8px;padding:0 2px;">${escapeHtml(caption)}</figcaption>`
          : "";
      return `
        <figure style="margin:0;width:100%;">
          <div style="position:relative;width:100%;height:${height};overflow:hidden;border-radius:${size === "reader" ? "16px" : "12px"};background:#0E2136;">
            <img src="${escapeHtml(article.coverImage)}" alt="${escapeHtml(title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;">
            <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(14,33,54,0.06) 45%, rgba(14,33,54,0.52) 100%);pointer-events:none;"></div>
            ${
              size !== "reader"
                ? `<span style="position:absolute;left:14px;bottom:12px;font-family:'Plus Jakarta Sans',sans-serif;font-size:0.7rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;padding:4px 10px;border-radius:99px;background:rgba(14,33,54,0.78);color:#F3C669;backdrop-filter:blur(6px);">${escapeHtml(catLabel)}</span>`
                : ""
            }
          </div>
          ${captionHtml}
        </figure>
      `;
    }

    // Dynamic editorial cover unique per article title + category
    const pool = PALETTES[cat] || PALETTES.opini;
    const h = hashString(`${title}|${cat}`);
    const theme = pool[h % pool.length];
    const motif = getMotifSvg((h >>> 3) % 4, theme.accent);
    const shortTitle = title.length > 84 ? title.slice(0, 81).trim() + "..." : title;
    const titleFontSize = size === "reader" ? "clamp(1.2rem, 2.2vw, 1.65rem)" : size === "admin" ? "0.96rem" : "1.08rem";

    return `
      <div style="position:relative;width:100%;height:${height};overflow:hidden;border-radius:${size === "reader" ? "16px" : "12px"};background:${theme.bg};padding:${size === "reader" ? "28px 30px" : "20px 22px"};display:flex;flex-direction:column;justify-content:space-between;color:#FFFFFF;">
        ${motif}
        <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <span style="display:inline-flex;align-items:center;gap:6px;font-family:'Plus Jakarta Sans',sans-serif;font-size:0.7rem;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:4px 10px;border-radius:99px;background:${theme.soft};color:${theme.accent};border:1px solid rgba(255,255,255,0.16);">${escapeHtml(catLabel)}</span>
          <span style="font-family:'Plus Jakarta Sans',sans-serif;font-size:0.7rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.68);">RUANG BEUSARE</span>
        </div>
        <div style="position:relative;z-index:2;max-width:86%;">
          <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:${titleFontSize};font-weight:800;line-height:1.25;letter-spacing:-0.015em;color:#FFFFFF;text-shadow:0 2px 12px rgba(0,0,0,0.22);">${escapeHtml(shortTitle)}</div>
          <div style="margin-top:8px;font-size:0.76rem;color:rgba(255,255,255,0.78);font-weight:500;">${escapeHtml(origin)} &middot; beusare.org</div>
        </div>
      </div>
    `;
  }

  function compressImage(file, maxWidth, quality) {
    const targetMaxW = maxWidth || 1200;
    const targetQuality = quality || 0.82;

    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error("Pilih file gambar terlebih dahulu."));
        return;
      }
      if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
        reject(new Error("Format gambar harus JPG, PNG, atau WebP."));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error("Ukuran file asli maksimal 10 MB."));
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("File gambar tidak dapat diproses."));
        img.onload = () => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > targetMaxW) {
            h = Math.round((h * targetMaxW) / w);
            w = targetMaxW;
          }

          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Browser tidak mendukung kompresi gambar."));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);

          let dataUrl = canvas.toDataURL("image/webp", targetQuality);
          if (!dataUrl.startsWith("data:image/webp")) {
            dataUrl = canvas.toDataURL("image/jpeg", targetQuality);
          }

          // Fallback stronger compression if still large
          if (dataUrl.length > 1_800_000) {
            dataUrl = canvas.toDataURL("image/jpeg", 0.68);
          }
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.BeusareCover = {
    renderCoverHtml,
    compressImage
  };
})();
