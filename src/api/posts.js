// API для постов блога
import { BASE, fetchJSON } from "./wpClient";

/* ===== Вспомогалки ===== */

// Миниатюра: строка URL
const pickThumb = (post) =>
  post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
  post?.yoast_head_json?.og_image?.[0]?.url ||
  null;

// вытащить картинку из _embed (объект для карточек/листинга)
function pickFeatured(p) {
  const m = p?._embedded?.["wp:featuredmedia"]?.[0];
  if (!m) return null;
  const sizes = m.media_details?.sizes || {};
  const pref = sizes.medium_large || sizes.large || sizes.medium || null;
  const src = (pref && pref.source_url) || m.source_url || null;

  const srcset = Object.values(sizes)
    .filter((s) => s && s.source_url && s.width)
    .map((s) => `${s.source_url} ${s.width}w`)
    .join(", ");

  return { src, srcset: srcset || undefined, alt: m.alt_text || "" };
}

const MONTHS_RU = [
  "января","февраля","марта","апреля","мая","июня",
  "июля","августа","сентября","октября","ноября","декабря"
];

const formatDateRu = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_RU[d.getMonth()]} ${d.getFullYear()}`;
};

// достаём категории из _embed
function pickCategoriesFromEmbed(p) {
  const groups = p?._embedded?.["wp:term"] || [];
  return []
    .concat(...groups)
    .filter((t) => t && t.taxonomy === "category")
    .map((t) => ({ id: t.id, slug: t.slug, name: t.name }));
}

// если _embed пуст, подгрузим названия по ID
async function fetchCategoriesByIds(ids = []) {
  if (!ids.length) return [];
  const url = `${BASE}/wp/v2/categories?include=${ids.join(",")}&per_page=${ids.length}`;
  const arr = await fetchJSON(url, { cacheKey: `cats:${ids.slice().sort().join(",")}` });
  return (Array.isArray(arr) ? arr : []).map((c) => ({ id: c.id, slug: c.slug, name: c.name }));
}

const toInt = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/* ===== Список постов ===== */

export async function getPosts({ perPage = 12, page = 1 } = {}) {
  const url = `${BASE}/wp/v2/posts?per_page=${perPage}&page=${page}&status=publish&acf_format=standard&_embed=1`;
  const data = await fetchJSON(url, { cacheKey: `posts:${perPage}:${page}` });

  return (Array.isArray(data) ? data : []).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title?.rendered || "",
    date: p.date,
    dateRu: formatDateRu(p.date),
    dateMs: p.date ? Date.parse(p.date) : 0,
    image: pickFeatured(p),                 // { src, srcset?, alt }
    readingTime: p.acf?.reading_time || "", // из ACF
    views: toInt(p?.acf?.views),
  }));
}

/* ===== Один пост по слагу + соседи ===== */

export async function getPostBySlug(slug) {
  const url = `${BASE}/wp/v2/posts?slug=${encodeURIComponent(slug)}&status=publish&acf_format=standard&_embed=1`;
  const arr = await fetchJSON(url, { cacheKey: `post:slug:${slug}` });
  const p = Array.isArray(arr) ? arr[0] : null;
  if (!p) {
    const err = new Error("NOT_FOUND"); err.code = 404; throw err;
  }

  // категории: сначала из _embed, иначе по ID
  let categories = pickCategoriesFromEmbed(p);
  if (!categories.length && Array.isArray(p.categories) && p.categories.length) {
    try { categories = await fetchCategoriesByIds(p.categories); } catch {}
  }

  // --- соседние посты по дате ---
  const dateISO = p.date; // RFC3339 от WP
  const currentId = p.id;

  // prev: самый «свежий» ДО текущей даты
  const prevUrl =
    `${BASE}/wp/v2/posts?per_page=1&status=publish&orderby=date&order=desc` +
    `&before=${encodeURIComponent(dateISO)}&exclude=${currentId}&acf_format=standard&_embed=1`;

  // next: самый «ранний» ПОСЛЕ текущей даты
  const nextUrl =
    `${BASE}/wp/v2/posts?per_page=1&status=publish&orderby=date&order=asc` +
    `&after=${encodeURIComponent(dateISO)}&exclude=${currentId}&acf_format=standard&_embed=1`;

  let [prevArr, nextArr] = await Promise.allSettled([
    fetchJSON(prevUrl, { cacheKey: `post:${currentId}:prev:${dateISO}` }),
    fetchJSON(nextUrl, { cacheKey: `post:${currentId}:next:${dateISO}` }),
  ]);

  prevArr = prevArr.status === "fulfilled" ? prevArr.value : [];
  nextArr = nextArr.status === "fulfilled" ? nextArr.value : [];

  // Нормализация под Navpost: imageUrl — СТРОКА
  const mapNav = (post) => {
    if (!post) return null;
    return {
      title: post.title?.rendered || "",
      slug: post.slug,
      imageUrl: pickThumb(post) || pickFeatured(post)?.src || null,
    };
  };

  const prev = mapNav(Array.isArray(prevArr) ? prevArr[0] : null);
  const next = mapNav(Array.isArray(nextArr) ? nextArr[0] : null);

  // --- основной объект ---
  return {
    id: p.id,
    slug: p.slug,
    title: p.title?.rendered || "",
    date: p.date,
    dateRu: formatDateRu(p.date),
    contentHtml: p.content?.rendered || "",
    image: pickFeatured(p),                 // { src, srcset?, alt }
    readingTime: p.acf?.reading_time || "",
    views: toInt(p?.acf?.views),
    categories,                             // [{id, slug, name}]
    prev,
    next,
  };
}
