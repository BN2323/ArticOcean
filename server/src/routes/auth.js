const express = require("express");
const authController = require("../controllers/authController");
const loginLimit = require("../middlewares/loginLimit");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/authMiddleware");
const codeLimit = require("../middlewares/codeLimit");
const { register, login, google, forgotPassword, resetPassword, verifyEmail } = require("../validation/schemas");

const router = express.Router();

router.post("/register", loginLimit, validate({ body: register }), authController.register);
router.post("/login", loginLimit, validate({ body: login }), authController.login);
router.post("/google", loginLimit, validate({ body: google }), authController.google);
router.post("/forgot-password", codeLimit, validate({ body: forgotPassword }), authController.forgotPassword);
router.post("/reset-password", loginLimit, validate({ body: resetPassword }), authController.resetPassword);
router.post("/verify-email/send", codeLimit, auth, authController.sendVerifyCode);
router.post("/verify-email", loginLimit, auth, validate({ body: verifyEmail }), authController.verifyEmail);

module.exports = router;
