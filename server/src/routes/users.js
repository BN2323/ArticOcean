const express = require("express");
const userController = require("../controllers/userController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { idParam, scroll, profile } = require("../validation/schemas");

const router = express.Router();

router.get("/", auth, userController.getMyProfile);
router.put("/", auth, validate({ body: profile }), userController.updateProfile);
router.get("/:id", auth.optional, validate({ params: idParam }), userController.getProfile);
router.get("/:id/articles", auth.optional, validate({ params: idParam, query: scroll }), userController.getUserArticles);

module.exports = router;
