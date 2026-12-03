const { query } = require('../config/db');
const { notifyBuyersAuctionStarted } = require('../services/notificationService');

exports.getCategories = async (req, res) => {
  try {
    const result = await query('SELECT * FROM categories ORDER BY id ASC');
    res.json({ categories: result.rows });
  } catch (err) {
    console.error('getCategories error:', err);
    res.status(500).json({ error: 'Failed to retrieve categories.' });
  }
};

exports.getAllListings = async (req, res) => {
  try {
    const {
      type,
      category,
      status = 'all',
      search,
      location,
      minPrice,
      maxPrice,
      sort = 'ending_soon',
      sellerId,
      featured,
      limit = 50,
      offset = 0
    } = req.query;

    const conditions = [];
    const params = [];

    // Filter by type (livestock vs produce)
    if (type && type !== 'all') {
      params.push(type);
      conditions.push(`l.type = $${params.length}`);
    }

    // Filter by category slug or id
    if (category && category !== 'all') {
      if (!isNaN(category)) {
        params.push(parseInt(category, 10));
        conditions.push(`l.category_id = $${params.length}`);
      } else {
        params.push(category);
        conditions.push(`c.slug = $${params.length}`);
      }
    }

    // Filter by status ('live', 'upcoming', 'completed', or 'all')
    if (status && status !== 'all') {
      params.push(status);
      conditions.push(`l.status = $${params.length}`);
    }

    // Search keyword in title or description or breed/variety
    if (search && search.trim()) {
      params.push(`%${search.trim().toLowerCase()}%`);
      conditions.push(`(
        LOWER(l.title) LIKE $${params.length} OR
        LOWER(l.description) LIKE $${params.length} OR
        LOWER(COALESCE(l.animal_breed, '')) LIKE $${params.length} OR
        LOWER(COALESCE(l.produce_variety, '')) LIKE $${params.length} OR
        LOWER(l.location) LIKE $${params.length}
      )`);
    }

    // Location filter
    if (location && location.trim()) {
      params.push(`%${location.trim().toLowerCase()}%`);
      conditions.push(`LOWER(l.location) LIKE $${params.length}`);
    }

    // Price filters
    if (minPrice && !isNaN(minPrice)) {
      params.push(parseFloat(minPrice));
      conditions.push(`l.current_bid >= $${params.length}`);
    }
    if (maxPrice && !isNaN(maxPrice)) {
      params.push(parseFloat(maxPrice));
      conditions.push(`l.current_bid <= $${params.length}`);
    }

    // Seller ID filter
    if (sellerId && !isNaN(sellerId)) {
      params.push(parseInt(sellerId, 10));
      conditions.push(`l.seller_id = $${params.length}`);
    }

    // Featured filter
    if (featured === 'true') {
      conditions.push(`l.is_featured = true`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Sort order
    let orderBy = 'l.end_time ASC';
    if (sort === 'ending_soon') {
      orderBy = "CASE WHEN l.status = 'live' THEN 1 WHEN l.status = 'upcoming' THEN 2 ELSE 3 END, l.end_time ASC";
    } else if (sort === 'highest_bid') {
      orderBy = 'l.current_bid DESC';
    } else if (sort === 'lowest_bid' || sort === 'price_low') {
      orderBy = 'l.current_bid ASC';
    } else if (sort === 'newest') {
      orderBy = 'l.created_at DESC';
    } else if (sort === 'most_bids') {
      orderBy = 'l.total_bids DESC';
    }

    params.push(parseInt(limit, 10));
    const limitClause = `LIMIT $${params.length}`;
    params.push(parseInt(offset, 10));
    const offsetClause = `OFFSET $${params.length}`;

    const sql = `
      SELECT
        l.*,
        c.name as category_name,
        c.slug as category_slug,
        c.icon as category_icon,
        u.name as seller_name,
        u.farm_name,
        u.avatar as seller_avatar,
        u.is_verified as seller_verified,
        u.rating as seller_rating,
        u.trust_rating as seller_trust_rating,
        u.honesty_rating as seller_honesty_rating,
        u.review_count as seller_review_count
      FROM listings l
      LEFT JOIN categories c ON l.category_id = c.id
      LEFT JOIN users u ON l.seller_id = u.id
      ${whereClause}
      ORDER BY ${orderBy}
      ${limitClause} ${offsetClause}
    `;

    const result = await query(sql, params);

    // Get total count
    const countSql = `
      SELECT count(*) as total
      FROM listings l
      LEFT JOIN categories c ON l.category_id = c.id
      LEFT JOIN users u ON l.seller_id = u.id
      ${whereClause}
    `;
    const countResult = await query(countSql, params.slice(0, -2));

    res.json({
      listings: result.rows,
      total: parseInt(countResult.rows[0].total, 10),
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10)
    });
  } catch (err) {
    console.error('getAllListings error:', err);
    res.status(500).json({ error: 'Failed to retrieve listings.' });
  }
};

exports.getListingById = async (req, res) => {
  try {
    const { id } = req.params;

    const listRes = await query(
      `SELECT
        l.*,
        c.name as category_name,
        c.slug as category_slug,
        c.icon as category_icon,
        u.id as seller_id,
        u.name as seller_name,
        u.farm_name,
        u.email as seller_email,
        u.phone as seller_phone,
        u.location as seller_location,
        u.avatar as seller_avatar,
        u.bio as seller_bio,
        u.is_verified as seller_verified,
        u.rating as seller_rating,
        u.trust_rating as seller_trust_rating,
        u.honesty_rating as seller_honesty_rating,
        u.review_count as seller_review_count,
        w.name as winner_name
      FROM listings l
      LEFT JOIN categories c ON l.category_id = c.id
      LEFT JOIN users u ON l.seller_id = u.id
      LEFT JOIN users w ON l.winner_id = w.id
      WHERE l.id = $1`,
      [id]
    );

    if (listRes.rows.length === 0) {
      return res.status(404).json({ error: 'Auction listing not found.' });
    }

    const listing = listRes.rows[0];

    // Get bid history with bidder names (anonymized alias like "D*** K." for privacy if desired or first name)
    const bidsRes = await query(
      `SELECT
        b.id,
        b.amount,
        b.created_at,
        b.bidder_id,
        u.name as bidder_name,
        u.avatar as bidder_avatar
      FROM bids b
      JOIN users u ON b.bidder_id = u.id
      WHERE b.listing_id = $1
      ORDER BY b.amount DESC, b.created_at DESC`,
      [id]
    );

    listing.bids = bidsRes.rows;

    // Get seller reviews
    const reviewsRes = await query(
      `SELECT r.*, u.name as reviewer_name, u.avatar as reviewer_avatar
       FROM reviews r
       JOIN users u ON r.buyer_id = u.id
       WHERE r.seller_id = $1
       ORDER BY r.created_at DESC
       LIMIT 5`,
      [listing.seller_id]
    );
    listing.seller_reviews = reviewsRes.rows;

    res.json({ listing });
  } catch (err) {
    console.error('getListingById error:', err);
    res.status(500).json({ error: 'Failed to retrieve auction listing.' });
  }
};

exports.createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      category_id,
      type,
      quality_grade,
      location,
      latitude,
      longitude,
      starting_price,
      reserve_price,
      bid_increment,
      start_time,
      end_time,
      images,
      video_url,
      // Livestock attributes
      animal_breed,
      animal_age,
      animal_gender,
      animal_weight,
      animal_health_record,
      animal_vaccination_status,
      // Produce attributes
      produce_variety,
      produce_quantity,
      produce_unit,
      produce_harvest_date,
      produce_freshness_duration,
      is_organic_certified,
      organic_cert_details
    } = req.body;

    if (!title || !description || !category_id || !starting_price || !start_time || !end_time) {
      return res.status(400).json({
        error: 'Title, description, category, starting price, and auction time boundaries are required.'
      });
    }
    const priceFloor = parseFloat(starting_price);
    const minimumSellingPrice = reserve_price == null || reserve_price === '' ? null : parseFloat(reserve_price);
    const qualityGrades = new Set(['Excellent', 'Very Good', 'Good', 'Grade A', 'Grade B', 'Standard']);
    if (!Number.isFinite(priceFloor) || priceFloor <= 0) {
      return res.status(400).json({ error: 'The quality-based opening rate must be a positive amount in INR.' });
    }
    if (!qualityGrades.has(quality_grade)) {
      return res.status(400).json({ error: 'Select a valid quality grade before publishing.' });
    }
    if (minimumSellingPrice != null && (!Number.isFinite(minimumSellingPrice) || minimumSellingPrice < priceFloor)) {
      return res.status(400).json({ error: 'The minimum selling price must be at least the opening rate.' });
    }

    if (latitude != null && (!Number.isFinite(Number(latitude)) || Number(latitude) < -90 || Number(latitude) > 90)) {
      return res.status(400).json({ error: 'Farm latitude must be between -90 and 90 degrees.' });
    }
    if (longitude != null && (!Number.isFinite(Number(longitude)) || Number(longitude) < -180 || Number(longitude) > 180)) {
      return res.status(400).json({ error: 'Farm longitude must be between -180 and 180 degrees.' });
    }
    const farmLatitude = latitude == null ? req.user.farm_latitude : Number(latitude);
    const farmLongitude = longitude == null ? req.user.farm_longitude : Number(longitude);
    if (farmLatitude == null || farmLongitude == null) {
      return res.status(400).json({ error: 'Mark the exact farm pickup point on the map before publishing this auction.' });
    }

    const start = new Date(start_time);
    const end = new Date(end_time);
    const now = new Date();

    if (end <= start) {
      return res.status(400).json({ error: 'Auction end time must be after start time.' });
    }

    // Determine initial status
    let status = 'upcoming';
    if (start <= now && end > now) {
      status = 'live';
    } else if (end <= now) {
      status = 'completed';
    }

    const startPriceNum = priceFloor;
    const incrementNum = bid_increment ? parseFloat(bid_increment) : Math.max(25, Math.round(startPriceNum * 0.05));
    const reserveNum = minimumSellingPrice;

    // Process images
    let imageList = [];
    if (Array.isArray(images) && images.length > 0) {
      imageList = images;
    } else if (req.files && req.files.length > 0) {
      imageList = req.files.map(f => `/uploads/${f.filename}`);
    } else {
      // Default agricultural placeholder if none provided
      imageList = [
        type === 'livestock'
          ? 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=1200&q=80'
          : 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=1200&q=80'
      ];
    }

    const result = await query(
      `INSERT INTO listings (
        seller_id, category_id, title, description, type, quality_grade, images, video_url, location, latitude, longitude, status,
        starting_price, current_bid, reserve_price, bid_increment, start_time, end_time, total_bids,
        animal_breed, animal_age, animal_gender, animal_weight, animal_health_record, animal_vaccination_status,
        produce_variety, produce_quantity, produce_unit, produce_harvest_date, produce_freshness_duration,
        is_organic_certified, organic_cert_details
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, 0, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31)
      RETURNING *`,
      [
        req.user.id,
        parseInt(category_id, 10),
        title.trim(),
        description.trim(),
        type || 'livestock',
        quality_grade,
        JSON.stringify(imageList),
        video_url || null,
        location || req.user.location || 'Tamil Nadu, India',
        farmLatitude,
        farmLongitude,
        status,
        startPriceNum,
        startPriceNum, // current_bid starts equal to starting_price
        reserveNum,
        incrementNum,
        start.toISOString(),
        end.toISOString(),
        animal_breed || null,
        animal_age || null,
        animal_gender || null,
        animal_weight || null,
        animal_health_record || null,
        animal_vaccination_status || null,
        produce_variety || null,
        produce_quantity || null,
        produce_unit || null,
        produce_harvest_date || null,
        produce_freshness_duration || null,
        is_organic_certified === true || is_organic_certified === 'true',
        organic_cert_details || null
      ]
    );

    if (status === 'live') {
      try {
        await notifyBuyersAuctionStarted(result.rows[0]);
      } catch (notificationError) {
        console.error(`[Listings] Could not notify buyers for new auction #${result.rows[0].id}:`, notificationError);
      }
    }

    res.status(201).json({
      message: 'Auction listing created successfully.',
      listing: result.rows[0]
    });
  } catch (err) {
    console.error('createListing error:', err);
    res.status(500).json({ error: 'Failed to create auction listing.' });
  }
};

