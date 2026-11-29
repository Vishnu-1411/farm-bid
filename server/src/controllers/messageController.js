const { query } = require('../config/db');

exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get list of users the current user has exchanged messages with
    const result = await query(
      `SELECT DISTINCT ON (partner_id)
        partner_id,
        partner_name,
        partner_avatar,
        partner_farm,
        partner_role,
        last_message,
        last_message_time,
        unread_count
      FROM (
        SELECT
          CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END as partner_id,
          u.name as partner_name,
          u.avatar as partner_avatar,
          u.farm_name as partner_farm,
          u.role as partner_role,
          m.content as last_message,
          m.created_at as last_message_time,
          (SELECT COUNT(*) FROM messages unread WHERE unread.sender_id = u.id AND unread.receiver_id = $1 AND unread.is_read = false) as unread_count
        FROM messages m
        JOIN users u ON (CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END) = u.id
        WHERE m.sender_id = $1 OR m.receiver_id = $1
        ORDER BY CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END, m.created_at DESC
      ) t
      ORDER BY partner_id, last_message_time DESC`,
      [userId]
    );

    res.json({ conversations: result.rows });
  } catch (err) {
    console.error('getConversations error:', err);
    res.status(500).json({ error: 'Failed to retrieve conversations.' });
  }
};

exports.getMessagesWithUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const { partnerId } = req.params;

    // Mark unread messages from this partner as read
    await query(
      `UPDATE messages SET is_read = true WHERE sender_id = $1 AND receiver_id = $2 AND is_read = false`,
      [partnerId, userId]
    );

    const result = await query(
      `SELECT m.*, s.name as sender_name, s.avatar as sender_avatar
       FROM messages m
       JOIN users s ON m.sender_id = s.id
       WHERE (m.sender_id = $1 AND m.receiver_id = $2)
          OR (m.sender_id = $2 AND m.receiver_id = $1)
       ORDER BY m.created_at ASC`,
      [userId, partnerId]
    );

    const partnerRes = await query(
      `SELECT id, name, avatar, farm_name, role, location, is_verified FROM users WHERE id = $1`,
      [partnerId]
    );

    res.json({
      partner: partnerRes.rows[0] || null,
      messages: result.rows
    });
  } catch (err) {
    console.error('getMessagesWithUser error:', err);
    res.status(500).json({ error: 'Failed to retrieve message thread.' });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiver_id, content, listing_id } = req.body;

    if (!receiver_id || !content || !content.trim()) {
      return res.status(400).json({ error: 'Receiver and non-empty message content are required.' });
    }

    const result = await query(
      `INSERT INTO messages (sender_id, receiver_id, listing_id, content, is_read, created_at)
       VALUES ($1, $2, $3, $4, false, NOW())
       RETURNING *`,
      [senderId, parseInt(receiver_id, 10), listing_id ? parseInt(listing_id, 10) : null, content.trim()]
    );

    const msg = result.rows[0];

    // Create notification for receiver
    await query(
      `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
      [
        receiver_id,
        `New Message from ${req.user.name}`,
        content.trim().length > 60 ? content.trim().substring(0, 57) + '...' : content.trim(),
        'message',
        `/messages?user=${senderId}`
      ]
    );

    res.status(201).json({ message: 'Message sent successfully.', data: msg });
  } catch (err) {
    console.error('sendMessage error:', err);
    res.status(500).json({ error: 'Failed to send message.' });
  }
};
