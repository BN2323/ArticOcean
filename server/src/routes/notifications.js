const express = require("express");
const notificationController = require("../controllers/notificationController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { page } = require("../validation/schemas");

const router = express.Router();

router.get("/", auth, validate({ query: page }), notificationController.getNotifications);
router.get("/unread-count", auth, notificationController.getUnreadCount);
router.put("/read", auth, notificationController.markRead);

module.exports = router;
