const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { query } = require('./config/db');
const { checkAuctionStatuses } = require('./services/auctionScheduler');
const authRoutes = require('./routes/auth');
const listingRoutes = require('./routes/listings');
const bidRoutes = require('./routes/bids');
const dashboardRoutes = require('./routes/dashboard');
const adminRoutes = require('./routes/admin');
const messageRoutes = require('./routes/messages');
const wishlistRoutes = require('./routes/wishlist');
const notificationRoutes = require('./routes/notifications');
const statsRoutes = require('./routes/stats');
const uploadRoutes = require('./routes/upload');
const reviewRoutes = require('./routes/reviews');
const offerRoutes = require('./routes/offers');
const deliveryRoutes = require('./routes/delivery');

const app = express();
const configuredOrigins = (process.env.CORS_ORIGIN || '*').split(',').map((origin) => origin.trim()).filter(Boolean);
const allowedOrigins = [...new Set([...configuredOrigins, 'https://farm-bid-delta.vercel.app'])];
app.use(cors({ origin: allowedOrigins.includes('*') ? '*' : allowedOrigins }));
app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true, limit: '4mb' }));

const uploadsDir = path.resolve(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsDir));

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/delivery', deliveryRoutes);

app.get('/api/health', async (req, res, next) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', app: 'FarmBid API', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    next(err);
  }
});

// Vercel Cron calls this endpoint to advance auctions in serverless deployments.
app.get('/api/cron/auctions', async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    await checkAuctionStatuses();
    res.json({ status: 'ok' });
  } catch (err) {
    console.error('[AuctionScheduler] Cron run failed:', err);
    res.status(500).json({ error: 'Auction status check failed.' });
  }
});

// Serve the packaged frontend on Render, with the workspace build as a fallback.
const clientDist = [
  path.resolve(__dirname, '../public'),
  path.resolve(__dirname, '../../client/dist')
].find((directory) => fs.existsSync(path.join(directory, 'index.html')));
if (clientDist) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/') || req.path.startsWith('/socket.io/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: err.message || 'Internal server error occurred.' });
});

module.exports = app;
