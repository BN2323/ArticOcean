const WORDS_PER_MINUTE = 200;

// Minutes needed to read an article's HTML content, at least 1.
function getReadTime(content) {
  const text = (content || "").replace(/<[^>]*>|&nbsp;/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

module.exports = getReadTime;
