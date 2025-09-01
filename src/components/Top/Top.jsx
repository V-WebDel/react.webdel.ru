import { useRef } from "react";
import useAcf from "../../hooks/useAcf";
import useTypeLine from "../../hooks/useTypeLine";

import "./Top.scss";

export default function Top() {
  // Базовые тексты
  const { value: title } = useAcf("top.title");
  const { value: hello } = useAcf("top.hello");
  const { value: text }   = useAcf("top.text");

  // Новая группа полей specialty
  const { value: first }     = useAcf("top.specialty.first");
  const { value: second }    = useAcf("top.specialty.second");
  const { value: developer } = useAcf("top.specialty.developer");

  // Дефолты, если каких-то полей нет
  const fromWord = (first || "Wordpress").trim();
  const toWord   = (second || "Frontend").trim();
  const devRaw   = (developer || "разработчик").trim();

  // Аккуратно добавляем дефис только если его нет в начале
  const devSuffix = devRaw ? (devRaw.startsWith("-") ? devRaw : `-${devRaw}`) : "";

  const typeRef = useRef(null);

  useTypeLine(typeRef, {
    deleteDelay: 80,
    typeDelay: 90,
    startDelay: 3000,
    holdAfter: 300,
    afterTypeDelay: 2000,
    loop: true,
    onceInViewport: true,
  });

  return (
    <section className="section--full top">
      <div className="container">
        <div className="top__wrap">
          <h1 className="top__title visually-hidden">
            {title ||
              "Портфолио Frontend-разработчика: создаю посадочные страницы и многостраничные сайты на CMS WordPress"}
          </h1>

          <p className="top__hello">
            {hello || "Добрый день! Меня зовут Виктор, и я"}{" "}
            <span className="text-nowrap">
              <br />
            </span>
          </p>

          <p className="top__profession">
            <span
              ref={typeRef}
              className="typeline"
              aria-live="polite"
              data-from={fromWord}
              data-to={toWord}
            >
              {fromWord}
            </span>
            {devSuffix}
          </p>

          <p className="top__text">
            {text ||
              "Создаю сайты от лендингов до крупных корпоративных решений — под ключ и до результата"}
          </p>
        </div>
      </div>
    </section>
  );
}
