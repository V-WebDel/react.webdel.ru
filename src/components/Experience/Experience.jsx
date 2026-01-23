import useResumeData from "../../hooks/useResumeData";
import useHtmlContent from "../../hooks/useHtmlContent";
import "./Experience.scss";

// Вспомогательный компонент для безопасного HTML
function Html({ html, as = "div", className = "" }) {
  const { renderHtml } = useHtmlContent(html);
  return renderHtml({ as, className });
}

// Форматируем "YYYYMMDD" → "Май 2019"
const MONTHS_RU = [
  "Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"
];

function formatMonthYear(v) {
  if (!v) return null;

  const str = String(v).trim();

  let y, m;

  // 1) YYYYMMDD или YYYYMM
  if (/^\d{6,8}$/.test(str)) {
    y = Number(str.slice(0, 4));
    m = Number(str.slice(4, 6));
  }
  // 2) MM/DD/YYYY
  else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
    const [mm, , yyyy] = str.split("/");
    y = Number(yyyy);
    m = Number(mm);
  }
  // 3) YYYY-MM-DD или YYYY-MM
  else if (/^\d{4}-\d{1,2}(-\d{1,2})?$/.test(str)) {
    const [yyyy, mm] = str.split("-");
    y = Number(yyyy);
    m = Number(mm);
  } else {
    return null;
  }

  if (!y || !m || m < 1 || m > 12) return null;

  return `${MONTHS_RU[m - 1]} ${y}`;
}
const prettyDomain = (url = "") => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export default function Experience() {
  const { status, ready, errorMessage, experience = {} } = useResumeData();

  // Ничего не показываем, пока грузится или если секция скрыта/пустая
  const items = Array.isArray(experience.items) ? experience.items : [];
  if ((!ready || !experience.show || items.length === 0) && status !== "error") return null;

  return (
    <section className="section experience">
      <div className="container container-mobile">
        <h2 className="title-text">{experience.title || "Опыт работы"}</h2>

        {status === "error" ? (
          <div className="experience__message">{errorMessage}</div>
        ) : (
          <div className="experience__wrap">
            {items.map((it, i) => {
              const start = formatMonthYear(it.start);

              const finishFormatted = formatMonthYear(it.finish);
              const finish = finishFormatted ?? "По настоящее время";
              const links = Array.isArray(it.projects) ? it.projects : [];
              
              console.log("experience item:", it);
              console.log("start raw:", it.start, "finish raw:", it.finish);

              return (
                <div className="experience__row" key={it.company || it.post || i}>
                  <div className="experience__block experience__block--main">
                    {it.company && <div className="experience__company">{it.company}</div>}
                    {it.post && <div className="experience__post">{it.post}</div>}
                    {(start || finish) && (
                      <div className="experience__time">
                        {start && <span className="text-nowrap">{start}</span>}
                        {start && finish && <span className="text-nowrap"> — </span>}
                        {finish && <span className="text-nowrap">{finish}</span>}
                      </div>
                    )}
                  </div>

                  <div className="experience__block experience__block--duties">
                    <div className="experience__content">
                      {it.description && <Html html={it.description} />}
                    </div>

                    {links.length > 0 && (
                      <ul className="experience__links">
                        {links.map((p, idx) => {
                          const href = p?.link || "";
                          if (!href) return null;
                          const text = p?.name || prettyDomain(href);
                          return (
                            <li className="experience__links-item" key={href + idx}>
                              <a href={href} rel="nofollow noopener noreferrer" target="_blank">
                                {text}
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
