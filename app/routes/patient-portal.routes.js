const express = require("express");
const router = express.Router();

const patientPortalController = require("../controllers/patient-portal.controller");
const appointmentController = require("../controllers/appointment.controller");
const prescriptionController = require("../controllers/prescription.controller");
const labResultController = require("../controllers/lab-result.controller");
const patientFeaturesController = require("../controllers/patient-features.controller");
const patientMiddleware = require("../middlewares/patient.middleware");

// Public routes
router.get("/login", patientPortalController.patientLoginPage);
router.post("/login", patientPortalController.patientLogin);

// Protected routes
router.get("/dashboard", patientMiddleware, patientPortalController.dashboard);
router.get("/medical-records", patientMiddleware, patientPortalController.myMedicalRecords);

// Appointments
router.get("/appointments", patientMiddleware, appointmentController.myAppointments);
router.get("/appointments/book", patientMiddleware, appointmentController.bookAppointmentPage);
router.post("/appointments/book", patientMiddleware, appointmentController.bookAppointment);

// Prescriptions
router.get("/prescriptions", patientMiddleware, prescriptionController.myPrescriptions);

// Lab Results
router.get("/lab-results/my-results", patientMiddleware, labResultController.myLabResults);

// Emergency Contact
router.get("/emergency-contact", patientMiddleware, patientFeaturesController.emergencyContact);
router.post("/emergency-contact", patientMiddleware, patientFeaturesController.saveEmergencyContact);

// Health Analytics
router.get("/health-analytics", patientMiddleware, patientFeaturesController.healthAnalytics);

router.get("/logout", patientPortalController.patientLogout);

module.exports = router;
