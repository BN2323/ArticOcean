const express = require("express");
const followController = require("../controllers/followController");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { idParam } = require("../validation/schemas");

const router = express.Router();

router.post("/:id/follow", auth, validate({ params: idParam }), followController.followUser);
router.delete("/:id/unfollow", auth, validate({ params: idParam }), followController.unfollowUser);

module.exports = router;
