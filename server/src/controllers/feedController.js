const { Follow, Like, Bookmark } = require("../models");
const { listArticles, listSavedArticles } = require("../services/articleList");
const { listedWhere, visibleWhere } = require("../utils/articleVisibility");
const { sendPage } = require("../utils/pagination");

exports.getFeed = async (req, res) => {
  const { sort, ...page } = req.valid.query;
  sendPage(res, await listArticles({ where: listedWhere(), viewerId: req.user?.id, page, sort }), page);
};

exports.getFollowingArticles = async (req, res) => {
  const page = req.valid.query;
  const following = await Follow.findAll({ where: { followerId: req.user.id }, attributes: ["followingId"], raw: true });
  const where = { authorId: following.map((f) => f.followingId), ...listedWhere() };
  sendPage(res, await listArticles({ where, viewerId: req.user.id, page }), page);
};

const savedList = (Model) => async (req, res) => {
  const page = req.valid.query;
  const saved = await listSavedArticles(Model, { where: visibleWhere(req.user.id), userId: req.user.id, page });
  sendPage(res, saved, page);
};

exports.getLikedArticles = savedList(Like);
exports.getBookmarkedArticles = savedList(Bookmark);
