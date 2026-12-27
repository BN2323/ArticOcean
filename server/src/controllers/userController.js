const { User, Article, Like, Follow } = require("../models");
const { hasBlocked } = require("../services/blocks");
const HttpError = require("../utils/HttpError");
const { listArticles } = require("../services/articleList");
const { PUBLISHED, listedWhere } = require("../utils/articleAccess");
const { sendPage } = require("../utils/pagination");

const PROFILE_FIELDS = ["id", "username", "name", "bio", "avatar", "location", "joinDate", "createdAt", "website"];
const FIRST_PAGE = { page: 1, limit: 20 };

const articlesOf = (userId, viewerId) => ({ authorId: userId, ...(userId === viewerId ? PUBLISHED : listedWhere()) });

const sendProfile = async (res, userId, viewer) => {
  const viewerId = viewer?.id;
  const user = await User.findByPk(userId, { attributes: PROFILE_FIELDS });
  if (!user) throw new HttpError(404, "User not found");

  const where = articlesOf(user.id, viewerId);
  const [articles, totalLikes, followers, following, followed, isBlocked] = await Promise.all([
    listArticles({ where, viewerId, query: FIRST_PAGE }),
    Like.count({ include: [{ model: Article, as: "article", required: true, where }] }),
    Follow.count({ where: { followingId: user.id } }),
    Follow.count({ where: { followerId: user.id } }),
    viewerId ? Follow.count({ where: { followingId: user.id, followerId: viewerId } }) : 0,
    viewerId ? hasBlocked(viewerId, user.id) : false,
  ]);

  res.json({
    ...user.toJSON(),
    joinDate: new Date(user.joinDate ?? user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    articles: articles.rows,
    totalArticles: articles.count,
    totalLikes,
    followers,
    following,
    isFollowed: followed > 0,
    isBlocked,
    ...(viewer?.id === user.id && { isEmailVerified: Boolean(viewer.emailVerifiedAt) }),
  });
};

exports.getProfile = (req, res) => sendProfile(res, req.valid.params.id, req.user);
exports.getMyProfile = (req, res) => sendProfile(res, req.user.id, req.user);

exports.getUserArticles = async (req, res) => {
  const { query } = req.valid;
  const user = await User.findByPk(req.valid.params.id, { attributes: ["id"] });
  if (!user) throw new HttpError(404, "User not found");
  const viewerId = req.user?.id;
  sendPage(res, await listArticles({ where: articlesOf(user.id, viewerId), viewerId, query }), query);
};

exports.updateProfile = async (req, res) => {
  await req.user.update(req.valid.body);
  res.json({ user: req.user });
};
