import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import "./Header.scss";
import "./Menu.scss";

export default function Header() {
  const headerRef = useRef(null);
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);

  const offsetRef = useRef(0);
  const getTop = () =>
    (typeof window !== "undefined" &&
      (window.pageYOffset || document.documentElement.scrollTop)) || 0;

  // ---- Показ/скрытие мобильного меню ----
  const closeMenu = () => setMenuOpen(false);
  const toggleMenu = () => setMenuOpen((v) => !v);

  // Блокируем скролл страницы, когда меню открыто
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    if (menuOpen) {
      // сохраняем текущую позицию, чтобы не дёргалось на iOS
      const scrollY = window.scrollY || window.pageYOffset;
      root.style.setProperty("--scroll-y", `${scrollY}px`);
      body.style.position = "fixed";
      body.style.top = `-${scrollY}px`;
      body.style.left = "0";
      body.style.right = "0";
      body.style.overflow = "hidden";
      body.style.width = "100%";
      headerRef.current?.setAttribute("aria-expanded", "true");
      menuRef.current?.classList.add("show");
    } else {
      const y = parseInt(
        (getComputedStyle(document.documentElement).getPropertyValue("--scroll-y") || "0").replace("px", ""),
        10
      );
      body.style.removeProperty("position");
      body.style.removeProperty("top");
      body.style.removeProperty("left");
      body.style.removeProperty("right");
      body.style.removeProperty("overflow");
      body.style.removeProperty("width");
      window.scrollTo(0, y || 0);
      headerRef.current?.setAttribute("aria-expanded", "false");
      menuRef.current?.classList.remove("show");
    }
  }, [menuOpen]);

  // Закрытие по Esc
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Автозакрытие при переходе по маршруту
  const location = useLocation();
  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  // ---- Логика скрытия/появления шапки при скролле ----
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = getTop();
      const scrollUp = scrolled - offsetRef.current;

      if (headerRef.current) {
        if (scrollUp > 0) {
          headerRef.current.classList.add("header--hide", "header--scroll");
        } else {
          headerRef.current.classList.remove("header--hide");
        }

        if (scrolled > 10) {
          headerRef.current.classList.add("header--scroll");
        } else {
          headerRef.current.classList.remove("header--scroll");
        }
      }

      offsetRef.current = scrolled;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    if (getTop() > 0 && headerRef.current) {
      headerRef.current.classList.add("header--scroll");
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      className="header"
      ref={headerRef}
      aria-expanded="false"
      aria-label="Основная шапка сайта"
    >
      <div className="container container-mobile">
        <div className="header__wrap">
          <div className="logo header__logo">
            <Link to="/" className="logo__link" onClick={closeMenu}>
              <span className="logo__name">WebDel</span>
              <span className="logo__description">Создание сайтов</span>
            </Link>
          </div>

          {/* Меню */}
          <nav
            id="header-menu"
            className="menu header__menu"
            ref={menuRef}
            aria-hidden={!menuOpen}
          >
            <ul className="menu__list">
              <li className="menu__item">
                <Link to="/rezume" className="menu__link">
                  <svg className="menu__svg menu__svg--business" aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#business"></use>
                  </svg>
                  <span className="menu__name">Резюме</span>
                </Link>
              </li>

              <li className="menu__item">
                <Link to="/portfolio" className="menu__link">
                  <svg className="menu__svg menu__svg--briefcas" aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#briefcas"></use>
                  </svg>
                  <span className="menu__name">Портфолио</span>
                </Link>
              </li>

              <li className="menu__item">
                <Link to="/blog" className="menu__link">
                  <svg className="menu__svg menu__svg--contacts" aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#writing-list"></use>
                  </svg>
                  <span className="menu__name">Блог</span>
                </Link>
              </li>

              <li className="menu__item">
                <Link to="/contact" className="menu__link">
                  <svg className="menu__svg menu__svg--contacts" aria-hidden="true">
                    <use xlinkHref="/images/sprite.svg#contact"></use>
                  </svg>
                  <span className="menu__name">Контакты</span>
                </Link>
              </li>
            </ul>

            <button
              className="header__close-menu close-menu"
              type="button"
              aria-label="Закрыть меню"
              aria-controls="header-menu"
              onClick={closeMenu}
              tabIndex={menuOpen ? 0 : -1}
            >
              <span className="close-menu__line"></span>
              <span className="visually-hidden">Закрыть меню</span>
            </button>
          </nav>

          {/* Кнопка открытия меню */}
          <button
            className="header__open-menu open-menu"
            type="button"
            aria-label="Открыть меню"
            aria-controls="header-menu"
            aria-expanded={menuOpen}
            onClick={toggleMenu}
            tabIndex={1}
          >
            <span className="open-menu__line"></span>
            <span className="visually-hidden">Открыть меню</span>
          </button>
        </div>
      </div>
    </header>
  );
}
