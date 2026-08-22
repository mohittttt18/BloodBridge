const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'bloodbridge_secret', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, bloodGroup, phone, city, state, address, hospitalType, licenseNumber } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, password, and role.'
      });
    }

    const existingUser = User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    if (role === 'donor' && !bloodGroup) {
      return res.status(400).json({
        success: false,
        message: 'Blood group is required for donor registration.'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      bloodGroup: bloodGroup || null,
      phone: phone || '',
      city: city || 'Mira Road',
      state: state || 'Maharashtra',
      address: address || '',
      hospitalType: hospitalType || null,
      licenseNumber: licenseNumber || null,
      isAvailable: role === 'donor' ? true : undefined
    });

    ActivityLog.log('USER_REGISTERED', `New ${role} registered: ${name} (${email})`, { id: user.id, name, role });

    Notification.create({
      userId: user.id,
      role: user.role,
      title: `Welcome to BloodBridge, ${user.name}!`,
      message: `Your ${user.role} account is now active. Explore your dashboard to get started.`,
      type: 'success'
    });

    const token = generateToken(user.id);

    return res.status(201).json({
      success: true,
      token,
      user
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration. ' + err.message
    });
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.'
      });
    }

    const userWithPass = User.findByEmail(email);
    if (!userWithPass) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    if (!userWithPass.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.'
      });
    }

    const isMatch = await User.matchPassword(password, userWithPass.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const { password: _, ...user } = userWithPass;
    const token = generateToken(user.id);

    ActivityLog.log('USER_LOGIN', `${user.name} (${user.role}) logged in`, { id: user.id, name: user.name, role: user.role });

    return res.status(200).json({
      success: true,
      token,
      user
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error during login. ' + err.message
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = User.findById(req.user.id);
    return res.status(200).json({
      success: true,
      user
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + err.message
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const allowedUpdates = ['name', 'phone', 'city', 'state', 'address', 'bloodGroup', 'isAvailable', 'hospitalType', 'emergencyContact'];
    const updates = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updatedUser = User.updateById(req.user.id, updates);

    ActivityLog.log('PROFILE_UPDATED', `${updatedUser.name} updated profile`, { id: updatedUser.id, name: updatedUser.name });

    return res.status(200).json({
      success: true,
      user: updatedUser
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile: ' + err.message
    });
  }
};

// @desc    Get user notifications
// @route   GET /api/auth/notifications
// @access  Private
exports.getNotifications = async (req, res) => {
  try {
    const notifications = Notification.findByUser(req.user.id, req.user.role);
    return res.status(200).json({
      success: true,
      count: notifications.length,
      notifications
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications: ' + err.message
    });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/auth/notifications/:id/read
// @access  Private
exports.markNotificationRead = async (req, res) => {
  try {
    Notification.markAsRead(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update notification: ' + err.message
    });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/auth/notifications/read-all
// @access  Private
exports.markAllNotificationsRead = async (req, res) => {
  try {
    const count = Notification.markAllAsRead(req.user.id, req.user.role);
    return res.status(200).json({
      success: true,
      message: `${count} notifications marked as read`
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update notifications: ' + err.message
    });
  }
};
