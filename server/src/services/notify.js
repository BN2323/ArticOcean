const { Notification } = require("../models");
const { hasBlocked } = require("./blocks");

// A failed notification must not undo the like, comment or follow itself.
const notify = async ({ userId, actorId, ...details }) => {
  try {
    if (!userId || userId === actorId || (await hasBlocked(userId, actorId))) return;
    await Notification.bulkCreate([{ userId, actorId, ...details }], { ignoreDuplicates: true });
  } catch (err) {
    console.error("Notification failed:", err.name);
  }
};

module.exports = { notify };
