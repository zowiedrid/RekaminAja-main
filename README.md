# 🏥 RekaminAja

**Blockchain-Based Electronic Medical Record (EMR) System**

RekaminAja adalah sistem manajemen rekam medis elektronik berbasis **Blockchain Ethereum** yang menyediakan tiga portal terpisah: **Admin**, **Dokter**, dan **Pasien**. Sistem ini memastikan **integritas data**, **keamanan**, dan **immutability** rekam medis menggunakan smart contract.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![Solidity](https://img.shields.io/badge/solidity-%5E0.8.0-orange)

---

## ✨ Fitur Utama

### 🔐 Multi-Portal Authentication
| Portal | Login Method | Akses |
|--------|--------------|-------|
| **Admin** | Username + Password | Full system control |
| **Dokter** | Doctor ID + Password | Patient & record management |
| **Pasien** | NIK + Password | View own records |

### 👨‍⚕️ Portal Dokter
- ✅ Dashboard dengan statistik real-time
- ✅ Lihat & kelola data pasien
- ✅ Tambah rekam medis (encrypted & immutable)
- ✅ Buat & kelola appointments
- ✅ Buat e-prescription
- ✅ Input hasil laboratorium
- ✅ Update status appointments/prescriptions/lab results

### 🧑 Portal Pasien
- ✅ Lihat rekam medis sendiri
- ✅ Lihat jadwal appointments
- ✅ Lihat resep obat (e-prescription)
- ✅ Lihat hasil laboratorium
- ✅ Health analytics & statistik
- ✅ Emergency contact management
- ✅ Book appointment

### 👤 Portal Admin
- ✅ Manajemen dokter (CRUD)
- ✅ Manajemen pasien (CRUD)
- ✅ Lihat semua rekam medis
- ✅ Dashboard statistik sistem

---

## 🧠 Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT (Browser)                        │
│    ┌──────────┐    ┌──────────┐    ┌──────────┐            │
│    │  Admin   │    │  Doctor  │    │ Patient  │            │
│    │  Portal  │    │  Portal  │    │  Portal  │            │
│    └────┬─────┘    └────┬─────┘    └────┬─────┘            │
└─────────┼───────────────┼───────────────┼──────────────────┘
          │               │               │
          ▼               ▼               ▼
┌─────────────────────────────────────────────────────────────┐
│                    EXPRESS.JS + EJS                          │
│  ┌─────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │ Routes  │─▶│ Controllers │─▶│ Services (Blockchain)   │ │
│  └─────────┘  └─────────────┘  └───────────┬─────────────┘ │
└────────────────────────────────────────────┼────────────────┘
                                             │
                                             ▼
┌─────────────────────────────────────────────────────────────┐
│                       WEB3.JS                                │
└────────────────────────────────────────────┼────────────────┘
                                             │
                                             ▼
┌─────────────────────────────────────────────────────────────┐
│              SMART CONTRACT (Solidity)                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ MedicalRecordSystem.sol                              │  │
│  │  • Admin Management                                   │  │
│  │  • Doctor Registry                                    │  │
│  │  • Patient Registry                                   │  │
│  │  • Medical Records (Encrypted & Immutable)           │  │
│  │  • Appointments Management                            │  │
│  │  • Prescriptions Management                           │  │
│  │  • Lab Results Management                             │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────┼────────────────┘
                                             │
                                             ▼
┌─────────────────────────────────────────────────────────────┐
│              GANACHE (Local Ethereum Blockchain)             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔗 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | EJS, Tailwind CSS, Font Awesome |
| Backend | Node.js, Express.js |
| Blockchain | Solidity ^0.8.0, Ethereum |
| Framework | Truffle Suite |
| Local Chain | Ganache |
| Web3 | Web3.js v4 |
| Encryption | AES-256 (rekam medis) |
| Session | express-session |

---

## 📂 Struktur Folder

```
RekaminAja/
├── app/
│   ├── config/
│   │   ├── contract.js      # Smart contract connection
│   │   └── web3.js          # Web3 provider setup
│   ├── controllers/
│   │   ├── admin.controller.js
│   │   ├── auth.controller.js
│   │   ├── doctor.controller.js
│   │   ├── doctor-features.controller.js
│   │   ├── patient.controller.js
│   │   ├── patient-portal.controller.js
│   │   ├── patient-features.controller.js
│   │   └── medical.controller.js
│   ├── middlewares/
│   │   ├── admin.middleware.js
│   │   ├── doctor.middleware.js
│   │   └── patient.middleware.js
│   ├── routes/
│   │   ├── admin.routes.js
│   │   ├── auth.routes.js
│   │   ├── doctor.routes.js
│   │   ├── patient.routes.js
│   │   ├── patient-portal.routes.js
│   │   └── medical.routes.js
│   ├── services/
│   │   ├── blockchain.service.js
│   │   ├── blockchain-data.service.js
│   │   └── crypto.service.js
│   ├── seed/
│   │   └── seed.js          # Database seeder
│   ├── views/
│   │   ├── admin/           # Admin portal views
│   │   ├── doctors/         # Doctor portal views
│   │   ├── patient/         # Patient portal views
│   │   ├── patients/        # Patient management views
│   │   ├── medical/         # Medical record views
│   │   └── partials/        # Reusable components
│   ├── .env.example         # Environment template
│   └── app.js               # Main application entry
├── contracts/
│   └── MedicalRecordSystem.sol
├── migrations/
│   └── 2_deploy_medical_record_system.js
├── build/                   # Compiled contracts (auto-generated)
├── truffle-config.js
└── README.md
```

---

## ⚙️ Prerequisites

Sebelum memulai, pastikan sudah terinstall:

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **Truffle** (global install)
- **Ganache** (GUI atau CLI)

```bash
# Install Truffle globally
npm install -g truffle

# Verify installation
truffle version
node --version
```

---

## 🚀 Installation & Setup

### 1️⃣ Clone Repository

```bash
git clone https://github.com/kakonoomoidee/RekaminAja.git
cd RekaminAja
```

### 2️⃣ Install Dependencies

```bash
cd app
npm install
cd ..
```

### 3️⃣ Start Ganache

Jalankan Ganache dengan konfigurasi berikut:

| Setting | Value |
|---------|-------|
| RPC Server | `http://127.0.0.1:7545` |
| Network ID | `5777` |
| Chain ID | `1337` |

> 💡 **Tip:** Gunakan Ganache GUI untuk kemudahan atau jalankan `ganache-cli` di terminal terpisah.

### 4️⃣ Compile & Deploy Smart Contract

```bash
# Compile contracts
truffle compile

# Deploy to Ganache (fresh deployment)
truffle migrate --reset
```

Catat **contract address** yang muncul di output:
```
   > contract address:    0x5fc484c81CC5711845ED0328Ac510B57E40AF93F
```

### 5️⃣ Configure Environment

Copy file environment dan sesuaikan:

```bash
cd app
cp .env.example .env
```

Edit file `.env`:

```env
PORT=3000
GANACHE_RPC=http://127.0.0.1:7545
SESSION_SECRET=REKAMIN_SUPER_SECRET
CONTRACT_ADDRESS=0x_YOUR_CONTRACT_ADDRESS_HERE
MEDICAL_SECRET=rekamin_medical_secret_key
```

> ⚠️ **Penting:** Ganti `CONTRACT_ADDRESS` dengan address dari langkah deploy di atas.

### 6️⃣ Seed Initial Data

```bash
cd seed
node seed.js
cd ..
```

Output yang diharapkan:
```
✨ SEEDING COMPLETED!
==================================================

📊 Database Summary:
   👨‍⚕️ Doctors: 5
   🧑 Patients: 5
   📅 Appointments: 5
   💊 Prescriptions: 4
   🧪 Lab Results: 4
```

### 7️⃣ Run Application

```bash
node app.js
```

Akses aplikasi di browser:

```
http://localhost:3000
```

---

## 🔑 Default Login Credentials

### Admin Portal
Akses: `http://localhost:3000/auth/login`

| Username | Password |
|----------|----------|
| admin | password |

### Doctor Portal
Akses: `http://localhost:3000/doctor/login`

| Doctor ID | Password |
|-----------|----------|
| DOC-01-001 | password123 |
| DOC-02-001 | password123 |
| DOC-03-001 | password123 |
| DOC-04-001 | password123 |
| DOC-05-001 | password123 |

### Patient Portal
Akses: `http://localhost:3000/patient/login`

| NIK | Password |
|-----|----------|
| 1234567890123456 | password123 |
| 2345678901234567 | password123 |
| 3456789012345678 | password123 |
| 4567890123456789 | password123 |
| 5678901234567890 | password123 |

---

## 📱 Application Routes

### Public Routes
| Route | Description |
|-------|-------------|
| `/` | Landing page (redirect to login) |
| `/auth/login` | Admin login |
| `/doctor/login` | Doctor login |
| `/patient/login` | Patient login |

### Admin Routes (Protected)
| Route | Description |
|-------|-------------|
| `/dashboard` | Admin dashboard |
| `/doctor/*` | Doctor management |
| `/patient/*` | Patient management |
| `/medical/*` | Medical records |

### Doctor Routes (Protected)
| Route | Description |
|-------|-------------|
| `/doctor/dashboard` | Doctor dashboard |
| `/doctor/patients` | View patients |
| `/doctor/medical/add` | Add medical record |
| `/doctor/appointments` | Manage appointments |
| `/doctor/prescriptions` | Manage prescriptions |
| `/doctor/lab-results` | Manage lab results |

### Patient Routes (Protected)
| Route | Description |
|-------|-------------|
| `/patient/dashboard` | Patient dashboard |
| `/patient/records` | View medical records |
| `/patient/appointments` | View appointments |
| `/patient/prescriptions` | View prescriptions |
| `/patient/lab-results` | View lab results |

---

## 🛡️ Security Features

### Data Protection
- **NIK Hashing**: Patient NIK stored as keccak256 hash
- **Password Hashing**: All passwords hashed before storage
- **Medical Record Encryption**: AES-256 encryption for sensitive data
- **Immutable Records**: Medical records cannot be modified once created

### Blockchain Benefits
- **Transparency**: All transactions recorded on chain
- **Integrity**: Hash verification for all data
- **Audit Trail**: Complete history of all operations
- **Decentralization**: No single point of failure

---

## 🔧 Troubleshooting

### Common Issues

**1. "Contract not deployed" Error**
```bash
# Re-deploy contract
truffle migrate --reset

# Update CONTRACT_ADDRESS in .env
```

**2. "Insufficient funds" Error**
- Pastikan Ganache berjalan
- Pastikan account memiliki ETH (Ganache auto-fund 100 ETH per account)

**3. "Cannot find module" Error**
```bash
cd app
rm -rf node_modules
npm install
```

**4. Port 3000 Already in Use**
```bash
# Find and kill process
lsof -ti:3000 | xargs kill -9

# Or use different port in .env
PORT=3001
```

**5. Ganache Connection Refused**
- Pastikan Ganache berjalan di `http://127.0.0.1:7545`
- Check RPC URL di `.env` dan `truffle-config.js`

---

## 📜 Smart Contract Functions

### Doctor Management
```solidity
registerDoctor(doctorIdHash, doctorId, name, specialization, passwordHash)
updateDoctor(doctorIdHash, name, specialization)
deleteDoctor(doctorIdHash)
getDoctorByIdHash(doctorIdHash)
```

### Patient Management
```solidity
registerPatient(nikHash, name, encryptedAddress, passwordHash)
updatePatient(nikHash, name, encryptedAddress)
deletePatient(nikHash)
getPatientByNikHash(nikHash)
```

### Medical Records
```solidity
addMedicalRecord(patientNikHash, doctorIdHash, encryptedData, dataHash)
getMedicalRecordCount(patientNikHash)
getMedicalRecord(patientNikHash, index)
```

### Appointments
```solidity
createAppointment(patientNikHash, doctorIdHash, data)
updateAppointmentStatus(patientNikHash, doctorIdHash, appointmentId, newStatus)
getPatientAppointment(patientNikHash, index)
getDoctorAppointment(doctorIdHash, index)
```

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👨‍💻 Author

**RekaminAja Team**  
Blockchain-Based EMR Project  
Program Studi Teknologi Informasi

---

## ⚠️ Disclaimer

> Proyek ini dibuat untuk keperluan **akademik dan pembelajaran**.
> **Tidak direkomendasikan** untuk penggunaan produksi tanpa audit keamanan menyeluruh.
> Data yang digunakan adalah data dummy untuk demonstrasi.

---

## 📞 Support

Jika mengalami kendala, silakan buat [Issue](https://github.com/kakonoomoidee/RekaminAja/issues) di repository ini.
