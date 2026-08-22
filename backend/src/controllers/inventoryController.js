const BloodInventory = require('../models/BloodInventory');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');

// @desc    Search and get all blood inventory
// @route   GET /api/inventory
// @access  Public
exports.getInventory = async (req, res) => {
  try {
    const { bloodGroup, componentType, city, hospitalId, minUnits } = req.query;
    let items = BloodInventory.find();

    if (bloodGroup) {
      items = items.filter(i => i.bloodGroup.toUpperCase() === bloodGroup.toUpperCase());
    }

    if (componentType) {
      items = items.filter(i => i.componentType.toLowerCase() === componentType.toLowerCase());
    }

    if (city) {
      items = items.filter(i => i.city.toLowerCase().includes(city.toLowerCase()));
    }

    if (hospitalId) {
      items = items.filter(i => i.hospitalId === hospitalId);
    }

    if (minUnits) {
      const min = parseInt(minUnits, 10);
      items = items.filter(i => i.units >= min);
    }

    // Grouping summary by blood group
    const summary = {
      'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0,
      'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0
    };
    items.forEach(item => {
      if (summary[item.bloodGroup] !== undefined) {
        summary[item.bloodGroup] += item.units;
      }
    });

    return res.status(200).json({
      success: true,
      count: items.length,
      summary,
      inventory: items
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch inventory: ' + err.message
    });
  }
};

// @desc    Get hospital specific inventory
// @route   GET /api/inventory/my-stock
// @access  Private (Hospital)
exports.getMyStock = async (req, res) => {
  try {
    const hospitalId = req.user.id;
    const inventory = BloodInventory.findByHospital(hospitalId);

    return res.status(200).json({
      success: true,
      count: inventory.length,
      inventory
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch hospital stock: ' + err.message
    });
  }
};

// @desc    Set/Update blood stock for a specific blood group
// @route   POST /api/inventory/update
// @access  Private (Hospital / Admin)
exports.updateStock = async (req, res) => {
  try {
    const { bloodGroup, componentType = 'Whole Blood', units, minThreshold = 5 } = req.body;
    const hospitalId = req.user.role === 'admin' && req.body.hospitalId ? req.body.hospitalId : req.user.id;
    const hospitalName = req.user.name;
    const city = req.user.city || 'Mira Road';
    const state = req.user.state || 'Maharashtra';
    const contactPhone = req.user.phone || '';

    if (!bloodGroup || units === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide bloodGroup and units count.'
      });
    }

    const updated = BloodInventory.setStock(
      hospitalId,
      bloodGroup.toUpperCase(),
      componentType,
      units,
      minThreshold,
      { hospitalName, city, state, contactPhone }
    );

    ActivityLog.log('STOCK_UPDATED', `${hospitalName} updated ${bloodGroup} stock to ${units} units`, {
      id: req.user.id,
      name: hospitalName,
      role: req.user.role
    }, { bloodGroup, units, componentType });

    if (units <= 2) {
      Notification.create({
        role: 'hospital',
        userId: hospitalId,
        title: `⚠️ Critical Low Blood Stock: ${bloodGroup}`,
        message: `Your inventory for ${bloodGroup} is critically low (${units} units remaining). Consider scheduling a blood donation drive.`,
        type: 'alert',
        link: '/dashboard/hospital'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Inventory updated successfully',
      item: updated
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update stock: ' + err.message
    });
  }
};

// @desc    Quick increment/decrement stock
// @route   PATCH /api/inventory/:id/adjust
// @access  Private (Hospital / Admin)
exports.adjustStock = async (req, res) => {
  try {
    const { delta, reason } = req.body; // e.g. +1 or -1
    const item = BloodInventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    if (req.user.role !== 'admin' && item.hospitalId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify another hospital\'s stock'
      });
    }

    const newUnits = Math.max(0, item.units + (parseInt(delta, 10) || 0));
    const status = newUnits <= 2 ? 'Critical' : newUnits <= item.minThreshold ? 'Low' : 'Adequate';

    const updated = BloodInventory.updateById(item.id, {
      units: newUnits,
      status,
      lastRestockedAt: new Date().toISOString()
    });

    ActivityLog.log('STOCK_ADJUSTED', `${req.user.name} adjusted ${item.bloodGroup} by ${delta > 0 ? '+' + delta : delta} (${reason || 'Routine update'})`, {
      id: req.user.id,
      name: req.user.name,
      role: req.user.role
    });

    return res.status(200).json({
      success: true,
      message: 'Stock adjusted successfully',
      item: updated
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to adjust stock: ' + err.message
    });
  }
};
