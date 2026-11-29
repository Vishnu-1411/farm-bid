const { query } = require('../config/db');

exports.getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30`,
      [userId]
    );

    const unreadCount = await query(
      `SELECT count(*) as count FROM notifications WHERE user_id = $1 AND is_read = false`,
      [userId]
    );

    res.json({
      notifications: result.rows,
      unreadCount: parseInt(unreadCount.rows[0].count, 10)
    });
  } catch (err) {
    console.error('getNotifications error:', err);
    res.status(500).json({ error: 'Failed to retrieve notifications.' });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    const userId = req.user.id;
    await query(`UPDATE notifications SET is_read = true WHERE user_id = $1`, [userId]);
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    console.error('markAllRead error:', err);
    res.status(500).json({ error: 'Failed to update notifications.' });
  }
};

exports.markRead = async (req, res) => {
  try {
    const { id } = req.params;
    await query(`UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2`, [id, req.user.id]);
    res.json({ message: 'Notification marked as read.' });
  } catch (err) {
    console.error('markRead error:', err);
    res.status(500).json({ error: 'Failed to update notification.' });
  }
};
