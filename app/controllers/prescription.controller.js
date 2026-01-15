// app/controllers/prescription.controller.js
// Controller untuk prescriptions pasien dengan integrasi blockchain

const blockchainData = require("../services/blockchain-data.service");

/**
 * Get patient's prescriptions from blockchain
 */
exports.myPrescriptions = async (req, res) => {
  try {
    const patient = req.session.patient;
    
    // Get prescriptions from blockchain
    const prescriptions = await blockchainData.getPatientPrescriptions(patient.nikHash);
    
    // Sort by createdAt descending
    prescriptions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.render("patient/prescriptions", {
      patient,
      prescriptions
    });
  } catch (error) {
    console.error(error);
    res.render("patient/prescriptions", {
      patient: req.session.patient,
      prescriptions: [],
      error: "Gagal mengambil data resep dari blockchain"
    });
  }
};
