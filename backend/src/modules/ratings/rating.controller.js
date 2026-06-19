const { validationResult } = require('express-validator');
const ratingService = require('./rating.service');

const submitRating = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { store_id, rating } = req.body;
    const result = await ratingService.submitRating(
      req.user.id,
      store_id,
      rating
    );
    res.status(201).json({ message: 'Rating submitted successfully.', result });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateRating = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { store_id, rating } = req.body;
    const result = await ratingService.updateRating(
      req.user.id,
      store_id,
      rating
    );
    res.status(200).json({ message: 'Rating updated successfully.', result });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getRatingsForOwnerStore = async (req, res) => {
  try {
    const data = await ratingService.getRatingsForOwnerStore(req.user.id);
    res.status(200).json(data);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

module.exports = { submitRating, updateRating, getRatingsForOwnerStore };