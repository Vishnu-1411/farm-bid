const { query } = require('../config/db');
const { createNotification } = require('../services/notificationService');

function validPoint(latitude, longitude) {
  return latitude != null && latitude !== '' && longitude != null && longitude !== ''
    && Number.isFinite(Number(latitude)) && Number(latitude) >= -90 && Number(latitude) <= 90
    && Number.isFinite(Number(longitude)) && Number(longitude) >= -180 && Number(longitude) <= 180;
}

async function partnerIsVerified(partnerId) {
  const result = await query(`SELECT is_verified FROM users WHERE id=$1 AND role='delivery_partner'`, [partnerId]);
  return result.rows[0]?.is_verified === true;
}

exports.getPartnerJobs = async (req, res) => {
  try {
    const partnerId = req.user.id;
    if (!await partnerIsVerified(partnerId)) return res.status(403).json({ error: 'Your delivery partner profile must be verified before viewing or accepting delivery jobs.' });
    const [available, assigned] = await Promise.all([
      query(
        `SELECT o.id AS order_id, o.amount, o.created_at, b.location AS dropoff_area,
                l.title AS listing_title, l.type AS listing_type, l.location AS pickup_address,
                l.latitude AS pickup_latitude, l.longitude AS pickup_longitude,
                s.name AS seller_name, s.location AS seller_location
         FROM orders o JOIN listings l ON l.id=o.listing_id JOIN users s ON s.id=o.seller_id JOIN users b ON b.id=o.buyer_id
         WHERE o.status='processing' AND o.delivery_partner_id IS NULL
           AND o.dropoff_latitude IS NOT NULL AND o.dropoff_longitude IS NOT NULL
         ORDER BY o.created_at ASC LIMIT 100`
      ),
      query(
        `SELECT o.id AS order_id, o.amount, o.status, o.created_at, o.dropoff_address,
                o.dropoff_latitude, o.dropoff_longitude, o.delivery_latitude, o.delivery_longitude,
                o.delivery_location_updated_at, o.tracking_number,
                l.title AS listing_title, l.type AS listing_type, l.location AS pickup_address,
                l.latitude AS pickup_latitude, l.longitude AS pickup_longitude,
                b.name AS buyer_name, b.phone AS buyer_phone, s.name AS seller_name, s.phone AS seller_phone
         FROM orders o JOIN listings l ON l.id=o.listing_id
         JOIN users b ON b.id=o.buyer_id JOIN users s ON s.id=o.seller_id
         WHERE o.delivery_partner_id=$1 AND o.status IN ('processing','in_transit')
         ORDER BY o.created_at DESC`,
        [partnerId]
      )
    ]);
    res.json({ verified: true, availableJobs: available.rows, assignedJobs: assigned.rows });
  } catch (error) {
    console.error('getPartnerJobs error:', error);
    res.status(500).json({ error: 'Could not load delivery jobs.' });
  }
};

exports.claimJob = async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!await partnerIsVerified(req.user.id)) return res.status(403).json({ error: 'Your delivery partner profile must be verified before accepting jobs.' });
    const claimed = await query(
      `UPDATE orders SET delivery_partner_id=$1
       WHERE id=$2 AND status='processing' AND delivery_partner_id IS NULL
         AND dropoff_latitude IS NOT NULL AND dropoff_longitude IS NOT NULL
       RETURNING id`,
      [req.user.id, orderId]
    );
    if (!claimed.rows.length) return res.status(409).json({ error: 'This delivery was already assigned or is no longer available.' });
    const details = await query('SELECT buyer_id, seller_id, id FROM orders WHERE id=$1', [orderId]);
    for (const userId of [details.rows[0].buyer_id, details.rows[0].seller_id]) {
      await createNotification({
        userId,
        title: 'Delivery partner assigned',
        message: `${req.user.name || 'A FarmBid delivery partner'} accepted order #${orderId}. Contact details are available in your order page.`,
        type: 'delivery_partner_assigned',
        link: userId === details.rows[0].buyer_id ? '/dashboard/buyer?tab=orders' : '/dashboard/seller?tab=orders'
      });
    }
    res.json({ message: 'Delivery job accepted.' });
  } catch (error) {
    console.error('claimJob error:', error);
    res.status(500).json({ error: 'Could not accept this delivery job.' });
  }
};

