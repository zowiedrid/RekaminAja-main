// app/controllers/doctor-features.controller.js
// Controller untuk fitur dokter dengan integrasi blockchain

const contract = require("../config/contract");
const web3 = require("../config/web3");
const blockchainData = require("../services/blockchain-data.service");

/**
 * DOCTOR CREATE APPOINTMENT - PAGE
 */
exports.createAppointmentPage = async (req, res) => {
  try {
    const patientCount = Number(await contract.methods.getPatientCount().call());
    
    const patients = [];
    for (let i = 0; i < patientCount; i++) {
      const patient = await contract.methods.getPatientByIndex(i).call();
      if (patient.exists) {
        patients.push({
          nikHash: patient.nikHash,
          name: patient.name
        });
      }
    }

    res.render("doctors/doctor-create-appointment", {
      doctor: req.session.doctor,
      patients
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load form appointment");
  }
};

/**
 * DOCTOR CREATE APPOINTMENT - SUBMIT (BLOCKCHAIN)
 */
exports.createAppointment = async (req, res) => {
  try {
    const { patientHash, date, time, type, notes, location } = req.body;
    const doctor = req.session.doctor;

    if (!patientHash || !date || !time) {
      return res.send("Semua field harus diisi");
    }

    // Get patient and doctor names
    const patientName = await blockchainData.getPatientName(patientHash);

    // Create appointment data object for JSON storage in blockchain
    const appointmentData = {
      patientName,
      doctorName: doctor.name,
      doctorId: doctor.doctorId,
      date,
      time,
      type: type || 'Check-up',
      notes: notes || '',
      reason: notes || '', // alias for admin view
      location: location || 'TBA'
    };

    // Store appointment to blockchain
    await blockchainData.createAppointment(patientHash, doctor.doctorIdHash, appointmentData);

    req.session.successMessage = "Appointment berhasil dibuat dan disimpan ke blockchain!";
    res.redirect("/doctor/appointments");
  } catch (err) {
    console.error(err);
    res.send("Gagal buat appointment: " + err.message);
  }
};

/**
 * DOCTOR CREATE PRESCRIPTION - PAGE
 */
exports.createPrescriptionPage = async (req, res) => {
  try {
    const patientCount = Number(await contract.methods.getPatientCount().call());
    
    const patients = [];
    for (let i = 0; i < patientCount; i++) {
      const patient = await contract.methods.getPatientByIndex(i).call();
      if (patient.exists) {
        patients.push({
          nikHash: patient.nikHash,
          name: patient.name
        });
      }
    }

    res.render("doctors/doctor-create-prescription", {
      doctor: req.session.doctor,
      patients
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load form prescription");
  }
};

/**
 * DOCTOR CREATE PRESCRIPTION - SUBMIT (BLOCKCHAIN)
 */
exports.createPrescription = async (req, res) => {
  try {
    const { patientHash, medicine, dosage, frequency, duration, route, instructions, warnings } = req.body;
    const doctor = req.session.doctor;

    if (!patientHash || !medicine || !dosage || !duration) {
      return res.send("Semua field harus diisi");
    }

    // Get patient name
    const patientName = await blockchainData.getPatientName(patientHash);

    // Create prescription data object for JSON storage in blockchain
    const prescriptionData = {
      patientName,
      doctorName: doctor.name,
      doctorId: doctor.doctorId,
      medicine,
      medication: medicine, // alias for admin view
      dosage,
      frequency: frequency || 'Once daily',
      duration,
      route: route || 'Oral',
      instructions: instructions || '',
      warnings: warnings || '',
      date: new Date().toISOString().split('T')[0]
    };

    // Store prescription to blockchain
    await blockchainData.createPrescription(patientHash, doctor.doctorIdHash, prescriptionData);

    req.session.successMessage = "Resep obat berhasil dibuat dan disimpan ke blockchain!";
    res.redirect("/doctor/prescriptions");
  } catch (err) {
    console.error(err);
    res.send("Gagal buat resep: " + err.message);
  }
};

/**
 * DOCTOR CREATE LAB RESULT - PAGE
 */
exports.createLabResultPage = async (req, res) => {
  try {
    const patientCount = Number(await contract.methods.getPatientCount().call());
    
    const patients = [];
    for (let i = 0; i < patientCount; i++) {
      const patient = await contract.methods.getPatientByIndex(i).call();
      if (patient.exists) {
        patients.push({
          nikHash: patient.nikHash,
          name: patient.name
        });
      }
    }

    res.render("doctors/doctor-create-lab-result", {
      doctor: req.session.doctor,
      patients
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load form lab result");
  }
};

/**
 * DOCTOR CREATE LAB RESULT - SUBMIT (BLOCKCHAIN)
 */
exports.createLabResult = async (req, res) => {
  try {
    const { patientHash, testName, testDate, results, referenceRange, interpretation, labName, status } = req.body;
    const doctor = req.session.doctor;

    if (!patientHash || !testName || !results) {
      return res.send("Semua field harus diisi");
    }

    // Get patient name
    const patientName = await blockchainData.getPatientName(patientHash);

    // Create lab result data object for JSON storage in blockchain
    const labData = {
      patientName,
      doctorName: doctor.name,
      doctorId: doctor.doctorId,
      testName,
      testType: testName, // alias for admin view
      testDate: testDate || new Date().toISOString().split('T')[0],
      results,
      result: results, // alias for admin view
      referenceRange: referenceRange || '',
      normalRange: referenceRange || '', // alias for admin view
      interpretation: interpretation || '',
      labName: labName || 'Main Lab',
      date: testDate || new Date().toISOString().split('T')[0]
    };

    // Determine status: 0=pending, 1=normal, 2=abnormal, 3=critical
    let statusCode = 1; // default normal
    if (status === 'abnormal') statusCode = 2;
    else if (status === 'critical') statusCode = 3;
    else if (status === 'pending') statusCode = 0;

    // Store lab result to blockchain
    await blockchainData.createLabResult(patientHash, doctor.doctorIdHash, labData, statusCode);

    req.session.successMessage = "Hasil lab berhasil disimpan ke blockchain!";
    res.redirect("/doctor/lab-results");
  } catch (err) {
    console.error(err);
    res.send("Gagal buat lab result: " + err.message);
  }
};

/**
 * DOCTOR VIEW ALL APPOINTMENTS (FROM BLOCKCHAIN)
 */
exports.viewAppointments = async (req, res) => {
  try {
    const doctor = req.session.doctor;
    
    // Get appointments from blockchain
    const appointments = await blockchainData.getDoctorAppointments(doctor.doctorIdHash);
    
    // Sort by createdAt descending
    appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.render("doctors/doctor-appointments", {
      doctor,
      appointments
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load appointments: " + err.message);
  }
};

/**
 * DOCTOR VIEW ALL PRESCRIPTIONS (FROM BLOCKCHAIN)
 */
exports.viewPrescriptions = async (req, res) => {
  try {
    const doctor = req.session.doctor;
    
    // Get prescriptions from blockchain
    const prescriptions = await blockchainData.getDoctorPrescriptions(doctor.doctorIdHash);
    
    // Sort by createdAt descending
    prescriptions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.render("doctors/doctor-prescriptions", {
      doctor,
      prescriptions
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load prescriptions: " + err.message);
  }
};

/**
 * DOCTOR VIEW ALL LAB RESULTS (FROM BLOCKCHAIN)
 */
exports.viewLabResults = async (req, res) => {
  try {
    const doctor = req.session.doctor;
    
    // Get lab results from blockchain
    const labResults = await blockchainData.getDoctorLabResults(doctor.doctorIdHash);
    
    // Sort by createdAt descending
    labResults.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.render("doctors/doctor-lab-results", {
      doctor,
      labResults
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load lab results: " + err.message);
  }
};

/* ========== UPDATE STATUS FUNCTIONS ========== */

/**
 * UPDATE APPOINTMENT STATUS
 * Smart contract now updates all arrays (patient, doctor, all) by appointment ID
 */
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { patientNikHash, doctorIdHash, appointmentId, status } = req.body;
    
    if (!patientNikHash || !doctorIdHash || appointmentId === undefined || status === undefined) {
      return res.status(400).json({ success: false, message: "Data tidak lengkap" });
    }
    
    // Status: 0=scheduled, 1=completed, 2=cancelled
    const statusCode = parseInt(status);
    
    // Call blockchain - now updates all 3 arrays by appointment ID
    await blockchainData.updateAppointmentStatus(patientNikHash, doctorIdHash, parseInt(appointmentId), statusCode);
    
    req.session.successMessage = "Status appointment berhasil diupdate!";
    res.redirect("/doctor/appointments");
  } catch (err) {
    console.error(err);
    res.redirect("/doctor/appointments?error=" + encodeURIComponent("Gagal update status: " + err.message));
  }
};

/**
 * UPDATE PRESCRIPTION STATUS
 * Smart contract now updates all arrays (patient, doctor, all) by prescription ID
 */
exports.updatePrescriptionStatus = async (req, res) => {
  try {
    const { patientNikHash, doctorIdHash, prescriptionId, status } = req.body;
    
    if (!patientNikHash || !doctorIdHash || prescriptionId === undefined || status === undefined) {
      return res.status(400).json({ success: false, message: "Data tidak lengkap" });
    }
    
    // Status: 0=active, 1=completed, 2=expired
    const statusCode = parseInt(status);
    
    // Call blockchain - now updates all 3 arrays by prescription ID
    await blockchainData.updatePrescriptionStatus(patientNikHash, doctorIdHash, parseInt(prescriptionId), statusCode);
    
    req.session.successMessage = "Status resep berhasil diupdate!";
    res.redirect("/doctor/prescriptions");
  } catch (err) {
    console.error(err);
    res.redirect("/doctor/prescriptions?error=" + encodeURIComponent("Gagal update status: " + err.message));
  }
};

/**
 * UPDATE LAB RESULT STATUS
 * Smart contract now updates all arrays (patient, doctor, all) by lab result ID
 */
exports.updateLabResultStatus = async (req, res) => {
  try {
    const { patientNikHash, doctorIdHash, labResultId, status } = req.body;
    
    if (!patientNikHash || !doctorIdHash || labResultId === undefined || status === undefined) {
      return res.status(400).json({ success: false, message: "Data tidak lengkap" });
    }
    
    // Status: 0=pending, 1=normal, 2=abnormal, 3=critical
    const statusCode = parseInt(status);
    
    // Call blockchain - now updates all 3 arrays by lab result ID
    await blockchainData.updateLabResultStatus(patientNikHash, doctorIdHash, parseInt(labResultId), statusCode);
    
    req.session.successMessage = "Status hasil lab berhasil diupdate!";
    res.redirect("/doctor/lab-results");
  } catch (err) {
    console.error(err);
    res.redirect("/doctor/lab-results?error=" + encodeURIComponent("Gagal update status: " + err.message));
  }
};
