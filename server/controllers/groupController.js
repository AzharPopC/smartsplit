import pool from '../db.js';

export const createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;
    const [result] = await pool.query(
      'INSERT INTO `groups` (name, description, created_by) VALUES (?, ?, ?)',
      [name, description || '', req.user.id]
    );
    await pool.query(
      'INSERT INTO group_members (group_id, user_id) VALUES (?, ?)',
      [result.insertId, req.user.id]
    );
    res.status(201).json({ id: result.insertId, name });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create group' });
  }
};

const GROUP_STYLES = [
  { icon_name: 'Users', accent_color: 'bg-primary-container text-primary' },
  { icon_name: 'Plane', accent_color: 'bg-secondary-container text-primary' },
  { icon_name: 'Home', accent_color: 'bg-tertiary/10 text-tertiary-container' },
  { icon_name: 'Briefcase', accent_color: 'bg-surface-container-high text-secondary' },
  { icon_name: 'Heart', accent_color: 'bg-error-container/30 text-error' },
];

export const fetchGroups = async (req, res) => {
  try {
    const userId = req.user.id;
    const [groups] = await pool.query(`
      SELECT g.*,
        (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count,
        COALESCE((SELECT SUM(e.amount) FROM expenses e WHERE e.group_id = g.id), 0) as total_spent,
        COALESCE((
          SELECT SUM(e.amount) FROM expenses e WHERE e.group_id = g.id AND e.paid_by = ?
        ), 0) - COALESCE((
          SELECT SUM(es.amount_owed) FROM expense_splits es
          JOIN expenses e ON e.id = es.expense_id
          WHERE e.group_id = g.id AND es.user_id = ?
        ), 0) as balance,
        (SELECT COUNT(*) FROM settlements s WHERE s.group_id = g.id AND s.status = 'pending') as pending_count
      FROM \`groups\` g
      JOIN group_members gm ON g.id = gm.group_id
      WHERE gm.user_id = ?
      ORDER BY g.created_at DESC
    `, [userId, userId, userId]);

    const enriched = groups.map((group, index) => {
      const style = GROUP_STYLES[index % GROUP_STYLES.length];
      const pendingCount = Number(group.pending_count) || 0;
      const totalSpent = Number(group.total_spent) || 0;

      return {
        ...group,
        balance: Number(group.balance) || 0,
        member_count: Number(group.member_count) || 0,
        icon_name: style.icon_name,
        accent_color: style.accent_color,
        is_primary: index === 0,
        pending_count: pendingCount,
        status:
          pendingCount > 0 ? 'pending' : totalSpent > 0 ? 'ongoing' : 'settled',
      };
    });

    res.json(enriched);
  } catch (error) {
    console.error('fetchGroups error:', error);
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
};

export const fetchActivities = async (req, res) => {
  try {
    const [activities] = await pool.query(`
      SELECT e.id, e.description as title, e.amount, e.category,
        g.name as group_name,
        CASE
          WHEN LOWER(e.category) IN ('restaurant', 'food', 'dining') THEN 'Utensils'
          WHEN LOWER(e.category) IN ('travel', 'transport') THEN 'Plane'
          ELSE 'Receipt'
        END as icon_name,
        CASE
          WHEN TIMESTAMPDIFF(HOUR, e.date, NOW()) < 1 THEN 'Just now'
          WHEN TIMESTAMPDIFF(HOUR, e.date, NOW()) < 24 THEN CONCAT(TIMESTAMPDIFF(HOUR, e.date, NOW()), 'h ago')
          WHEN TIMESTAMPDIFF(DAY, e.date, NOW()) < 7 THEN CONCAT(TIMESTAMPDIFF(DAY, e.date, NOW()), 'd ago')
          ELSE DATE_FORMAT(e.date, '%b %d')
        END as time_label
      FROM expenses e
      JOIN group_members gm ON gm.group_id = e.group_id AND gm.user_id = ?
      LEFT JOIN \`groups\` g ON e.group_id = g.id
      ORDER BY e.date DESC
      LIMIT 10
    `, [req.user.id]);
    res.json(activities);
  } catch (error) {
    console.error('fetchActivities error:', error);
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
};

export const fetchGroupMembers = async (req, res) => {
  try {
    const { id } = req.params;
    const [members] = await pool.query(`
      SELECT u.id, u.full_name, u.email, u.profile_picture 
      FROM users u
      JOIN group_members gm ON u.id = gm.user_id
      WHERE gm.group_id = ?
    `, [id]);
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch group members' });
  }
};
