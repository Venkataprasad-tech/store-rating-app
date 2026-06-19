const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const userController = require('./user.controller');
const verifyToken = require('../../middlewares/auth');
const authorizeRoles = require('../../middlewares/role');

// Validators
const createUserValidators = [
  body('name')
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Name must be between 20 and 60 characters.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address.'),
  body('password')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8-16 characters.')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter.')
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage('Password must contain at least one special character.'),
  body('address')
    .trim()
    .isLength({ max: 400 })
    .withMessage('Address must not exceed 400 characters.'),
  body('role')
    .isIn(['admin', 'user', 'owner'])
    .withMessage('Role must be admin, user, or owner.'),
];

// Routes
router.get(
  '/dashboard',
  verifyToken,
  authorizeRoles('admin'),
  userController.getDashboardStats
);

router.post(
  '/',
  verifyToken,
  authorizeRoles('admin'),
  createUserValidators,
  userController.createUser
);

router.get(
  '/',
  verifyToken,
  authorizeRoles('admin'),
  userController.getAllUsers
);

router.get(
  '/:id',
  verifyToken,
  authorizeRoles('admin'),
  userController.getUserById
);

module.exports = router;