const contract = require("../config/contract");
const web3 = require("../config/web3");
const { encrypt, decrypt } = require("../utils/crypto");

// Mapping Kode Poli (Harus sama persis text-nya dengan dropdown di UI)
const poliCodes = {
  "Poli Umum": "01",
  "Poli VCT & PDP": "02",
  "Poli Gigi & Mulut": "03",
  "Poli Bedah Umum": "04",
  "Poli Bedah Orthopedi": "05",
  "Poli Penyakit Dalam": "06",
  "Poli Kebidanan & Kandungan": "07",
  "Poli Anak": "08",
  "Poli Saraf": "09",
  "Poli Urologi": "10",
  "Poli THT": "11",
  "Poli Mata": "12",
  "Poli Psikiatri": "13",
  "Poli Kulit & Kelamin": "14",
  "Poli Rehab Medik": "15",
  "Poli Jantung & Pembuluh Darah": "16",
};

function hash(data) {
  return web3.utils.keccak256(data);
}

/* ============ DOCTOR AUTHENTICATION ============ */

/**
 * DOCTOR LOGIN PAGE
 */
exports.loginPage = (req, res) => {
  res.render("doctors/doctor-login", { error: null });
};

/**
 * DOCTOR LOGIN PROCESS
 */
exports.login = async (req, res) => {
  try {
    const { doctorId, password } = req.body;

    if (!doctorId || !password) {
      return res.render("doctors/doctor-login", {
        error: "Doctor ID dan Password harus diisi",
      });
    }

    // Hash doctor ID
    const doctorIdHash = web3.utils.keccak256(doctorId);

    // Get doctor from blockchain
    const doctor = await contract.methods.getDoctorById(doctorIdHash).call();

    if (!doctor.exists) {
      return res.render("doctors/doctor-login", {
        error: "Doctor ID tidak terdaftar",
      });
    }

    // Hash password untuk verifikasi
    const passwordHash = web3.utils.keccak256(password);

    // Verify password
    const isValid = await contract.methods
      .verifyDoctorPassword(doctorIdHash, passwordHash)
      .call();

    if (!isValid) {
      return res.render("doctors/doctor-login", {
        error: "Password salah",
      });
    }

    // Set session
    req.session.doctor = {
      doctorId: doctor.doctorId,
      doctorIdHash: doctor.doctorIdHash,
      name: doctor.name,
      specialization: doctor.specialization,
    };

    res.redirect("/doctor/dashboard");
  } catch (err) {
    console.error(err);
    res.render("doctors/doctor-login", { error: "Gagal login. Coba lagi." });
  }
};

/**
 * DOCTOR LOGOUT
 */
exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect("/doctor/login");
};

/**
 * DOCTOR DASHBOARD
 */
