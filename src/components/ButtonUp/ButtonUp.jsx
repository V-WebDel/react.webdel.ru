import { useEffect, useRef, useCallback } from "react";
import "./ButtonUp.scss";

export default function ButtonUp({ threshold = 1000, className = "" }) {
  const btnRef = useRef(null);
  const lastScroll = useRef(0);
  const ticking = useRef(false);

  const getTop = () =>
    window.pageYOffset || document.documentElement.scrollTop || 0;

  const updateVisibility = useCallback(() => {
    const scrolled = getTop();
    const btn = btnRef.current;
    if (!btn) return;

    // показать/скрыть кнопку
    if (scrolled > threshold) {
      btn.classList.add("btn-up--show");
    } else {
      btn.classList.remove("btn-up--show", "btn-up--top");
    }
  }, [threshold]);

  useEffect(() => {
    // первичная установка
    updateVisibility();

    const onScroll = () => {
      lastScroll.current = getTop();

      // requestAnimationFrame для экономии перерисовок
      if (!ticking.current) {
        ticking.current = true;
        requestAnimationFrame(() => {
          updateVisibility();
          ticking.current = false;
        });
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [updateVisibility]);

  const handleClick = () => {
    const btn = btnRef.current;
    if (!btn) return;

    window.scrollTo({ top: 0, behavior: "smooth" });
    btn.classList.add("btn-up--top");
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className={`btn-up ${className}`}
      aria-label="Наверх"
      onClick={handleClick}
    >
      <svg aria-hidden="true" className="btn-up__icon">
        <use xlinkHref="/images/sprite.svg#up-arrow"></use>
      </svg>
    </button>
  );
}
