const { literal } = require("sequelize");
const { sequelize, Block } = require("../models");
const HttpError = require("../utils/HttpError");

// A condition for lists: leaves out rows whose writer the viewer blocked. column is always a fixed name from our code.
const notBlocked = (viewerId, column) =>
  viewerId
    ? literal(`NOT EXISTS (SELECT 1 FROM "Blocks" AS b WHERE b."blockerId" = ${sequelize.escape(viewerId)} AND b."blockedId" = ${column})`)
    : {};

const hasBlocked = async (blockerId, blockedId) => (await Block.count({ where: { blockerId, blockedId } })) > 0;

const checkNotBlockedBy = async (ownerId, userId) => {
  if (await hasBlocked(ownerId, userId)) throw new HttpError(403, "You can't do this because this person blocked you");
};

module.exports = { notBlocked, hasBlocked, checkNotBlockedBy };
