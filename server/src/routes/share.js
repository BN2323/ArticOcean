const express = require("express");
const { shareArticle } = require("../controllers/shareController");
const validate = require("../middlewares/validate");
const { idParam } = require("../validation/schemas");

const router = express.Router();

router.get("/article/:id", validate({ params: idParam }), shareArticle);

module.exports = router;
