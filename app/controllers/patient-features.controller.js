// app/controllers/patient-features.controller.js
const storage = require("../utils/storage");
const contract = require("../config/contract");
const blockchainData = require("../services/blockchain-data.service");

exports.healthAnalytics = async (req, res) => {
  try {
    const patient = req.session.patient;
    
    // Get data from blockchain for this patient
    const appointments = await blockchainData.getPatientAppointments(patient.nikHash);
    const prescriptions = await blockchainData.getPatientPrescriptions(patient.nikHash);
    const labResults = await blockchainData.getPatientLabResults(patient.nikHash);
    
    // Get medical records from blockchain
    let recordCount = 0;
    try {
      recordCount = Number(await contract.methods.getMedicalRecordCount(patient.nikHash).call());
    } catch (e) {
      // ignore blockchain errors
    }

    // Calculate analytics
    const lastCheckup = appointments.length > 0 
      ? new Date(appointments[0].date) 
      : (labResults.length > 0 ? new Date(labResults[0].createdAt) : new Date());

    const analytics = {
      totalRecords: Number(recordCount),
      totalAppointments: appointments.length,
      totalPrescriptions: prescriptions.length,
      totalLabResults: labResults.length,
      lastCheckup: lastCheckup
    };

    res.render("patient/health-analytics", {
      patient,
      analytics,
      appointments,
      prescriptions,
      labResults
    });
  } catch (error) {
    console.error(error);
    res.send("Gagal load analytics");
  }
};

exports.emergencyContact = async (req, res) => {
  try {
    const patient = req.session.patient;
    
    // Get from storage
    const contact = storage.emergencyContacts[patient.nikHash] || {
      name: "",
      phone: "",
      relationship: ""
    };

    res.render("patient/emergency-contact", {
      patient,
      contact
    });
  } catch (error) {
    console.error(error);
    res.send("Gagal load emergency contact");
  }
};

exports.saveEmergencyContact = async (req, res) => {
  try {
    const patient = req.session.patient;
    const { name, phone, relationship } = req.body;
    
    // Save to storage
    storage.emergencyContacts[patient.nikHash] = {
      name,
      phone,
      relationship
    };
    
    req.session.successMessage = "Emergency contact berhasil disimpan!";
    res.redirect("/patient/emergency-contact");
  } catch (error) {
    console.error(error);
    res.send("Gagal simpan emergency contact");
  }
};