exports.dashboard = async (req, res) => {
  try {
    const doctorIdHash = req.session.doctor.doctorIdHash;

    // Get total records created by this doctor
    const recordCount = Number(await contract.methods
      .getDoctorRecordCount(doctorIdHash)
      .call());

    // Get total patients
    const patientCount = Number(await contract.methods.getPatientCount().call());

    // Get total doctors
    const doctorCount = Number(await contract.methods.getDoctorCount().call());

    // Get recent records created by this doctor
    const recentRecords = [];
    const totalPatients = patientCount;

    for (let i = 0; i < totalPatients && recentRecords.length < 5; i++) {
      const patient = await contract.methods.getPatientByIndex(i).call();

      if (!patient.exists) continue;

      const medicalRecordCount = Number(await contract.methods
        .getMedicalRecordCount(patient.nikHash)
        .call());

      for (let j = 0; j < medicalRecordCount; j++) {
        const record = await contract.methods
          .getMedicalRecord(patient.nikHash, j)
          .call();

        if (record.doctorIdHash === doctorIdHash) {
          recentRecords.push({
            patientName: patient.name,
            nikHash: patient.nikHash,
            timestamp: Number(record.timestamp),
            data: decrypt(record.encryptedData),
          });
        }
      }
    }

    // Sort by timestamp (newest first) and get last 5
    recentRecords.sort((a, b) => b.timestamp - a.timestamp);
    const lastRecords = recentRecords.slice(0, 5);

    const successMessage = req.session.successMessage;
    delete req.session.successMessage;

    res.render("doctors/doctor-dashboard", {
      doctor: req.session.doctor,
      recordCount: Number(recordCount),
      patientCount: Number(patientCount),
      doctorCount: Number(doctorCount),
      recentRecords: lastRecords,
      successMessage,
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load dashboard");
  }
};

/**
 * DOCTOR VIEW PATIENTS LIST
 */
exports.patients = async (req, res) => {
  try {
    const doctorIdHash = req.session.doctor.doctorIdHash;

    // Get all patients
    const patientCount = Number(await contract.methods.getPatientCount().call());

    const patients = [];
    const assignedPatients = new Set();

    // Find all patients this doctor has treated
    for (let i = 0; i < patientCount; i++) {
      const patient = await contract.methods.getPatientByIndex(i).call();

      if (!patient.exists) continue;

      const medicalRecordCount = Number(await contract.methods
        .getMedicalRecordCount(patient.nikHash)
        .call());

      // Check if doctor has record for this patient
      for (let j = 0; j < medicalRecordCount; j++) {
        const record = await contract.methods
          .getMedicalRecord(patient.nikHash, j)
          .call();

        if (
          record.doctorIdHash === doctorIdHash &&
          !assignedPatients.has(patient.nikHash)
        ) {
          assignedPatients.add(patient.nikHash);
          patients.push({
            nikHash: patient.nikHash,
            name: patient.name,
            registeredAt: Number(patient.registeredAt),
          });
          break;
        }
      }
    }

    res.render("doctors/doctor-patients", {
      doctor: req.session.doctor,
      patients,
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load pasien");
  }
};

/**
 * DOCTOR VIEW PATIENT DETAILS & MEDICAL HISTORY
 */
exports.patientDetail = async (req, res) => {
  try {
    const { nikHash } = req.params;

    // Find patient by nikHash
    let foundPatient = null;
    const patientCount = Number(await contract.methods.getPatientCount().call());

    for (let i = 0; i < patientCount; i++) {
      const p = await contract.methods.getPatientByIndex(i).call();
      if (p.nikHash === nikHash && p.exists) {
        foundPatient = {
          nikHash: p.nikHash,
          name: p.name,
          addressHash: p.addressHash,
          registeredAt: Number(p.registeredAt), // Convert BigInt to Number
          exists: p.exists
        };
        break;
      }
    }

    if (!foundPatient) {
      return res.send("Pasien tidak ditemukan");
    }

    // Get all medical records for this patient
    const medicalRecordCount = Number(await contract.methods
      .getMedicalRecordCount(nikHash)
      .call());

    const records = [];

    for (let i = 0; i < medicalRecordCount; i++) {
      const r = await contract.methods.getMedicalRecord(nikHash, i).call();
      const decryptedData = decrypt(r.encryptedData);
      
      // Parse JSON for better display
      let parsedData;
      try {
        parsedData = JSON.parse(decryptedData);
      } catch (e) {
        parsedData = { raw: decryptedData };
      }

      records.push({
        index: i,
        patientNikHash: r.patientNikHash,
        doctorIdHash: r.doctorIdHash,
        timestamp: Number(r.timestamp),
        decryptedData: decryptedData,
        parsedData: parsedData, // Add parsed object
      });
    }

    res.render("doctors/doctor-patient-detail", {
      doctor: req.session.doctor,
      patient: foundPatient,
      records,
      nikHash,
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load detail pasien");
  }
};

/**
 * DOCTOR ADD MEDICAL RECORD PAGE
 */
exports.addRecordPage = async (req, res) => {
  try {
    // Get all patients
    const patientCount = Number(await contract.methods.getPatientCount().call());

    const patients = [];

    for (let i = 0; i < patientCount; i++) {
      const p = await contract.methods.getPatientByIndex(i).call();

      if (p.exists) {
        patients.push({
          nikHash: p.nikHash,
          name: p.name,
        });
      }
    }

    res.render("doctors/doctor-add-record", {
      doctor: req.session.doctor,
      patients,
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load form");
  }
};

/**
 * DOCTOR ADD MEDICAL RECORD (SUBMIT)
 */
exports.addRecord = async (req, res) => {
  try {
    const { patientHash, diagnosis, prescription, notes } = req.body;
    const doctorIdHash = req.session.doctor.doctorIdHash;

    if (!patientHash || !diagnosis || !prescription || !notes) {
      return res.send("Semua field harus diisi");
    }

    // Combine medical data
    const medicalData = JSON.stringify({
      diagnosis,
      prescription,
      notes,
      doctorId: req.session.doctor.doctorId,
      createdAt: new Date().toISOString(),
    });

    // Encrypt data
    const encrypted = encrypt(medicalData);

    // Compute hash
    const dataHash = web3.utils.keccak256(medicalData);

    // Get accounts
    const accounts = await web3.eth.getAccounts();
    const fromAccount = accounts[0];

    // Call smart contract with higher gas limit
    await contract.methods
      .addMedicalRecord(patientHash, doctorIdHash, encrypted, dataHash)
      .send({ 
        from: fromAccount, 
        gas: 3000000,  // Increased from 300000 to 3000000
        gasPrice: await web3.eth.getGasPrice()
      });

    // Set success message
    req.session.successMessage = "Rekam medis berhasil ditambahkan ke blockchain!";

    res.redirect("/doctor/dashboard");
  } catch (err) {
    console.error(err);
    res.send("Gagal tambah rekam medis: " + err.message);
  }
};

/**
 * DOCTOR VIEW OWN PROFILE
 */
exports.profile = async (req, res) => {
  try {
    const doctorIdHash = req.session.doctor.doctorIdHash;

    // Get doctor info
    const doctor = await contract.methods.getDoctorById(doctorIdHash).call();

    // Get record count
    const recordCount = await contract.methods
      .getDoctorRecordCount(doctorIdHash)
      .call();

    res.render("doctors/doctor-profile", {
      doctor: req.session.doctor,
      recordCount: Number(recordCount),
      registeredAt: Number(doctor.registeredAt),
    });
  } catch (err) {
    console.error(err);
    res.send("Gagal load profile");
  }
};

/* ============ ADMIN DOCTOR MANAGEMENT (Keep existing) ============ */

/**
 * LIST DOKTER
 */
exports.index = async (req, res) => {
  try {
    const count = Number(await contract.methods.getDoctorCount().call());
    const doctors = [];

    for (let i = 0; i < count; i++) {
      const d = await contract.methods.getDoctorByIndex(i).call();

      if (d.exists) {
        doctors.push({
          doctorIdHash: d.doctorIdHash,
          doctorId: d.doctorId,
          name: d.name,
          specialization: d.specialization,
        });
      }
    }

    res.render("doctors/index", { doctors });
  } catch (err) {
    console.error(err);
    res.send("Gagal ambil data dokter");
  }
};

/**
 * ADD PAGE
 */
exports.addPage = (req, res) => {
  res.render("doctors/add");
};

/**
 * STORE DOKTER (AUTO ID GENERATOR)
 */
exports.store = async (req, res) => {
  try {
    // Kita cuma ambil name & specialization, ID-nya kita bikin sendiri
    const { name, specialization } = req.body;
    const adminAccount = req.session.admin;

    console.log(`🤖 Generating ID for: ${name} (${specialization})...`);

    // 1. Hitung urutan dokter di poli tersebut
    const totalDoctors = Number(await contract.methods.getDoctorCount().call());
    let poliCount = 0;

    // Loop semua dokter utk hitung yang punya spesialisasi sama
    // (Note: Idealnya smart contract punya counter per poli, tapi cara ini oke buat skala kecil)
    for (let i = 0; i < totalDoctors; i++) {
      const doc = await contract.methods.getDoctorByIndex(i).call();
      if (doc.specialization === specialization) {
        poliCount++;
      }
    }

    // 2. Generate ID Format: DOC-[KODE]-[URUTAN]
    const code = poliCodes[specialization] || "99"; // 99 default kalo ga ketemu
    const sequence = (poliCount + 1).toString().padStart(3, "0"); // jadi 001, 002
    const autoDoctorId = `DOC-${code}-${sequence}`;

    console.log(`✅ ID Generated: ${autoDoctorId}`);

    // 3. Estimasi Gas (Safety buat Web3 v4)
    const gasEstimate = await contract.methods
      .registerDoctor(autoDoctorId, name, specialization)
      .estimateGas({ from: adminAccount });

    // Konversi BigInt ke String Integer + Buffer 20%
    const gasLimit = Math.floor(Number(gasEstimate) * 1.2).toString();

    // 4. Eksekusi Transaksi
    await contract.methods
      .registerDoctor(autoDoctorId, name, specialization)
      .send({
        from: adminAccount,
        gas: gasLimit,
      });

    console.log("🎉 Dokter berhasil ditambahkan ke Blockchain");
    res.redirect("/admin/doctors");
  } catch (err) {
    console.error("❌ Error Add Doctor:", err);
    // Tampilkan error di browser biar tau kenapa
    res.status(500).send("Gagal tambah dokter: " + (err.message || err));
  }
};

/**
 * DETAIL DOKTER
 */
exports.show = async (req, res) => {
  try {
    const { doctorIdHash } = req.params;
    const d = await contract.methods.doctors(doctorIdHash).call();

    if (!d.exists) return res.send("Dokter tidak ditemukan");

    res.render("doctors/show", { doctor: d });
  } catch (err) {
    console.error(err);
    res.send("Gagal ambil detail dokter");
  }
};

/**
 * EDIT PAGE
 */
exports.editPage = async (req, res) => {
  try {
    const { doctorIdHash } = req.params;
    const d = await contract.methods.doctors(doctorIdHash).call();

    res.render("doctors/edit", { doctor: d });
  } catch (err) {
    console.error(err);
    res.send("Gagal load edit dokter");
  }
};

/**
 * UPDATE DOKTER
 */
exports.update = async (req, res) => {
  try {
    const { doctorIdHash } = req.params;
    const { name, specialization } = req.body;

    // Estimasi gas dulu
    const gasEstimate = await contract.methods
      .updateDoctor(doctorIdHash, name, specialization)
      .estimateGas({ from: req.session.admin });

    const gasLimit = Math.floor(Number(gasEstimate) * 1.2).toString();

    await contract.methods
      .updateDoctor(doctorIdHash, name, specialization)
      .send({
        from: req.session.admin,
        gas: gasLimit,
      });

    res.redirect("/admin/doctors");
  } catch (err) {
    console.error(err);
    res.send("Gagal update dokter");
  }
};

/**
 * DELETE DOKTER
 */
exports.destroy = async (req, res) => {
  try {
    const { doctorIdHash } = req.params;

    const gasEstimate = await contract.methods
      .deleteDoctor(doctorIdHash)
      .estimateGas({ from: req.session.admin });

    const gasLimit = Math.floor(Number(gasEstimate) * 1.2).toString();

    await contract.methods.deleteDoctor(doctorIdHash).send({
      from: req.session.admin,
      gas: gasLimit,
    });

    res.redirect("/admin/doctors");
  } catch (err) {
    console.error(err);
    res.send("Gagal hapus dokter");
  }
};
