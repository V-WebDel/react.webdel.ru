import { useEffect, useState } from "react";

export default function useMediaQuery(query) {
  const getMatch = () =>
    typeof window !== "undefined" &&
    typeof window.matchMedia !== "undefined" &&
    window.matchMedia(query).matches;

  const [matches, setMatches] = useState(getMatch);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia === "undefined") {
      return;
    }

    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);

    // начальное состояние (на случай гидратации/резайза)
    setMatches(mql.matches);

    if (mql.addEventListener) {
      mql.addEventListener("change", onChange);
    } else {
      // поддержка Safari ≤ 14
      mql.addListener(onChange);
    }

    return () => {
      if (mql.removeEventListener) {
        mql.removeEventListener("change", onChange);
      } else {
        mql.removeListener(onChange);
      }
    };
  }, [query]);

  return matches;
}