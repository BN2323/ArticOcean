const express = require("express");
const bookmarkController = require("../controllers/bookmarkController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { articleIdParam } = require("../validation/schemas");

const router = express.Router();

router.post("/:articleId/bookmark", auth, validate({ params: articleIdParam }), bookmarkController.bookmarkArticle);
router.delete("/:articleId/bookmark", auth, validate({ params: articleIdParam }), bookmarkController.unbookmarkArticle);

module.exports = router;
