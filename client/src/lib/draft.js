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

export const toRequest = (form) => ({ ...form, tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean) });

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
