const express = require("express");
const router = express.Router();
const blockchainData = require("../services/blockchain-data.service");

// Get all appointments (admin view)
router.get("/", async (req, res) => {
  try {
    const appointments = await blockchainData.getAllAppointments();
    appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.render("admin/appointments", { 
      admin: req.session.adminInfo || { username: 'admin' },
      appointments 
    });
  } catch (error) {
    console.error(error);
    res.render("admin/appointments", { 
      admin: req.session.adminInfo || { username: 'admin' },
      appointments: [],
      error: "Gagal load appointments dari blockchain"
    });
  }
});

module.exports = router;
