const User = require('../models/User');
const BloodInventory = require('../models/BloodInventory');
const Request = require('../models/Request');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');

// @desc    Get admin system summary
// @route   GET /api/admin/summary
// @access  Private (Admin)
exports.getAdminSummary = async (req, res) => {
  try {
    const totalUsers = User.count();
    const totalDonors = User.count({ role: 'donor' });
    const totalHospitals = User.count({ role: 'hospital' });
    const totalPatients = User.count({ role: 'patient' });
    const totalRequests = Request.count();
    const totalInventoryItems = BloodInventory.count();
    const recentLogs = ActivityLog.findRecent(25);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalDonors,
        totalHospitals,
        totalPatients,
        totalRequests,
        totalInventoryItems
      },
      recentLogs
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch admin summary: ' + err.message
    });
  }
};

// @desc    Get all users (with search and filters)
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res) => {
  try {
    const { role, search, status } = req.query;
    let users = User.find();

    if (role) {
      users = users.filter(u => u.role.toLowerCase() === role.toLowerCase());
    }

    if (status !== undefined) {
      const isActive = status === 'active';
      users = users.filter(u => u.isActive === isActive);
    }

    if (search) {
      const q = search.toLowerCase();
      users = users.filter(u => 
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.city && u.city.toLowerCase().includes(q)) ||
        (u.bloodGroup && u.bloodGroup.toLowerCase().includes(q))
      );
    }

    return res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch users: ' + err.message
    });
  }
};

// @desc    Toggle user active status (Activate / Suspend)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
exports.toggleUserStatus = async (req, res) => {
  try {
    const targetUser = User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (targetUser.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own admin account.'
      });
    }

    const newActive = req.body.isActive !== undefined ? req.body.isActive : !targetUser.isActive;
    const updated = User.updateById(targetUser.id, { isActive: newActive });

    ActivityLog.log('USER_STATUS_TOGGLED', `Admin ${req.user.name} ${newActive ? 'activated' : 'suspended'} user ${targetUser.name} (${targetUser.email})`, {
      id: req.user.id,
      name: req.user.name,
      role: 'admin'
    });

    return res.status(200).json({
      success: true,
      message: `User ${targetUser.name} is now ${newActive ? 'Active' : 'Suspended'}`,
      user: updated
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to toggle user status: ' + err.message
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
  try {
    const targetUser = User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (targetUser.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account.'
      });
    }

    User.deleteById(targetUser.id);

    ActivityLog.log('USER_DELETED', `Admin ${req.user.name} deleted user ${targetUser.name} (${targetUser.email})`, {
      id: req.user.id,
      name: req.user.name,
      role: 'admin'
    });

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete user: ' + err.message
    });
  }
};
