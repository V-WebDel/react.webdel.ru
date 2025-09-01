import { useEffect, useState } from "react";
import { getAllPortfolio } from "../api/portfolio";

export default function usePortfolioList() {
  const [items, setItems] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setStatus("loading"); setError(null); setItems(null);
      try {
        const list = await getAllPortfolio({ perPage: 100 });
        if (cancelled) return;
        if (!list.length) { setStatus("empty"); return; }
        setItems(list);
        setStatus("ready");
      } catch (e) {
        if (cancelled) return;
        setError(e); setStatus("error");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return {
    items,
    status,
    ready: status === "ready",
    errorMessage: error?.message ? String(error.message).split("\n")[0] : "Не удалось загрузить портфолио",
  };
}
