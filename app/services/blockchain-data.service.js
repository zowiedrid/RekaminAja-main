// app/services/blockchain-data.service.js
// Service untuk mengelola data Appointments, Prescriptions, Lab Results di blockchain

const contract = require("../config/contract");
const web3 = require("../config/web3");

// Send transaction helper using Ganache account with funds
async function sendTransaction(method) {
  // Get first Ganache account which has funds
  const accounts = await web3.eth.getAccounts();
  const fromAccount = accounts[0];
  
  if (!fromAccount) throw new Error("No accounts available");
  
  const gas = await method.estimateGas({ from: fromAccount });
  const gasPrice = await web3.eth.getGasPrice();
  
  // Convert BigInt to Number for calculation
  const gasNumber = Number(gas);
  
  // Use send() method directly instead of signing transaction
  return method.send({
    from: fromAccount,
    gas: Math.floor(gasNumber * 1.2),
    gasPrice: gasPrice.toString(),
  });
}

/* ========== APPOINTMENTS ========== */

/**
 * Create appointment on blockchain
 */
exports.createAppointment = async (patientNikHash, doctorIdHash, appointmentData) => {
  const jsonData = JSON.stringify(appointmentData);
  const method = contract.methods.createAppointment(patientNikHash, doctorIdHash, jsonData);
  return sendTransaction(method);
};

/**
 * Get all appointments for a patient from blockchain
 */
exports.getPatientAppointments = async (patientNikHash) => {
  const count = Number(await contract.methods.getPatientAppointmentCount(patientNikHash).call());
  const appointments = [];
  
  for (let i = 0; i < count; i++) {
    const apt = await contract.methods.getPatientAppointment(patientNikHash, i).call();
    const data = JSON.parse(apt.data);
    appointments.push({
      id: apt.id.toString(),
      patientNikHash: apt.patientNikHash,
      doctorIdHash: apt.doctorIdHash,
      ...data,
      status: getAppointmentStatus(Number(apt.status)),
      createdAt: new Date(Number(apt.createdAt) * 1000)
    });
  }
  
  return appointments;
};

/**
 * Get all appointments for a doctor from blockchain
 */
exports.getDoctorAppointments = async (doctorIdHash) => {
  const count = Number(await contract.methods.getDoctorAppointmentCount(doctorIdHash).call());
  const appointments = [];
  
  for (let i = 0; i < count; i++) {
    const apt = await contract.methods.getDoctorAppointment(doctorIdHash, i).call();
    const data = JSON.parse(apt.data);
    appointments.push({
      id: apt.id.toString(),
      patientNikHash: apt.patientNikHash,
      doctorIdHash: apt.doctorIdHash,
      ...data,
      status: getAppointmentStatus(Number(apt.status)),
      createdAt: new Date(Number(apt.createdAt) * 1000)
    });
  }
  
  return appointments;
};

/**
 * Get all appointments from blockchain (for admin)
 */
exports.getAllAppointments = async () => {
  const count = Number(await contract.methods.getAllAppointmentCount().call());
  const appointments = [];
  
  for (let i = 0; i < count; i++) {
    const apt = await contract.methods.getAllAppointment(i).call();
    const data = JSON.parse(apt.data);
    appointments.push({
      id: apt.id.toString(),
      patientNikHash: apt.patientNikHash,
      doctorIdHash: apt.doctorIdHash,
      ...data,
      status: getAppointmentStatus(Number(apt.status)),
      createdAt: new Date(Number(apt.createdAt) * 1000)
    });
  }
  
  return appointments;
};

function getAppointmentStatus(status) {
  switch (status) {
    case 0: return "scheduled";
    case 1: return "completed";
    case 2: return "cancelled";
    default: return "scheduled";
  }
}

/* ========== PRESCRIPTIONS ========== */

/**
 * Create prescription on blockchain
 */
exports.createPrescription = async (patientNikHash, doctorIdHash, prescriptionData) => {
  const jsonData = JSON.stringify(prescriptionData);
  const method = contract.methods.createPrescription(patientNikHash, doctorIdHash, jsonData);
  return sendTransaction(method);
};

/**
 * Get all prescriptions for a patient from blockchain
 */
exports.getPatientPrescriptions = async (patientNikHash) => {
  const count = Number(await contract.methods.getPatientPrescriptionCount(patientNikHash).call());
  const prescriptions = [];
  
  for (let i = 0; i < count; i++) {
    const rx = await contract.methods.getPatientPrescription(patientNikHash, i).call();
    const data = JSON.parse(rx.data);
    prescriptions.push({
      id: rx.id.toString(),
      patientNikHash: rx.patientNikHash,
      doctorIdHash: rx.doctorIdHash,
      ...data,
      status: getPrescriptionStatus(Number(rx.status)),
      createdAt: new Date(Number(rx.createdAt) * 1000)
    });
  }
  
  return prescriptions;
};

/**
 * Get all prescriptions for a doctor from blockchain
 */
exports.getDoctorPrescriptions = async (doctorIdHash) => {
  const count = Number(await contract.methods.getDoctorPrescriptionCount(doctorIdHash).call());
  const prescriptions = [];
  
  for (let i = 0; i < count; i++) {
    const rx = await contract.methods.getDoctorPrescription(doctorIdHash, i).call();
    const data = JSON.parse(rx.data);
    prescriptions.push({
      id: rx.id.toString(),
      patientNikHash: rx.patientNikHash,
      doctorIdHash: rx.doctorIdHash,
      ...data,
      status: getPrescriptionStatus(Number(rx.status)),
      createdAt: new Date(Number(rx.createdAt) * 1000)
    });
  }
  
  return prescriptions;
};

