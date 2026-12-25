const express = require("express");
const likeController = require("../controllers/likeController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { articleIdParam } = require("../validation/schemas");

const router = express.Router();

router.post("/:articleId/like", auth, validate({ params: articleIdParam }), likeController.likeArticle);
router.delete("/:articleId/like", auth, validate({ params: articleIdParam }), likeController.unlikeArticle);

module.exports = router;
