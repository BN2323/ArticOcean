const { Follow, Like, Bookmark } = require("../models");
const { listArticles, listSavedArticles } = require("../services/articleList");
const { listedWhere, visibleWhere } = require("../utils/articleAccess");
const { sendPage } = require("../utils/pagination");

exports.getFeed = async (req, res) => {
  const { query } = req.valid;
  sendPage(res, await listArticles({ where: listedWhere(), viewerId: req.user?.id, query }), query);
};

exports.getFollowingArticles = async (req, res) => {
  const { query } = req.valid;
  const following = await Follow.findAll({ where: { followerId: req.user.id }, attributes: ["followingId"], raw: true });
  const where = { authorId: following.map((f) => f.followingId), ...listedWhere() };
  sendPage(res, await listArticles({ where, viewerId: req.user.id, query }), query);
};

const savedList = (Model) => async (req, res) => {
  const { query } = req.valid;
  const userId = req.user.id;
  sendPage(res, await listSavedArticles(Model, { where: visibleWhere(userId), userId, query }), query);
};

exports.getLikedArticles = savedList(Like);
exports.getBookmarkedArticles = savedList(Bookmark);
