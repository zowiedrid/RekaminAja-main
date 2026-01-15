// app/controllers/lab-result.controller.js
// Controller untuk lab results pasien dengan integrasi blockchain

const blockchainData = require("../services/blockchain-data.service");

/**
 * Get patient's lab results from blockchain
 */
exports.myLabResults = async (req, res) => {
  try {
    const patient = req.session.patient;
    
    // Get lab results from blockchain
    const labResults = await blockchainData.getPatientLabResults(patient.nikHash);
    
    // Sort by createdAt descending
    labResults.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.render("patient/lab-results", {
      patient,
      labResults
    });
  } catch (error) {
    console.error(error);
    res.render("patient/lab-results", {
      patient: req.session.patient,
      labResults: [],
      error: "Gagal mengambil hasil lab dari blockchain"
    });
  }
};
