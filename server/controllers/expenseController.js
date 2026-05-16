import pool from '../db.js';

export const addExpense = async (req, res) => {
  const connection = await pool.getConnection(); // Use transaction since inserting splits
  try {
    await connection.beginTransaction();
    const { group_id, description, amount, category, splits } = req.body;
    // splits payload constraint: [{ user_id, amount_owed }]
    
    const [result] = await connection.query(
      'INSERT INTO expenses (group_id, paid_by, description, amount, category) VALUES (?, ?, ?, ?, ?)',
      [group_id, req.user.id, description, amount, category || 'Miscellaneous']
    );
    
    const expenseId = result.insertId;
    
    for (const split of splits) {
      await connection.query(
        'INSERT INTO expense_splits (expense_id, user_id, amount_owed) VALUES (?, ?, ?)',
        [expenseId, split.user_id, split.amount_owed]
      );
    }
    
    await connection.commit();
    res.status(201).json({ id: expenseId, message: 'Expense added' });
  } catch (error) {
    await connection.rollback();
    console.error('Expense Transaction Error:', error);
    res.status(500).json({ error: 'Failed to add complex expense' });
  } finally {
    connection.release();
  }
};

export const fetchExpenses = async (req, res) => {
  try {
    const [expenses] = await pool.query(`
      SELECT e.*, g.name as group_name, u.full_name as paid_by_name
      FROM expenses e
      JOIN \`groups\` g ON e.group_id = g.id
      JOIN users u ON e.paid_by = u.id
      JOIN group_members gm ON gm.group_id = g.id
      WHERE gm.user_id = ?
      ORDER BY e.date DESC LIMIT 50
    `, [req.user.id]);
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch personal expenses' });
  }
};
