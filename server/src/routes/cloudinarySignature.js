const express = require("express");
const cloudinary = require("../utils/cloudinary");
const auth = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { uploadFolder } = require("../validation/schemas");

const router = express.Router();

// Only fixed folders are signed, so nobody can add other upload options.
router.get("/signature", auth, validate({ query: uploadFolder }), (req, res) => {
  const { folder } = req.valid.query;
  const timestamp = Math.round(Date.now() / 1000);
  const { cloud_name: cloudName, api_key: apiKey, api_secret: secret } = cloudinary.config();
  const signature = cloudinary.utils.api_sign_request({ folder, timestamp }, secret);
  res.json({ timestamp, signature, apiKey, cloudName, folder });
});

module.exports = router;
