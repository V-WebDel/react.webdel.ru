import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import useAcf from "../../hooks/useAcf";
import useAcfList from "../../hooks/useAcfList";
import useHtmlContent from "../../hooks/useHtmlContent";
import "./Advantages.scss";

// Вспомогательный компонент, чтобы корректно вызывать хук useHtmlContent
function AdvText({ html }) {
  const { renderHtml } = useHtmlContent(html);
  return renderHtml({ as: "p", className: "advantages__text" });
}

gsap.registerPlugin(ScrollTrigger);

export default function Advantages() {
  const { value: title } = useAcf("advantages.title");
  const { items, status, ready, errorMessage } =
    useAcfList("advantages.items", { imageKeys: ["image"] });

  // корневой ref для gsap.context
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    if (!ready || status === "error") return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduceMotion) return;

      const cards = gsap.utils.toArray(".advantages__item");

      if (!cards.length) return;

      gsap.set(cards, { y: 250, opacity: 0 });

      gsap.to(cards, {
        y: 0,
        opacity: 1,
        duration: 1.2,
        stagger: 0.3,
        ease: "power1",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 70%",
          toggleActions: "play none none none",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [ready, status, items]);

  if (!ready && status !== "error") return null;

  return (
    <section className="section advantages" ref={rootRef}>
      <div className="container">
        {title && <h2 className="title-text">{title}</h2>}
        <ul className="advantages__list">
          {status === "error" ? (
            <li className="advantages__item advantages__item--message">
              {errorMessage}
            </li>
          ) : (
            items.map((it) => (
              <li key={it.name || it.imageUrl} className="advantages__item">
                <div className="advantages__icon">
                  {it.imageUrl && (
                    <img src={it.imageUrl} alt={it.name || ""} loading="lazy" />
                  )}
                </div>
                <div className="advantages__content">
                  {it.name && <h3 className="advantages__title">{it.name}</h3>}
                  {it.text && <AdvText html={it.text} />}
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  );
}
