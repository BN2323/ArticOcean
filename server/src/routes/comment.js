const express = require("express");
const commentController = require("../controllers/commentController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { articleIdParam, commentIdParam, comment, page } = require("../validation/schemas");

const router = express.Router();

router.post("/:articleId/comment", auth, validate({ params: articleIdParam, body: comment }), commentController.addComment);
router.get("/:articleId/comment", auth.optional, validate({ params: articleIdParam, query: page }), commentController.getComments);
router.delete("/comment/:commentId", auth, validate({ params: commentIdParam }), commentController.deleteComment);

module.exports = router;
