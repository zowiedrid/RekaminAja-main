// app/seed/seed.js
// Seeder lengkap untuk data Medical Record System
// Jalankan: cd app/seed && node seed.js

require("dotenv").config({ path: "../.env" });
const contract = require("../config/contract");
const web3 = require("../config/web3");
const { encrypt } = require("../utils/crypto");

// ============================================
// SAMPLE DATA
// ============================================

const DOCTORS = [
  { id: "DOC-01-001", name: "Dr. Ahmad Wijaya", specialization: "Dokter Umum", password: "password123" },
  { id: "DOC-02-001", name: "Dr. Siti Rahayu", specialization: "Kardiologi", password: "password123" },
  { id: "DOC-03-001", name: "Dr. Budi Santoso", specialization: "Neurologi", password: "password123" },
  { id: "DOC-04-001", name: "Dr. Dewi Lestari", specialization: "Pediatri", password: "password123" },
  { id: "DOC-05-001", name: "Dr. Eko Prasetyo", specialization: "Ortopedi", password: "password123" },
];

const PATIENTS = [
  { nik: "1234567890123456", name: "John Doe", address: "Jl. Merdeka No. 10, Jakarta" },
  { nik: "2345678901234567", name: "Maria Santos", address: "Jl. Sudirman No. 25, Bandung" },
  { nik: "3456789012345678", name: "Ahmad Fauzi", address: "Jl. Gatot Subroto No. 15, Surabaya" },
  { nik: "4567890123456789", name: "Siti Aisyah", address: "Jl. Diponegoro No. 30, Yogyakarta" },
  { nik: "5678901234567890", name: "Budi Hartono", address: "Jl. Ahmad Yani No. 45, Semarang" },
];

