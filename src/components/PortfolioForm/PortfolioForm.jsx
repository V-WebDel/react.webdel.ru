import { useEffect, useRef } from "react";
import "./PortfolioForm.scss";

export default function PortfolioForm({ filter, onFilter, sort, onSort, open, onOpen, onClose }) {
  const innerRef = useRef(null);
  const overlayRef = useRef(null);

  // Клик по оверлею — закрыть
  useEffect(() => {
    const ov = overlayRef.current;
    if (!ov) return;
    const onClick = () => onClose?.();
    ov.addEventListener("click", onClick);
    return () => ov.removeEventListener("click", onClick);
  }, [onClose]);

  // Свайп вниз для закрытия (мобильные)
  useEffect(() => {
    const el = innerRef.current;
    if (!open || !el) return;

    const isSmall = () => window.innerWidth < 800;
    const threshold = 50;
    let startY = 0, currentY = 0, translateY = 0, dragging = false;

    const reset = () => {
      el.style.transition = "transform 0.2s ease";
      el.style.transform = "translateY(0)";
      setTimeout(() => { el.style.transition = ""; el.style.transform = ""; }, 200);
    };

    const onStart = (e) => {
      if (!isSmall()) return;
      if (el.scrollTop > 0) { dragging = false; return; }
      startY = e.touches[0].clientY;
      currentY = startY; translateY = 0; dragging = true;
      el.classList.add("is-dragging");
    };
    const onMove = (e) => {
      if (!isSmall() || !dragging) return;
      currentY = e.touches[0].clientY;
      translateY = currentY - startY;
      if (translateY > 0) {
        e.preventDefault();
        el.style.transform = `translateY(${translateY}px)`;
      } else {
        dragging = false; el.classList.remove("is-dragging"); reset();
      }
    };
    const onEnd = () => {
      if (!isSmall() || !dragging) return;
      if (translateY > threshold) onClose?.();
      reset();
      startY = currentY = translateY = 0; dragging = false;
      el.classList.remove("is-dragging");
    };

    el.addEventListener("touchstart", onStart, { passive: false });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd, { passive: false });

    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
    };
  }, [open, onClose]);

  return (
    <form className="form-filters" onSubmit={(e) => e.preventDefault()}>
      <div className="form-filters__filters">
        <div className={`form-filters__overlay ${open ? "" : "hidden"}`} ref={overlayRef}></div>

        <div className={`form-filters__list form-filters__list--btns ${open ? "show" : "form-filters__list--hide"}`} ref={innerRef}>
          <div className="form-filters__edge" />

          {[
            { id: "all", label: "Все", value: "all" },
            { id: "quiz", label: "Квизы", value: "quiz" },
            { id: "landing", label: "Лендинги", value: "landing" },
            { id: "multi", label: "Многостраничные", value: "multi-page" },
            { id: "best", label: "Избранное", value: "best" },
          ].map((opt) => (
            <div className="radio radio--btn form-filters__item" key={opt.id}>
              <input
                className="radio__default"
                id={`filters_${opt.id}`}
                type="radio"
                name="filter"
                value={opt.value}
                checked={filter === opt.value}
                onChange={() => onFilter(opt.value)}
              />
              <span className="radio__new" />
              <label className="radio__label" htmlFor={`filters_${opt.id}`}>{opt.label}</label>
            </div>
          ))}
        </div>
      </div>

      <div className="form-filters__list form-filters__list--sort">
        <div className="radio form-filters__item">
          <input
            className="radio__default"
            id="sort_new"
            value="ASC"
            type="radio"
            name="sort"
            checked={sort === "ASC"}
            onChange={() => onSort("ASC")}
          />
          <span className="radio__new">
            <svg aria-hidden="true"><use href="/images/sprite.svg#sort" /></svg>
          </span>
          <label className="radio__label" htmlFor="sort_new">Сначала новые</label>
        </div>

        <div className="radio form-filters__item">
          <input
            className="radio__default"
            id="sort_old"
            value="DESC"
            type="radio"
            name="sort"
            checked={sort === "DESC"}
            onChange={() => onSort("DESC")}
          />
          <span className="radio__new radio__new--reverse">
            <svg aria-hidden="true"><use href="/images/sprite.svg#sort" /></svg>
          </span>
          <label className="radio__label" htmlFor="sort_old">Сначала старые</label>
        </div>
      </div>

      <button type="button" className="form-filters__btn-show" onClick={() => (open ? onClose?.() : onOpen?.())}>
        Фильтры проектов (5)
      </button>
    </form>
  );
}