exports.saveDestination = async (req, res) => {
  try {
    const { address, latitude, longitude } = req.body;
    if (!address?.trim() || !validPoint(latitude, longitude)) {
      return res.status(400).json({ error: 'Enter a delivery address and choose its location on the map.' });
    }
    const result = await query(
      `UPDATE orders SET dropoff_address=$1, dropoff_latitude=$2, dropoff_longitude=$3
       WHERE id=$4 AND buyer_id=$5 AND status='processing' AND delivery_partner_id IS NULL
       RETURNING id`,
      [address.trim(), Number(latitude), Number(longitude), req.params.orderId, req.user.id]
    );
    if (!result.rows.length) return res.status(409).json({ error: 'Delivery details can only be changed before a partner accepts the order.' });
    res.json({ message: 'Delivery destination saved.' });
  } catch (error) {
    console.error('saveDestination error:', error);
    res.status(500).json({ error: 'Could not save the delivery destination.' });
  }
};

exports.startDelivery = async (req, res) => {
  try {
    if (!await partnerIsVerified(req.user.id)) return res.status(403).json({ error: 'Your delivery partner verification is not active.' });
    const result = await query(
      `UPDATE orders SET status='in_transit'
       WHERE id=$1 AND delivery_partner_id=$2 AND status='processing'
       RETURNING id, buyer_id, seller_id`,
      [req.params.orderId, req.user.id]
    );
    if (!result.rows.length) return res.status(409).json({ error: 'Only the assigned partner can start an order that is awaiting pickup.' });
    const order = result.rows[0];
    for (const userId of [order.buyer_id, order.seller_id]) {
      await createNotification({
        userId,
        title: 'Delivery is on the way',
        message: `The delivery partner started order #${order.id}. Live location tracking is now available.`,
        type: 'order_status',
        link: userId === order.buyer_id ? '/dashboard/buyer?tab=orders' : '/dashboard/seller?tab=orders'
      });
    }
    res.json({ message: 'Delivery started. Share your location to enable buyer tracking.' });
  } catch (error) {
    console.error('startDelivery error:', error);
    res.status(500).json({ error: 'Could not start delivery.' });
  }
};

exports.updateLocation = async (req, res) => {
  try {
    if (!await partnerIsVerified(req.user.id)) return res.status(403).json({ error: 'Your delivery partner verification is not active.' });
    const { latitude, longitude } = req.body;
    if (!validPoint(latitude, longitude)) return res.status(400).json({ error: 'A valid map position is required.' });
    const result = await query(
      `UPDATE orders SET delivery_latitude=$1, delivery_longitude=$2, delivery_location_updated_at=NOW()
       WHERE id=$3 AND delivery_partner_id=$4 AND status='in_transit'
       RETURNING delivery_location_updated_at`,
      [Number(latitude), Number(longitude), req.params.orderId, req.user.id]
    );
    if (!result.rows.length) return res.status(409).json({ error: 'Location can only be shared for your assigned order while it is in transit.' });
    res.json({ updatedAt: result.rows[0].delivery_location_updated_at });
  } catch (error) {
    console.error('updateLocation error:', error);
    res.status(500).json({ error: 'Could not update delivery location.' });
  }
};

exports.getTracking = async (req, res) => {
  try {
    const result = await query(
      `SELECT o.id AS order_id, o.status, o.tracking_number,
              o.dropoff_address, o.dropoff_latitude, o.dropoff_longitude,
              o.delivery_latitude, o.delivery_longitude, o.delivery_location_updated_at,
              l.title AS listing_title, l.location AS pickup_address,
              l.latitude AS pickup_latitude, l.longitude AS pickup_longitude,
              dp.id AS partner_id, dp.name AS partner_name, dp.phone AS partner_phone,
              dp.vehicle_type AS partner_vehicle_type, dp.vehicle_registration AS partner_vehicle_registration
       FROM orders o JOIN listings l ON l.id=o.listing_id
       LEFT JOIN users dp ON dp.id=o.delivery_partner_id
       WHERE o.id=$1 AND ($2= o.buyer_id OR $2=o.seller_id OR $2=o.delivery_partner_id)` ,
      [req.params.orderId, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Delivery order not found.' });
    res.json({ tracking: result.rows[0] });
  } catch (error) {
    console.error('getTracking error:', error);
    res.status(500).json({ error: 'Could not load delivery tracking.' });
  }
};
