// routes/cloudinarySignature.js
const express = require('express');
const crypto = require('crypto');
const dotenv = require('dotenv');  
const authMiddleware = require('../middlewares/authMiddleware');

dotenv.config();

const router = express.Router();

// Only these exact values are signed. Free text could add other upload options
// (such as public_id) and overwrite someone else's image.
const ALLOWED_FOLDERS = ['avatars', 'thumbnails'];

router.get('/signature', authMiddleware, (req, res) => {
  const timestamp = Math.round(new Date().getTime() / 1000);
  const folder = req.query.folder || 'thumbnails';
  if (!ALLOWED_FOLDERS.includes(folder)) return res.status(400).json({ message: 'Invalid folder' });

  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash('sha1')
    .update(paramsToSign + process.env.CLOUDINARY_API_SECRET)
    .digest('hex');

    console.log("Cloudinary Name:", process.env.CLOUDINARY_CLOUD_NAME);
  res.json({
    timestamp,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    folder,
  });
});

module.exports = router;
