const { pool } = require('../../config/db');

const createStore = async (name, email, address, owner_id) => {
  const existingStore = await pool.query(
    'SELECT id FROM stores WHERE email = $1',
    [email]
  );

  if (existingStore.rows.length > 0) {
    throw new Error('Store with this email already exists.');
  }

  if (owner_id) {
    const owner = await pool.query(
      'SELECT id FROM users WHERE id = $1 AND role = $2',
      [owner_id, 'owner']
    );
    if (owner.rows.length === 0) {
      throw new Error('Owner not found or user is not a store owner.');
    }
  }

  const result = await pool.query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, address, owner_id`,
    [name, email, address, owner_id || null]
  );

  return result.rows[0];
};

const getAllStores = async (filters, sortField, sortOrder) => {
  const allowedSortFields = ['name', 'email', 'address', 'average_rating'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const field = allowedSortFields.includes(sortField) ? sortField : 'name';
  const order = allowedSortOrders.includes(sortOrder?.toUpperCase())
    ? sortOrder.toUpperCase()
    : 'ASC';

  let query = `
    SELECT 
      s.id,
      s.name,
      s.email,
      s.address,
      s.owner_id,
      ROUND(AVG(r.rating)::numeric, 2) AS average_rating
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
  `;

  const values = [];
  let paramIndex = 1;
  const conditions = [];

  if (filters.name) {
    conditions.push(`s.name ILIKE $${paramIndex}`);
    values.push(`%${filters.name}%`);
    paramIndex++;
  }

  if (filters.address) {
    conditions.push(`s.address ILIKE $${paramIndex}`);
    values.push(`%${filters.address}%`);
    paramIndex++;
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ` GROUP BY s.id ORDER BY ${field} ${order}`;

  const result = await pool.query(query, values);
  return result.rows;
};

const getStoresForUser = async (userId, filters, sortField, sortOrder) => {
  const allowedSortFields = ['name', 'address', 'average_rating'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const field = allowedSortFields.includes(sortField) ? sortField : 'name';
  const order = allowedSortOrders.includes(sortOrder?.toUpperCase())
    ? sortOrder.toUpperCase()
    : 'ASC';

  let query = `
    SELECT
      s.id,
      s.name,
      s.address,
      ROUND(AVG(r.rating)::numeric, 2) AS average_rating,
      ur.rating AS user_rating
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
  `;

  const values = [userId];
  let paramIndex = 2;
  const conditions = [];

  if (filters.name) {
    conditions.push(`s.name ILIKE $${paramIndex}`);
    values.push(`%${filters.name}%`);
    paramIndex++;
  }

  if (filters.address) {
    conditions.push(`s.address ILIKE $${paramIndex}`);
    values.push(`%${filters.address}%`);
    paramIndex++;
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ` GROUP BY s.id, ur.rating ORDER BY ${field} ${order}`;

  const result = await pool.query(query, values);
  return result.rows;
};

const getStoreByOwnerId = async (ownerId) => {
  const result = await pool.query(
    `SELECT
      s.id,
      s.name,
      s.email,
      s.address,
      ROUND(AVG(r.rating)::numeric, 2) AS average_rating
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.owner_id = $1
     GROUP BY s.id`,
    [ownerId]
  );

  if (result.rows.length === 0) {
    throw new Error('No store found for this owner.');
  }

  return result.rows[0];
};

module.exports = {
  createStore,
  getAllStores,
  getStoresForUser,
  getStoreByOwnerId,
};