import { useEffect, useState } from "react";
import { getTopPortfolio } from "../api/portfolio";

export default function usePortfolioTop(limit = 12) {
  const [items, setItems] = useState(null); // null => не рендерим
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setStatus("loading");
      setError(null);
      setItems(null);

      try {
        const list = await getTopPortfolio(limit);
        if (cancelled) return;
        if (!list || list.length === 0) {
          setStatus("empty");
          return;
        }
        setItems(list);
        setStatus("ready");
      } catch (e) {
        if (cancelled) return;
        setError(e);
        setStatus("error");
      }
    })();

    return () => { cancelled = true; };
  }, [limit]);

  const ready = status === "ready";
  const errorMessage = error?.message
    ? String(error.message).split("\n")[0]
    : "Не удалось загрузить портфолио";

  return { items, status, ready, errorMessage };
}
