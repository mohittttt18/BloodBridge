const db = require('../config/database');

const COLLECTION = 'requests';

const Request = {
  create(data) {
    return db.insertOne(COLLECTION, {
      patientId: data.patientId || null,
      patientName: data.patientName,
      contactPhone: data.contactPhone,
      email: data.email || '',
      hospitalName: data.hospitalName,
      city: data.city,
      state: data.state || '',
      address: data.address || '',
      bloodGroup: data.bloodGroup,
      componentType: data.componentType || 'Whole Blood',
      unitsRequested: parseInt(data.unitsRequested, 10) || 1,
      unitsFulfilled: parseInt(data.unitsFulfilled, 10) || 0,
      urgencyLevel: data.urgencyLevel || 'Medium', // Critical, Urgent, Medium, Low
      requiredWithinHours: parseInt(data.requiredWithinHours, 10) || 24,
      patientCondition: data.patientCondition || 'Emergency Medical Need',
      doctorName: data.doctorName || '',
      hospitalRegistrationNo: data.hospitalRegistrationNo || '',
      aiPriorityScore: data.aiPriorityScore !== undefined ? data.aiPriorityScore : 50,
      aiPriorityTier: data.aiPriorityTier || 'Medium',
      aiPriorityFactors: data.aiPriorityFactors || {},
      status: data.status || 'Pending', // Pending, Approved, Dispatched, Completed, Declined
      assignedHospitalId: data.assignedHospitalId || null,
      assignedHospitalName: data.assignedHospitalName || null,
      declinedReason: data.declinedReason || null,
      notes: data.notes || '',
      donorsNotified: data.donorsNotified || 0
    });
  },

  find(query = {}) {
    return db.find(COLLECTION, query);
  },

  findById(id) {
    return db.findById(COLLECTION, id);
  },

  updateById(id, updates) {
    return db.updateById(COLLECTION, id, updates);
  },

  deleteById(id) {
    return db.deleteById(COLLECTION, id);
  },

  count(query = {}) {
    return db.count(COLLECTION, query);
  }
};

module.exports = Request;
