const { validationResult } = require('express-validator');
const storeService = require('./store.service');

const createStore = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, email, address, owner_id } = req.body;
    const store = await storeService.createStore(name, email, address, owner_id);
    res.status(201).json({ message: 'Store created successfully.', store });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getAllStores = async (req, res) => {
  try {
    const { name, address, sortField, sortOrder } = req.query;
    const filters = { name, address };
    const stores = await storeService.getAllStores(filters, sortField, sortOrder);
    res.status(200).json({ stores });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getStoresForUser = async (req, res) => {
  try {
    const { name, address, sortField, sortOrder } = req.query;
    const filters = { name, address };
    const stores = await storeService.getStoresForUser(
      req.user.id,
      filters,
      sortField,
      sortOrder
    );
    res.status(200).json({ stores });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyStore = async (req, res) => {
  try {
    const store = await storeService.getStoreByOwnerId(req.user.id);
    res.status(200).json({ store });
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

module.exports = { createStore, getAllStores, getStoresForUser, getMyStore };