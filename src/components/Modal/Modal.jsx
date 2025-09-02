import { useEffect, useRef } from "react";
import usePortfolioItem from "../../hooks/usePortfolioItem";
import useHtmlContent from "../../hooks/useHtmlContent";
import "./Modal.scss";

export default function Modal({ open, onClose, id }) {
  const { item, status, ready, errorMessage } = usePortfolioItem(open ? id : null);

  const { renderHtml: renderDescription } = useHtmlContent(item?.contentHtml);
  const { renderHtml: renderWorks } = useHtmlContent(item?.project?.workHtml);

  // refs для управления фокусом и возврата скролла
  const closeBtnRef = useRef(null);
  const lastFocusRef = useRef(null);
  const scrollYRef = useRef(0);

  // Esc закрывает
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Фокус + надёжная блокировка прокрутки
  useEffect(() => {
    if (!open) return;

    // запомнить фокус
    lastFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // перевести фокус на кнопку закрытия
    const t = setTimeout(() => closeBtnRef.current?.focus(), 0);

    // --- robust scroll lock ---
    const html = document.documentElement;
    const body = document.body;
    scrollYRef.current = window.scrollY || window.pageYOffset || 0;
    const header = document.querySelector(".header, header.header, [role='banner']");

    // скрыть Header для экранных читалок и визуально через класс на корне
    header?.setAttribute("aria-hidden", "true");
    html.classList.add("is-modal-open");
    body.classList.add("is-modal-open");

    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
    };

    // отключить скролл у html (подстраховка)
    html.style.overflow = "hidden";

    // зафиксировать body (работает и на iOS)
    body.style.position = "fixed";
    body.style.top = `-${scrollYRef.current}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";

    return () => {
      header?.removeAttribute("aria-hidden");
      html.classList.remove("is-modal-open");
      body.classList.remove("is-modal-open");

      // восстановить стили
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      body.style.position = prev.bodyPosition;
      body.style.top = prev.bodyTop;
      body.style.width = prev.bodyWidth;

      // вернуть прокрутку
      window.scrollTo(0, scrollYRef.current);

      // вернуть фокус
      const el = lastFocusRef.current;
      if (el && typeof el.focus === "function") {
        try { el.focus(); } catch {}
      }
      lastFocusRef.current = null;
      clearTimeout(t);
    };
  }, [open]);

  const prettyLink =
    item?.project?.textLink ||
    (item?.project?.link ? item.project.link.replace(/^https?:\/\/(www\.)?/, "") : "");

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal={open ? "true" : undefined}
      aria-labelledby={open ? "project-title" : undefined}
    >
      <div className={`modal__overlay ${open ? "" : "hidden"}`} onClick={onClose}>
        <div
          className={`modal__wrap modal__wrap--examples ${open ? "" : "hidden"}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal__block scrollbar">
            <div className="modal__inner modal__inner--examples">
              <button
                ref={closeBtnRef}
                className="modal__close modal-close"
                onClick={onClose}
                aria-label="Закрыть"
              >
                <svg aria-hidden="true"><use href="/images/sprite.svg#close" /></svg>
              </button>

              {status === "error" && (
                <div className="modal-examples modal-examples--message">{errorMessage}</div>
              )}

              {status === "loading" && (
                <div className="modal-examples modal-examples--loading">Загрузка…</div>
              )}

              {ready && item && (
                <div className="modal-examples">
                  <div id="project-title" className="modal-examples__title">{item.title}</div>

                  <div className="modal-examples__content">
                    {renderDescription({ as: "div", className: "modal-examples__description" })}

                    <div className="modal-examples__text">
                      {renderWorks({ as: "div" })}
                      {item.project?.variant && item.project?.link && (
                        <a
                          className="modal-examples__link"
                          href={item.project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {prettyLink}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="modal-examples__image">
                    {item.image?.src && (
                      <img
                        src={item.image.src}
                        srcSet={item.image.srcset}
                        alt={item.image.alt || item.title}
                        loading="lazy"
                        width={item.image.width}
                        height={item.image.height}
                        title={item.title}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}