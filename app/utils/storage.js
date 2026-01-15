// app/utils/storage.js
// Global in-memory storage untuk data yang tidak disimpan di blockchain
// Ini bisa diganti dengan database (MongoDB, etc) di production

const storage = {
  appointments: [],
  prescriptions: [],
  labResults: [],
  emergencyContacts: {},
  healthAnalytics: {}
};

module.exports = storage;