async function seed() {
  try {
    // Use unlocked Ganache account
    const accounts = await web3.eth.getAccounts();
    if (accounts.length === 0) {
      throw new Error("No accounts found in Ganache");
    }
    const account = accounts[0];
    console.log("Using Ganache account:", account);

    // Helper function to send transaction
    async function sendTx(method) {
      const gas = await method.estimateGas({ from: account });
      return method.send({ from: account, gas: Math.floor(Number(gas) * 1.2) });
    }

    console.log("\n🏥 Seeding Medical Record System...\n");
    console.log("=".repeat(50));

    // ============================================
    // SEED DOCTORS
    // ============================================
    console.log("\n👨‍⚕️ Seeding Doctors...");
    const doctorCount = Number(await contract.methods.getDoctorCount().call());

    if (doctorCount === 0) {
      for (const doc of DOCTORS) {
        const passwordHash = web3.utils.keccak256(doc.password);
        await sendTx(contract.methods.registerDoctor(doc.id, doc.name, doc.specialization, passwordHash));
        console.log(`  ✅ ${doc.name} (${doc.id})`);
      }
    } else {
      console.log(`  ⏭️  Skipped: ${doctorCount} doctors already exist`);
    }

    // ============================================
    // SEED PATIENTS
    // ============================================
    console.log("\n🧑 Seeding Patients...");
    const patientCount = Number(await contract.methods.getPatientCount().call());

    if (patientCount === 0) {
      for (const patient of PATIENTS) {
        const nikHash = web3.utils.keccak256(patient.nik);
        const addressHash = web3.utils.keccak256(patient.address);
        await sendTx(contract.methods.registerPatient(nikHash, patient.name, addressHash));
        console.log(`  ✅ ${patient.name} (NIK: ${patient.nik})`);
      }
    } else {
      console.log(`  ⏭️  Skipped: ${patientCount} patients already exist`);
    }

    // ============================================
    // GET DATA FOR RELATED RECORDS
    // ============================================
    const pCount = Number(await contract.methods.getPatientCount().call());
    const dCount = Number(await contract.methods.getDoctorCount().call());

    const patients = [];
    for (let i = 0; i < pCount; i++) {
      const p = await contract.methods.getPatientByIndex(i).call();
      if (p.exists) patients.push({ nikHash: p.nikHash, name: p.name });
    }

    const doctors = [];
    for (let i = 0; i < dCount; i++) {
      const d = await contract.methods.getDoctorByIndex(i).call();
      if (d.exists) doctors.push({ doctorIdHash: d.doctorIdHash, name: d.name, specialization: d.specialization });
    }

    if (patients.length === 0 || doctors.length === 0) {
      console.log("\n⚠️  Error: No patients or doctors found after seeding");
      process.exit(1);
    }

    // ============================================
    // SEED MEDICAL RECORDS
    // ============================================
    console.log("\n📋 Seeding Medical Records...");
    const medicalRecordsData = [
      { patientIdx: 0, doctorIdx: 0, diagnosis: "Flu dan Demam", treatment: "Paracetamol 3x500mg, Istirahat", notes: "Pasien demam 38°C, gejala flu ringan" },
      { patientIdx: 1, doctorIdx: 1, diagnosis: "Hipertensi Ringan", treatment: "Amlodipine 1x5mg, Diet rendah garam", notes: "Tekanan darah 150/95" },
      { patientIdx: 2, doctorIdx: 2, diagnosis: "Migrain", treatment: "Sumatriptan 50mg, Hindari pemicu", notes: "Migrain kronis, frekuensi 2x/minggu" },
      { patientIdx: 3, doctorIdx: 0, diagnosis: "Gastritis", treatment: "Omeprazole 2x20mg, Antasida", notes: "Nyeri ulu hati, riwayat GERD" },
      { patientIdx: 4, doctorIdx: 3, diagnosis: "ISPA", treatment: "Amoxicillin 3x500mg, Sirup obat batuk", notes: "Batuk berdahak 5 hari" },
    ];

    for (const record of medicalRecordsData) {
      const pIdx = record.patientIdx % patients.length;
      const dIdx = record.doctorIdx % doctors.length;
      
      const patientNikHash = patients[pIdx].nikHash;
      const doctorIdHash = doctors[dIdx].doctorIdHash;
      const existingRecords = await contract.methods.getMedicalRecordCount(patientNikHash).call();
      
      if (Number(existingRecords) === 0) {
        const dataToEncrypt = JSON.stringify({
          diagnosis: record.diagnosis,
          treatment: record.treatment,
          notes: record.notes,
          date: new Date().toISOString().split('T')[0]
        });
        const encryptedData = encrypt(dataToEncrypt);
        const dataHash = web3.utils.keccak256(dataToEncrypt);
        
        await sendTx(contract.methods.addMedicalRecord(patientNikHash, doctorIdHash, encryptedData, dataHash));
        console.log(`  ✅ ${patients[pIdx].name} - ${record.diagnosis}`);
      }
    }

    // ============================================
    // SEED APPOINTMENTS
    // ============================================
    console.log("\n📅 Seeding Appointments...");
    const appointmentCount = Number(await contract.methods.getAllAppointmentCount().call());

    if (appointmentCount === 0) {
      const appointmentsData = [
        { patientIdx: 0, doctorIdx: 0, date: "2025-01-20", time: "09:00", type: "Konsultasi Umum", complaint: "Demam dan batuk", notes: "Pasien baru" },
        { patientIdx: 1, doctorIdx: 1, date: "2025-01-21", time: "10:30", type: "Pemeriksaan Jantung", complaint: "Nyeri dada", notes: "Perlu ECG" },
        { patientIdx: 2, doctorIdx: 2, date: "2025-01-22", time: "14:00", type: "Konsultasi Neurologi", complaint: "Sakit kepala kronis", notes: "Riwayat migrain" },
        { patientIdx: 3, doctorIdx: 3, date: "2025-01-23", time: "11:00", type: "Kontrol Anak", complaint: "Imunisasi rutin", notes: "Vaksin BCG" },
        { patientIdx: 4, doctorIdx: 4 % doctors.length, date: "2025-01-24", time: "08:30", type: "Pemeriksaan Tulang", complaint: "Nyeri lutut", notes: "Perlu X-ray" },
      ];

      for (const appt of appointmentsData) {
        const pIdx = appt.patientIdx % patients.length;
        const dIdx = appt.doctorIdx % doctors.length;
        
        const data = JSON.stringify({
          patientName: patients[pIdx].name,
          doctorName: doctors[dIdx].name,
          date: appt.date,
          time: appt.time,
          type: appt.type,
          complaint: appt.complaint,
          notes: appt.notes,
        });
        
        await sendTx(contract.methods.createAppointment(patients[pIdx].nikHash, doctors[dIdx].doctorIdHash, data));
        console.log(`  ✅ ${patients[pIdx].name} - ${appt.type}`);
      }
    } else {
      console.log(`  ⏭️  Skipped: ${appointmentCount} appointments already exist`);
    }

    // ============================================
    // SEED PRESCRIPTIONS
    // ============================================
    console.log("\n💊 Seeding Prescriptions...");
    const prescriptionCount = Number(await contract.methods.getAllPrescriptionCount().call());

    if (prescriptionCount === 0) {
      const prescriptionsData = [
        {
          patientIdx: 0, doctorIdx: 0,
          diagnosis: "Flu dan Demam",
          medications: [
            { name: "Paracetamol 500mg", dosage: "3x1 tablet", duration: "5 hari" },
            { name: "Vitamin C 500mg", dosage: "1x1 tablet", duration: "7 hari" },
          ],
          notes: "Minum setelah makan"
        },
        {
          patientIdx: 1, doctorIdx: 1,
          diagnosis: "Hipertensi",
          medications: [
            { name: "Amlodipine 5mg", dosage: "1x1 tablet pagi", duration: "30 hari" },
          ],
          notes: "Kurangi garam"
        },
        {
          patientIdx: 2, doctorIdx: 2,
          diagnosis: "Migrain",
          medications: [
            { name: "Sumatriptan 50mg", dosage: "1 tablet saat serangan", duration: "Sesuai kebutuhan" },
          ],
          notes: "Hindari cahaya terang"
        },
        {
          patientIdx: 3, doctorIdx: 0,
          diagnosis: "ISPA",
          medications: [
            { name: "Amoxicillin 500mg", dosage: "3x1 kapsul", duration: "7 hari" },
            { name: "OBH Combi", dosage: "3x1 sendok makan", duration: "5 hari" },
          ],
          notes: "Antibiotik harus dihabiskan"
        },
      ];

      for (const rx of prescriptionsData) {
        const pIdx = rx.patientIdx % patients.length;
        const dIdx = rx.doctorIdx % doctors.length;
        
        const data = JSON.stringify({
          patientName: patients[pIdx].name,
          doctorName: doctors[dIdx].name,
          date: new Date().toISOString().split('T')[0],
          diagnosis: rx.diagnosis,
          medications: rx.medications,
          notes: rx.notes,
        });
        
        await sendTx(contract.methods.createPrescription(patients[pIdx].nikHash, doctors[dIdx].doctorIdHash, data));
        console.log(`  ✅ ${patients[pIdx].name} - ${rx.diagnosis}`);
      }
    } else {
      console.log(`  ⏭️  Skipped: ${prescriptionCount} prescriptions already exist`);
    }

    // ============================================
    // SEED LAB RESULTS
    // ============================================
    console.log("\n🧪 Seeding Lab Results...");
    const labResultCount = Number(await contract.methods.getAllLabResultCount().call());

    if (labResultCount === 0) {
      const labResultsData = [
        {
          patientIdx: 0, doctorIdx: 0, status: 2,
          testType: "Darah Lengkap",
          results: [
            { parameter: "Hemoglobin", value: "14.5", unit: "g/dL", normalRange: "13.0-17.0", status: "Normal" },
            { parameter: "Leukosit", value: "11.200", unit: "/μL", normalRange: "4.000-10.000", status: "Tinggi" },
          ],
          notes: "Leukosit tinggi, indikasi infeksi"
        },
        {
          patientIdx: 1, doctorIdx: 1, status: 2,
          testType: "Profil Lipid",
          results: [
            { parameter: "Kolesterol Total", value: "245", unit: "mg/dL", normalRange: "<200", status: "Tinggi" },
            { parameter: "LDL", value: "165", unit: "mg/dL", normalRange: "<100", status: "Tinggi" },
          ],
          notes: "Perlu diet dan olahraga"
        },
        {
          patientIdx: 2, doctorIdx: 2, status: 2,
          testType: "Gula Darah",
          results: [
            { parameter: "Gula Darah Puasa", value: "98", unit: "mg/dL", normalRange: "70-100", status: "Normal" },
          ],
          notes: "Kadar gula normal"
        },
        {
          patientIdx: 3, doctorIdx: 3 % doctors.length, status: 1,
          testType: "Fungsi Hati",
          results: [
            { parameter: "SGOT", value: "28", unit: "U/L", normalRange: "10-40", status: "Normal" },
            { parameter: "SGPT", value: "32", unit: "U/L", normalRange: "10-40", status: "Normal" },
          ],
          notes: "Fungsi hati baik"
        },
      ];

      for (const lab of labResultsData) {
        const pIdx = lab.patientIdx % patients.length;
        const dIdx = lab.doctorIdx % doctors.length;
        
        const data = JSON.stringify({
          patientName: patients[pIdx].name,
          doctorName: doctors[dIdx].name,
          date: new Date().toISOString().split('T')[0],
          testType: lab.testType,
          results: lab.results,
          notes: lab.notes,
        });
        
        await sendTx(contract.methods.createLabResult(patients[pIdx].nikHash, doctors[dIdx].doctorIdHash, data, lab.status));
        console.log(`  ✅ ${patients[pIdx].name} - ${lab.testType}`);
      }
    } else {
      console.log(`  ⏭️  Skipped: ${labResultCount} lab results already exist`);
    }

    // ============================================
    // SUMMARY
    // ============================================
    console.log("\n" + "=".repeat(50));
    console.log("✨ SEEDING COMPLETED!");
    console.log("=".repeat(50));

    const finalPatientCount = Number(await contract.methods.getPatientCount().call());
    const finalDoctorCount = Number(await contract.methods.getDoctorCount().call());
    const finalAppointmentCount = Number(await contract.methods.getAllAppointmentCount().call());
    const finalPrescriptionCount = Number(await contract.methods.getAllPrescriptionCount().call());
    const finalLabResultCount = Number(await contract.methods.getAllLabResultCount().call());

    console.log(`\n📊 Database Summary:`);
    console.log(`   👨‍⚕️ Doctors: ${finalDoctorCount}`);
    console.log(`   🧑 Patients: ${finalPatientCount}`);
    console.log(`   📅 Appointments: ${finalAppointmentCount}`);
    console.log(`   💊 Prescriptions: ${finalPrescriptionCount}`);
    console.log(`   🧪 Lab Results: ${finalLabResultCount}`);

    console.log("\n📝 Login Credentials:");
    console.log("─".repeat(50));
    console.log("Admin Portal:   admin / password");
    console.log("─".repeat(50));
    console.log("Doctor Portal:");
    DOCTORS.forEach((d) => console.log(`  ${d.id} / ${d.password}`));
    console.log("─".repeat(50));
    console.log("Patient Portal:");
    PATIENTS.forEach((p) => console.log(`  ${p.nik} / password123`));
    console.log("─".repeat(50));

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Seeding failed:", error.message);
    console.error(error);
    process.exit(1);
  }
}

seed();
