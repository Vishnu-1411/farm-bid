const { query } = require('../config/db');

exports.getPlatformStats = async (req, res) => {
  try {
    // 1. Dynamic platform metrics
    const farmersCount = await query(
      `SELECT count(*) as count FROM users WHERE role = 'seller'`
    );
    const activeAuctionsCount = await query(
      `SELECT count(*) as count FROM listings WHERE status = 'live'`
    );
    const successfulTxCount = await query(
      `SELECT count(*) as count FROM orders WHERE status IN ('processing', 'in_transit', 'delivered', 'paid')`
    );
    const categoriesCount = await query(
      `SELECT count(*) as count FROM categories`
    );
    const totalTraded = await query(
      `SELECT COALESCE(SUM(amount), 0) as total FROM orders`
    );

    // 2. Featured Verified Farmers
    const farmersRes = await query(
      `SELECT
        u.id,
        u.name,
        u.farm_name,
        u.location,
        u.avatar,
        u.bio,
        u.rating,
        u.review_count,
        u.is_verified,
        COUNT(l.id) as active_listings_count
       FROM users u
       LEFT JOIN listings l ON u.id = l.seller_id AND l.status = 'live'
       WHERE u.role = 'seller'
       GROUP BY u.id, u.name, u.farm_name, u.location, u.avatar, u.bio, u.rating, u.review_count, u.is_verified
       ORDER BY u.is_verified DESC, u.rating DESC
       LIMIT 6`
    );

    // 3. Testimonials with verified buyer & seller data
    const testimonialsRes = await query(
      `SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        b.name as buyer_name,
        b.avatar as buyer_avatar,
        b.location as buyer_location,
        s.farm_name as seller_farm,
        s.name as seller_name,
        l.title as listing_title
       FROM reviews r
       JOIN users b ON r.buyer_id = b.id
       JOIN users s ON r.seller_id = s.id
       LEFT JOIN listings l ON r.listing_id = l.id
       ORDER BY r.created_at DESC
       LIMIT 4`
    );

    res.json({
      stats: {
        registeredFarmers: parseInt(farmersCount.rows[0].count, 10),
        activeAuctions: parseInt(activeAuctionsCount.rows[0].count, 10),
        successfulTransactions: parseInt(successfulTxCount.rows[0].count, 10),
        availableCategories: parseInt(categoriesCount.rows[0].count, 10),
        totalTradedVolume: parseFloat(totalTraded.rows[0].total)
      },
      featuredFarmers: farmersRes.rows,
      testimonials: testimonialsRes.rows
    });
  } catch (err) {
    console.error('getPlatformStats error:', err);
    res.status(500).json({ error: 'Failed to retrieve platform statistics.' });
  }
};
