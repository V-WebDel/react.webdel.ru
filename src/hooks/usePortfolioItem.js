import { useEffect, useState } from "react";
import { getPortfolioById, normalizePortfolioDetails } from "../api/portfolio";

export default function usePortfolioItem(id) {
  const [item, setItem] = useState(null); // null → показываем лоадер в модалке
  const [status, setStatus] = useState(id ? "loading" : "idle");
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!id) { setStatus("idle"); setItem(null); setError(null); return; }

    (async () => {
      setStatus("loading"); setError(null); setItem(null);
      try {
        const data = await getPortfolioById(id);
        if (cancelled) return;
        setItem(normalizePortfolioDetails(data));
        setStatus("ready");
      } catch (e) {
        if (cancelled) return;
        setError(e);
        setStatus("error");
      }
    })();

    return () => { cancelled = true; };
  }, [id]);

  const ready = status === "ready";
  const errorMessage = error?.message ? String(error.message).split("\n")[0] : "Не удалось загрузить проект";
  return { item, status, ready, errorMessage };
}
