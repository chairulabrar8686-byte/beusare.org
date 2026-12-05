// ==========================================================================
// BEUSARE.ORG — Shared Rich Text Editor & Safe HTML Renderer (Zero Dependencies)
// ==========================================================================
(function () {
  const ALLOWED_TAGS = new Set([
    "P",
    "BR",
    "STRONG",
    "B",
    "EM",
    "I",
    "U",
    "H2",
    "H3",
    "BLOCKQUOTE",
    "UL",
    "OL",
    "LI",
    "DIV",
    "SPAN"
  ]);

  const ALLOWED_ALIGNS = new Set(["left", "center", "right", "justify"]);

  const FONT_STACKS = {
    sans: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
    serif: "'Merriweather', Georgia, 'Times New Roman', serif",
    display: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif"
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sanitizeNode(node, doc) {
    if (node.nodeType === Node.TEXT_NODE) {
      return doc.createTextNode(node.textContent || "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return doc.createDocumentFragment();
    }

    const tag = node.tagName.toUpperCase();
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "IFRAME" || tag === "OBJECT" || tag === "SVG") {
      return doc.createDocumentFragment();
    }

    if (!ALLOWED_TAGS.has(tag)) {
      const frag = doc.createDocumentFragment();
      Array.from(node.childNodes).forEach((child) => {
        frag.appendChild(sanitizeNode(child, doc));
      });
      return frag;
    }

    const cleanEl = doc.createElement(tag.toLowerCase());
    if (tag !== "BR") {
      const styleAlign = (node.style && node.style.textAlign ? node.style.textAlign : "").toLowerCase().trim();
      const attrAlign = (node.getAttribute("align") || "").toLowerCase().trim();
      const align = ALLOWED_ALIGNS.has(styleAlign) ? styleAlign : ALLOWED_ALIGNS.has(attrAlign) ? attrAlign : "";
      if (align) {
        cleanEl.style.textAlign = align;
      }
      Array.from(node.childNodes).forEach((child) => {
        cleanEl.appendChild(sanitizeNode(child, doc));
      });
    }
    return cleanEl;
  }

  function sanitizeClientHtml(rawHtml) {
    if (!rawHtml || typeof rawHtml !== "string") return "";
    const parser = new DOMParser();
    const parsed = parser.parseFromString(`<div>${rawHtml}</div>`, "text/html");
    const root = parsed.body.firstElementChild;
    if (!root) return "";

    const out = document.createElement("div");
    Array.from(root.childNodes).forEach((child) => {
      out.appendChild(sanitizeNode(child, document));
    });
    return out.innerHTML.trim();
  }

  function paragraphsToHtml(paragraphs) {
    if (!Array.isArray(paragraphs) || paragraphs.length === 0) return "";
    return paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  }

  function articleToBodyHtml(article) {
    if (!article) return "";
    if (article.contentHtml && String(article.contentHtml).trim().length > 0) {
      return sanitizeClientHtml(article.contentHtml);
    }
    return paragraphsToHtml(article.paragraphs || []);
  }

  function fontFamilyFor(fontStyle) {
    return FONT_STACKS[fontStyle] || FONT_STACKS.sans;
  }

  function injectStylesOnce() {
    if (document.getElementById("beusare-rte-styles")) return;
    const style = document.createElement("style");
    style.id = "beusare-rte-styles";
    style.textContent = `
      .brte-wrap {
        border: 1.5px solid #D9E2EC;
        border-radius: 12px;
        background: #FFFFFF;
        overflow: hidden;
        transition: border-color 0.15s ease;
      }
      .brte-wrap:focus-within {
        border-color: #1B7A54;
      }
      .brte-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
        padding: 8px 10px;
        background: #F5F7FA;
        border-bottom: 1px solid #D9E2EC;
      }
      .brte-sep {
        width: 1px;
        height: 20px;
        background: #D9E2EC;
        margin: 0 4px;
      }
      .brte-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 30px;
        height: 30px;
        padding: 0 8px;
        border-radius: 7px;
        border: 1px solid transparent;
        background: #FFFFFF;
        color: #152F4B;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.12s ease;
      }
      .brte-btn:hover {
        border-color: #152F4B;
        background: #EDF2F7;
      }
      .brte-btn.is-active {
        background: #152F4B;
        color: #FFFFFF;
      }
      .brte-surface {
        min-height: 210px;
        max-height: 460px;
        overflow-y: auto;
        padding: 14px 16px;
        outline: none;
        font-size: 0.95rem;
        line-height: 1.75;
        color: #152F4B;
        text-align: justify;
      }
      .brte-surface:empty::before {
        content: attr(data-placeholder);
        color: #7B8FA3;
        pointer-events: none;
      }
      .brte-surface p { margin-bottom: 12px; }
      .brte-surface h2, .brte-surface h3 {
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-weight: 800;
        color: #152F4B;
        margin: 16px 0 8px;
        line-height: 1.3;
      }
      .brte-surface h2 { font-size: 1.2rem; }
      .brte-surface h3 { font-size: 1.05rem; }
      .brte-surface blockquote {
        margin: 12px 0;
        padding: 10px 14px;
        border-left: 3.5px solid #D9A243;
        background: #FBF4E6;
        border-radius: 0 8px 8px 0;
        font-style: italic;
        color: #152F4B;
      }
      .brte-surface ul, .brte-surface ol {
        margin: 8px 0 12px 22px;
      }
      .brte-surface li { margin-bottom: 4px; }
      .brte-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        background: #FAFBFD;
        border-top: 1px solid #EDF2F7;
        font-size: 0.74rem;
        color: #4A6078;
      }
    `;
    document.head.appendChild(style);
  }

  function mount(containerEl, opts) {
    injectStylesOnce();
    const options = opts || {};
    const placeholder = options.placeholder || "Tulis atau tempel naskahmu di sini...";
    const minHeight = options.minHeight || 220;

    containerEl.innerHTML = `
      <div class="brte-wrap">
        <div class="brte-toolbar" role="toolbar" aria-label="Format tulisan">
          <button type="button" class="brte-btn" data-cmd="bold" title="Tebal (Bold)"><strong>B</strong></button>
          <button type="button" class="brte-btn" data-cmd="italic" title="Miring (Italic)"><em>I</em></button>
          <button type="button" class="brte-btn" data-cmd="underline" title="Garis Bawah (Underline)"><u>U</u></button>
          <span class="brte-sep" aria-hidden="true"></span>
          <button type="button" class="brte-btn" data-block="H2" title="Subjudul">H2</button>
          <button type="button" class="brte-btn" data-block="BLOCKQUOTE" title="Kutipan">&ldquo;Kutipan&rdquo;</button>
          <button type="button" class="brte-btn" data-block="P" title="Paragraf Normal">P</button>
          <span class="brte-sep" aria-hidden="true"></span>
          <button type="button" class="brte-btn" data-cmd="insertUnorderedList" title="Daftar Poin">&bull; List</button>
          <button type="button" class="brte-btn" data-cmd="insertOrderedList" title="Daftar Nomor">1. List</button>
          <span class="brte-sep" aria-hidden="true"></span>
          <button type="button" class="brte-btn" data-cmd="justifyLeft" title="Rata Kiri">Kiri</button>
          <button type="button" class="brte-btn" data-cmd="justifyCenter" title="Rata Tengah">Tengah</button>
          <button type="button" class="brte-btn" data-cmd="justifyRight" title="Rata Kanan">Kanan</button>
          <button type="button" class="brte-btn" data-cmd="justifyFull" title="Rata Kanan-Kiri (Justify)">Justify</button>
          <span class="brte-sep" aria-hidden="true"></span>
          <button type="button" class="brte-btn" data-cmd="removeFormat" title="Bersihkan Format">Reset</button>
        </div>
        <div class="brte-surface" contenteditable="true" data-placeholder="${escapeHtml(placeholder)}" style="min-height:${minHeight}px;"></div>
        <div class="brte-footer">
          <span>Mendukung Bold, Italic, Underline, Subjudul, Kutipan, List &amp; Justify</span>
          <span class="brte-count">0 kata · 0 karakter</span>
        </div>
      </div>
    `;

    const toolbar = containerEl.querySelector(".brte-toolbar");
    const surface = containerEl.querySelector(".brte-surface");
    const countEl = containerEl.querySelector(".brte-count");

    function updateCounter() {
      const text = (surface.innerText || "").replace(/\s+/g, " ").trim();
      const words = text ? text.split(" ").length : 0;
      countEl.textContent = `${words} kata · ${text.length} karakter`;
    }

    // Prevent toolbar buttons from stealing cursor selection
    toolbar.addEventListener("mousedown", (e) => {
      if (e.target.closest("button")) {
        e.preventDefault();
      }
    });

    toolbar.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      surface.focus();
      const cmd = btn.dataset.cmd;
      const block = btn.dataset.block;
      try {
        if (cmd) {
          document.execCommand(cmd, false, null);
        } else if (block) {
          document.execCommand("formatBlock", false, block);
        }
      } catch {}
      updateCounter();
    });

    // Clean messy Word / Google Docs paste into safe rich HTML
    surface.addEventListener("paste", (e) => {
      e.preventDefault();
      const clipboard = e.clipboardData || window.clipboardData;
      if (!clipboard) return;
      const htmlData = clipboard.getData("text/html");
      const textData = clipboard.getData("text/plain");

      let insertHtml = "";
      if (htmlData && htmlData.trim()) {
        insertHtml = sanitizeClientHtml(htmlData);
      } else if (textData) {
        const paras = textData
          .replace(/\r\n/g, "\n")
          .split(/\n{2,}|\n/)
          .map((line) => line.trim())
          .filter(Boolean);
        insertHtml = paras.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
      }

      if (insertHtml) {
        try {
          document.execCommand("insertHTML", false, insertHtml);
        } catch {
          surface.insertAdjacentHTML("beforeend", insertHtml);
        }
      }
      updateCounter();
    });

    surface.addEventListener("input", updateCounter);

    function setFontStyle(style) {
      surface.style.fontFamily = fontFamilyFor(style);
    }

    function setTextAlign(align) {
      surface.style.textAlign = align === "left" ? "left" : "justify";
    }

    function setHtml(html) {
      surface.innerHTML = sanitizeClientHtml(html || "");
      updateCounter();
    }

    function setFromArticle(article) {
      setHtml(articleToBodyHtml(article));
      setFontStyle((article && article.fontStyle) || "sans");
      setTextAlign((article && article.textAlign) || "justify");
    }

    function getHtml() {
      return sanitizeClientHtml(surface.innerHTML);
    }

    function getPlainText() {
      return (surface.innerText || "").replace(/\s+/g, " ").trim();
    }

    function clear() {
      surface.innerHTML = "";
      updateCounter();
    }

    if (options.initialFont) setFontStyle(options.initialFont);
    if (options.initialAlign) setTextAlign(options.initialAlign);
    updateCounter();

    return {
      surface,
      getHtml,
      setHtml,
      setFromArticle,
      setFontStyle,
      setTextAlign,
      getPlainText,
      clear
    };
  }

  window.BeusareEditor = {
    mount,
    sanitizeClientHtml,
    articleToBodyHtml,
    fontFamilyFor
  };
})();
