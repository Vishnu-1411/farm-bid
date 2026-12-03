const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const { generateToken } = require('../middleware/auth');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone, location, farm_name, bio, vehicle_type, vehicle_registration } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const allowedRoles = new Set(['buyer', 'seller', 'delivery_partner']);
    const assignedRole = allowedRoles.has(role) ? role : 'buyer';
    if (assignedRole === 'delivery_partner' && (!phone?.trim() || !vehicle_type?.trim() || !vehicle_registration?.trim())) {
      return res.status(400).json({ error: 'A contact number, vehicle type, and vehicle registration are required for delivery partner registration.' });
    }

    // Check if user exists
    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with this email address already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const defaultAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=123D2A&textColor=ffffff`;

    const result = await query(
      `INSERT INTO users (name, email, password, role, phone, location, farm_name, bio, avatar, is_verified, vehicle_type, vehicle_registration)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id, name, email, role, phone, location, farm_name, bio, avatar, is_verified, vehicle_type, vehicle_registration, rating, review_count, created_at`,
      [
        name.trim(),
        email.toLowerCase().trim(),
        passwordHash,
        assignedRole,
        phone || null,
        location || null,
        assignedRole === 'seller' ? (farm_name || `${name}'s Farm`) : null,
        bio || (assignedRole === 'seller' ? 'Registered farmer & agricultural producer.' : assignedRole === 'delivery_partner' ? 'FarmBid delivery partner.' : 'Registered wholesale & direct buyer.'),
        defaultAvatar,
        false, // Not verified initially until reviewed
        assignedRole === 'delivery_partner' ? vehicle_type.trim() : null,
        assignedRole === 'delivery_partner' ? vehicle_registration.trim() : null
      ]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    // Initial welcome notification
    await query(
      `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
      [
        user.id,
        `Welcome to FarmBid, ${user.name}!`,
        user.role === 'seller'
          ? 'Your seller account has been established. You can now verify your farm credentials and publish your first auction listing.'
          : user.role === 'delivery_partner'
            ? 'Your delivery partner account is ready. Accept nearby FarmBid delivery jobs from your dashboard.'
            : 'Welcome to the premier agricultural marketplace. Explore live auctions and place bids directly on verified produce and livestock.',
        'verification',
        user.role === 'seller' ? '/dashboard/seller' : user.role === 'delivery_partner' ? '/dashboard/delivery' : '/auctions'
      ]
    );

    res.status(201).json({
      message: 'Account registered successfully.',
      token,
      user
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed due to a server error. Please try again.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password, expectedRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const result = await query(
      `SELECT id, name, email, password, role, phone, location, farm_name, farm_latitude, farm_longitude, vehicle_type, vehicle_registration, bio, avatar, is_verified, rating, review_count, created_at
       FROM users WHERE email = $1`,
      [email.toLowerCase().trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // If login requested from specific portal (e.g. Seller Portal), warn or inform if role mismatch
    if (expectedRole && expectedRole !== user.role && user.role !== 'admin') {
      // allow user through but provide clear info
    }

    delete user.password;
    const token = generateToken(user);

    res.json({
      message: 'Logged in successfully.',
      token,
      user
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Authentication failed. Please try again.' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, email, role, phone, location, farm_name, farm_latitude, farm_longitude, vehicle_type, vehicle_registration, bio, avatar, is_verified, rating, review_count, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const user = result.rows[0];

    // Get unread notification count
    const notifs = await query(
      `SELECT count(*) as unread_count FROM notifications WHERE user_id = $1 AND is_read = false`,
      [user.id]
    );
    user.unread_notifications = parseInt(notifs.rows[0].unread_count, 10);

    // Get wishlist count
    const wishlist = await query(
      `SELECT count(*) as wishlist_count FROM wishlist WHERE user_id = $1`,
      [user.id]
    );
    user.wishlist_count = parseInt(wishlist.rows[0].wishlist_count, 10);

    res.json({ user });
  } catch (err) {
    console.error('getMe error:', err);
    res.status(500).json({ error: 'Failed to retrieve profile.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, location, farm_name, farm_latitude, farm_longitude, vehicle_type, vehicle_registration, bio, avatar } = req.body;

    if (farm_latitude != null && (!Number.isFinite(Number(farm_latitude)) || Number(farm_latitude) < -90 || Number(farm_latitude) > 90)) {
      return res.status(400).json({ error: 'Farm latitude must be between -90 and 90 degrees.' });
    }
    if (farm_longitude != null && (!Number.isFinite(Number(farm_longitude)) || Number(farm_longitude) < -180 || Number(farm_longitude) > 180)) {
      return res.status(400).json({ error: 'Farm longitude must be between -180 and 180 degrees.' });
    }

    const result = await query(
      `UPDATE users
       SET name = COALESCE($1, name),
           phone = COALESCE($2, phone),
           location = COALESCE($3, location),
           farm_name = COALESCE($4, farm_name),
           farm_latitude = COALESCE($5, farm_latitude),
           farm_longitude = COALESCE($6, farm_longitude),
           vehicle_type = COALESCE($7, vehicle_type),
           vehicle_registration = COALESCE($8, vehicle_registration),
           bio = COALESCE($9, bio),
           avatar = COALESCE($10, avatar)
       WHERE id = $11
       RETURNING id, name, email, role, phone, location, farm_name, farm_latitude, farm_longitude, vehicle_type, vehicle_registration, bio, avatar, is_verified, rating, review_count`,
      [name, phone, location, farm_name, farm_latitude, farm_longitude, vehicle_type, vehicle_registration, bio, avatar, req.user.id]
    );

    if (result.rows[0]?.role === 'seller' && farm_latitude != null && farm_longitude != null) {
      await query(
        `UPDATE listings
         SET latitude = $1, longitude = $2
         WHERE seller_id = $3 AND latitude IS NULL AND longitude IS NULL`,
        [Number(farm_latitude), Number(farm_longitude), req.user.id]
      );
    }

    res.json({
      message: 'Profile updated successfully.',
      user: result.rows[0]
    });
  } catch (err) {
    console.error('updateProfile error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
};

exports.requestVerification = async (req, res) => {
  try {
    const { verification_doc } = req.body;
    await query(
      `UPDATE users SET verification_doc = $1 WHERE id = $2`,
      [verification_doc || '/docs/uploaded-verification.pdf', req.user.id]
    );

    await query(
      `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
      [
        req.user.id,
        'Verification Submission Received',
        'Your agricultural license / USDA credentials have been queued for administrator compliance review.',
        'verification',
        '/dashboard/seller'
      ]
    );

    res.json({ message: 'Verification documentation submitted for review.' });
  } catch (err) {
    console.error('requestVerification error:', err);
    res.status(500).json({ error: 'Failed to submit verification request.' });
  }
};
