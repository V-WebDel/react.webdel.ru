import { useState, useRef, useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Link } from "react-router-dom";
import { Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

import useAcf from "../../hooks/useAcf";
import usePortfolioTop from "../../hooks/usePortfolioTop";
import Modal from "../Modal/Modal";
import "./Examples.scss";

// === пути к изображениям ===
const IMG_DIR  = "/images/portfolio";
const WEBP_DIR = "/images/webp/portfolio";
const SUFFIX   = ""; // "_screen"

export default function Examples() {
  const { value: show }   = useAcf("examples.show");   // bool
  const { value: title }  = useAcf("examples.title");  // string
  const { value: text }   = useAcf("examples.text");   // HTML-строка
  const { value: btn }    = useAcf("examples.btn");    // текст кнопки
  const { value: link }   = useAcf("examples.link");   // необязательная ссылка

  const { items, status, ready, errorMessage } = usePortfolioTop(12);

  const [openedId, setOpenedId] = useState(null);
  const open = (id) => setOpenedId(id);
  const close = () => setOpenedId(null);

  const rootRef = useRef(null);

  const slides = useMemo(() => {
    if (!items) return [];
    return items.map((it) => {
      const base = it.fileBase;
      const webp = base ? `${WEBP_DIR}/${base}${SUFFIX}.webp` : null;
      const jpg  = base ? `${IMG_DIR}/${base}${SUFFIX}.jpg`  : null;
      return { ...it, base, webp, jpg };
    });
  }, [items]);

  // Если ACF выключает секцию — ничего не рендерим
  if (show === false) return null;
  if (!ready && status !== "error") return null;

  return (
    <>
      <section className="section section--accent examples" ref={rootRef}>
        <div className="container">
          {title && <h2 className="title-text title-text--reverse">{title}</h2>}

          <div className="examples__list">
            {/* Инфоблок + кастомные стрелки навигации */}
            <div className="examples__item example example--info">
              <div className="example__info">
                <div className="example__text">
                  {text ? (
                    <div dangerouslySetInnerHTML={{ __html: text }} />
                  ) : (
                    <>
                      <p>Здесь представлены несколько моих работ за последние 3 года:</p>
                    </>
                  )}
                </div>

                {(btn || link) && (
                  <Link to="/portfolio" className="btn btn--default example__portfolio">
                    {btn || "Смотреть всё"}
                  </Link>
                )}
              </div>

              <div className="examples__pagination">
                <div className="swiper-button-prev examples__prev">
                  <svg aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#arrow"></use>
                  </svg>
                </div>
                <div className="swiper-button-next examples__next">
                  <svg aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#arrow"></use>
                  </svg>
                </div>
              </div>
            </div>

            {/* Слайдер */}
            {status === "error" ? (
              <div className="examples__item examples__item--message">{errorMessage}</div>
            ) : (
              <div className="swiper-container swiper-examples">
                <Swiper
                  modules={[Navigation]}
                  className="swiper-wrapper"
                  wrapperTag="div"
                  spaceBetween={16}
                  loop
                  speed={1500}
                  navigation={{
                    nextEl: ".examples__next",
                    prevEl: ".examples__prev",
                  }}
                  breakpoints={{
                    320:  { slidesPerView: 1, centeredSlides: true },
                    800:  { slidesPerView: 2, centeredSlides: false },
                    1200: { slidesPerView: 3, centeredSlides: true },
                  }}
                >
                  {slides.map((it) => (
                    <SwiperSlide key={it.id} className="swiper-slide">
                      <div className="examples__item example">
                        <button
                          className="example__link"
                          title="Показать подробности"
                          onClick={() => open(it.id)}
                        >
                          <div className="example__image">
                            {it.base && (
                              <picture>
                                <source type="image/webp" srcSet={it.webp || undefined} />
                                <img
                                  src={it.jpg || undefined}
                                  alt={`Скриншот проекта ${it.title}`}
                                  loading="lazy"
                                  width="400"
                                  height="600"
                                />
                              </picture>
                            )}
                          </div>
                          <div className="example__name">{it.title}</div>
                        </button>
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            )}
          </div>
        </div>
      </section>

      <Modal open={!!openedId} onClose={close} id={openedId} />
    </>
  );
}