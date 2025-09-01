import { Link } from "react-router-dom";
import "./Navpost.scss";

function postTitleText(raw) {
  if (!raw) return "";
  return /<[^>]+>/.test(raw) ? String(raw).replace(/<[^>]*>/g, "") : raw;
}

function ArticleCard({ title, to, imageUrl, label }) {
  const safeTitle = title || "Без названия";
  const safeHref = to || "/blog";
  const safeImg = imageUrl || "/img/articles/default.png";

  return (
    <div className="navpost__article">
      <div className="navpost__title">{label}</div>
      <Link className="navpost__link" to={safeHref}>
        <div className="navpost__image">
          <img src={safeImg} alt={safeTitle} />
        </div>
        <div className="navpost__name">{safeTitle}</div>
      </Link>
    </div>
  );
}

/**
 * Ожидаемые пропсы:
 * - prevPost / nextPost: { title, slug?, to?, imageUrl? } — любой из slug/to
 * - variant: "mobile" | "desktop"
 */
export default function Navpost({ prevPost, nextPost, variant = "desktop" }) {
  const hasPrev = !!prevPost;
  const hasNext = !!nextPost;

  if (!hasPrev && !hasNext) return null;

  const wrapClass = `navpost navpost--${variant}`;

  const toFrom = (post) => {
    if (!post) return undefined;
    if (post.to) return post.to;
    if (post.slug) return `/blog/${post.slug}`;
    return undefined;
  };

  return (
    <div className={wrapClass}>
      <div className="navpost__inner sidebar-block">
        {hasPrev && (
          <ArticleCard
            label="Предыдущая статья:"
            title={postTitleText(prevPost.title)}
            to={toFrom(prevPost)}
            imageUrl={prevPost.imageUrl}
          />
        )}

        {hasNext && (
          <ArticleCard
            label="Следующая статья:"
            title={postTitleText(nextPost.title)}
            to={toFrom(nextPost)}
            imageUrl={nextPost.imageUrl}
          />
        )}
      </div>
    </div>
  );
}
