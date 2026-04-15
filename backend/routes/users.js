const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getMyProfile,
  updateMyProfile,
} = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createUserValidator,
  updateUserValidator,
  updateProfileValidator,
  mongoIdValidator,
} = require('../middleware/validate');

// Profile routes (all authenticated users)
router.get('/profile/me', authenticate, getMyProfile);
router.put('/profile/me', authenticate, updateProfileValidator, updateMyProfile);

// Admin & Manager routes
router.get('/', authenticate, authorize('admin', 'manager'), getAllUsers);

// Admin only
router.post('/', authenticate, authorize('admin'), createUserValidator, createUser);

// Admin, Manager (with restrictions in controller), self
router.get('/:id', authenticate, mongoIdValidator, getUserById);

// Admin, Manager (with restrictions in controller)
router.put('/:id', authenticate, authorize('admin', 'manager'), mongoIdValidator, updateUserValidator, updateUser);

// Admin only
router.delete('/:id', authenticate, authorize('admin'), mongoIdValidator, deleteUser);

module.exports = router;
