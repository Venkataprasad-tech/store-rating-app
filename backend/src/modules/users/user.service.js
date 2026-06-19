const { pool } = require('../../config/db');
const bcrypt = require('bcryptjs');

const createUser = async (name, email, password, address, role) => {
  const existingUser = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new Error('Email already registered.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, address, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, address, role`,
    [name, email, hashedPassword, address, role]
  );

  return result.rows[0];
};

const getAllUsers = async (filters, sortField, sortOrder) => {
  const allowedSortFields = ['name', 'email', 'address', 'role'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const field = allowedSortFields.includes(sortField) ? sortField : 'name';
  const order = allowedSortOrders.includes(sortOrder?.toUpperCase())
    ? sortOrder.toUpperCase()
    : 'ASC';

  let query = `
    SELECT id, name, email, address, role, created_at
    FROM users
    WHERE 1=1
  `;

  const values = [];
  let paramIndex = 1;

  if (filters.name) {
    query += ` AND name ILIKE $${paramIndex}`;
    values.push(`%${filters.name}%`);
    paramIndex++;
  }

  if (filters.email) {
    query += ` AND email ILIKE $${paramIndex}`;
    values.push(`%${filters.email}%`);
    paramIndex++;
  }

  if (filters.address) {
    query += ` AND address ILIKE $${paramIndex}`;
    values.push(`%${filters.address}%`);
    paramIndex++;
  }

  if (filters.role) {
    query += ` AND role = $${paramIndex}`;
    values.push(filters.role);
    paramIndex++;
  }

  query += ` ORDER BY ${field} ${order}`;

  const result = await pool.query(query, values);
  return result.rows;
};

const getUserById = async (id) => {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.address, u.role,
      CASE 
        WHEN u.role = 'owner' THEN (
          SELECT ROUND(AVG(r.rating)::numeric, 2)
          FROM stores s
          LEFT JOIN ratings r ON r.store_id = s.id
          WHERE s.owner_id = u.id
        )
        ELSE NULL
      END AS store_rating
     FROM users u
     WHERE u.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    throw new Error('User not found.');
  }

  return result.rows[0];
};

const getDashboardStats = async () => {
  const users = await pool.query('SELECT COUNT(*) FROM users');
  const stores = await pool.query('SELECT COUNT(*) FROM stores');
  const ratings = await pool.query('SELECT COUNT(*) FROM ratings');

  return {
    totalUsers: parseInt(users.rows[0].count),
    totalStores: parseInt(stores.rows[0].count),
    totalRatings: parseInt(ratings.rows[0].count),
  };
};

module.exports = { createUser, getAllUsers, getUserById, getDashboardStats };