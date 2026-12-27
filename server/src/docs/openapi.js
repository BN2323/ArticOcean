const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema) => ({ content: { "application/json": { schema } } });
const list = (name) => ({ type: "array", items: ref(name) });
const object = (properties, required) => ({ type: "object", properties, ...(required && { required }) });

const string = { type: "string" };
const integer = { type: "integer" };
const boolean = { type: "boolean" };
const date = { type: "string", format: "date-time" };
const code = { type: "string", pattern: "^[0-9]{6}$" };
const nullableId = { type: ["integer", "null"] };
const reportType = { type: "string", enum: ["article", "comment", "user"] };
const reportReason = { type: "string", enum: ["spam", "abuse", "other"] };
const nullable = { type: ["string", "null"] };

const pathId = (name) => ({ name, in: "path", required: true, schema: { type: "integer", minimum: 1 } });
const query = (name, schema) => ({ name, in: "query", schema });
const paging = [
  query("page", { type: "integer", minimum: 1, default: 1 }),
  query("limit", { type: "integer", minimum: 1, maximum: 50, default: 20 }),
];
const scrolling = [...paging, query("cursor", { type: "string", description: "X-Next-Cursor from the last answer. Replaces page." })];
const pageHeaders = Object.fromEntries(
  ["X-Total-Count", "X-Total-Pages", "X-Page", "X-Limit"].map((name) => [name, { schema: integer }])
);
const scrollHeaders = {
  ...pageHeaders,
  "X-Next-Cursor": { schema: string, description: "Send as cursor to load more. Missing on the last page." },
};

const tags = { type: "array", items: string };

const signedIn = [{ bearerAuth: [] }];
const optional = [{}, { bearerAuth: [] }];

const ERRORS = {
  400: "Invalid input",
  401: "Not signed in, or the login has expired",
  403: "Not yours to change",
  404: "Not found",
  409: "Username or email already used",
  413: "Too large",
  429: "Too many tries",
  503: "Not set up on this server",
};
const errors = (...codes) =>
  Object.fromEntries(codes.map((code) => [code, { description: ERRORS[code], ...json(ref("Error")) }]));

const operation = (tag, summary, { security, parameters, body, ok = 200, returns, paged, scrolls, fails = [] }) => ({
  tags: [tag],
  summary,
  ...(security && { security }),
  ...(parameters && { parameters }),
  ...(body && { requestBody: { required: true, ...json(ref(body)) } }),
  responses: {
    [ok]: { description: ok === 201 ? "Created" : "OK", ...json(returns ?? ref("Message")), ...(paged && { headers: pageHeaders }),
      ...(scrolls && { headers: scrollHeaders }), },
    ...errors(...fails),
  },
});

const profileFields = { username: string, name: string, bio: nullable, avatar: nullable, location: nullable, website: nullable };
const articleFields = {
  title: { type: "string", maxLength: 255 },
  content: { type: "string", description: "HTML. Unsafe code is removed." },
  thumbnail: { type: ["string", "null"], description: "Image address, or data:image/... to upload" },
  visibility: { type: "string", enum: ["public", "unlisted", "private"], default: "public" },
  tags: { type: "array", items: { type: "string", maxLength: 30 }, maxItems: 5 },
};
const articleBase = {
  id: integer,
  title: string,
  excerpt: string,
  thumbnail: nullable,
  visibility: articleFields.visibility,
  authorId: integer,
  publishedAt: { type: ["string", "null"], format: "date-time", description: "Empty for drafts" },
  createdAt: date,
  updatedAt: date,
};

