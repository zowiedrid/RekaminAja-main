const express = require("express");
const router = express.Router();
const blockchainData = require("../services/blockchain-data.service");

// Get all prescriptions (admin view)
router.get("/", async (req, res) => {
  try {
    const prescriptions = await blockchainData.getAllPrescriptions();
    prescriptions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.render("admin/prescriptions", { 
      admin: req.session.adminInfo || { username: 'admin' },
      prescriptions 
    });
  } catch (error) {
    console.error(error);
    res.render("admin/prescriptions", { 
      admin: req.session.adminInfo || { username: 'admin' },
      prescriptions: [],
      error: "Gagal load prescriptions dari blockchain"
    });
  }
});

module.exports = router;
