require("dotenv").config();
const express = require("express");
const session = require("express-session");
const path = require("path");

const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const patientRoutes = require("./routes/patient.routes");
const patientPortalRoutes = require("./routes/patient-portal.routes");
const doctorRoutes = require("./routes/doctor.routes");
const recordRoutes = require("./routes/medical.routes");
const adminAppointmentRoutes = require("./routes/admin-appointment.routes");
const adminPrescriptionRoutes = require("./routes/admin-prescription.routes");
const labResultRoutes = require("./routes/lab-result.routes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

function requireAdmin(req, res, next) {
  if (!req.session.admin) {
    return res.redirect("/admin/login");
  }
  next();
}

app.use("/", authRoutes);
app.use("/doctor", doctorRoutes);
app.use("/patient", patientPortalRoutes);
app.use("/patient/lab-results", labResultRoutes);
app.use("/admin", adminRoutes);
app.use("/admin/patients", requireAdmin, patientRoutes);
app.use("/admin/doctors", requireAdmin, doctorRoutes);
app.use("/admin/medical", requireAdmin, recordRoutes);
app.use("/admin/appointments", requireAdmin, adminAppointmentRoutes);
app.use("/admin/prescriptions", requireAdmin, adminPrescriptionRoutes);

app.listen(process.env.PORT, () => {
  console.log(`🚀 http://localhost:${process.env.PORT}`);
});
