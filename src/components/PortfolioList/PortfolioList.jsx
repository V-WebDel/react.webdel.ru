// src/components/PortfolioList/PortfolioList.jsx
import { useMemo, useState } from "react";
import usePortfolioList from "../../hooks/usePortfolioList";
import PortfolioForm from "../PortfolioForm/PortfolioForm";
import Modal from "../Modal/Modal";
import "./PortfolioList.scss";

const IMG_DIR  = "/img/portfolio";
const WEBP_DIR = "/webp/portfolio";
const SUFFIX   = "";

function picturePaths(base) {
  return {
    webp: `/images${WEBP_DIR}/${base}${SUFFIX}.webp`,
    jpg:  `/images${IMG_DIR}/${base}${SUFFIX}.jpg`,
  };
}

export default function PortfolioList() {
  const { items, status, ready, errorMessage } = usePortfolioList();

  // форма
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("ASC");
  const [panelOpen, setPanelOpen] = useState(false);

  // модалка
  const [openedId, setOpenedId] = useState(null);
  const open = (id) => setOpenedId(id);
  const close = () => setOpenedId(null);

  // применяем фильтры/сортировку
  const view = useMemo(() => {
    if (!Array.isArray(items)) return [];
    let out = items;

    // фильтр
    if (filter !== "all") {
      out = out.filter((it) => Array.isArray(it.types) && it.types.includes(filter));
    }

    // сортировка: "ASC" — сначала новые (больше dateMs), "DESC" — сначала старые
    out = [...out].sort((a, b) => {
      const da = a.dateMs || 0;
      const db = b.dateMs || 0;
      return sort === "ASC" ? db - da : da - db;
    });

    return out;
  }, [items, filter, sort]);

  if (!ready && status !== "error") return null;

  return (
    <section className="section--full portfolio">
      <div className="container">
        <h1 className="title-text title-text--reverse">Моё портфолио</h1>

        <PortfolioForm
          filter={filter}
          onFilter={(v) => { setFilter(v); setPanelOpen(false); }}
          sort={sort}
          onSort={setSort}
          open={panelOpen}
          onOpen={() => setPanelOpen(true)}
          onClose={() => setPanelOpen(false)}
          count={view.length}
        />

        <ul className="portfolio__wrap">
          {status === "error" ? (
            <li className="portfolio__item portfolio__item--message">{errorMessage}</li>
          ) : (
            view.map((it) => {
              const base = it.fileBase || it.id; // номер из WP-URL, иначе подстраховка id
              const { webp, jpg } = picturePaths(base);

              return (
                <li className="portfolio__item" key={it.id}>
                  {/* кнопка вместо ссылки — открывает модалку */}
                  <button
                    type="button"
                    className="portfolio__btn"
                    onClick={() => open(it.id)}
                    aria-label={`Открыть проект: ${it.title}`}
                  >
                    <div className="portfolio__inner">
                      <picture>
                        <source type="image/webp" srcSet={webp} />
                        <img src={jpg} alt={it.title || "Изображение сайта"} loading="lazy" />
                      </picture>
                    </div>
                    <span className="portfolio__name">{it.title}</span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>

      <Modal open={!!openedId} onClose={close} id={openedId} />
    </section>
  );
}