exports.updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, location, latitude, longitude, reserve_price, bid_increment, is_featured } = req.body;

    // Check ownership
    const check = await query('SELECT seller_id, status FROM listings WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    if (check.rows[0].seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You are not authorized to modify this listing.' });
    }

    const result = await query(
      `UPDATE listings
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           location = COALESCE($3, location),
           latitude = COALESCE($4, latitude),
           longitude = COALESCE($5, longitude),
           reserve_price = COALESCE($6, reserve_price),
           bid_increment = COALESCE($7, bid_increment),
           is_featured = COALESCE($8, is_featured)
       WHERE id = $9
       RETURNING *`,
      [title, description, location, latitude, longitude, reserve_price, bid_increment, is_featured, id]
    );

    res.json({
      message: 'Listing updated successfully.',
      listing: result.rows[0]
    });
  } catch (err) {
    console.error('updateListing error:', err);
    res.status(500).json({ error: 'Failed to update listing.' });
  }
};

exports.deleteListing = async (req, res) => {
  try {
    const { id } = req.params;

    const check = await query('SELECT seller_id, total_bids FROM listings WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    if (check.rows[0].seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You are not authorized to delete this listing.' });
    }

    if (check.rows[0].total_bids > 0 && req.user.role !== 'admin') {
      return res.status(400).json({
        error: 'Active auctions with existing bids cannot be deleted. You may contact platform administration if an emergency withdrawal is required.'
      });
    }

    await query('DELETE FROM listings WHERE id = $1', [id]);
    res.json({ message: 'Listing deleted successfully.' });
  } catch (err) {
    console.error('deleteListing error:', err);
    res.status(500).json({ error: 'Failed to delete listing.' });
  }
};
