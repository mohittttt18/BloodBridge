const db = require('../config/database');
const bcrypt = require('bcryptjs');

const COLLECTION = 'users';

const User = {
  async create(userData) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
    const userToInsert = {
      ...userData,
      password: hashedPassword,
      isActive: userData.isActive !== undefined ? userData.isActive : true,
      isAvailable: userData.isAvailable !== undefined ? userData.isAvailable : true, // For donors
      totalDonations: userData.totalDonations || 0,
      lastDonatedAt: userData.lastDonatedAt || null,
      licenseNumber: userData.licenseNumber || null, // For hospitals
      hospitalType: userData.hospitalType || null, // Hospital, Blood Bank, Trauma Center
      emergencyContact: userData.emergencyContact || null,
      coordinates: userData.coordinates || { lat: 0, lng: 0 }
    };

    const created = db.insertOne(COLLECTION, userToInsert);
    const { password, ...userWithoutPassword } = created;
    return userWithoutPassword;
  },

  findByEmail(email) {
    return db.findOne(COLLECTION, { email: email.toLowerCase().trim() });
  },

  findById(id) {
    const user = db.findById(COLLECTION, id);
    if (!user) return null;
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  findByIdWithPassword(id) {
    return db.findById(COLLECTION, id);
  },

  find(query = {}) {
    const users = db.find(COLLECTION, query);
    return users.map(u => {
      const { password, ...safeUser } = u;
      return safeUser;
    });
  },

  updateById(id, updates) {
    const updated = db.updateById(COLLECTION, id, updates);
    if (!updated) return null;
    const { password, ...safeUser } = updated;
    return safeUser;
  },

  deleteById(id) {
    return db.deleteById(COLLECTION, id);
  },

  async matchPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  },

  count(query = {}) {
    return db.count(COLLECTION, query);
  }
};

module.exports = User;
