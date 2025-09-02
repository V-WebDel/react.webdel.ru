import { Link } from "react-router-dom";
import usePostsList from "../../hooks/usePostsList";
import "./BlogList.scss";

const DEFAULT_IMG = "/images/articles/default.png"; // из public

export default function BlogList() {
  const { items, status, ready, errorMessage } = usePostsList();

  if (!ready && status !== "error") return null;

  return (
    <section className="section--full blog">
      <div className="container">
        <h2 className="title-text">Мой Блог</h2>

        {status === "error" && <div className="blog-list__message">{errorMessage}</div>}
        {status === "empty" && <div className="blog-list__message">Пока нет записей.</div>}

        {ready && (
          <ul className="blog-list">
            {items.map((p) => (
              <li className="blog-list__item blog-item" key={p.id}>
                <Link className="blog-item__link" to={`/blog/${p.slug}`}>
                  <div className="blog-item__image">
                    {p.image?.src ? (
                      <img src={p.image.src} srcSet={p.image.srcset} alt={p.image.alt || p.title} loading="lazy" />
                    ) : (
                      <img src={DEFAULT_IMG} alt="" loading="lazy" />
                    )}
                  </div>
                  <div className="blog-item__content">
                    <div className="blog-item__name" dangerouslySetInnerHTML={{ __html: p.title }} />
                    <div className="blog-item__info">
                      {p.readingTime && <span>{p.readingTime}</span>}
                      <span>{p.dateRu}</span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
