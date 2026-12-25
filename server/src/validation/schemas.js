const { z } = require("zod");

const id = z.coerce.number("Invalid id").int("Invalid id").positive("Invalid id");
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

// The website adds https:// itself.
const website = optionalText("Website", 255).transform((v) => v?.replace(/^https?:\/\//i, ""));

const content = z.string("Content is required").max(5_000_000, "The article is too long")
  .refine((v) => /<img/i.test(v) || v.replace(/<[^>]*>|&nbsp;/g, "").trim(), "Content is required");

const thumbnail = z.union([z.string().regex(/^data:image\//), webImage("Thumbnail")], "Thumbnail must be an image").nullish();
const visibility = z.string().toLowerCase()
  .pipe(z.enum(["public", "unlisted", "private"], "Visibility must be Public, Unlisted or Private."));

const article = z.object({ title: text("Title", 255), content, thumbnail, visibility: visibility.optional() });

module.exports = {
  idParam: z.object({ id }),
  articleIdParam: z.object({ articleId: id }),
  commentIdParam: z.object({ commentId: id }),
  page: z.object({
    page: z.coerce.number("Page must be a number").int().min(1, "Page starts at 1").max(100_000).default(1),
    limit: z.coerce.number("Limit must be a number").int().min(1).max(50, "Limit can be at most 50").default(20),
  }),
  sort: z.object({ sort: z.enum(["latest", "trending"], "Sort must be latest or trending").default("latest") }),
  register: z.object({
    username,
    password: newPassword,
    name: text("Name", 255),
    email: z.email("Please provide a valid email address").max(255),
    bio: optionalText("Bio", 2000),
    avatar: webImage("Avatar").nullish(),
  }),
  login: z.object({ email: text("Email", 255), password: z.string("Password is required").min(1, "Password is required") }),
  profile: z.object({
    username: username.optional(),
    name: text("Name", 255).optional(),
    bio: optionalText("Bio", 2000),
    avatar: webImage("Avatar").nullish(),
    location: optionalText("Location", 255),
    website,
  }),
  createArticle: article,
  updateArticle: article.partial(),
  comment: z.object({ content: text("Comment", 2000) }),
  uploadFolder: z.object({ folder: z.enum(["avatars", "thumbnails"], "Invalid folder").default("thumbnails") }),
};
