import { useEffect, useMemo, useRef, useState } from "react";
import "./Toc.scss";

/**
 * props:
 * - contentRef: RefObject<HTMLElement> — контейнер, где лежит контент статьи
 */
export default function Toc({ contentRef }) {
  const [items, setItems] = useState([]); // [{id, text, level, el}]
  const [active, setActive] = useState(null);
  const [open, setOpen] = useState(() => (typeof window !== "undefined" ? window.innerWidth >= 1000 : true));
  const scrollingRef = useRef(false); // блокируем обновление active во время программного скролла

  // собрать заголовки
  useEffect(() => {
    const root = contentRef?.current;
    if (!root) return;

    const hs = Array.from(root.querySelectorAll("h2,h3,h4,h5")).filter(
      (el) => !el.classList.contains("no-toc")
    );

    const out = hs.map((el, i) => {
      if (!el.id) el.id = `heading-id-${i}`;
      return {
        id: el.id,
        text: el.textContent?.trim() || `Раздел ${i + 1}`,
        level: Number(el.tagName.replace("H", "")),
        el,
      };
    });

    setItems(out);
    // начальное активное — самый первый
    setActive(out[0]?.id || null);
  }, [contentRef]);

  // IntersectionObserver для подсветки активного заголовка
  useEffect(() => {
    if (!items.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (scrollingRef.current) return;
        // берём тот, что ближе к верху и видим
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const id = visible[0].target.id;
          setActive(id);
        }
      },
      {
        root: null,
        // хотим активировать, когда заголовок приблизится к 30% от верха
        rootMargin: "-30% 0px -60% 0px",
        threshold: [0, 1],
      }
    );

    items.forEach((it) => it.el && obs.observe(it.el));
    return () => obs.disconnect();
  }, [items]);

  // ресайз — автооткрытие на >=1000
  useEffect(() => {
    const onResize = () => setOpen(window.innerWidth >= 1000);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleClick = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;

    // отступ сверху (как было у тебя: 24px)
    const offset = 24;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;

    scrollingRef.current = true;
    window.scrollTo({ top, behavior: "smooth" });

    // снимем флаг спустя ~500 мс
    setTimeout(() => {
      scrollingRef.current = false;
      setActive(id);
    }, 500);
  };

  const list = useMemo(() => {
    // вложенность по уровню влияет только на классы, не делаем ul внутри ul
    return items.map((it) => ({
      ...it,
      className: `toc__item level-${it.level} ${active === it.id ? "active" : ""}`,
    }));
  }, [items, active]);

  if (!items.length) return null;

  return (
    <div className="toc">
      <div className="toc__inner sidebar-block toc-main" style={{ position: "sticky", top: 40 }}>
        <div className="toc__title sidebar-block__title">
          Навигация по статье:
          <button
            className={`toc__show ${open ? "" : "hide"}`}
            aria-label={open ? "Скрыть оглавление" : "Показать оглавление"}
            onClick={() => setOpen((v) => !v)}
          />
        </div>

        <div className={`toc__block ${open ? "" : "hidden"}`}>
          <ul className="toc__list">
            {list.map((it) => (
              <li key={it.id} className={it.className}>
                {/* активный пункт делаем span, остальные — ссылки */}
                {active === it.id ? (
                  <span className="toc__link">{it.text}</span>
                ) : (
                  <a href={`#${it.id}`} className="toc__link" onClick={handleClick(it.id)}>
                    {it.text}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
