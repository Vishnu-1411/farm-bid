const { query } = require('../config/db');

exports.getAdminOverview = async (req, res) => {
  try {
    const userStats = await query(`
      SELECT
        COUNT(*) as total_users,
        COUNT(*) FILTER (WHERE role = 'seller') as total_sellers,
        COUNT(*) FILTER (WHERE role = 'buyer') as total_buyers,
        COUNT(*) FILTER (WHERE is_verified = true AND role = 'seller') as verified_sellers,
        COUNT(*) FILTER (WHERE is_verified = false AND role = 'seller' AND verification_doc IS NOT NULL) as pending_verifications
      FROM users
    `);

    const listingStats = await query(`
      SELECT
        COUNT(*) as total_listings,
        COUNT(*) FILTER (WHERE status = 'live') as live_auctions,
        COUNT(*) FILTER (WHERE status = 'upcoming') as upcoming_auctions,
        COUNT(*) FILTER (WHERE status = 'completed') as completed_auctions,
        COALESCE(SUM(current_bid) FILTER (WHERE status = 'completed'), 0) as total_settled_volume,
        COALESCE(SUM(current_bid) FILTER (WHERE status = 'live'), 0) as live_pipeline_volume,
        COALESCE(SUM(total_bids), 0) as total_bids_placed
      FROM listings
    `);

    const recentUsers = await query(`
      SELECT id, name, email, role, farm_name, location, is_verified, created_at
      FROM users ORDER BY created_at DESC LIMIT 6
    `);

    const pendingSellers = await query(`
      SELECT id, name, email, farm_name, location, verification_doc, created_at
      FROM users
      WHERE role = 'seller' AND is_verified = false AND verification_doc IS NOT NULL
      ORDER BY created_at DESC
    `);

    res.json({
      stats: {
        users: userStats.rows[0],
        listings: listingStats.rows[0]
      },
      recentUsers: recentUsers.rows,
      pendingVerifications: pendingSellers.rows
    });
  } catch (err) {
    console.error('getAdminOverview error:', err);
    res.status(500).json({ error: 'Failed to retrieve admin analytics.' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { role, search, isVerified } = req.query;
    const conditions = [];
    const params = [];

    if (role && role !== 'all') {
      params.push(role);
      conditions.push(`role = $${params.length}`);
    }
    if (isVerified !== undefined && isVerified !== '') {
      params.push(isVerified === 'true');
      conditions.push(`is_verified = $${params.length}`);
    }
    if (search && search.trim()) {
      params.push(`%${search.trim().toLowerCase()}%`);
      conditions.push(`(LOWER(name) LIKE $${params.length} OR LOWER(email) LIKE $${params.length} OR LOWER(COALESCE(farm_name, '')) LIKE $${params.length})`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT id, name, email, role, phone, location, farm_name, vehicle_type, vehicle_registration, is_verified, verification_doc, rating, created_at
       FROM users ${where} ORDER BY created_at DESC LIMIT 100`,
      params
    );

    res.json({ users: result.rows });
  } catch (err) {
    console.error('getAllUsers error:', err);
    res.status(500).json({ error: 'Failed to retrieve user directory.' });
  }
};

exports.verifySeller = async (req, res) => {
  try {
    const { userId } = req.params;
    const { verify } = req.body; // true or false

    const isVerified = verify !== false;

    const result = await query(
      `UPDATE users SET is_verified = $1 WHERE id = $2 AND role IN ('seller', 'delivery_partner') RETURNING id, name, email, role, is_verified, farm_name`,
      [isVerified, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const user = result.rows[0];

    // Send notification
    await query(
      `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
      [
        user.id,
        isVerified ? (user.role === 'delivery_partner' ? 'Delivery partner profile verified' : 'Farm credentials verified') : 'Verification status updated',
        isVerified
          ? (user.role === 'delivery_partner' ? 'Your delivery partner profile has been verified. You can now view and accept delivery jobs.' : 'Your farm and livestock seller credentials have been reviewed and verified by FarmBid compliance.')
          : 'Your profile verification status was updated by FarmBid compliance.',
        'verification',
        user.role === 'delivery_partner' ? '/dashboard/delivery' : '/dashboard/seller'
      ]
    );

    res.json({
      message: `Seller verification status updated to ${isVerified ? 'Verified' : 'Unverified'}.`,
      user
    });
  } catch (err) {
    console.error('verifySeller error:', err);
    res.status(500).json({ error: 'Failed to update verification status.' });
  }
};

exports.moderateListing = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { status, is_featured } = req.body;

    const result = await query(
      `UPDATE listings
       SET status = COALESCE($1, status),
           is_featured = COALESCE($2, is_featured)
       WHERE id = $3
       RETURNING *`,
      [status, is_featured, listingId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    res.json({ message: 'Listing moderated successfully.', listing: result.rows[0] });
  } catch (err) {
    console.error('moderateListing error:', err);
    res.status(500).json({ error: 'Failed to moderate listing.' });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const result = await query(
      `SELECT
        o.*,
        l.title as listing_title,
        b.name as buyer_name,
        b.email as buyer_email,
        s.name as seller_name,
        s.farm_name
       FROM orders o
       JOIN listings l ON o.listing_id = l.id
       JOIN users b ON o.buyer_id = b.id
       JOIN users s ON o.seller_id = s.id
       ORDER BY o.created_at DESC`
    );

    res.json({ orders: result.rows });
  } catch (err) {
    console.error('getAllOrders error:', err);
    res.status(500).json({ error: 'Failed to retrieve orders.' });
  }
};
