const Request = require('../models/Request');
const BloodInventory = require('../models/BloodInventory');
const ActivityLog = require('../models/ActivityLog');
const { calculateAIPriority } = require('../services/aiPrioritizationService');
const NotificationService = require('../services/notificationService');

// @desc    Preview AI Priority Score without saving
// @route   POST /api/requests/ai-preview
// @access  Public
exports.previewAIPriority = async (req, res) => {
  try {
    const { urgencyLevel, bloodGroup, requiredWithinHours, unitsRequested, patientCondition } = req.body;
    const aiResult = calculateAIPriority({
      urgencyLevel,
      bloodGroup,
      requiredWithinHours,
      unitsRequested,
      patientCondition
    });

    return res.status(200).json({
      success: true,
      data: aiResult
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to calculate AI priority preview: ' + err.message
    });
  }
};

// @desc    Create an emergency blood request
// @route   POST /api/requests
// @access  Public / Private (Patient / Hospital / Admin)
exports.createRequest = async (req, res) => {
  try {
    const {
      patientName,
      contactPhone,
      email,
      hospitalName,
      city,
      state,
      address,
      bloodGroup,
      componentType = 'Whole Blood',
      unitsRequested,
      urgencyLevel = 'Medium',
      requiredWithinHours = 24,
      patientCondition,
      doctorName,
      hospitalRegistrationNo,
      notes
    } = req.body;

    if (!patientName || !contactPhone || !hospitalName || !bloodGroup || !unitsRequested) {
      return res.status(400).json({
        success: false,
        message: 'Please provide patientName, contactPhone, hospitalName, bloodGroup, and unitsRequested.'
      });
    }

    // Compute AI Priority Score
    const aiResult = calculateAIPriority({
      urgencyLevel,
      bloodGroup,
      requiredWithinHours,
      unitsRequested,
      patientCondition
    });

    const newRequest = Request.create({
      patientId: req.user ? req.user.id : null,
      patientName,
      contactPhone,
      email: email || (req.user ? req.user.email : ''),
      hospitalName,
      city: city || (req.user ? req.user.city : 'Mira Road'),
      state: state || (req.user ? req.user.state : 'Maharashtra'),
      address: address || '',
      bloodGroup: bloodGroup.toUpperCase(),
      componentType,
      unitsRequested: parseInt(unitsRequested, 10),
      unitsFulfilled: 0,
      urgencyLevel,
      requiredWithinHours: parseInt(requiredWithinHours, 10),
      patientCondition: patientCondition || 'General Transfusion Requirement',
      doctorName: doctorName || '',
      hospitalRegistrationNo: hospitalRegistrationNo || '',
      aiPriorityScore: aiResult.score,
      aiPriorityTier: aiResult.tier,
      aiPriorityFactors: aiResult.factors,
      aiPriorityRationale: aiResult.rationale,
      status: 'Pending',
      notes: notes || ''
    });

    // Notify ecosystem
    await NotificationService.notifyEmergencyRequestCreated(newRequest);

    // Audit log
    ActivityLog.log('REQUEST_CREATED', `Emergency request created for ${patientName} (${bloodGroup}, ${unitsRequested} units, AI Score: ${aiResult.score})`, {
      id: req.user ? req.user.id : 'guest',
      name: patientName,
      role: req.user ? req.user.role : 'patient'
    }, { requestId: newRequest.id, bloodGroup, urgencyLevel });

    return res.status(201).json({
      success: true,
      message: 'Emergency blood request created successfully with AI triage evaluation.',
      request: newRequest
    });
  } catch (err) {
    console.error('Create request error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to create request: ' + err.message
    });
  }
};

// @desc    Get all requests with AI prioritization sorting
// @route   GET /api/requests
// @access  Public / Private
exports.getRequests = async (req, res) => {
  try {
    const { status, bloodGroup, city, urgencyLevel, sortBy = 'aiPriority' } = req.query;
    let requests = Request.find();

    if (status) {
      requests = requests.filter(r => r.status.toLowerCase() === status.toLowerCase());
    }

    if (bloodGroup) {
      requests = requests.filter(r => r.bloodGroup.toUpperCase() === bloodGroup.toUpperCase());
    }

    if (city) {
      requests = requests.filter(r => r.city.toLowerCase().includes(city.toLowerCase()));
    }

    if (urgencyLevel) {
      requests = requests.filter(r => r.urgencyLevel.toLowerCase() === urgencyLevel.toLowerCase());
    }

    // Sort requests
    if (sortBy === 'aiPriority') {
      requests.sort((a, b) => (b.aiPriorityScore || 0) - (a.aiPriorityScore || 0));
    } else if (sortBy === 'newest') {
      requests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch requests: ' + err.message
    });
  }
};

// @desc    Get single request by ID
// @route   GET /api/requests/:id
// @access  Public
exports.getRequestById = async (req, res) => {
  try {
    const request = Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    return res.status(200).json({
      success: true,
      request
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch request: ' + err.message
    });
  }
};

// @desc    Get patient's own requests
// @route   GET /api/requests/my-requests
// @access  Private (Patient)
exports.getMyRequests = async (req, res) => {
  try {
    const requests = Request.find({ patientId: req.user.id });
    requests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch your requests: ' + err.message
    });
  }
};

// @desc    Update request status (Approve, Dispatch, Complete, Decline)
// @route   PUT /api/requests/:id/status
// @access  Private (Hospital / Admin)
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status, declinedReason, unitsFulfilled } = req.body;
    const validStatuses = ['Pending', 'Approved', 'Dispatched', 'Completed', 'Declined'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const existingRequest = Request.findById(req.params.id);
    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    const updates = {
      status,
      assignedHospitalId: req.user.role === 'hospital' ? req.user.id : (existingRequest.assignedHospitalId || req.user.id),
      assignedHospitalName: req.user.role === 'hospital' ? req.user.name : (existingRequest.assignedHospitalName || req.user.name)
    };

    if (declinedReason) updates.declinedReason = declinedReason;
    if (unitsFulfilled !== undefined) updates.unitsFulfilled = parseInt(unitsFulfilled, 10);

    // If hospital approves or completes request, optionally adjust inventory if hospital has stock
    if (status === 'Approved' && req.user.role === 'hospital') {
      const stock = BloodInventory.find({
        hospitalId: req.user.id,
        bloodGroup: existingRequest.bloodGroup
      });
      if (stock.length > 0 && stock[0].units >= existingRequest.unitsRequested) {
        BloodInventory.updateStock(req.user.id, existingRequest.bloodGroup, existingRequest.componentType, -existingRequest.unitsRequested);
      }
    }

    const updated = Request.updateById(existingRequest.id, updates);

    // Dispatch status change notifications
    await NotificationService.notifyRequestStatusChanged(updated, status, req.user.name);

    ActivityLog.log('REQUEST_STATUS_UPDATED', `Request #${updated.id.slice(-6)} status changed to ${status} by ${req.user.name}`, {
      id: req.user.id,
      name: req.user.name,
      role: req.user.role
    }, { requestId: updated.id, status });

    return res.status(200).json({
      success: true,
      message: `Request status successfully updated to ${status}`,
      request: updated
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update request status: ' + err.message
    });
  }
};
