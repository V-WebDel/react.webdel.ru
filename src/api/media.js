import { BASE, fetchJSON } from "./wpClient";

const urlByIdCache = new Map();

export async function getMediaUrl(id, size = "medium") {
  if (!id) return null;
  if (urlByIdCache.has(`${id}:${size}`)) return urlByIdCache.get(`${id}:${size}`);

  const data = await fetchJSON(`${BASE}/wp/v2/media/${id}`, { cacheKey: `media:${id}` });
  const fromSizes = data?.media_details?.sizes?.[size]?.source_url;
  const url = fromSizes || data?.source_url || null;

  urlByIdCache.set(`${id}:${size}`, url);
  return url;
}

export async function getMediaMap(ids = [], size = "medium") {
  const uniq = [...new Set(ids.filter(Boolean))];
  const pairs = await Promise.all(uniq.map(async (id) => [id, await getMediaUrl(id, size)]));
  return Object.fromEntries(pairs);
}