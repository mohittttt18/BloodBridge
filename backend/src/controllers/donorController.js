const User = require('../models/User');
const { matchDonors, RBC_COMPATIBILITY, isDonorEligible } = require('../services/donorMatchingService');
const NotificationService = require('../services/notificationService');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get all donors (with optional filter)
// @route   GET /api/donors
// @access  Public / Private
exports.getDonors = async (req, res) => {
  try {
    const { bloodGroup, city, isAvailable } = req.query;
    let donors = User.find({ role: 'donor' });

    if (bloodGroup) {
      donors = donors.filter(d => d.bloodGroup === bloodGroup.toUpperCase());
    }

    if (city) {
      donors = donors.filter(d => d.city && d.city.toLowerCase().includes(city.toLowerCase()));
    }

    if (isAvailable !== undefined) {
      const avail = isAvailable === 'true';
      donors = donors.filter(d => d.isAvailable === avail);
    }

    // Attach eligibility
    const enriched = donors.map(d => ({
      ...d,
      eligibility: isDonorEligible(d)
    }));

    return res.status(200).json({
      success: true,
      count: enriched.length,
      donors: enriched
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch donors: ' + err.message
    });
  }
};

// @desc    Intelligent Donor Match (ABO Matrix + Distance + Availability)
// @route   GET /api/donors/match
// @access  Public / Private
exports.getMatchedDonors = async (req, res) => {
  try {
    const { bloodGroup, city, state, onlyAvailable, onlyEligible } = req.query;

    if (!bloodGroup) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a target bloodGroup to match (e.g., A+, O-).'
      });
    }

    const allDonors = User.find({ role: 'donor' });
    const matched = matchDonors(allDonors, {
      targetBloodGroup: bloodGroup.toUpperCase(),
      city: city || (req.user ? req.user.city : ''),
      state: state || (req.user ? req.user.state : ''),
      onlyAvailable: onlyAvailable === 'true',
      onlyEligible: onlyEligible === 'true'
    });

    const compatibleGroups = RBC_COMPATIBILITY[bloodGroup.toUpperCase()] || [bloodGroup.toUpperCase()];

    return res.status(200).json({
      success: true,
      targetBloodGroup: bloodGroup.toUpperCase(),
      compatibleGroups,
      count: matched.length,
      donors: matched
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to execute donor matching algorithm: ' + err.message
    });
  }
};

// @desc    Toggle donor availability status
// @route   PUT /api/donors/availability
// @access  Private (Donor)
exports.toggleAvailability = async (req, res) => {
  try {
    const donor = User.findById(req.user.id);
    const newStatus = req.body.isAvailable !== undefined ? req.body.isAvailable : !donor.isAvailable;

    const updated = User.updateById(req.user.id, { isAvailable: newStatus });

    ActivityLog.log('DONOR_AVAILABILITY_CHANGED', `${donor.name} set availability to ${newStatus ? 'AVAILABLE' : 'RESTING'}`, {
      id: donor.id,
      name: donor.name,
      role: 'donor'
    });

    return res.status(200).json({
      success: true,
      message: `Status updated to ${newStatus ? 'Active & Ready to Donate' : 'Resting / Unavailable'}`,
      isAvailable: updated.isAvailable
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update availability: ' + err.message
    });
  }
};

// @desc    Log a completed donation (Updates count & cooldown)
// @route   POST /api/donors/record-donation
// @access  Private (Hospital / Admin / Donor self-log)
exports.recordDonation = async (req, res) => {
  try {
    const donorId = req.body.donorId || req.user.id;
    const donor = User.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    const newTotal = (donor.totalDonations || 0) + 1;
    const nowIso = new Date().toISOString();

    const updated = User.updateById(donor.id, {
      totalDonations: newTotal,
      lastDonatedAt: nowIso
    });

    ActivityLog.log('DONATION_COMPLETED', `${donor.name} completed blood donation #${newTotal}`, {
      id: donor.id,
      name: donor.name,
      role: 'donor'
    });

    return res.status(200).json({
      success: true,
      message: 'Donation recorded successfully! Thank you for saving lives.',
      donor: updated
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to record donation: ' + err.message
    });
  }
};

// @desc    Directly alert donor for an emergency
// @route   POST /api/donors/:id/alert
// @access  Private (Hospital / Patient / Admin)
exports.alertDonorDirectly = async (req, res) => {
  try {
    const donorId = req.params.id;
    const { patientName, bloodGroup, hospitalName, contactPhone } = req.body;

    const donor = User.findById(donorId);
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    await NotificationService.notifyDirectDonorAlert(
      donor.id,
      patientName || 'Emergency Patient',
      bloodGroup || donor.bloodGroup,
      hospitalName || req.user.name,
      contactPhone || req.user.phone || '911 / Hospital Desk'
    );

    ActivityLog.log('DONOR_ALERTED', `${req.user.name} sent emergency alert to donor ${donor.name} (${donor.bloodGroup})`, {
      id: req.user.id,
      name: req.user.name,
      role: req.user.role
    });

    return res.status(200).json({
      success: true,
      message: `Emergency alert successfully transmitted to donor ${donor.name}.`
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to send donor alert: ' + err.message
    });
  }
};
