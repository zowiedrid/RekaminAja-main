const contract = require("../config/contract");
const web3 = require("../config/web3");
const blockchainData = require("../services/blockchain-data.service");

// Get admin wallet address from private key
function getAdminAddress() {
  const privateKey = process.env.ADMIN_PRIVATE_KEY;
  if (privateKey) {
    const account = web3.eth.accounts.privateKeyToAccount(privateKey);
    return account.address;
  }
  return null;
}

/**
 * ADMIN DASHBOARD - BLOCKCHAIN INTEGRATED
 */
/**
 * ADMIN LOGIN PAGE
 */
exports.loginPage = (req, res) => {
  res.render("admin/login", { error: null });
};

/**
 * ADMIN LOGIN HANDLER
 */
exports.login = (req, res) => {
  const { username, password } = req.body;
  
  // Simple demo credentials (for development)
  if (username === "admin" && password === "password") {
    const adminAddress = getAdminAddress();
    req.session.admin = adminAddress; // Store wallet address for blockchain transactions
    req.session.adminInfo = {
      username: "admin",
      role: "administrator",
      loginTime: new Date(),
    };
    return res.redirect("/admin/dashboard");
  }
  
  res.render("admin/login", { error: "Invalid credentials" });
};

/**
 * ADMIN LOGOUT
 */
exports.logout = (req, res) => {
  req.session.destroy(() => res.redirect("/"));
};

exports.dashboard = async (req, res) => {
  try {
    // Get blockchain data
    const patientCount = Number(await contract.methods.getPatientCount().call());
    const doctorCount = Number(await contract.methods.getDoctorCount().call());

    // Get total medical records count
    let totalMedicalRecords = 0;
    const patients = [];

    for (let i = 0; i < patientCount; i++) {
      const p = await contract.methods.getPatientByIndex(i).call();
      if (p.exists) {
        const count = await contract.methods.getMedicalRecordCount(p.nikHash).call();
        totalMedicalRecords += Number(count);
        patients.push({
          nikHash: p.nikHash,
          name: p.name,
          recordCount: Number(count),
        });
      }
    }

    // Get doctors list
    const doctors = [];
    for (let i = 0; i < doctorCount; i++) {
      const d = await contract.methods.getDoctorByIndex(i).call();
      if (d.exists) {
        doctors.push({
          doctorIdHash: d.doctorIdHash,
          name: d.name,
          specialization: d.specialization,
        });
      }
    }

    // Get data from blockchain for appointments, prescriptions, lab results
    const appointments = await blockchainData.getAllAppointments();
    const prescriptions = await blockchainData.getAllPrescriptions();
    const labResults = await blockchainData.getAllLabResults();

    res.render("admin/dashboard", {
      admin: req.session.adminInfo || { username: 'admin' },
      blockchainStats: {
        totalPatients: patientCount,
        totalDoctors: doctorCount,
        totalMedicalRecords: totalMedicalRecords,
      },
      recentPatients: patients.slice(0, 5),
      doctors: doctors,
      appointments: appointments,
      prescriptions: prescriptions,
      labResults: labResults,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.render("admin/dashboard", {
      admin: req.session.adminInfo || { username: 'admin' },
      blockchainStats: {
        totalPatients: 0,
        totalDoctors: 0,
        totalMedicalRecords: 0,
      },
      recentPatients: [],
      doctors: [],
      appointments: [],
      prescriptions: [],
      labResults: [],
      error: "Gagal memuat data blockchain: " + err.message,
    });
  }
};

/**
 * APPOINTMENTS MONITORING (FROM BLOCKCHAIN)
 */
exports.viewAppointments = async (req, res) => {
  try {
    const appointments = await blockchainData.getAllAppointments();
    appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.render("admin/appointments", {
      admin: req.session.adminInfo || { username: 'admin' },
      appointments: appointments,
    });
  } catch (err) {
    console.error("Error loading appointments:", err);
    res.render("admin/appointments", {
      admin: req.session.adminInfo || { username: 'admin' },
      appointments: [],
      error: "Gagal memuat data appointments dari blockchain"
    });
  }
};

/**
 * PRESCRIPTIONS MONITORING (FROM BLOCKCHAIN)
 */
exports.viewPrescriptions = async (req, res) => {
  try {
    const prescriptions = await blockchainData.getAllPrescriptions();
    prescriptions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.render("admin/prescriptions", {
      admin: req.session.adminInfo || { username: 'admin' },
      prescriptions: prescriptions,
    });
  } catch (err) {
    console.error("Error loading prescriptions:", err);
    res.render("admin/prescriptions", {
      admin: req.session.adminInfo || { username: 'admin' },
      prescriptions: [],
      error: "Gagal memuat data prescriptions dari blockchain"
    });
  }
};

/**
 * LAB RESULTS MONITORING (FROM BLOCKCHAIN)
 */
exports.viewLabResults = async (req, res) => {
  try {
    const labResults = await blockchainData.getAllLabResults();
    labResults.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.render("admin/lab-results", {
      admin: req.session.adminInfo || { username: 'admin' },
      labResults: labResults,
    });
  } catch (err) {
    console.error("Error loading lab results:", err);
    res.render("admin/lab-results", {
      admin: req.session.adminInfo || { username: 'admin' },
      labResults: [],
      error: "Gagal memuat data lab results dari blockchain"
    });
  }
};
