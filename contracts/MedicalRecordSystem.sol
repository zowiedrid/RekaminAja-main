// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MedicalRecordSystem {
    /* ========== ADMIN ========== */

    struct Admin {
        string username;
        address publicKey;
        uint256 registeredAt;
        bool exists;
    }

    mapping(address => Admin) public admins;

    modifier onlyAdmin() {
        require(admins[msg.sender].exists, "Not authorized admin");
        _;
    }

    constructor(string memory _username) {
        admins[msg.sender] = Admin(
            _username,
            msg.sender,
            block.timestamp,
            true
        );
    }

    function isAdmin(address account) external view returns (bool) {
        return admins[account].exists;
    }

    /* ========== DOCTOR ========== */

    struct Doctor {
        bytes32 doctorIdHash;
        string doctorId;
        string name;
        string specialization;
        bytes32 passwordHash;
        uint256 registeredAt;
        bool exists;
    }

    mapping(bytes32 => Doctor) public doctors;
    bytes32[] private doctorIndex;
    mapping(bytes32 => uint256) private doctorRecordCount;

    function registerDoctor(
        string calldata doctorId,
        string calldata name,
        string calldata specialization,
        bytes32 passwordHash
    ) external onlyAdmin {
        bytes32 hashId = keccak256(abi.encodePacked(doctorId));
        require(!doctors[hashId].exists, "Doctor exists");

        doctors[hashId] = Doctor(
            hashId,
            doctorId,
            name,
            specialization,
            passwordHash,
            block.timestamp,
            true
        );

        doctorIndex.push(hashId);
    }

    function updateDoctor(
        bytes32 doctorIdHash,
        string calldata name,
        string calldata specialization
    ) external onlyAdmin {
        require(doctors[doctorIdHash].exists, "Doctor not found");

        doctors[doctorIdHash].name = name;
        doctors[doctorIdHash].specialization = specialization;
    }

    function deleteDoctor(bytes32 doctorIdHash) external onlyAdmin {
        require(doctors[doctorIdHash].exists, "Doctor not found");
        doctors[doctorIdHash].exists = false;
    }

    function getDoctorCount() external view returns (uint256) {
        return doctorIndex.length;
    }

    function getDoctorByIndex(
        uint256 index
    ) external view returns (Doctor memory) {
        require(index < doctorIndex.length, "Index out of bounds");
        return doctors[doctorIndex[index]];
    }

    function getDoctorById(
        bytes32 doctorIdHash
    ) external view returns (Doctor memory) {
        require(doctors[doctorIdHash].exists, "Doctor not found");
        return doctors[doctorIdHash];
    }

    function verifyDoctorPassword(
        bytes32 doctorIdHash,
        bytes32 passwordHash
    ) external view returns (bool) {
        if (!doctors[doctorIdHash].exists) return false;
        return doctors[doctorIdHash].passwordHash == passwordHash;
    }

    function getDoctorRecordCount(bytes32 doctorIdHash) 
        external view returns (uint256) {
        return doctorRecordCount[doctorIdHash];
    }

    /* ========== PATIENT ========== */

    struct Patient {
        bytes32 nikHash;
        string name;
        bytes32 addressHash;
        uint256 registeredAt;
        bool exists;
    }

    mapping(bytes32 => Patient) public patients;
    bytes32[] private patientIndex;

    function registerPatient(
        bytes32 nikHash,
        string calldata name,
        bytes32 addressHash
    ) external onlyAdmin {
        require(!patients[nikHash].exists, "Patient exists");

        patients[nikHash] = Patient(
            nikHash,
            name,
            addressHash,
            block.timestamp,
            true
        );

        patientIndex.push(nikHash);
    }

    function updatePatient(
        bytes32 nikHash,
        string calldata name,
        bytes32 addressHash
    ) external onlyAdmin {
        require(patients[nikHash].exists, "Patient not found");

        patients[nikHash].name = name;
        patients[nikHash].addressHash = addressHash;
    }

    function deletePatient(bytes32 nikHash) external onlyAdmin {
        require(patients[nikHash].exists, "Patient not found");
        patients[nikHash].exists = false;
    }

    function getPatientCount() external view returns (uint256) {
        return patientIndex.length;
    }

    function getPatientByIndex(
        uint256 index
    ) external view returns (Patient memory) {
        require(index < patientIndex.length, "Index out of bounds");
        return patients[patientIndex[index]];
    }

    /* ========== MEDICAL RECORD (IMMUTABLE) ========== */

    struct MedicalRecord {
        bytes32 patientNikHash;
        bytes32 doctorIdHash;
        string encryptedData;
        bytes32 dataHash;
        uint256 timestamp;
    }

    mapping(bytes32 => MedicalRecord[]) private medicalRecords;

    function addMedicalRecord(
        bytes32 patientNikHash,
        bytes32 doctorIdHash,
        string calldata encryptedData,
        bytes32 dataHash
    ) external {
        require(patients[patientNikHash].exists, "Patient not found");
        require(doctors[doctorIdHash].exists, "Doctor not found");
        require(
            admins[msg.sender].exists || doctors[doctorIdHash].exists,
            "Not authorized"
        );

        medicalRecords[patientNikHash].push(
            MedicalRecord(
                patientNikHash,
                doctorIdHash,
                encryptedData,
                dataHash,
                block.timestamp
            )
        );

        doctorRecordCount[doctorIdHash]++;
    }

    function getMedicalRecordCount(
        bytes32 patientNikHash
    ) external view returns (uint256) {
        return medicalRecords[patientNikHash].length;
    }

    function getMedicalRecord(
        bytes32 patientNikHash,
        uint256 index
    ) external view returns (MedicalRecord memory) {
        require(index < medicalRecords[patientNikHash].length, "Out of bounds");
        return medicalRecords[patientNikHash][index];
    }

    /* ========== APPOINTMENTS (BLOCKCHAIN) ========== */

    struct Appointment {
        uint256 id;
        bytes32 patientNikHash;
        bytes32 doctorIdHash;
        string data; // JSON encoded: {date, time, type, notes, location}
        uint8 status; // 0=scheduled, 1=completed, 2=cancelled
        uint256 createdAt;
    }

    mapping(bytes32 => Appointment[]) private patientAppointments;
    mapping(bytes32 => Appointment[]) private doctorAppointments;
    Appointment[] private allAppointments;
    uint256 private appointmentCounter;

    function createAppointment(
        bytes32 patientNikHash,
        bytes32 doctorIdHash,
        string calldata data
    ) external {
        require(patients[patientNikHash].exists, "Patient not found");
        require(doctors[doctorIdHash].exists, "Doctor not found");

        appointmentCounter++;
        Appointment memory apt = Appointment(
            appointmentCounter,
            patientNikHash,
            doctorIdHash,
            data,
            0,
            block.timestamp
        );

        patientAppointments[patientNikHash].push(apt);
        doctorAppointments[doctorIdHash].push(apt);
        allAppointments.push(apt);
    }

    function updateAppointmentStatus(
        bytes32 patientNikHash,
        bytes32 doctorIdHash,
        uint256 appointmentId,
        uint8 newStatus
    ) external {
        // Update in patientAppointments
        for (uint256 i = 0; i < patientAppointments[patientNikHash].length; i++) {
            if (patientAppointments[patientNikHash][i].id == appointmentId) {
                patientAppointments[patientNikHash][i].status = newStatus;
                break;
            }
        }
        // Update in doctorAppointments
        for (uint256 i = 0; i < doctorAppointments[doctorIdHash].length; i++) {
            if (doctorAppointments[doctorIdHash][i].id == appointmentId) {
                doctorAppointments[doctorIdHash][i].status = newStatus;
                break;
            }
        }
        // Update in allAppointments
        for (uint256 i = 0; i < allAppointments.length; i++) {
            if (allAppointments[i].id == appointmentId) {
                allAppointments[i].status = newStatus;
                break;
            }
        }
    }

    function getPatientAppointmentCount(bytes32 patientNikHash) external view returns (uint256) {
        return patientAppointments[patientNikHash].length;
    }

    function getPatientAppointment(bytes32 patientNikHash, uint256 index) external view returns (Appointment memory) {
        require(index < patientAppointments[patientNikHash].length, "Out of bounds");
        return patientAppointments[patientNikHash][index];
    }

    function getDoctorAppointmentCount(bytes32 doctorIdHash) external view returns (uint256) {
        return doctorAppointments[doctorIdHash].length;
    }

    function getDoctorAppointment(bytes32 doctorIdHash, uint256 index) external view returns (Appointment memory) {
        require(index < doctorAppointments[doctorIdHash].length, "Out of bounds");
        return doctorAppointments[doctorIdHash][index];
    }

    function getAllAppointmentCount() external view returns (uint256) {
        return allAppointments.length;
    }

    function getAllAppointment(uint256 index) external view returns (Appointment memory) {
        require(index < allAppointments.length, "Out of bounds");
        return allAppointments[index];
    }

    /* ========== PRESCRIPTIONS (BLOCKCHAIN) ========== */

    struct Prescription {
        uint256 id;
        bytes32 patientNikHash;
        bytes32 doctorIdHash;
        string data; // JSON encoded: {medicine, dosage, frequency, duration, route, instructions, warnings}
        uint8 status; // 0=active, 1=completed, 2=expired
        uint256 createdAt;
    }

    mapping(bytes32 => Prescription[]) private patientPrescriptions;
    mapping(bytes32 => Prescription[]) private doctorPrescriptions;
    Prescription[] private allPrescriptions;
    uint256 private prescriptionCounter;

    function createPrescription(
        bytes32 patientNikHash,
        bytes32 doctorIdHash,
        string calldata data
    ) external {
        require(patients[patientNikHash].exists, "Patient not found");
        require(doctors[doctorIdHash].exists, "Doctor not found");

        prescriptionCounter++;
        Prescription memory rx = Prescription(
            prescriptionCounter,
            patientNikHash,
            doctorIdHash,
            data,
            0,
            block.timestamp
        );

        patientPrescriptions[patientNikHash].push(rx);
        doctorPrescriptions[doctorIdHash].push(rx);
        allPrescriptions.push(rx);
    }

    function updatePrescriptionStatus(
        bytes32 patientNikHash,
        bytes32 doctorIdHash,
        uint256 prescriptionId,
        uint8 newStatus
    ) external {
        // Update in patientPrescriptions
        for (uint256 i = 0; i < patientPrescriptions[patientNikHash].length; i++) {
            if (patientPrescriptions[patientNikHash][i].id == prescriptionId) {
                patientPrescriptions[patientNikHash][i].status = newStatus;
                break;
            }
        }
        // Update in doctorPrescriptions
        for (uint256 i = 0; i < doctorPrescriptions[doctorIdHash].length; i++) {
            if (doctorPrescriptions[doctorIdHash][i].id == prescriptionId) {
                doctorPrescriptions[doctorIdHash][i].status = newStatus;
                break;
            }
        }
        // Update in allPrescriptions
        for (uint256 i = 0; i < allPrescriptions.length; i++) {
            if (allPrescriptions[i].id == prescriptionId) {
                allPrescriptions[i].status = newStatus;
                break;
            }
        }
    }

    function getPatientPrescriptionCount(bytes32 patientNikHash) external view returns (uint256) {
        return patientPrescriptions[patientNikHash].length;
    }

    function getPatientPrescription(bytes32 patientNikHash, uint256 index) external view returns (Prescription memory) {
        require(index < patientPrescriptions[patientNikHash].length, "Out of bounds");
        return patientPrescriptions[patientNikHash][index];
    }

    function getDoctorPrescriptionCount(bytes32 doctorIdHash) external view returns (uint256) {
        return doctorPrescriptions[doctorIdHash].length;
    }

    function getDoctorPrescription(bytes32 doctorIdHash, uint256 index) external view returns (Prescription memory) {
        require(index < doctorPrescriptions[doctorIdHash].length, "Out of bounds");
        return doctorPrescriptions[doctorIdHash][index];
    }

    function getAllPrescriptionCount() external view returns (uint256) {
        return allPrescriptions.length;
    }

    function getAllPrescription(uint256 index) external view returns (Prescription memory) {
        require(index < allPrescriptions.length, "Out of bounds");
        return allPrescriptions[index];
    }

    /* ========== LAB RESULTS (BLOCKCHAIN) ========== */

    struct LabResult {
        uint256 id;
        bytes32 patientNikHash;
        bytes32 doctorIdHash;
        string data; // JSON encoded: {testName, testDate, results, referenceRange, interpretation, labName}
        uint8 status; // 0=pending, 1=normal, 2=abnormal, 3=critical
        uint256 createdAt;
    }

    mapping(bytes32 => LabResult[]) private patientLabResults;
    mapping(bytes32 => LabResult[]) private doctorLabResults;
    LabResult[] private allLabResults;
    uint256 private labResultCounter;

    function createLabResult(
        bytes32 patientNikHash,
        bytes32 doctorIdHash,
        string calldata data,
        uint8 status
    ) external {
        require(patients[patientNikHash].exists, "Patient not found");
        require(doctors[doctorIdHash].exists, "Doctor not found");

        labResultCounter++;
        LabResult memory lab = LabResult(
            labResultCounter,
            patientNikHash,
            doctorIdHash,
            data,
            status,
            block.timestamp
        );

        patientLabResults[patientNikHash].push(lab);
        doctorLabResults[doctorIdHash].push(lab);
        allLabResults.push(lab);
    }

    function updateLabResultStatus(
        bytes32 patientNikHash,
        bytes32 doctorIdHash,
        uint256 labResultId,
        uint8 newStatus
    ) external {
        // Update in patientLabResults
        for (uint256 i = 0; i < patientLabResults[patientNikHash].length; i++) {
            if (patientLabResults[patientNikHash][i].id == labResultId) {
                patientLabResults[patientNikHash][i].status = newStatus;
                break;
            }
        }
        // Update in doctorLabResults
        for (uint256 i = 0; i < doctorLabResults[doctorIdHash].length; i++) {
            if (doctorLabResults[doctorIdHash][i].id == labResultId) {
                doctorLabResults[doctorIdHash][i].status = newStatus;
                break;
            }
        }
        // Update in allLabResults
        for (uint256 i = 0; i < allLabResults.length; i++) {
            if (allLabResults[i].id == labResultId) {
                allLabResults[i].status = newStatus;
                break;
            }
        }
    }

    function getPatientLabResultCount(bytes32 patientNikHash) external view returns (uint256) {
        return patientLabResults[patientNikHash].length;
    }

    function getPatientLabResult(bytes32 patientNikHash, uint256 index) external view returns (LabResult memory) {
        require(index < patientLabResults[patientNikHash].length, "Out of bounds");
        return patientLabResults[patientNikHash][index];
    }

    function getDoctorLabResultCount(bytes32 doctorIdHash) external view returns (uint256) {
        return doctorLabResults[doctorIdHash].length;
    }

    function getDoctorLabResult(bytes32 doctorIdHash, uint256 index) external view returns (LabResult memory) {
        require(index < doctorLabResults[doctorIdHash].length, "Out of bounds");
        return doctorLabResults[doctorIdHash][index];
    }

    function getAllLabResultCount() external view returns (uint256) {
        return allLabResults.length;
    }

    function getAllLabResult(uint256 index) external view returns (LabResult memory) {
        require(index < allLabResults.length, "Out of bounds");
        return allLabResults[index];
    }
}
