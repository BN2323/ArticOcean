const { z } = require("zod");
const { isBlank } = require("../utils/articleText");
const cursor = require("../utils/cursor");

const id = z.coerce.number("Invalid id").int("Invalid id").positive("Invalid id").max(2147483647, "Invalid id");
const email = z.string("Email is required").trim().toLowerCase();
const text = (name, max) =>
  z.string(`${name} is required`).trim().min(1, `${name} is required`).max(max, `${name} must be at most ${max} characters`);
const optionalText = (name, max) =>
  z.string(`${name} must be text`).trim().max(max, `${name} must be at most ${max} characters`).nullish();

const webImage = (name) =>
  z.string(`${name} must be an image address`).max(255, `${name} address is too long`)
    .refine((v) => v === "" || /^https?:\/\//i.test(v), `${name} must be an http or https address`);

const username = z.string("Username is required").trim()
  .min(3, "Username must be between 3 and 20 characters").max(20, "Username must be between 3 and 20 characters");

// bcrypt ignores everything after 72 bytes.
const newPassword = z.string("Password is required").min(8, "Password must be at least 8 characters")
  .refine((v) => Buffer.byteLength(v) <= 72, "Password is too long");

const code = z.string("Code is required").trim().regex(/^\d{6}$/, "The code has 6 digits");

// The website adds https:// itself.
const website = optionalText("Website", 255).transform((v) => v?.replace(/^https?:\/\//i, ""));

const content = z.string("Content is required").max(5_000_000, "The article is too long")
  .refine((v) => !isBlank(v), "Content is required");

const thumbnail = z.union([z.string().regex(/^data:image\//), webImage("Thumbnail")], "Thumbnail must be an image").nullish();
const visibility = z.string().toLowerCase()
  .pipe(z.enum(["public", "unlisted", "private"], "Visibility must be Public, Unlisted or Private."));

const tag = z.string("Tags must be text").transform((v) => v.normalize("NFC").replace(/^\s*#+/, "").replace(/\s+/g, " ").trim().toLowerCase())
  .pipe(z.string().min(1, "A tag cannot be empty").max(30, "A tag can have at most 30 characters"));
const tags = z.array(tag, "Tags must be a list").transform((list) => [...new Set(list)])
  .refine((list) => list.length <= 5, "Use at most 5 tags");

const article = z.object({ title: text("Title", 255), content, thumbnail, visibility: visibility.optional(), tags: tags.optional() });
const draft = article.extend({
  title: z.string("Title must be text").trim().max(255, "Title must be at most 255 characters"),
  content: z.string("Content must be text").max(5_000_000, "The article is too long"),
});

const page = z.object({
  page: z.coerce.number("Page must be a number").int().min(1, "Page starts at 1").max(100_000).default(1),
  limit: z.coerce.number("Limit must be a number").int().min(1).max(50, "Limit can be at most 50").default(20),
});
const scroll = page.extend({
  cursor: z.string().transform((value, ctx) => {
    const position = cursor.read(value);
    if (!position) ctx.addIssue({ code: "custom", message: "Invalid cursor" });
    return position;
  }).optional(),
});
const feed = scroll.extend({
  sort: z.enum(["latest", "trending"], "Sort must be latest or trending").default("latest"),
  q: z.string().trim().max(100, "Search for at most 100 characters").optional(),
  tag: tag.optional(),
}).refine((v) => !(v.cursor && v.sort === "trending"), "Trending uses page, not cursor");

module.exports = {
  idParam: z.object({ id }),
  articleIdParam: z.object({ articleId: id }),
  commentIdParam: z.object({ commentId: id }),
  page,
  scroll,
  feed,
  register: z.object({
    username,
    password: newPassword,
    name: text("Name", 255),
    email: email.pipe(z.email("Please provide a valid email address").max(255)),
    bio: optionalText("Bio", 2000),
    avatar: webImage("Avatar").nullish(),
  }),
  login: z.object({ email: email.min(1, "Email is required"), password: z.string("Password is required").min(1, "Password is required") }),
  google: z.object({ credential: z.string("Google sign in failed").min(1, "Google sign in failed").max(5000, "Google sign in failed") }),
  forgotPassword: z.object({ email: email.pipe(z.email("Please provide a valid email address").max(255)) }),
  resetPassword: z.object({ email: email.min(1, "Email is required"), code, password: newPassword }),
  verifyEmail: z.object({ code }),
  profile: z.object({
    username: username.optional(),
    name: text("Name", 255).optional(),
    bio: optionalText("Bio", 2000),
    avatar: webImage("Avatar").nullish(),
    location: optionalText("Location", 255),
    website,
  }),
  createArticle: article,
  createDraft: draft.partial(),
  updateArticle: draft.partial(),
  comment: z.object({ content: text("Comment", 2000), parentId: id.nullish() }),
  report: z.object({
    type: z.enum(["article", "comment", "user"], "Type must be article, comment or user"),
    id,
    reason: z.enum(["spam", "abuse", "other"], "Reason must be spam, abuse or other"),
  }),
  reportList: page.extend({ status: z.enum(["open", "removed", "dismissed"], "Invalid status").default("open") }),
  reportAction: z.object({ action: z.enum(["remove", "dismiss"], "Action must be remove or dismiss") }),
  uploadFolder: z.object({ folder: z.enum(["avatars", "thumbnails"], "Invalid folder").default("thumbnails") }),
};
