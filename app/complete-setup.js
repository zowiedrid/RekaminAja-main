/**
 * Complete Setup Script for RekaminAja Blockchain
 * Run this after npm install: node complete-setup.js
 */

const { Web3 } = require("web3");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const web3 = new Web3(process.env.GANACHE_RPC || "http://127.0.0.1:7545");

const contractABI = require("../build/contracts/MedicalRecordSystem.json").abi;

// Use contract address from .env
let CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

console.log("\n🚀 RekaminAja - Complete Setup");
console.log("================================\n");

if (!CONTRACT_ADDRESS) {
  console.log("❌ No CONTRACT_ADDRESS in .env");
  process.exit(1);
}

console.log(`📍 Contract Address: ${CONTRACT_ADDRESS}`);
console.log(`📍 RPC: ${process.env.GANACHE_RPC}`);

// Initialize contract
const contract = new web3.eth.Contract(contractABI, CONTRACT_ADDRESS);

// Data to seed
const DOCTORS = [
  { id: "DOC-01-001", name: "Dr. Ahmad Syaiful", spec: "General Practitioner", pass: "password123" },
  { id: "DOC-01-002", name: "Dr. Siti Maulida", spec: "Pediatrician", pass: "password123" },
  { id: "DOC-01-003", name: "Dr. Rinto Harahap", spec: "Cardiologist", pass: "password123" },
  { id: "DOC-01-004", name: "Dr. Eka Putri", spec: "Dermatologist", pass: "password123" },
  { id: "DOC-01-005", name: "Dr. Budi Santoso", spec: "Orthopedic Surgeon", pass: "password123" },
];

const PATIENTS = [
  { nik: "12345678901234567", name: "John Doe" },
  { nik: "12345678901234568", name: "Jane Smith" },
  { nik: "12345678901234569", name: "Ahmad Hidayat" },
  { nik: "12345678901234570", name: "Nur Azizah" },
  { nik: "12345678901234571", name: "Budi Hartono" },
  { nik: "12345678901234572", name: "Siti Nurhaliza" },
  { nik: "12345678901234573", name: "Muhammad Reza" },
  { nik: "12345678901234574", name: "Fatimah Zahra" },
];

function keccak256(data) {
  return web3.utils.keccak256(web3.utils.utf8ToHex(data));
}

async function setup() {
  try {
    // Get admin account
    const accounts = await web3.eth.getAccounts();
    const adminAccount = accounts[0];

    console.log(`\n👤 Admin Account: ${adminAccount}`);

    // Check admin status
    const isAdmin = await contract.methods.isAdmin(adminAccount).call();
    console.log(`✓ Admin verified: ${isAdmin ? "YES" : "NO"}\n`);

    if (!isAdmin) {
      console.log("⚠️  This account is not the contract admin!");
      console.log("The first address used in truffle migrate must be used as admin.");
      process.exit(1);
    }

    // Get existing counts
    const existingDoctors = await contract.methods.getDoctorCount().call();
    const existingPatients = await contract.methods.getPatientCount().call();

    console.log(`Current state: ${existingDoctors} doctors, ${existingPatients} patients\n`);

    // Register doctors
    console.log("📝 Registering doctors...");
    for (const doc of DOCTORS) {
      const docHash = keccak256(doc.id);

      try {
        const existing = await contract.methods.doctors(docHash).call();
        if (existing.exists) {
          console.log(`  ⏭️  ${doc.name} (already registered)`);
          continue;
        }
      } catch (err) {
        // Doctor doesn't exist, proceed
      }

      try {
        await contract.methods
          .registerDoctor(doc.id, doc.name, doc.spec, keccak256(doc.pass))
          .send({ from: adminAccount, gas: 300000 });

        console.log(`  ✅ ${doc.name}`);
      } catch (err) {
        console.log(`  ❌ ${doc.name}: ${err.message.split("\n")[0]}`);
      }
    }

    // Register patients
    console.log("\n📝 Registering patients...");
    for (const pat of PATIENTS) {
      const patHash = keccak256(pat.nik);
      const addrHash = keccak256("Indonesia");

      try {
        const existing = await contract.methods.patients(patHash).call();
        if (existing.exists) {
          console.log(`  ⏭️  ${pat.name} (already registered)`);
          continue;
        }
      } catch (err) {
        // Patient doesn't exist, proceed
      }

      try {
        await contract.methods
          .registerPatient(patHash, pat.name, addrHash)
          .send({ from: adminAccount, gas: 300000 });

        console.log(`  ✅ ${pat.name}`);
      } catch (err) {
        console.log(`  ❌ ${pat.name}: ${err.message.split("\n")[0]}`);
      }
    }

    // Verify
    console.log("\n🔍 Verification:");
    const finalDoctors = await contract.methods.getDoctorCount().call();
    const finalPatients = await contract.methods.getPatientCount().call();

    console.log(`  Doctors: ${finalDoctors}`);
    console.log(`  Patients: ${finalPatients}`);

    // Update .env with correct contract address
    const envPath = path.join(__dirname, ".env");
    let envContent = fs.readFileSync(envPath, "utf8");

    if (!envContent.includes(`CONTRACT_ADDRESS=${CONTRACT_ADDRESS}`)) {
      envContent = envContent.replace(
        /CONTRACT_ADDRESS=.*/,
        `CONTRACT_ADDRESS=${CONTRACT_ADDRESS}`
      );
      fs.writeFileSync(envPath, envContent);
      console.log(`\n✓ Updated CONTRACT_ADDRESS in .env`);
    }

    console.log("\n✅ Blockchain setup complete!\n");
  } catch (err) {
    console.error("\n❌ Setup failed:", err.message);
    console.error(err);
    process.exit(1);
  }
}

setup();
