import { BASE, fetchJSON } from "./wpClient";

// Забираем CPT "portfolio" с ACF и _embed (для миниатюры)
async function fetchPortfolio({ perPage = 100, page = 1 } = {}) {
  // _embed => обязательно с "=1", иначе иногда не парсится
  const url = `${BASE}/wp/v2/portfolio?per_page=${perPage}&page=${page}&status=publish&acf_format=standard&_embed=1`;
  return fetchJSON(url, { cacheKey: `portfolio:${perPage}:${page}` });
}

// Вытаскиваем изображение из _embedded (если оно есть)
function pickFeaturedFromEmbedded(post) {
  const m = post?._embedded?.["wp:featuredmedia"]?.[0];
  if (!m) return null;
  const sizes = m.media_details?.sizes || {};
  const pref = sizes.large || sizes.medium_large || sizes.medium || null;
  const src = (pref && pref.source_url) || m.source_url || null;
  const srcset = Object.values(sizes).map((s) => `${s.source_url} ${s.width}w`).join(", ");
  return {
    src,
    srcset: srcset || undefined,
    width: pref?.width,
    height: pref?.height,
    alt: m.alt_text || "",
    fileBase: parseFileBase(src || m.source_url),
  };
}

// нормализация синонимов и форматов
function normalizeTypeSlug(s) {
  if (!s) return null;
  const x = String(s).toLowerCase().trim()
    .replace(/\s+/g, "-")
    .replace(/_/g, "-");
  // маппинг возможных вариантов к твоим значениям
  if (/(quiz|квиз)/.test(x)) return "quiz";
  if (/(landing|лендинг|lp)/.test(x)) return "landing";
  if (/(multi[- ]?page|multipage|многостранич)/.test(x)) return "multi-page";
  if (/(best|top|избран)/.test(x)) return "best";
  return x; // оставим как есть, вдруг пригодится
}

function pickTypes(post) {
  const fromTerms = []
    .concat(...(post?._embedded?.["wp:term"] || []))
    .map((t) => normalizeTypeSlug(t?.slug))
    .filter(Boolean);

  // Попробуем ACF (string | object {value/slug} | array)
  const acfType = post?.acf?.type ?? post?.acf?.types;
  let fromAcf = [];
  if (Array.isArray(acfType)) {
    fromAcf = acfType
      .map((v) => (v?.slug ?? v?.value ?? v))
      .map(normalizeTypeSlug)
      .filter(Boolean);
  } else if (acfType && typeof acfType === "object") {
    fromAcf = [normalizeTypeSlug(acfType.slug ?? acfType.value)];
  } else if (typeof acfType === "string") {
    fromAcf = [normalizeTypeSlug(acfType)];
  }

  // уникальные
  return Array.from(new Set([...fromTerms, ...fromAcf]));
}

function normalizePost(post) {
  const img = pickFeaturedFromEmbedded(post);
  return {
    id: post?.id,
    slug: post?.slug || "",
    url: post?.link || "",
    title: post?.title?.rendered || "",
    date: post?.date || "",
    dateMs: post?.date ? Date.parse(post.date) : 0,
    inTop: !!post?.acf?.in_top,
    fileBase: img?.fileBase || null,
    types: pickTypes(post), // ← ВАЖНО: теперь реально заполняется
  };
}

export async function getTopPortfolio(limit = 12) {
  const data = await fetchPortfolio({ perPage: 100 });
  const list = Array.isArray(data) ? data : [];
  const normalized = list.map(normalizePost).filter((p) => p.inTop);
  return normalized.slice(0, limit);
}

export async function getPortfolioById(id) {
  if (!id) throw new Error("id is required");
  const url = `${BASE}/wp/v2/portfolio/${id}?acf_format=standard&_embed=1`;
  return fetchJSON(url, { cacheKey: `portfolio:${id}` });
}

export function normalizePortfolioDetails(post) {
  const proj = post?.acf?.project || {};
  return {
    id: post?.id,
    slug: post?.slug || "",
    url: post?.link || "",
    title: post?.title?.rendered || "",
    contentHtml: post?.content?.rendered || "",    // <— контент записи (HTML)
    image: pickFeaturedFromEmbedded(post),
    project: {
      workHtml: proj.work || "",                   // HTML-список работ из ACF
      variant: !!proj.variant,
      link: proj.link || "",
      textLink: proj.text_link || "",
    },
  };
}

// вытащить "36" из ".../uploads/2023/06/36.jpg" или "36-200x300.jpg.webp"
function parseFileBase(url) {
  if (!url) return null;
  const filename = url.split("?")[0].split("/").pop() || ""; // "36.jpg" | "36-200x300.jpg.webp"
  // убираем .webp, основное расширение и суффикс размеров "-200x300"
  return filename
    .replace(/\.webp$/i, "")
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/-\d+x\d+$/i, "") || null;
}

// ПОЛУЧИТЬ ВСЕ ПОСТЫ ПОРТФОЛИО (нормализованные)
export async function getAllPortfolio({ perPage = 100, page = 1 } = {}) {
  const url = `${BASE}/wp/v2/portfolio?per_page=${perPage}&page=${page}&status=publish&acf_format=standard&_embed=1`;
  const raw = await fetchJSON(url, { cacheKey: `portfolio:all:${perPage}:${page}` });
  return (Array.isArray(raw) ? raw : []).map(normalizePost);
}