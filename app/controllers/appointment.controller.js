// app/controllers/appointment.controller.js
// Controller untuk appointments pasien dengan integrasi blockchain

const contract = require("../config/contract");
const blockchainData = require("../services/blockchain-data.service");

/**
 * Get patient's appointments from blockchain
 */
exports.myAppointments = async (req, res) => {
  try {
    const patient = req.session.patient;
    
    // Get appointments from blockchain
    const appointments = await blockchainData.getPatientAppointments(patient.nikHash);
    
    // Sort by createdAt descending
    appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.render("patient/appointments", {
      patient,
      appointments
    });
  } catch (error) {
    console.error(error);
    res.render("patient/appointments", {
      patient: req.session.patient,
      appointments: [],
      error: "Gagal mengambil jadwal appointments dari blockchain"
    });
  }
};

/**
 * Book appointment page - get available doctors
 */
exports.bookAppointmentPage = async (req, res) => {
  try {
    const patient = req.session.patient;
    
    // Get doctors from blockchain
    const doctorCount = Number(await contract.methods.getDoctorCount().call());
    const doctors = [];
    
    for (let i = 0; i < doctorCount; i++) {
      const doctor = await contract.methods.getDoctorByIndex(i).call();
      if (doctor.exists) {
        doctors.push({
          id: doctor.doctorIdHash,
          doctorId: doctor.doctorId,
          name: doctor.name,
          specialization: doctor.specialization
        });
      }
    }

    res.render("patient/book-appointment", {
      patient,
      doctors
    });
  } catch (error) {
    console.error(error);
    res.send("Gagal load form appointment");
  }
};

/**
 * Book new appointment - save to blockchain
 */
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, type, notes } = req.body;
    const patient = req.session.patient;

    if (!doctorId || !date || !time) {
      return res.send("Semua field harus diisi");
    }
    
    // Get doctor details from blockchain
    const doctorName = await blockchainData.getDoctorName(doctorId);

    // Create appointment data
    const appointmentData = {
      patientName: patient.name,
      doctorName: doctorName,
      doctorId: doctorId,
      date,
      time,
      type: type || 'Check-up',
      notes: notes || '',
      reason: notes || '',
      location: 'TBA'
    };

    // Store to blockchain
    await blockchainData.createAppointment(patient.nikHash, doctorId, appointmentData);

    req.session.successMessage = "Appointment berhasil dibuat dan disimpan ke blockchain!";
    res.redirect("/patient/appointments");
  } catch (error) {
    console.error(error);
    res.send("Gagal membuat appointment: " + error.message);
  }
};
