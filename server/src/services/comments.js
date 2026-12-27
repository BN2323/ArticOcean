const { Op } = require("sequelize");
const { notBlocked } = require("./blocks");

const PARENT_WRITER = '(SELECT p."userId" FROM "Comments" AS p WHERE p.id = "Comment"."parentId")';

// Hides comments from people the viewer blocked, and the replies under them.
const visibleComments = (articleId, viewerId) => ({
  [Op.and]: [{ articleId }, notBlocked(viewerId, '"Comment"."userId"'), notBlocked(viewerId, PARENT_WRITER)],
});

module.exports = { visibleComments };
