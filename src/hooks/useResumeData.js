import { useEffect, useState } from "react";
import { getResumePage } from "../api/pages";

export default function useResumeData() {
  const [page, setPage] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setStatus("loading"); setError(null); setPage(null);
      try {
        const p = await getResumePage();
        if (!cancelled) { setPage(p); setStatus("ready"); }
      } catch (e) {
        if (!cancelled) { setError(e); setStatus("error"); }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const acf = page?.acf || {};
  const resume = acf.resume || {};

  // ← ключевая строка: берём из двух возможных мест
  const experience = (resume?.experience ?? acf?.experience) || {};

  const errorMessage = error?.message
    ? String(error.message).split("\n")[0]
    : "Не удалось загрузить резюме";

  return {
    status,
    ready: status === "ready",
    errorMessage,
    title: page?.title?.rendered || "",
    information: resume.information || {},
    skills: resume.skills || {},
    tools: resume.tools || {},
    experience, // уже правильный блок
  };
}
