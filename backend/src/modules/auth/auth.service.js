const { pool } = require('../../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const registerUser = async (name, email, password, address) => {
  // Check if email already exists
  const existingUser = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new Error('Email already registered.');
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Insert new user with role 'user' by default
  const result = await pool.query(
    `INSERT INTO users (name, email, password, address, role)
     VALUES ($1, $2, $3, $4, 'user') RETURNING id, name, email, address, role`,
    [name, email, hashedPassword, address]
  );

  return result.rows[0];
};

const loginUser = async (email, password) => {
  // Find user by email
  const result = await pool.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    throw new Error('Invalid email or password.');
  }

  const user = result.rows[0];

  // Compare password
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new Error('Invalid email or password.');
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
    },
  };
};

const updatePassword = async (userId, oldPassword, newPassword) => {
  // Get current password
  const result = await pool.query(
    'SELECT password FROM users WHERE id = $1',
    [userId]
  );

  if (result.rows.length === 0) {
    throw new Error('User not found.');
  }

  const isMatch = await bcrypt.compare(oldPassword, result.rows[0].password);

  if (!isMatch) {
    throw new Error('Current password is incorrect.');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await pool.query(
    'UPDATE users SET password = $1 WHERE id = $2',
    [hashedPassword, userId]
  );

  return { message: 'Password updated successfully.' };
};

module.exports = { registerUser, loginUser, updatePassword };