const express = require("express");
const userController = require("../controllers/userController");
const blockController = require("../controllers/blockController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { idParam, page, scroll, profile } = require("../validation/schemas");

const router = express.Router();

router.get("/", auth, userController.getMyProfile);
router.put("/", auth, validate({ body: profile }), userController.updateProfile);
router.get("/blocked", auth, validate({ query: page }), blockController.getBlocked);
router.post("/:id/block", auth, validate({ params: idParam }), blockController.blockUser);
router.delete("/:id/block", auth, validate({ params: idParam }), blockController.unblockUser);
router.get("/:id", auth.optional, validate({ params: idParam }), userController.getProfile);
router.get("/:id/articles", auth.optional, validate({ params: idParam, query: scroll }), userController.getUserArticles);

module.exports = router;
