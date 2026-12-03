const { query } = require('../config/db');

exports.createOrderReview = async (req, res) => {
  try {
    const { orderId } = req.params;
    const trust = Number(req.body.trust_rating);
    const honesty = Number(req.body.honesty_rating);
    const comment = String(req.body.comment || '').trim();
    if (![trust, honesty].every((v) => Number.isInteger(v) && v >= 1 && v <= 5)) {
      return res.status(400).json({ error: 'Trust and honesty ratings must each be from 1 to 5.' });
    }
    if (comment.length > 500) return res.status(400).json({ error: 'Review notes must be 500 characters or fewer.' });
    const orderRes = await query(
      `SELECT id, listing_id, buyer_id, seller_id, status FROM orders WHERE id = $1`, [orderId]
    );
    const order = orderRes.rows[0];
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    if (order.status !== 'delivered') return res.status(400).json({ error: 'Reviews are available after the order is marked delivered.' });
    const reviewerId = Number(req.user.id);
    let targetId;
    if (reviewerId === Number(order.buyer_id)) targetId = order.seller_id;
    else if (reviewerId === Number(order.seller_id)) targetId = order.buyer_id;
    else return res.status(403).json({ error: 'Only the buyer or seller on this order can leave a review.' });

    const saved = await query(
      `INSERT INTO reviews (seller_id, buyer_id, listing_id, order_id, reviewer_id, target_id, rating, trust_rating, honesty_rating, comment)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id, order_id, reviewer_id, target_id, trust_rating, honesty_rating, comment, created_at`,
      [order.seller_id, order.buyer_id, order.listing_id, order.id, reviewerId, targetId, Math.round((trust + honesty) / 2), trust, honesty, comment]
    );
    await query(
      `UPDATE users SET
         trust_rating = (SELECT AVG(trust_rating)::numeric(3,2) FROM reviews WHERE target_id = $1 AND trust_rating IS NOT NULL),
         honesty_rating = (SELECT AVG(honesty_rating)::numeric(3,2) FROM reviews WHERE target_id = $1 AND honesty_rating IS NOT NULL),
         rating = (SELECT AVG(((trust_rating + honesty_rating)::numeric / 2))::numeric(3,2) FROM reviews WHERE target_id = $1 AND trust_rating IS NOT NULL AND honesty_rating IS NOT NULL),
         review_count = (SELECT COUNT(*)::integer FROM reviews WHERE target_id = $1 AND trust_rating IS NOT NULL AND honesty_rating IS NOT NULL)
       WHERE id = $1`, [targetId]
    );
    res.status(201).json({ message: 'Review submitted. Trust scores now reflect completed orders.', review: saved.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'You have already reviewed this order.' });
    console.error('createOrderReview error:', err);
    res.status(500).json({ error: 'Could not submit the review.' });
  }
};

exports.getUserReviews = async (req, res) => {
  try {
    const result = await query(
      `SELECT r.id, r.trust_rating, r.honesty_rating, r.comment, r.created_at, u.name AS reviewer_name
       FROM reviews r JOIN users u ON u.id = r.reviewer_id
       WHERE r.target_id = $1 ORDER BY r.created_at DESC LIMIT 100`, [req.params.userId]
    );
    res.json({ reviews: result.rows });
  } catch (err) {
    console.error('getUserReviews error:', err);
    res.status(500).json({ error: 'Could not load reviews.' });
  }
};
