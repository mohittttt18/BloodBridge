const db = require('../config/database');

const COLLECTION = 'inventory';

const BloodInventory = {
  create(data) {
    return db.insertOne(COLLECTION, {
      hospitalId: data.hospitalId,
      hospitalName: data.hospitalName,
      city: data.city,
      state: data.state || '',
      contactPhone: data.contactPhone || '',
      bloodGroup: data.bloodGroup,
      componentType: data.componentType || 'Whole Blood',
      units: parseInt(data.units, 10) || 0,
      minThreshold: parseInt(data.minThreshold, 10) || 5,
      status: (parseInt(data.units, 10) || 0) < (parseInt(data.minThreshold, 10) || 5) ? 'Low' : 'Adequate',
      lastRestockedAt: new Date().toISOString()
    });
  },

  find(query = {}) {
    return db.find(COLLECTION, query);
  },

  findById(id) {
    return db.findById(COLLECTION, id);
  },

  findByHospital(hospitalId) {
    return db.find(COLLECTION, { hospitalId });
  },

  updateStock(hospitalId, bloodGroup, componentType = 'Whole Blood', unitsDelta, minThreshold) {
    const existing = db.findOne(COLLECTION, { hospitalId, bloodGroup, componentType });
    if (existing) {
      const newUnits = Math.max(0, existing.units + unitsDelta);
      const threshold = minThreshold !== undefined ? minThreshold : existing.minThreshold;
      return db.updateById(COLLECTION, existing.id, {
        units: newUnits,
        minThreshold: threshold,
        status: newUnits <= 2 ? 'Critical' : newUnits <= threshold ? 'Low' : 'Adequate',
        lastRestockedAt: new Date().toISOString()
      });
    }
    return null;
  },

  setStock(hospitalId, bloodGroup, componentType = 'Whole Blood', exactUnits, minThreshold = 5, hospitalInfo = {}) {
    const existing = db.findOne(COLLECTION, { hospitalId, bloodGroup, componentType });
    const units = Math.max(0, parseInt(exactUnits, 10) || 0);
    const threshold = parseInt(minThreshold, 10) || 5;
    const status = units <= 2 ? 'Critical' : units <= threshold ? 'Low' : 'Adequate';

    if (existing) {
      return db.updateById(COLLECTION, existing.id, {
        units,
        minThreshold: threshold,
        status,
        lastRestockedAt: new Date().toISOString(),
        ...hospitalInfo
      });
    } else {
      return db.insertOne(COLLECTION, {
        hospitalId,
        hospitalName: hospitalInfo.hospitalName || 'Hospital',
        city: hospitalInfo.city || 'City',
        state: hospitalInfo.state || '',
        contactPhone: hospitalInfo.contactPhone || '',
        bloodGroup,
        componentType,
        units,
        minThreshold: threshold,
        status,
        lastRestockedAt: new Date().toISOString()
      });
    }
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

module.exports = BloodInventory;
