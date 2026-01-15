const express = require("express");
const router = express.Router();
const labResultController = require("../controllers/lab-result.controller");

router.get("/my-results", labResultController.myLabResults);

module.exports = router;
