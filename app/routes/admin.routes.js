const express = require("express");
const router = express.Router();

const adminMiddleware = require("../middlewares/admin.middleware");
const adminController = require("../controllers/admin.controller");

// Login routes (no middleware required)
router.get("/login", (req, res, next) => {
  if (req.session.admin) return res.redirect("/admin/dashboard");
  next();
}, adminController.loginPage);

router.post("/login", adminController.login);
router.get("/logout", adminController.logout);

// Protected routes (require admin login)
router.get("/dashboard", adminMiddleware, adminController.dashboard);
router.get("/appointments", adminMiddleware, adminController.viewAppointments);
router.get("/prescriptions", adminMiddleware, adminController.viewPrescriptions);
router.get("/lab-results", adminMiddleware, adminController.viewLabResults);

module.exports = router;
