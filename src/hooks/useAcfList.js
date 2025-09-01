import { useEffect, useMemo, useState } from "react";
import { getFrontPage } from "../api/pages";
import { get } from "../utils/get";
import { getMediaMap } from "../api/media";

/**
 * Состояния:
 * - loading: скрыто (ничего не рендерим)
 * - empty:   скрыто (ничего не рендерим)
 * - error:   показываем текст ошибки вместо элементов списка
 * - ready:   показываем элементы
 */
export default function useAcfList(path, options = {}) {
  const {
    imageKeys = [],
    imageSize = "medium",
    mapItem,
    errorText = "Не удалось загрузить данные",
  } = options;

  const [items, setItems] = useState(null); // null → скрыто
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  const depsKey = useMemo(
    () => JSON.stringify({ path, imageKeys, imageSize: imageSize || "medium" }),
    [path, imageKeys, imageSize]
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus("loading");
      setError(null);
      setItems(null);

      try {
        const page = await getFrontPage();
        const raw = get(page?.acf, path);
        const arr = Array.isArray(raw) ? raw : [];

        if (arr.length === 0) {
          if (!cancelled) setStatus("empty");
          return;
        }

        // Резолв ID → URL при необходимости
        const ids = [];
        for (const it of arr) {
          for (const k of imageKeys) {
            const v = it?.[k];
            if (typeof v === "number") ids.push(v);
          }
        }
        const mediaMap = imageKeys.length ? await getMediaMap(ids, imageSize) : {};

        const norm = arr.map((it) => {
          const out = { ...it };
          for (const k of imageKeys) {
            const v = it?.[k];
            let url = null;
            if (!v) url = null;
            else if (typeof v === "number") url = mediaMap[v] || null;
            else if (typeof v === "string") url = v;
            else if (v && typeof v === "object") url = v.url || null;
            out[`${k}Url`] = url;
          }
          return mapItem ? mapItem(out) : out;
        });

        if (!cancelled) {
          setItems(norm);
          setStatus("ready");
        }
      } catch (e) {
        if (!cancelled) {
          setError(e);
          setItems(null);     // ничего не показываем из элементов
          setStatus("error");
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, [depsKey]);

  const ready = status === "ready";
  const errorMessage = error?.message ? String(error.message).split("\n")[0] : errorText;

  return { items, status, ready, errorMessage };
}