module.exports = {
  openapi: "3.1.0",
  info: {
    title: "ArticOcean API",
    version: "1.0.0",
    description: "Write, read, like, bookmark and discuss articles. Sign in with POST /auth/login, then send the token as `Authorization: Bearer <token>`.",
  },
  servers: [{ url: "/api" }],
  tags: ["Auth", "Feed", "Articles", "Comments", "Likes and bookmarks", "Users", "Notifications", "Reports", "Uploads"].map((name) => ({ name })),
  paths: {
    "/auth/register": {
      post: operation("Auth", "Create an account", { body: "Register", ok: 201, returns: ref("Session"), fails: [400, 409, 429] }),
    },
    "/auth/login": {
      post: operation("Auth", "Sign in", { body: "Login", returns: ref("Session"), fails: [400, 429] }),
    },
    "/auth/google": {
      post: operation("Auth", "Sign in or sign up with Google. Answers 201 for a new account", { body: "GoogleLogin", returns: ref("Session"), fails: [400, 401, 409, 429, 503] }),
    },
    "/auth/forgot-password": {
      post: operation("Auth", "Email a 6 digit code. The answer is the same when the email has no account", { body: "ForgotPassword", fails: [400, 429, 503] }),
    },
    "/auth/reset-password": {
      post: operation("Auth", "Set a new password with the code, and sign out every device", { body: "ResetPassword", fails: [400, 429] }),
    },
    "/auth/verify-email/send": {
      post: operation("Auth", "Email a code to confirm your address", { security: signedIn, fails: [400, 401, 429, 503] }),
    },
    "/auth/verify-email": {
      post: operation("Auth", "Confirm your email with the code", { security: signedIn, body: "VerifyEmail", fails: [400, 401, 429] }),
    },
    "/feed": {
      get: operation("Feed", "Public articles", {
        security: optional,
        parameters: [
          ...scrolling,
          query("sort", { type: "string", enum: ["latest", "trending"], default: "latest" }),
          query("q", { type: "string", maxLength: 100, description: "Search titles, text and writers" }),
          query("tag", { type: "string" }),
        ],
        returns: list("ArticleCard"),
        scrolls: true,
        fails: [400],
      }),
    },
    "/feed/following": {
      get: operation("Feed", "Articles from people you follow", { security: signedIn, parameters: scrolling, returns: list("ArticleCard"), scrolls: true, fails: [400, 401] }),
    },
    "/feed/liked": {
      get: operation("Feed", "Articles you liked", { security: signedIn, parameters: paging, returns: list("ArticleCard"), paged: true, fails: [400, 401] }),
    },
    "/feed/bookmarked": {
      get: operation("Feed", "Articles you bookmarked", { security: signedIn, parameters: paging, returns: list("ArticleCard"), paged: true, fails: [400, 401] }),
    },
    "/article": {
      post: operation("Articles", "Publish an article", { security: signedIn, body: "NewArticle", ok: 201, returns: ref("Article"), fails: [400, 401, 413] }),
    },
    "/article/drafts": {
      get: operation("Articles", "Your drafts, last changed first", { security: signedIn, parameters: paging, returns: list("Draft"), paged: true, fails: [400, 401] }),
      post: operation("Articles", "Save a new draft", { security: signedIn, body: "ArticleChanges", ok: 201, returns: ref("Article"), fails: [400, 401, 413] }),
    },
    "/article/{id}/publish": {
      parameters: [pathId("id")],
      post: operation("Articles", "Publish your draft", { security: signedIn, returns: ref("Article"), fails: [400, 401, 403, 404] }),
    },
    "/tags": {
      get: operation("Feed", "The 20 most used tags", { returns: { type: "array", items: object({ name: string, articles: integer }) } }),
    },
    "/article/{id}": {
      parameters: [pathId("id")],
      get: operation("Articles", "Read an article", { security: optional, returns: ref("ArticleDetail"), fails: [400, 404] }),
      put: operation("Articles", "Change your article or draft", { security: signedIn, body: "ArticleChanges", returns: ref("Article"), fails: [400, 401, 403, 404, 413] }),
      delete: operation("Articles", "Delete your article", { security: signedIn, fails: [400, 401, 403, 404] }),
    },
    "/{articleId}/comment": {
      parameters: [pathId("articleId")],
      get: operation("Comments", "Comments on an article, oldest first", { security: optional, parameters: paging, returns: list("Comment"), paged: true, fails: [400, 404] }),
      post: operation("Comments", "Add a comment", { security: signedIn, body: "NewComment", ok: 201, returns: ref("Comment"), fails: [400, 401, 404] }),
    },
    "/comment/{commentId}": {
      parameters: [pathId("commentId")],
      delete: operation("Comments", "Delete your comment", { security: signedIn, fails: [400, 401, 403, 404] }),
    },
    "/{articleId}/like": {
      parameters: [pathId("articleId")],
      post: operation("Likes and bookmarks", "Like an article", { security: signedIn, fails: [400, 401, 404] }),
      delete: operation("Likes and bookmarks", "Remove your like", { security: signedIn, fails: [400, 401, 404] }),
    },
    "/{articleId}/bookmark": {
      parameters: [pathId("articleId")],
      post: operation("Likes and bookmarks", "Bookmark an article", { security: signedIn, fails: [400, 401, 404] }),
      delete: operation("Likes and bookmarks", "Remove your bookmark", { security: signedIn, fails: [400, 401, 404] }),
    },
    "/user": {
      get: operation("Users", "Your profile", { security: signedIn, returns: ref("Profile"), fails: [401] }),
      put: operation("Users", "Change your profile", { security: signedIn, body: "ProfileChanges", returns: object({ user: ref("User") }), fails: [400, 401, 409] }),
    },
    "/user/{id}": {
      parameters: [pathId("id")],
      get: operation("Users", "A user's profile, with their 20 newest articles", { security: optional, returns: ref("Profile"), fails: [400, 404] }),
    },
    "/user/{id}/articles": {
      parameters: [pathId("id")],
      get: operation("Users", "A user's articles", { security: optional, parameters: scrolling, returns: list("ArticleCard"), scrolls: true, fails: [400, 404] }),
    },
    "/follow/{id}/follow": {
      parameters: [pathId("id")],
      post: operation("Users", "Follow a user", { security: signedIn, fails: [400, 401, 404] }),
    },
    "/follow/{id}/unfollow": {
      parameters: [pathId("id")],
      delete: operation("Users", "Unfollow a user", { security: signedIn, fails: [400, 401, 404] }),
    },
    "/user/{id}/block": {
      parameters: [pathId("id")],
      post: operation("Users", "Block a user. You stop following each other", { security: signedIn, fails: [400, 401, 404] }),
      delete: operation("Users", "Unblock a user", { security: signedIn, fails: [400, 401] }),
    },
    "/user/blocked": {
      get: operation("Users", "People you blocked", { security: signedIn, parameters: paging, returns: list("Person"), paged: true, fails: [400, 401] }),
    },
    "/notifications": {
      get: operation("Notifications", "Your notifications, newest first", { security: signedIn, parameters: paging, returns: list("Notification"), paged: true, fails: [400, 401] }),
    },
    "/notifications/unread-count": {
      get: operation("Notifications", "How many you haven't read", { security: signedIn, returns: object({ count: integer }), fails: [401] }),
    },
    "/notifications/read": {
      put: operation("Notifications", "Mark all as read", { security: signedIn, fails: [401] }),
    },
    "/report": {
      post: operation("Reports", "Report an article, comment or user", { security: signedIn, body: "NewReport", ok: 201, fails: [400, 401, 404] }),
      get: operation("Reports", "Reports to review, oldest first. Admins only", {
        security: signedIn,
        parameters: [...paging, query("status", { type: "string", enum: ["open", "removed", "dismissed"], default: "open" })],
        returns: list("Report"),
        paged: true,
        fails: [400, 401, 403],
      }),
    },
    "/report/{id}": {
      parameters: [pathId("id")],
      put: operation("Reports", "Remove what was reported, or dismiss the report. Admins only", { security: signedIn, body: "ReportAction", fails: [400, 401, 403, 404] }),
    },
    "/cloudinary/signature": {
      get: operation("Uploads", "Permission to upload one image to Cloudinary", {
        security: signedIn,
        parameters: [query("folder", { type: "string", enum: ["avatars", "thumbnails"], default: "thumbnails" })],
        returns: ref("UploadSignature"),
        fails: [400, 401],
      }),
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      Message: object({ message: string }),
      Error: object({ message: string, errors: { type: "array", items: object({ field: string, message: string }) } }, ["message"]),
      Register: object(
        {
          username: { type: "string", minLength: 3, maxLength: 20 },
          password: { type: "string", format: "password", minLength: 8 },
          name: string,
          email: { type: "string", format: "email" },
          bio: nullable,
          avatar: nullable,
        },
        ["username", "password", "name", "email"]
      ),
      Login: object({ email: { type: "string", format: "email" }, password: { type: "string", format: "password" } }, ["email", "password"]),
      Session: object({ token: string, user: object({ id: integer, username: string, name: string, email: string, bio: nullable, avatar: nullable, isEmailVerified: boolean }) }),
      GoogleLogin: object({ credential: { type: "string", description: "The ID token from the Google button" } }, ["credential"]),
      ForgotPassword: object({ email: { type: "string", format: "email" } }, ["email"]),
      ResetPassword: object({ email: { type: "string", format: "email" }, code, password: { type: "string", format: "password", minLength: 8 } }, ["email", "code", "password"]),
      VerifyEmail: object({ code }, ["code"]),
      Person: object({ id: integer, username: string, name: string, avatar: nullable }),
      Author: { allOf: [ref("Person"), object({ isFollowed: boolean })] },
      User: object({ id: integer, email: string, ...profileFields, createdAt: date, updatedAt: date }),
      ProfileChanges: object(profileFields),
      Profile: object({
        id: integer,
        ...profileFields,
        joinDate: { type: "string", examples: ["December 2025"] },
        articles: list("ArticleCard"),
        totalArticles: integer,
        totalLikes: integer,
        followers: integer,
        following: integer,
        isFollowed: boolean,
        isBlocked: boolean,
        isEmailVerified: { type: "boolean", description: "Only on your own profile" },
      }),
      NewArticle: object(articleFields, ["title", "content"]),
      ArticleChanges: object(articleFields),
      Article: object({ ...articleBase, content: string, tags }),
      Draft: object({ id: integer, title: string, excerpt: string, thumbnail: nullable, visibility: articleFields.visibility, createdAt: date, updatedAt: date }),
      ArticleCard: object({
        ...articleBase,
        tags,
        author: ref("Author"),
        readTime: { type: "integer", description: "Minutes" },
        totalLikes: integer,
        totalBookmarks: integer,
        totalComments: integer,
        isLiked: boolean,
        isBookmarked: boolean,
      }),
      ArticleDetail: object({
        ...articleBase,
        content: string,
        tags,
        author: { allOf: [ref("Author"), object({ bio: nullable })] },
        comments: list("Comment"),
        readTime: { type: "integer", description: "Minutes" },
        likeCount: integer,
        bookmarkCount: integer,
        isLiked: boolean,
        isBookmarked: boolean,
      }),
      NewComment: object({ content: { type: "string", maxLength: 2000 }, parentId: { type: ["integer", "null"], description: "The comment you reply to" } }, ["content"]),
      Notification: object({
        id: integer,
        type: { type: "string", enum: ["like", "comment", "reply", "follow"] },
        commentId: nullableId,
        isRead: boolean,
        createdAt: date,
        actor: ref("Person"),
        article: { anyOf: [object({ id: integer, title: string }), { type: "null" }] },
      }),
      NewReport: object({ type: reportType, id: integer, reason: reportReason }, ["type", "id", "reason"]),
      ReportAction: object({ action: { type: "string", enum: ["remove", "dismiss"] } }, ["action"]),
      Report: object({
        id: integer,
        type: reportType,
        targetId: integer,
        reason: reportReason,
        status: string,
        createdAt: date,
        reporter: ref("Person"),
        target: { type: ["object", "null"], description: "What was reported, or null when it is gone" },
      }),
      Comment: object({ id: integer, content: string, articleId: integer, userId: integer, parentId: nullableId, createdAt: date, updatedAt: date, commenter: ref("Person") }),
      UploadSignature: object({ timestamp: integer, signature: string, apiKey: string, cloudName: string, folder: string }),
    },
  },
};
