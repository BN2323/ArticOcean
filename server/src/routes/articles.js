const express = require("express");
const articleController = require("../controllers/articleController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { idParam, createArticle, updateArticle } = require("../validation/schemas");

const router = express.Router();

router.post("/", auth, validate({ body: createArticle }), articleController.createArticle);
router.get("/:id", auth.optional, validate({ params: idParam }), articleController.getArticle);
router.put("/:id", auth, validate({ params: idParam, body: updateArticle }), articleController.updateArticle);
router.delete("/:id", auth, validate({ params: idParam }), articleController.deleteArticle);

module.exports = router;
