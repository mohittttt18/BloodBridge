const express = require('express');
const router = express.Router();
const {
  getAdminSummary,
  getAllUsers,
  toggleUserStatus,
  deleteUser
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect);
router.use(authorize('admin'));

router.get('/summary', getAdminSummary);
router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

module.exports = router;