/**
 * Get all prescriptions from blockchain (for admin)
 */
exports.getAllPrescriptions = async () => {
  const count = Number(await contract.methods.getAllPrescriptionCount().call());
  const prescriptions = [];
  
  for (let i = 0; i < count; i++) {
    const rx = await contract.methods.getAllPrescription(i).call();
    const data = JSON.parse(rx.data);
    prescriptions.push({
      id: rx.id.toString(),
      patientNikHash: rx.patientNikHash,
      doctorIdHash: rx.doctorIdHash,
      ...data,
      status: getPrescriptionStatus(Number(rx.status)),
      createdAt: new Date(Number(rx.createdAt) * 1000)
    });
  }
  
  return prescriptions;
};

function getPrescriptionStatus(status) {
  switch (status) {
    case 0: return "active";
    case 1: return "completed";
    case 2: return "expired";
    default: return "active";
  }
}

/* ========== LAB RESULTS ========== */

/**
 * Create lab result on blockchain
 */
exports.createLabResult = async (patientNikHash, doctorIdHash, labData, status = 1) => {
  const jsonData = JSON.stringify(labData);
  const method = contract.methods.createLabResult(patientNikHash, doctorIdHash, jsonData, status);
  return sendTransaction(method);
};

/**
 * Get all lab results for a patient from blockchain
 */
exports.getPatientLabResults = async (patientNikHash) => {
  const count = Number(await contract.methods.getPatientLabResultCount(patientNikHash).call());
  const labResults = [];
  
  for (let i = 0; i < count; i++) {
    const lab = await contract.methods.getPatientLabResult(patientNikHash, i).call();
    const data = JSON.parse(lab.data);
    labResults.push({
      id: lab.id.toString(),
      patientNikHash: lab.patientNikHash,
      doctorIdHash: lab.doctorIdHash,
      ...data,
      status: getLabResultStatus(Number(lab.status)),
      createdAt: new Date(Number(lab.createdAt) * 1000)
    });
  }
  
  return labResults;
};

/**
 * Get all lab results for a doctor from blockchain
 */
exports.getDoctorLabResults = async (doctorIdHash) => {
  const count = Number(await contract.methods.getDoctorLabResultCount(doctorIdHash).call());
  const labResults = [];
  
  for (let i = 0; i < count; i++) {
    const lab = await contract.methods.getDoctorLabResult(doctorIdHash, i).call();
    const data = JSON.parse(lab.data);
    labResults.push({
      id: lab.id.toString(),
      patientNikHash: lab.patientNikHash,
      doctorIdHash: lab.doctorIdHash,
      ...data,
      status: getLabResultStatus(Number(lab.status)),
      createdAt: new Date(Number(lab.createdAt) * 1000)
    });
  }
  
  return labResults;
};

/**
 * Get all lab results from blockchain (for admin)
 */
exports.getAllLabResults = async () => {
  const count = Number(await contract.methods.getAllLabResultCount().call());
  const labResults = [];
  
  for (let i = 0; i < count; i++) {
    const lab = await contract.methods.getAllLabResult(i).call();
    const data = JSON.parse(lab.data);
    labResults.push({
      id: lab.id.toString(),
      patientNikHash: lab.patientNikHash,
      doctorIdHash: lab.doctorIdHash,
      ...data,
      status: getLabResultStatus(Number(lab.status)),
      createdAt: new Date(Number(lab.createdAt) * 1000)
    });
  }
  
  return labResults;
};

function getLabResultStatus(status) {
  switch (status) {
    case 0: return "pending";
    case 1: return "normal";
    case 2: return "abnormal";
    case 3: return "critical";
    default: return "completed";
  }
}

/* ========== HELPER FUNCTIONS ========== */

/**
 * Get patient name by nikHash
 */
exports.getPatientName = async (patientNikHash) => {
  const patientCount = Number(await contract.methods.getPatientCount().call());
  for (let i = 0; i < patientCount; i++) {
    const p = await contract.methods.getPatientByIndex(i).call();
    if (p.nikHash === patientNikHash && p.exists) {
      return p.name;
    }
  }
  return 'Unknown Patient';
};

/**
 * Get doctor name by doctorIdHash
 */
exports.getDoctorName = async (doctorIdHash) => {
  const doctorCount = Number(await contract.methods.getDoctorCount().call());
  for (let i = 0; i < doctorCount; i++) {
    const d = await contract.methods.getDoctorByIndex(i).call();
    if (d.doctorIdHash === doctorIdHash && d.exists) {
      return d.name;
    }
  }
  return 'Unknown Doctor';
};

/* ========== UPDATE STATUS FUNCTIONS ========== */

/**
 * Update appointment status (0=scheduled, 1=completed, 2=cancelled)
 */
exports.updateAppointmentStatus = async (patientNikHash, doctorIdHash, appointmentId, newStatus) => {
  const method = contract.methods.updateAppointmentStatus(patientNikHash, doctorIdHash, appointmentId, newStatus);
  return sendTransaction(method);
};

/**
 * Update prescription status (0=active, 1=completed, 2=expired)
 */
exports.updatePrescriptionStatus = async (patientNikHash, doctorIdHash, prescriptionId, newStatus) => {
  const method = contract.methods.updatePrescriptionStatus(patientNikHash, doctorIdHash, prescriptionId, newStatus);
  return sendTransaction(method);
};

/**
 * Update lab result status (0=pending, 1=normal, 2=abnormal, 3=critical)
 */
exports.updateLabResultStatus = async (patientNikHash, doctorIdHash, labResultId, newStatus) => {
  const method = contract.methods.updateLabResultStatus(patientNikHash, doctorIdHash, labResultId, newStatus);
  return sendTransaction(method);
};
