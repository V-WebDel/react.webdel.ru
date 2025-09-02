import "./Contacts.scss";

export default function Contacts() {

  return (
    <section className="section contacts">
      <div className="container">
        <h1 className="visually-hidden">Контакты</h1>
        <p className="title-text">Мои контактные данные:</p>
        <div className="contacts__wrap">
          <address className="contacts__block contacts__block--list">
            <ul className="contacts__list">
              <li className="contacts__item contacts__item--phone">
                <span>
                  <svg className="contacts__svg" aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#smartphone"></use>
                  </svg>
                </span>
                <a className="contacts__link" href="tel:+79500122485">+7 (950) 012-24-85</a>
              </li>
              <li className="contacts__item contacts__item--phone">
                <span>
                  <svg className="contacts__svg" aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#smartphone"></use>
                  </svg>
                </span>
                <a className="contacts__link" href="tel:+77053080384">+7 (705) 308-03-84</a>
              </li>
              <li className="contacts__item">
                <span>
                  <svg className="contacts__svg" aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#email"></use>
                  </svg>
                </span>
                <a className="contacts__link" href="mailto:viktor.webdel@gmail.com">viktor.webdel@gmail.com</a>
              </li>
              <li className="contacts__item">
                <span>
                  <svg className="contacts__svg" aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#telegramm"></use>
                  </svg>
                </span>
                <a className="contacts__link" href="https://t.me/viktorkryzhnyi">@viktorkryzhnyi</a>
              </li>
            </ul>
          </address>
        </div>
      </div>
    </section>
  );
}