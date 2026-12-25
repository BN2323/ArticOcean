const express = require("express");
const authController = require("../controllers/authController");
const loginLimit = require("../middlewares/loginLimit");
const validate = require("../middlewares/validate");
const { register, login } = require("../validation/schemas");

const router = express.Router();

router.post("/register", loginLimit, validate({ body: register }), authController.register);
router.post("/login", loginLimit, validate({ body: login }), authController.login);

module.exports = router;
