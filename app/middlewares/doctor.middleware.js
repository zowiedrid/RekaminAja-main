// File: app/middlewares/doctor.middleware.js

exports.checkDoctorSession = (req, res, next) => {
  if (!req.session.doctor) {
    return res.redirect("/doctor/login");
  }
  next();
};

exports.checkDoctorLoggedIn = (req, res, next) => {
  if (req.session.doctor) {
    return res.redirect("/doctor/dashboard");
  }
  next();
};
