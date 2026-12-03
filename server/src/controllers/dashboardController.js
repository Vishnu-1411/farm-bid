const { query } = require('../config/db');
const { createNotification } = require('../services/notificationService');

exports.getSellerDashboard = async (req, res) => {
  try {
    const sellerId = req.user.id;

    // 1. Summary stats
    const statsRes = await query(
      `SELECT
        COUNT(*) as total_listings,
        COUNT(*) FILTER (WHERE status = 'live') as active_auctions,
        COUNT(*) FILTER (WHERE status = 'completed') as completed_auctions,
        COUNT(*) FILTER (WHERE status = 'upcoming') as upcoming_auctions,
        COALESCE(SUM(current_bid) FILTER (WHERE status = 'completed'), 0) as total_earnings,
        COALESCE(SUM(total_bids), 0) as total_bids_received
       FROM listings
       WHERE seller_id = $1`,
      [sellerId]
    );

    const stats = statsRes.rows[0];

    // 2. Listings
    const listingsRes = await query(
      `SELECT
        l.*,
        c.name as category_name,
        c.slug as category_slug,
        w.name as winner_name
       FROM listings l
       LEFT JOIN categories c ON l.category_id = c.id
       LEFT JOIN users w ON l.winner_id = w.id
       WHERE l.seller_id = $1
       ORDER BY l.created_at DESC`,
      [sellerId]
    );

    // 3. Recent incoming bids on seller's items
    const recentBidsRes = await query(
      `SELECT
        b.id,
        b.amount,
        b.created_at,
        b.listing_id,
        l.title as listing_title,
        l.status as listing_status,
        u.name as bidder_name,
        u.avatar as bidder_avatar
       FROM bids b
       JOIN listings l ON b.listing_id = l.id
       JOIN users u ON b.bidder_id = u.id
       WHERE l.seller_id = $1
       ORDER BY b.created_at DESC
       LIMIT 15`,
      [sellerId]
    );

    // 4. Sold orders
    const ordersRes = await query(
      `SELECT
        o.*,
        l.title as listing_title,
        l.images as listing_images,
        l.latitude as pickup_latitude,
        l.longitude as pickup_longitude,
        dp.name as delivery_partner_name,
        dp.phone as delivery_partner_phone,
        dp.vehicle_type as delivery_partner_vehicle_type,
        dp.vehicle_registration as delivery_partner_vehicle_registration,
        b.name as buyer_name,
        b.email as buyer_email,
        b.phone as buyer_phone, b.rating as buyer_rating, b.trust_rating as buyer_trust_rating,
        b.honesty_rating as buyer_honesty_rating, b.review_count as buyer_review_count,
        EXISTS (SELECT 1 FROM reviews r WHERE r.order_id=o.id AND r.reviewer_id=$1) AS reviewed_by_me
       FROM orders o
       JOIN listings l ON o.listing_id = l.id
       LEFT JOIN users dp ON dp.id = o.delivery_partner_id
       JOIN users b ON o.buyer_id = b.id
       WHERE o.seller_id = $1
       ORDER BY o.created_at DESC`,
      [sellerId]
    );

    // 5. Verification info
    const userRes = await query(
      `SELECT is_verified, verification_doc, rating, review_count, farm_name FROM users WHERE id = $1`,
      [sellerId]
    );

    res.json({
      stats: {
        totalListings: parseInt(stats.total_listings, 10),
        activeAuctions: parseInt(stats.active_auctions, 10),
        completedAuctions: parseInt(stats.completed_auctions, 10),
        upcomingAuctions: parseInt(stats.upcoming_auctions, 10),
        totalEarnings: parseFloat(stats.total_earnings),
        totalBidsReceived: parseInt(stats.total_bids_received, 10)
      },
      sellerProfile: userRes.rows[0],
      listings: listingsRes.rows,
      recentBids: recentBidsRes.rows,
      orders: ordersRes.rows
    });
  } catch (err) {
    console.error('getSellerDashboard error:', err);
    res.status(500).json({ error: 'Failed to retrieve seller dashboard data.' });
  }
};

