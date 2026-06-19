const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const storeController = require('./store.controller');
const verifyToken = require('../../middlewares/auth');
const authorizeRoles = require('../../middlewares/role');

const createStoreValidators = [
  body('name')
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Store name must be between 20 and 60 characters.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address.'),
  body('address')
    .trim()
    .isLength({ max: 400 })
    .withMessage('Address must not exceed 400 characters.'),
];

// Admin - create store
router.post(
  '/',
  verifyToken,
  authorizeRoles('admin'),
  createStoreValidators,
  storeController.createStore
);

// Admin - view all stores with filters
router.get(
  '/',
  verifyToken,
  authorizeRoles('admin'),
  storeController.getAllStores
);

// Normal user - view stores with their own rating
router.get(
  '/user',
  verifyToken,
  authorizeRoles('user'),
  storeController.getStoresForUser
);

// Store owner - view their own store
router.get(
  '/my-store',
  verifyToken,
  authorizeRoles('owner'),
  storeController.getMyStore
);

module.exports = router;