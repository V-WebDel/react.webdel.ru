import { useMemo } from "react";
import DOMPurify from "dompurify";
import React from "react"; // для createElement

function normalizeHtml(input = "", { keepNbsp = true, stripZeroWidth = true } = {}) {
  let s = input;
  if (stripZeroWidth) s = s.replace(/[\u200B-\u200D\u2060\uFEFF]/g, "");
  if (keepNbsp) s = s.replace(/&#160;|&#xA0;|\u00A0/gi, "&nbsp;");
  return s.trim();
}

const DEFAULT_TAGS = [
  "span","br","strong","em","b","i","u","a","p","ul","ol","li",
  "blockquote","code","pre","sup","sub",
  // ⬇️ заголовки
  "h1","h2","h3","h4","h5","h6",
  // картинка/обёртки — пригодятся для записей
  "figure","img","hr"
];

const DEFAULT_ATTRS = [
  "class","id","href","target","rel","title","role",
  "aria-label","aria-hidden",
  // для картинок
  "src","srcset","alt","width","height","loading",
  // любые data-*
  "data-*"
];

export default function useHtmlContent(rawHtml, options = {}) {
  const {
    keepNbsp = true,
    stripZeroWidth = true,
    // Если хочешь полностью переопределить списки — передай allowedTags/allowedAttrs:
    allowedTags,
    allowedAttrs,
    // Если нужно лишь ДОБАВИТЬ к дефолтным — передай сюда:
    extendTags = [],
    extendAttrs = [],
  } = options;

  // итоговые списки (с поддержкой extend*)
  const finalTags = useMemo(() => {
    const base = allowedTags ?? DEFAULT_TAGS;
    return extendTags.length ? Array.from(new Set([...base, ...extendTags])) : base;
  }, [allowedTags, extendTags.join(",")]);

  const finalAttrs = useMemo(() => {
    const base = allowedAttrs ?? DEFAULT_ATTRS;
    return extendAttrs.length ? Array.from(new Set([...base, ...extendAttrs])) : base;
  }, [allowedAttrs, extendAttrs.join(",")]);

  const html = useMemo(() => {
    const normalized = normalizeHtml(rawHtml ?? "", { keepNbsp, stripZeroWidth });
    return DOMPurify.sanitize(normalized, {
      ALLOWED_TAGS: finalTags,
      ALLOWED_ATTR: finalAttrs,
      KEEP_CONTENT: true,
    });
  }, [rawHtml, keepNbsp, stripZeroWidth, finalTags, finalAttrs]);

  // Рендер без JSX (как у тебя)
  const renderHtml = ({ as = "span", className = "" } = {}) =>
    React.createElement(as, { className, dangerouslySetInnerHTML: { __html: html } });

  return { html, renderHtml };
}
