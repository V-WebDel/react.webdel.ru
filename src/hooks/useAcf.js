import { useEffect, useState } from "react";
import { getFrontPage } from "../api/pages";
import { get } from "../utils/get";

let cachedPage = null; // примитивное кеширование в памяти

export default function useAcf(path) {
  const [value, setValue] = useState();
  const [loading, setLoading] = useState(!cachedPage);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        if (!cachedPage) cachedPage = await getFrontPage();
        if (!cancelled) setValue(get(cachedPage?.acf, path));
      } catch (e) {
        if (!cancelled) setError(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [path]);

  return { value, loading, error };
}