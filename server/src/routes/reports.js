const express = require("express");
const reportController = require("../controllers/reportController");
const auth = require("../middlewares/authMiddleware");
const adminOnly = require("../middlewares/adminOnly");
const validate = require("../middlewares/validate");
const { idParam, report, reportList, reportAction } = require("../validation/schemas");

const router = express.Router();

router.post("/", auth, validate({ body: report }), reportController.createReport);
router.get("/", auth, adminOnly, validate({ query: reportList }), reportController.getReports);
router.put("/:id", auth, adminOnly, validate({ params: idParam, body: reportAction }), reportController.closeReport);

module.exports = router;
