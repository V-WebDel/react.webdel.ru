import { Link } from "react-router-dom";
import "./Breadcrumb.scss";

/**
 * items: [{to?:string, label:string}, ...]
 * последний элемент — текущая страница (без ссылки)
 */
export default function Breadcrumb({ items = [] }) {
  if (!items.length) return null;

  return (
    <section>
      <div className="container">
        <nav className="breadcrumb" aria-label="Хлебные крошки">
          <div className="breadcrumb__wrap">
            {items.map((it, i) => {
              const isLast = i === items.length - 1;
              return isLast ? (
                <span key={i} className="breadcrumb_last" aria-current="page">
                  {it.label}
                </span>
              ) : (
                <span key={i}>
                  <Link to={it.to || "/"}>{it.label}</Link>
                  <span>→</span>
                </span>
              );
            })}
          </div>
        </nav>
      </div>
    </section>
  );
}
