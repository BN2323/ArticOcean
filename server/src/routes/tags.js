const express = require("express");
const { popularTags } = require("../services/articleTags");

const router = express.Router();

router.get("/", async (req, res) => res.json(await popularTags()));

module.exports = router;
