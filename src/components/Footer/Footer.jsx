import { Link } from "react-router-dom";
import useAcf from "../../hooks/useAcf";
import useAcfList from "../../hooks/useAcfList";
import "./Footer.scss";

const ICON_ID = {
  telegram: "telegram",   // убедись, что ID в спрайте совпадает
  vk: "vk",
  whatsapp: "whatsapp",
};

const LABEL = {
  telegram: "Ссылка на мой Телеграм",
  vk: "Ссылка на страницу ВКонтакте",
  whatsapp: "Ссылка на мой WhatsApp",
};

export default function Footer() {
  const { value: copyright } = useAcf("copyright_footer.text");
  
  const {
    items: messengerItems = [],
    loading: messLoading,
    error: messError,
  } = useAcfList("messengers_footer.items");

  // нормализуем элементы: берём ссылку из поля по имени type
  const links = (messengerItems || [])
    .map((it) => {
      const type = (it?.type || "").toLowerCase();
      const raw = it?.[type];
      const url =
        typeof raw === "string" ? raw : raw?.url || raw?.link || ""; // на всякий случай
      if (!type || !url) return null;
      return {
        type,
        url,
        icon: ICON_ID[type] || type,
        label: LABEL[type] || "Ссылка на профиль",
      };
    })
    .filter(Boolean);

  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer__wrap">
            <div className="footer__area footer__area_logo">
              <div className="logo footer__logo">
                <Link to="/" className="logo__link">
                  <span className="logo__name">WebDel</span>
                  <span className="logo__description">Создание сайтов</span>
                </Link>
              </div>
            </div>

            {!messError && (
              <div className="footer__area footer__area_social social">
                {messLoading && <span className="social__loading">Загрузка…</span>}
                {!messLoading && links.length > 0 && (
                  <ul className="social__list">
                    {links.map(({ type, url, icon, label }) => (
                      <li className="social__item" key={type}>
                        <a
                          href={url}
                          aria-label={label}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <svg aria-hidden="true">
                            <use href={`/images/sprite.svg#${icon}`} />
                          </svg>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="footer__area footer__area_copyright">
              <span className="footer__copyright">&copy; {new Date().getFullYear()} {copyright}</span>
            </div>
            {/* <div className="footer__area footer__area_links">
              <a className="footer__link" href="/politica.php" target="_blank">Политика конфиденциальности</a>
              <a className="footer__link" href="/personal.php" target="_blank">Согласие на обработку персональных данных</a>
            </div> */}
          </div>
        </div>
      </footer>
    </>
  );
}