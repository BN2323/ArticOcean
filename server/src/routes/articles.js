const express = require("express");
const articleController = require("../controllers/articleController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { idParam, page, createArticle, createDraft, updateArticle } = require("../validation/schemas");

const router = express.Router();

router.post("/", auth, validate({ body: createArticle }), articleController.createArticle);
router.get("/drafts", auth, validate({ query: page }), articleController.getDrafts);
router.post("/drafts", auth, validate({ body: createDraft }), articleController.createDraft);
router.post("/:id/publish", auth, validate({ params: idParam }), articleController.publishArticle);
router.get("/:id", auth.optional, validate({ params: idParam }), articleController.getArticle);
router.put("/:id", auth, validate({ params: idParam, body: updateArticle }), articleController.updateArticle);
router.delete("/:id", auth, validate({ params: idParam }), articleController.deleteArticle);

module.exports = router;
