const express = require('express');
const router = express.Router();
const {
  getInventory,
  getMyStock,
  updateStock,
  adjustStock
} = require('../controllers/inventoryController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/', getInventory);
router.get('/my-stock', protect, authorize('hospital', 'admin'), getMyStock);
router.post('/update', protect, authorize('hospital', 'admin'), updateStock);
router.patch('/:id/adjust', protect, authorize('hospital', 'admin'), adjustStock);

module.exports = router;
