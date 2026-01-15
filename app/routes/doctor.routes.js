const express = require("express");
const router = express.Router();
const doctorController = require("../controllers/doctor.controller");
const doctorFeaturesController = require("../controllers/doctor-features.controller");
const { checkDoctorSession, checkDoctorLoggedIn } = require("../middlewares/doctor.middleware");

/* ============ DOCTOR AUTHENTICATION ROUTES ============ */

// Login page
router.get("/login", checkDoctorLoggedIn, doctorController.loginPage);

// Login process
router.post("/login", checkDoctorLoggedIn, doctorController.login);

// Logout
router.get("/logout", doctorController.logout);

/* ============ DOCTOR DASHBOARD & OPERATIONS ============ */

// Dashboard
router.get("/dashboard", checkDoctorSession, doctorController.dashboard);

// View patients
router.get("/patients", checkDoctorSession, doctorController.patients);

// Patient detail
router.get("/patients/:nikHash", checkDoctorSession, doctorController.patientDetail);

// Add medical record page
router.get("/medical/add", checkDoctorSession, doctorController.addRecordPage);

// Add medical record (submit)
router.post("/medical/add", checkDoctorSession, doctorController.addRecord);

// Doctor profile
router.get("/profile", checkDoctorSession, doctorController.profile);

/* ============ DOCTOR FEATURES - APPOINTMENTS ============ */

router.get("/appointments", checkDoctorSession, doctorFeaturesController.viewAppointments);
router.get("/appointments/create", checkDoctorSession, doctorFeaturesController.createAppointmentPage);
router.post("/appointments/create", checkDoctorSession, doctorFeaturesController.createAppointment);
router.post("/appointments/update-status", checkDoctorSession, doctorFeaturesController.updateAppointmentStatus);

/* ============ DOCTOR FEATURES - PRESCRIPTIONS ============ */

router.get("/prescriptions", checkDoctorSession, doctorFeaturesController.viewPrescriptions);
router.get("/prescriptions/create", checkDoctorSession, doctorFeaturesController.createPrescriptionPage);
router.post("/prescriptions/create", checkDoctorSession, doctorFeaturesController.createPrescription);
router.post("/prescriptions/update-status", checkDoctorSession, doctorFeaturesController.updatePrescriptionStatus);

/* ============ DOCTOR FEATURES - LAB RESULTS ============ */

router.get("/lab-results", checkDoctorSession, doctorFeaturesController.viewLabResults);
router.get("/lab-results/create", checkDoctorSession, doctorFeaturesController.createLabResultPage);
router.post("/lab-results/create", checkDoctorSession, doctorFeaturesController.createLabResult);
router.post("/lab-results/update-status", checkDoctorSession, doctorFeaturesController.updateLabResultStatus);

/* ============ ADMIN DOCTOR MANAGEMENT (LEGACY) ============ */

// LIST
router.get("/", doctorController.index);

// ADD
router.get("/add", doctorController.addPage);
router.post("/add", doctorController.store);

// DETAIL
router.get("/:doctorIdHash", doctorController.show);

// EDIT
router.get("/:doctorIdHash/edit", doctorController.editPage);
router.post("/:doctorIdHash/edit", doctorController.update);

// DELETE
router.post("/:doctorIdHash/delete", doctorController.destroy);

module.exports = router;
