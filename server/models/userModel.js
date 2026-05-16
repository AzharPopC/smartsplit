import db from '../db.js';

export const findUserByEmail = async (email) => {
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

export const findUserById = async (id) => {
  const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
  if (rows[0]) {
    // Exclude password
    const { password, ...userWithoutPassword } = rows[0];
    return userWithoutPassword;
  }
  return null;
};

export const createUser = async (userData) => {
  const { full_name, email, password } = userData;
  const [result] = await db.query(
    'INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)',
    [full_name, email, password]
  );
  return result.insertId;
};
