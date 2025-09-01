// Базовый клиент для запросов к WP REST
const BASE = import.meta.env.VITE_WP_BASE?.replace(/\/$/, "") || "https://webdel.ru/wp-json";

const inMemoryCache = new Map();

async function fetchJSON(url, { cacheKey, timeout = 10000 } = {}) {
  if (cacheKey && inMemoryCache.has(cacheKey)) {
    return inMemoryCache.get(cacheKey);
  }

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  let res;
  try {
    res = await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
  }

  const data = await res.json();

  if (cacheKey) inMemoryCache.set(cacheKey, data);
  return data;
}

export { BASE, fetchJSON };