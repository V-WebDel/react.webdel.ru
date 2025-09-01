import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import hcSticky from "hc-sticky";

import Breadcrumb from "../Breadcrumb/Breadcrumb";
import Info from "../Sidebar/Info";
import Toc from "../Sidebar/Toc";
import Navpost from "../Sidebar/Navpost";
import ErrorPost from "../Error/ErrorPost";

import useHtmlContent from "../../hooks/useHtmlContent";
import useMediaQuery from "../../hooks/useMediaQuery";
import { getPostBySlug } from "../../api/posts";

import "./BlogPost.scss";

export default function BlogPost() {
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [status, setStatus] = useState("loading");

  // контент статьи (всегда вызывать до ранних return)
  const { html } = useHtmlContent(post?.contentHtml || "");
  const contentRef = useRef(null);

  // колонки/липкий блок для hc-sticky
  const sidebarColRef = useRef(null);
  const stickyRef = useRef(null);
  const stickyInstanceRef = useRef(null);

  // для удобного отключения на мобилках
  const isDesktop = useMediaQuery("(min-width: 800px)");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setStatus("loading");
      try {
        const data = await getPostBySlug(slug);
        if (cancelled) return;
        setPost(data);
        setStatus("ready");
      } catch (e) {
        if (cancelled) return;
        setStatus(e?.code === 404 ? "notfound" : "error");
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  // Инициализация/удаление hc-sticky при готовности и смене брейкпоинта
  useEffect(() => {
    // чистим предыдущий инстанс, если был
    if (stickyInstanceRef.current?.destroy) {
      stickyInstanceRef.current.destroy();
      stickyInstanceRef.current = null;
    }

    // не инициализируем до готовности, на сервере, без ссылок, и/или на мобилке
    if (
      status !== "ready" ||
      typeof window === "undefined" ||
      !sidebarColRef.current ||
      !stickyRef.current ||
      !isDesktop
    ) return;

    const instance = new hcSticky(stickyRef.current, {
      stickTo: sidebarColRef.current,
      top: 56,
      bottomEnd: true,
      followScroll: false,
      // можно оставить и responsive — двойная страховка
      responsive: {
        800: { disable: true }
      }
    });

    stickyInstanceRef.current = instance;

    // первый refresh после рендера
    const rafId = requestAnimationFrame(() => {
      instance.refresh && instance.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (stickyInstanceRef.current?.destroy) {
        stickyInstanceRef.current.destroy();
        stickyInstanceRef.current = null;
      }
    };
  }, [status, isDesktop]);

  // Перестройка оглавления/картинок/контента — обновим расчёт
  useEffect(() => {
    if (stickyInstanceRef.current?.refresh) {
      stickyInstanceRef.current.refresh();
    }
  }, [html]);

  if (status === "notfound") return <ErrorPost />;
  if (status !== "ready") return null;

  const titlePlain = String(post.title || "").replace(/<[^>]*>/g, "");
  const dateRu = post.dateRu || "";
  const readingTime = post.readingTime || "";
  const views = Number.isFinite(post?.views) ? post.views : null;
  const categories = Array.isArray(post?.categories) ? post.categories : [];

  console.log("neighbors:", post?.prev, post?.next);
  
  return (
    <>
      <div className="inner inner--top">
        <section className="section heading">
          <div className="container">
            <h1
              className="title-text title-text--reverse heading__title"
              dangerouslySetInnerHTML={{ __html: post.title }}
            />
          </div>
        </section>
      </div>

      <Breadcrumb
        items={[
          { to: "/", label: "WebDel" },
          { to: "/blog", label: "Блог" },
          { label: titlePlain },
        ]}
      />

      <section className="section article">
        <div className="container">
          <div className="article__wrap">
            <main className="article__main content" ref={contentRef}>
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </main>

            <Navpost variant="mobile" prevPost={post?.prev} nextPost={post?.next} />

            <aside className="article__sidebar" ref={sidebarColRef}>
              <Info
                dateRu={dateRu}
                readingTime={readingTime}
                views={views}
                categories={categories}
              />
              <div className="sidebar-sticky" ref={stickyRef}>
                <Toc contentRef={contentRef} />
                <Navpost variant="desktop" prevPost={post?.prev} nextPost={post?.next} />
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
