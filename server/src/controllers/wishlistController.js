const { query } = require('../config/db');

exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await query(
      `SELECT
        w.id as wishlist_id,
        w.created_at as saved_at,
        l.*,
        c.name as category_name,
        c.slug as category_slug,
        u.name as seller_name,
        u.farm_name,
        u.rating as seller_rating,
        u.is_verified as seller_verified
       FROM wishlist w
       JOIN listings l ON w.listing_id = l.id
       LEFT JOIN categories c ON l.category_id = c.id
       LEFT JOIN users u ON l.seller_id = u.id
       WHERE w.user_id = $1
       ORDER BY w.created_at DESC`,
      [userId]
    );

    res.json({ wishlist: result.rows });
  } catch (err) {
    console.error('getWishlist error:', err);
    res.status(500).json({ error: 'Failed to retrieve wishlist.' });
  }
};

exports.toggleWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { listingId } = req.params;

    const existing = await query(
      `SELECT id FROM wishlist WHERE user_id = $1 AND listing_id = $2`,
      [userId, listingId]
    );

    if (existing.rows.length > 0) {
      await query(`DELETE FROM wishlist WHERE id = $1`, [existing.rows[0].id]);
      return res.json({ saved: false, message: 'Removed from saved wishlist.' });
    } else {
      await query(
        `INSERT INTO wishlist (user_id, listing_id, created_at) VALUES ($1, $2, NOW())`,
        [userId, listingId]
      );
      return res.json({ saved: true, message: 'Added to saved wishlist.' });
    }
  } catch (err) {
    console.error('toggleWishlist error:', err);
    res.status(500).json({ error: 'Failed to update wishlist.' });
  }
};
