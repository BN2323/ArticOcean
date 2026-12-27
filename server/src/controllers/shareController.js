const { findVisibleArticle } = require("../utils/articleAccess");
const config = require("../config/config");

const PREVIEW_ROBOTS = /facebookexternalhit|Facebot|Twitterbot|TelegramBot|LinkedInBot|WhatsApp|Slackbot|Discordbot|SkypeUriPreview|Pinterest|redditbot/;
const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c]);

// Preview robots don't run JavaScript, so the website sends them here (see client/vercel.json).
exports.shareArticle = async (req, res) => {
  const { id, title, excerpt, thumbnail } = await findVisibleArticle(req.valid.params.id);
  const url = `${config.WEBSITE_URL}/article/${id}`;
  const image = /^https?:\/\//i.test(thumbnail) ? thumbnail : `${config.WEBSITE_URL}/logo.png`;
  const tags = {
    "og:type": "article",
    "og:site_name": "ArticOcean",
    "og:title": title,
    "og:description": excerpt,
    "og:image": image,
    "og:url": url,
    "twitter:card": "summary_large_image",
  };
  const isRobot = PREVIEW_ROBOTS.test(req.get("user-agent"));

  res.vary("User-Agent").type("html").send(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
${Object.entries(tags).map(([name, value]) => `<meta property="${name}" content="${escapeHtml(value)}">`).join("\n")}
${isRobot ? "" : `<meta http-equiv="refresh" content="0;url=${escapeHtml(url)}">`}
</head>
<body><a href="${escapeHtml(url)}">${escapeHtml(title)}</a></body>
</html>`);
};
