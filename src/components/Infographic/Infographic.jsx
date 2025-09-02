import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import useAcf from "../../hooks/useAcf";
import useAcfList from "../../hooks/useAcfList";
import useHtmlContent from "../../hooks/useHtmlContent";
import "./Infographic.scss";

function AdvSubTitle({ html }) {
  const { renderHtml } = useHtmlContent(html);
  return renderHtml({ as: "span", className: "infographic__title" });
}

gsap.registerPlugin(ScrollTrigger);

export default function Infographic() {
  const { value: title } = useAcf("infographic.title");
  const { items, status, ready, errorMessage } = useAcfList("infographic.items");

  const rootRef = useRef(null);

  useLayoutEffect(() => {
    if (!ready || status === "error") return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduceMotion) return;

      const cards = gsap.utils.toArray(".infographic__item");
      if (!cards.length) return;

      // Начальные стили — ничего не проигрываем при маунте
      gsap.set(cards, { y: 40, opacity: 0 });

      // Анимация запускается, когда ~30% родителя попало в вьюпорт
      gsap.to(cards, {
        y: 0,
        opacity: 1,
        duration: 1.2,
        stagger: 0.4,
        ease: "power2.out",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 60%",         // ≈30% контейнера видно
          toggleActions: "play none none none",
          once: true,               // один раз
          // markers: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [ready, status, items]);

  if (!ready && status !== "error") return null;

  return (
    <section className="section infographic" ref={rootRef}>
      <div className="container">
        {title && <h2 className="title-text">{title}</h2>}
        <ul className="infographic__list">
          {status === "error" ? (
            <li className="infographic__item infographic__item--message">
              {errorMessage}
            </li>
          ) : (
            items.map((it, i) => (
              <li key={it?.svg || i} className="infographic__item">
                <div className="infographic__icon" aria-hidden="true">
                  <svg><use href={`/images/sprite.svg#${it?.svg}`} /></svg>
                </div>
                <div className="infographic__content">
                  {it?.subtitle && <AdvSubTitle html={it.subtitle} />}
                  {it?.text && <span className="infographic__text">{it.text}</span>}
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  );
}
