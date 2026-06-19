const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const ratingController = require('./rating.controller');
const verifyToken = require('../../middlewares/auth');
const authorizeRoles = require('../../middlewares/role');

const ratingValidators = [
  body('store_id')
    .notEmpty()
    .withMessage('Store ID is required.')
    .isInt()
    .withMessage('Store ID must be a number.'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required.')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5.'),
];

// Normal user - submit a rating
router.post(
  '/',
  verifyToken,
  authorizeRoles('user'),
  ratingValidators,
  ratingController.submitRating
);

// Normal user - update a rating
router.put(
  '/',
  verifyToken,
  authorizeRoles('user'),
  ratingValidators,
  ratingController.updateRating
);

// Store owner - view ratings for their store
router.get(
  '/my-store',
  verifyToken,
  authorizeRoles('owner'),
  ratingController.getRatingsForOwnerStore
);

module.exports = router;