const { validationResult } = require('express-validator');
const userService = require('./user.service');

const createUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, email, password, address, role } = req.body;
    const user = await userService.createUser(name, email, password, address, role);
    res.status(201).json({ message: 'User created successfully.', user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortField, sortOrder } = req.query;
    const filters = { name, email, address, role };
    const users = await userService.getAllUsers(filters, sortField, sortOrder);
    res.status(200).json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.id);
    res.status(200).json({ user });
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const stats = await userService.getDashboardStats();
    res.status(200).json({ stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createUser, getAllUsers, getUserById, getDashboardStats };