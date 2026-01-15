const contract = require("../config/contract");
const web3 = require("../config/web3");
const blockchainData = require("../services/blockchain-data.service");

function hash(data) {
  return web3.utils.keccak256(data);
}

/**
 * Patient Login Page
 */
exports.patientLoginPage = (req, res) => {
  res.render("patient-login");
};

/**
 * Patient Login
 */
exports.patientLogin = async (req, res) => {
  try {
    const { nik, password } = req.body;

    if (!nik || !password) {
      return res.send("❌ NIK dan Password harus diisi");
    }

    // Hash NIK untuk query blockchain
    const nikHash = hash(nik);

    // Get patient from blockchain
    const patientCount = Number(await contract.methods.getPatientCount().call());
    let patient = null;

    for (let i = 0; i < patientCount; i++) {
      const p = await contract.methods.getPatientByIndex(i).call();
      if (p.nikHash === nikHash && p.exists) {
        patient = p;
        break;
      }
    }

    if (!patient) {
      return res.send("❌ NIK tidak ditemukan");
    }

    // Verify password (simple hash-based verification)
    // Password di-hash dengan NIK sebagai salt untuk keamanan
    const passwordHash = hash(password + nik);
    
    // Simpan password hash di session saat registrasi pertama kali
    // Untuk demo, kita gunakan password sederhana: "password123"
    const expectedPasswordHash = hash("password123" + nik);

    if (passwordHash !== expectedPasswordHash) {
      return res.send("❌ Password salah");
    }

    // Set session
    req.session.patient = {
      nikHash: patient.nikHash,
      name: patient.name,
      nik: nik, // Store untuk keperluan display
    };

    res.redirect("/patient/dashboard");
  } catch (error) {
    console.error(error);
    res.send("❌ Terjadi kesalahan saat login");
  }
};

/**
 * Patient Dashboard (with blockchain data)
 */
exports.dashboard = async (req, res) => {
  try {
    const patient = req.session.patient;

    // Get medical record count from blockchain
    const recordCount = Number(await contract.methods
      .getMedicalRecordCount(patient.nikHash)
      .call());

    // Get appointments, prescriptions, lab results from blockchain
    const appointments = await blockchainData.getPatientAppointments(patient.nikHash);
    const prescriptions = await blockchainData.getPatientPrescriptions(patient.nikHash);
    const labResults = await blockchainData.getPatientLabResults(patient.nikHash);

    res.render("patient-dashboard", {
      patient,
      recordCount: Number(recordCount),
      appointmentCount: appointments.length,
      prescriptionCount: prescriptions.length,
      labResultCount: labResults.length
    });
  } catch (error) {
    console.error(error);
    res.render("patient-dashboard", {
      patient: req.session.patient,
      recordCount: 0,
      appointmentCount: 0,
      prescriptionCount: 0,
      labResultCount: 0
    });
  }
};

/**
 * View Patient's Medical Records
 */
exports.myMedicalRecords = async (req, res) => {
  try {
    const patient = req.session.patient;
    const { decrypt } = require("../utils/crypto");

    // Get medical records count
    const count = Number(await contract.methods
      .getMedicalRecordCount(patient.nikHash)
      .call());

    const records = [];

    // Get all records
    for (let i = 0; i < count; i++) {
      const r = await contract.methods
        .getMedicalRecord(patient.nikHash, i)
        .call();

      const decryptedData = decrypt(r.encryptedData);
      
      // Parse JSON data for better display
      let parsedData;
      try {
        parsedData = JSON.parse(decryptedData);
      } catch (e) {
        parsedData = { raw: decryptedData };
      }

      records.push({
        index: i,
        timestamp: Number(r.timestamp),
        patientNikHash: r.patientNikHash,
        doctorIdHash: r.doctorIdHash,
        decryptedData: decryptedData,
        parsedData: parsedData, // Add parsed object for easy access
      });
    }

    res.render("patient/medical-records", {
      patient,
      records,
    });
  } catch (error) {
    console.error("Error loading medical records:", error.message);
    res.render("patient/medical-records", {
      patient: req.session.patient,
      records: [],
      error: "Gagal mengambil rekam medis dari blockchain",
    });
  }
};

/**
 * Patient Logout
 */
exports.patientLogout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/patient/login");
  });
};
