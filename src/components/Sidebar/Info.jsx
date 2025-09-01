import "./Info.scss";

/**
 * props:
 * - dateRu: string
 * - readingTime: string
 * - views: number | null
 * - categories: Array<{ id?:number, slug?:string, name:string }>
 */
export default function Info({ dateRu = "", readingTime = "", views = null, categories = [] }) {
  return (
    <div className="info">
      <div className="info__inner sidebar-block">
        <div className="info__title sidebar-block__title">Детали статьи:</div>

        <ul className="info__list">
          {dateRu && (
            <li className="info__item info__item--icon info__item--date">
              <span>{dateRu}</span>
            </li>
          )}

          {readingTime && (
            <li className="info__item info__item--icon info__item--read">
              <span>{readingTime}</span>
            </li>
          )}

          {views !== null && (
            <li className="info__item info__item--icon info__item--show">
              <span>{views} просмотров</span>
            </li>
          )}
        </ul>

        {categories.length > 0 && (
          <>
            <div className="info__title sidebar-block__title">Категории:</div>
            <ul className="info__list">
              <li className="info__item info__item--category">
                {categories.map((c) => (
                  // если нет ссылки — рисуем как span
                  <span key={c.id || c.slug || c.name} className="info__link">
                    {c.name}
                  </span>
                ))}
              </li>
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
