const express = require("express");
const feedController = require("../controllers/feedController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { page, scroll, feed } = require("../validation/schemas");

const router = express.Router();

router.get("/", auth.optional, validate({ query: feed }), feedController.getFeed);
router.get("/liked", auth, validate({ query: page }), feedController.getLikedArticles);
router.get("/bookmarked", auth, validate({ query: page }), feedController.getBookmarkedArticles);
router.get("/following", auth, validate({ query: scroll }), feedController.getFollowingArticles);

module.exports = router;
