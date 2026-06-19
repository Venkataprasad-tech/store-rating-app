const { pool } = require('../../config/db');

const submitRating = async (userId, storeId, rating) => {
  // Check if store exists
  const store = await pool.query(
    'SELECT id FROM stores WHERE id = $1',
    [storeId]
  );

  if (store.rows.length === 0) {
    throw new Error('Store not found.');
  }

  // Check if user already rated this store
  const existing = await pool.query(
    'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
    [userId, storeId]
  );

  if (existing.rows.length > 0) {
    throw new Error('You have already rated this store. Please update your rating instead.');
  }

  const result = await pool.query(
    `INSERT INTO ratings (user_id, store_id, rating)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, store_id, rating`,
    [userId, storeId, rating]
  );

  return result.rows[0];
};

const updateRating = async (userId, storeId, rating) => {
  // Check if rating exists
  const existing = await pool.query(
    'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
    [userId, storeId]
  );

  if (existing.rows.length === 0) {
    throw new Error('No rating found to update. Please submit a rating first.');
  }

  const result = await pool.query(
    `UPDATE ratings
     SET rating = $1
     WHERE user_id = $2 AND store_id = $3
     RETURNING id, user_id, store_id, rating`,
    [rating, userId, storeId]
  );

  return result.rows[0];
};

const getRatingsForOwnerStore = async (ownerId) => {
  // Get store owned by this owner
  const store = await pool.query(
    'SELECT id FROM stores WHERE owner_id = $1',
    [ownerId]
  );

  if (store.rows.length === 0) {
    throw new Error('No store found for this owner.');
  }

  const storeId = store.rows[0].id;

  // Get all users who rated this store
  const result = await pool.query(
    `SELECT
      u.id AS user_id,
      u.name,
      u.email,
      r.rating,
      r.created_at
     FROM ratings r
     JOIN users u ON u.id = r.user_id
     WHERE r.store_id = $1
     ORDER BY r.created_at DESC`,
    [storeId]
  );

  // Get average rating
  const avgResult = await pool.query(
    `SELECT ROUND(AVG(rating)::numeric, 2) AS average_rating
     FROM ratings
     WHERE store_id = $1`,
    [storeId]
  );

  return {
    ratings: result.rows,
    average_rating: avgResult.rows[0].average_rating || 0,
    total_ratings: result.rows.length,
  };
};

module.exports = { submitRating, updateRating, getRatingsForOwnerStore };