import { BASE, fetchJSON } from "./wpClient";

const cache = new Map();

/** Любая страница по ID */
export async function getPageById(pageId) {
  if (!pageId) throw new Error("getPageById: pageId is required");
  const key = `page:${pageId}`;
  if (cache.has(key)) return cache.get(key);
  const url = `${BASE}/wp/v2/pages/${pageId}?acf_format=standard`;
  const p = fetchJSON(url, { cacheKey: key });
  cache.set(key, p);
  return p;
}

/** Главная страница (ID из .env) */
export async function getFrontPage() {
  const frontId = import.meta.env.VITE_WP_FRONT_PAGE_ID;
  if (!frontId) throw new Error("VITE_WP_FRONT_PAGE_ID отсутствует");
  return getPageById(frontId);
}

/** По слагу (если удобнее держать в .env слаг, а не ID) */
export async function getPageBySlug(slug) {
  if (!slug) throw new Error("getPageBySlug: slug is required");
  const key = `page:slug:${slug}`;
  if (cache.has(key)) return cache.get(key);
  const url = `${BASE}/wp/v2/pages?slug=${encodeURIComponent(slug)}&acf_format=standard`;
  const p = fetchJSON(url, { cacheKey: key }).then(arr => Array.isArray(arr) ? arr[0] : null);
  cache.set(key, p);
  return p;
}

/** Спец-хелпер для резюме: сначала ID из .env, иначе слаг */
export async function getResumePage() {
  const id = import.meta.env.VITE_WP_RESUME_PAGE_ID;
  if (id) return getPageById(id);
  const slug = import.meta.env.VITE_WP_RESUME_PAGE_SLUG || "rezume";
  return getPageBySlug(slug);
}
