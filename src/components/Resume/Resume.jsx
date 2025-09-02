import useResumeData from "../../hooks/useResumeData";
import useHtmlContent from "../../hooks/useHtmlContent";
import "./Resume.scss";

export default function Resume() {
  const {
    status,
    ready,
    errorMessage,
    title,
    information = {},
    skills = {},
    tools = {},
  } = useResumeData();

  const infoHtml   = useHtmlContent(information?.text);
  const skillsHtml = useHtmlContent(skills?.text);
  const toolsHtml  = useHtmlContent(tools?.text);

  // loading/empty → ничего не рендерим
  if (!ready && status !== "error") return null;

  return (
    <section className="section resume">
      <div className="container container-mobile">
        <h1 className="title-text">{title || "Моё резюме"}</h1>

        {status === "error" ? (
          <div className="resume__message">{errorMessage}</div>
        ) : (
          <>
            {information?.show && (
              <>
                {information?.subtitle && (
                  <h2 className="resume__subtitle">{information.subtitle}</h2>
                )}
                <div className="resume__block">
                  <div className="resume__foto">
                    <img
                      src="/images/resume/1.jpg"
                      srcSet="/images/webp/resume/1.webp"
                      alt="Моё фото"
                      title="WordPress-разработчик"
                      loading="lazy"
                    />
                  </div>
                  <div className="resume__info">
                    {infoHtml.renderHtml({ as: "div" })}
                  </div>
                </div>
              </>
            )}

            {skills?.show && (
              <>
                {skills?.subtitle && (
                  <h2 className="resume__subtitle">{skills.subtitle}</h2>
                )}
                <div className="resume__content">
                  {skillsHtml.renderHtml({ as: "div" })}
                </div>
              </>
            )}

            {tools?.show && (
              <>
                {tools?.subtitle && (
                  <h3 className="resume__subtitle">{tools.subtitle}</h3>
                )}
                <div className="resume__content">
                  {toolsHtml.renderHtml({ as: "div" })}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
