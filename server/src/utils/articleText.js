const sanitizeHtml = require("sanitize-html");

const WORDS_PER_MINUTE = 200;

const cleanHtml = (html) =>
  sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "h1", "h2", "s", "u"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "width", "height"], "*": ["class"] },
    allowedClasses: { "*": ["ql-*"] },
    allowedSchemesByTag: { img: ["http", "https", "data"] },
  });

const ENTITIES = { "&nbsp;": " ", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&amp;": "&" };
const toPlainText = (html) =>
  (html || "").replace(/<[^>]*>/g, " ").replace(/&(?:nbsp|lt|gt|quot|#39|amp);/g, (e) => ENTITIES[e]).replace(/\s+/g, " ").trim();

const isBlank = (html) => !/<img/i.test(html) && !toPlainText(html);

const makeExcerpt = (html, maxLength = 160) => {
  const letters = [...toPlainText(html)];
  return letters.length <= maxLength ? letters.join("") : letters.slice(0, maxLength - 3).join("").trimEnd() + "...";
};

const getReadTime = (html) => Math.max(1, Math.ceil(toPlainText(html).split(" ").filter(Boolean).length / WORDS_PER_MINUTE));

module.exports = { cleanHtml, isBlank, makeExcerpt, getReadTime };