exports.getBuyerDashboard = async (req, res) => {
  try {
    const buyerId = req.user.id;

    // 1. Distinct listings user has bid on
    const userBids = await query(
      `SELECT
        l.id as listing_id,
        l.title,
        l.images,
        l.status,
        l.current_bid,
        l.starting_price,
        l.bid_increment,
        l.end_time,
        l.winner_id,
        c.name as category_name,
        s.name as seller_name,
        s.farm_name,
        MAX(b.amount) as my_highest_bid,
        COUNT(b.id) as my_bids_count
       FROM bids b
       JOIN listings l ON b.listing_id = l.id
       LEFT JOIN categories c ON l.category_id = c.id
       LEFT JOIN users s ON l.seller_id = s.id
       WHERE b.bidder_id = $1
       GROUP BY l.id, l.title, l.images, l.status, l.current_bid, l.starting_price, l.bid_increment, l.end_time, l.winner_id, c.name, s.name, s.farm_name
       ORDER BY l.end_time ASC`,
      [buyerId]
    );

    // Calculate winning status
    const activeBids = userBids.rows.map(item => {
      const isLive = item.status === 'live';
      const isHighest = parseFloat(item.my_highest_bid) === parseFloat(item.current_bid);
      return {
        ...item,
        is_winning: isHighest,
        status_label: isLive ? (isHighest ? 'Leading Bidder' : 'Outbid') : (item.winner_id === buyerId ? 'Won' : 'Ended')
      };
    });

    const leadingCount = activeBids.filter(b => b.status === 'live' && b.is_winning).length;
    const outbidCount = activeBids.filter(b => b.status === 'live' && !b.is_winning).length;

    // 2. Won auctions and orders
    const ordersRes = await query(
      `SELECT
        o.*,
        l.title as listing_title,
        l.images as listing_images,
        l.type as listing_type,
        l.location as farm_location,
        l.latitude as farm_latitude,
        l.longitude as farm_longitude,
        dp.name as delivery_partner_name,
        dp.phone as delivery_partner_phone,
        dp.vehicle_type as delivery_partner_vehicle_type,
        dp.vehicle_registration as delivery_partner_vehicle_registration,
        s.name as seller_name,
        s.farm_name,
        s.phone as seller_phone,
        s.location as seller_location, s.rating as seller_rating, s.trust_rating as seller_trust_rating,
        s.honesty_rating as seller_honesty_rating, s.review_count as seller_review_count,
        EXISTS (SELECT 1 FROM reviews r WHERE r.order_id=o.id AND r.reviewer_id=$1) AS reviewed_by_me
       FROM orders o
       JOIN listings l ON o.listing_id = l.id
       LEFT JOIN users dp ON dp.id = o.delivery_partner_id
       JOIN users s ON o.seller_id = s.id
       WHERE o.buyer_id = $1
       ORDER BY o.created_at DESC`,
      [buyerId]
    );

    const totalSpent = ordersRes.rows.reduce((sum, o) => sum + parseFloat(o.amount || 0), 0);

    // 3. Wishlist items
    const wishlistRes = await query(
      `SELECT
        w.id as wishlist_id,
        w.created_at as saved_at,
        l.*,
        c.name as category_name,
        s.name as seller_name,
        s.farm_name,
        s.rating as seller_rating
       FROM wishlist w
       JOIN listings l ON w.listing_id = l.id
       LEFT JOIN categories c ON l.category_id = c.id
       LEFT JOIN users s ON l.seller_id = s.id
       WHERE w.user_id = $1
       ORDER BY w.created_at DESC`,
      [buyerId]
    );

    // 4. Notifications
    const notifsRes = await query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20`,
      [buyerId]
    );

    res.json({
      stats: {
        activeBidsCount: activeBids.filter(b => b.status === 'live').length,
        leadingCount,
        outbidCount,
        wonCount: ordersRes.rows.length,
        totalSpent,
        wishlistCount: wishlistRes.rows.length
      },
      activeBids,
      orders: ordersRes.rows,
      wishlist: wishlistRes.rows,
      notifications: notifsRes.rows
    });
  } catch (err) {
    console.error('getBuyerDashboard error:', err);
    res.status(500).json({ error: 'Failed to retrieve buyer dashboard data.' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, tracking_number } = req.body;
    if (!['processing', 'in_transit', 'delivered'].includes(status)) {
      return res.status(400).json({ error: 'Choose a valid order status.' });
    }
    const current = await query('SELECT * FROM orders WHERE id=$1', [orderId]);
    const orderBefore = current.rows[0];
    if (!orderBefore) return res.status(404).json({ error: 'Order not found.' });
    const isAdmin = req.user.role === 'admin';
    const isSeller = Number(orderBefore.seller_id) === Number(req.user.id);
    const isBuyer = Number(orderBefore.buyer_id) === Number(req.user.id);
    const isDeliveryPartner = Number(orderBefore.delivery_partner_id) === Number(req.user.id);
    if (!isAdmin && !isSeller && !isBuyer && !isDeliveryPartner) return res.status(403).json({ error: 'You are not a participant in this order.' });
    if (!isAdmin && ((status === 'delivered' && !isBuyer) || (status !== 'delivered' && !isSeller && !isDeliveryPartner))) {
      return res.status(403).json({ error: 'Sellers or assigned delivery partners update dispatch status; buyers confirm delivery.' });
    }
    if (!isAdmin && isDeliveryPartner && status !== 'in_transit') return res.status(403).json({ error: 'Delivery partners can only mark an assigned order in transit.' });
    if (!isAdmin && status === 'processing' && orderBefore.status !== 'processing') return res.status(400).json({ error: 'Order status cannot be moved backwards.' });
    if (!isAdmin && status === 'in_transit' && !['processing', 'in_transit'].includes(orderBefore.status)) return res.status(400).json({ error: 'Only processing orders can be dispatched.' });
    if (!isAdmin && status === 'delivered' && !['in_transit', 'delivered'].includes(orderBefore.status)) return res.status(400).json({ error: 'Confirm delivery after the order is in transit.' });
    const result = await query(
      `UPDATE orders SET status=$1, tracking_number=COALESCE($2, tracking_number) WHERE id=$3 RETURNING *`,
      [status, tracking_number || null, orderId]
    );
    const order = result.rows[0];
    const recipientId = isBuyer ? order.seller_id : order.buyer_id;
    await createNotification({
      userId: recipientId,
      title: `Order ${status.replace('_',' ')}`,
      message: `Order #${order.id} status changed to ${status.replace('_',' ')}${tracking_number ? `; tracking: ${tracking_number}` : ''}.`,
      type: 'order_status',
      link: isBuyer ? '/dashboard/seller?tab=orders' : '/dashboard/buyer?tab=orders'
    });
    res.json({ message: 'Order status updated successfully.', order });
  } catch (err) {
    console.error('updateOrderStatus error:', err);
    res.status(500).json({ error: 'Failed to update order status.' });
  }
};
