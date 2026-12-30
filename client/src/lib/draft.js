// Plain helpers for the editor. No React here, so they are easy to test.

const toText = (html) => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim();
const hasContent = (content) => Boolean(toText(content)) || content.includes("<img");

export const isEmpty = ({ title, content }) => !title.trim() && !hasContent(content);

export const countWords = (html) => {
  const text = toText(html);
  return text ? text.split(/\s+/).length : 0;
};

// What to do before publishing, or "" when the article is ready.
export const whatIsMissing = ({ title, content }) => {
  if (!title.trim()) return "Add a title first.";
  return hasContent(content) ? "" : "Write something first.";
};

export const toForm = (article) => ({
  title: article?.title ?? "",
  content: article?.content ?? "",
  thumbnail: article?.thumbnail ?? "",
  visibility: article?.visibility ?? "public",
  tags: article?.tags?.join(", ") ?? "",
});

const readTags = (text) => text.split(",").map((tag) => tag.replace(/^\s*#+/, "").replace(/\s+/g, " ").trim()).filter(Boolean);

// What is wrong with the tags, or "" when they're fine. Limits match the API's rules.
export const tagProblem = (text) => {
  const tags = new Set(readTags(text).map((tag) => tag.normalize("NFC").toLowerCase()));
  const long = [...tags].find((tag) => tag.length > 30);
  if (long) return `"${long.slice(0, 20)}..." is too long. A tag can have at most 30 characters.`;
  return tags.size > 5 ? `Use at most 5 tags. You have ${tags.size}.` : "";
};

// Tags with a problem are left out, so they never stop the writing itself from being saved.
export const toRequest = (form) => ({ ...form, tags: tagProblem(form.tags) ? undefined : readTags(form.tags) });

// A copy on this device, kept only while there is something the server doesn't have.
export const backup = {
  read: (key) => {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  },
  write: (key, form) => {
    try {
      localStorage.setItem(key, JSON.stringify(form));
    } catch {
      // Storage is full or blocked. Autosave still runs.
    }
  },
  clear: (key) => localStorage.removeItem(key),
};
