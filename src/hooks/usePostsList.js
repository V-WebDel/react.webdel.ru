import { useEffect, useState } from "react";
import { getPosts } from "../api/posts";

export default function usePostsList() {
  const [items, setItems] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setStatus("loading"); setError(null); setItems(null);
      try {
        const list = await getPosts({ perPage: 100 });
        if (cancelled) return;
        setItems(list);
        setStatus(list.length ? "ready" : "empty");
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
    errorMessage: error?.message || "Не удалось загрузить блог",
  };
}
