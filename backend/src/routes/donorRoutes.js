const express = require('express');
const router = express.Router();
const {
  getDonors,
  getMatchedDonors,
  toggleAvailability,
  recordDonation,
  alertDonorDirectly
} = require('../controllers/donorController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/', getDonors);
router.get('/match', getMatchedDonors);
router.put('/availability', protect, authorize('donor'), toggleAvailability);
router.post('/record-donation', protect, recordDonation);
router.post('/:id/alert', protect, authorize('hospital', 'patient', 'admin'), alertDonorDirectly);

module.exports = router;
