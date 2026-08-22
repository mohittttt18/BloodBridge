const express = require('express');
const router = express.Router();
const {
  createRequest,
  getRequests,
  getRequestById,
  getMyRequests,
  updateRequestStatus,
  previewAIPriority
} = require('../controllers/requestController');
const { protect, optionalAuth } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.post('/ai-preview', previewAIPriority);
router.post('/', optionalAuth, createRequest);
router.get('/', getRequests);
router.get('/my-requests', protect, getMyRequests);
router.get('/:id', getRequestById);
router.put('/:id/status', protect, authorize('hospital', 'admin'), updateRequestStatus);

module.exports = router;
