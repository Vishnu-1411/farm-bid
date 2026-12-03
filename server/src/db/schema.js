const { query } = require('../config/db');

async function initSchema() {
  console.log('Initializing database tables...');

  // Users table
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'buyer',
      phone VARCHAR(50),
      location VARCHAR(255),
      farm_name VARCHAR(255),
      bio TEXT,
      avatar VARCHAR(500),
      is_verified BOOLEAN DEFAULT FALSE,
      verification_doc VARCHAR(500),
      rating NUMERIC DEFAULT 5.0,
      review_count INTEGER DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);
  await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS farm_latitude DOUBLE PRECISION;`);
  await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS farm_longitude DOUBLE PRECISION;`);

  // Categories table
  await query(`
    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      slug VARCHAR(255) UNIQUE NOT NULL,
      type VARCHAR(50) NOT NULL, -- 'livestock' or 'produce'
      icon VARCHAR(100),
      image VARCHAR(500),
      description TEXT
    );
  `);

  // Listings table
  await query(`
    CREATE TABLE IF NOT EXISTS listings (
      id SERIAL PRIMARY KEY,
      seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      type VARCHAR(50) NOT NULL, -- 'livestock' or 'produce'
      images JSONB NOT NULL DEFAULT '[]'::jsonb,
      video_url VARCHAR(500),
      location VARCHAR(255) NOT NULL,
      status VARCHAR(50) DEFAULT 'live', -- 'upcoming', 'live', 'completed', 'cancelled'
      starting_price NUMERIC NOT NULL,
      current_bid NUMERIC NOT NULL,
      reserve_price NUMERIC,
      bid_increment NUMERIC DEFAULT 25.0,
      start_time TIMESTAMP WITH TIME ZONE NOT NULL,
      end_time TIMESTAMP WITH TIME ZONE NOT NULL,
      winner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      winner_bid NUMERIC,
      total_bids INTEGER DEFAULT 0,
      
      -- Livestock specific
      animal_breed VARCHAR(255),
      animal_age VARCHAR(100),
      animal_gender VARCHAR(50),
      animal_weight VARCHAR(100),
      animal_health_record TEXT,
      animal_vaccination_status VARCHAR(100),
      
      -- Produce specific
      produce_variety VARCHAR(255),
      produce_quantity VARCHAR(100),
      produce_unit VARCHAR(50),
      produce_harvest_date VARCHAR(100),
      produce_freshness_duration VARCHAR(100),
      is_organic_certified BOOLEAN DEFAULT FALSE,
      organic_cert_details VARCHAR(255),
      
      -- Flags
      is_featured BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);
  await query(`ALTER TABLE listings ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;`);
  await query(`ALTER TABLE listings ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;`);
  await query(`
    UPDATE listings l
    SET latitude = u.farm_latitude, longitude = u.farm_longitude
    FROM users u
    WHERE l.seller_id = u.id
      AND l.latitude IS NULL AND l.longitude IS NULL
      AND u.farm_latitude IS NOT NULL AND u.farm_longitude IS NOT NULL
  `);

  // Bids table
  await query(`
    CREATE TABLE IF NOT EXISTS bids (
      id SERIAL PRIMARY KEY,
      listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
      bidder_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      amount NUMERIC NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Wishlist table
  await query(`
    CREATE TABLE IF NOT EXISTS wishlist (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(user_id, listing_id)
    );
  `);

  // Orders table
  await query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
      buyer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      amount NUMERIC NOT NULL,
      shipping_address TEXT,
      contact_phone VARCHAR(50),
      status VARCHAR(50) DEFAULT 'processing', -- 'pending_payment', 'paid', 'processing', 'in_transit', 'delivered'
      payment_method VARCHAR(100) DEFAULT 'Escrow Protection',
      tracking_number VARCHAR(100),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Messages table
  await query(`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      listing_id INTEGER REFERENCES listings(id) ON DELETE SET NULL,
      content TEXT NOT NULL,
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Notifications table
  await query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      type VARCHAR(50) NOT NULL,
      link VARCHAR(255),
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Reviews table
  await query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      buyer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      listing_id INTEGER REFERENCES listings(id) ON DELETE SET NULL,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);

  // Indexes for high performance
  await query(`CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_listings_category ON listings(category_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_listings_seller ON listings(seller_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_bids_listing ON bids(listing_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_bids_bidder ON bids(bidder_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_messages_users ON messages(sender_id, receiver_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);`);

  console.log('Database tables and indexes created successfully.');
}

module.exports = { initSchema };
