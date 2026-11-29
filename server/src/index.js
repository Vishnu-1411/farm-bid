require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const { Server } = require('socket.io');

const { initSchema } = require('./db/schema');
const { seedData } = require('./db/seed');
const { setSocketIO } = require('./controllers/bidController');
const { setSchedulerSocketIO, startAuctionScheduler } = require('./services/auctionScheduler');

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

const app = express();
const server = http.createServer(app);

// Configure Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Pass IO instance to controllers & scheduler
setSocketIO(io);
setSchedulerSocketIO(io);

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Static uploads directory
const uploadsDir = path.resolve(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsDir));

// Socket.IO real-time event handlers
io.on('connection', (socket) => {
  // Join specific auction room for live bids and timer sync
  socket.on('join_auction', (listingId) => {
    socket.join(`auction_${listingId}`);
  });

  socket.on('leave_auction', (listingId) => {
    socket.leave(`auction_${listingId}`);
  });

  // User-specific room for notifications & direct messages
  socket.on('join_user', (userId) => {
    socket.join(`user_${userId}`);
  });

  socket.on('disconnect', () => {
    // disconnected
  });
});

// API Routes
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

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'FarmBid Agricultural Auction Marketplace API',
    timestamp: new Date().toISOString()
  });
});

// Static client build served in production
const clientDist = path.resolve(__dirname, '../../client/dist');
const fs = require('fs');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads') && !req.path.startsWith('/socket.io')) {
      return res.sendFile(path.join(clientDist, 'index.html'));
    }
    next();
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: err.message || 'Internal server error occurred.' });
});

const PORT = process.env.PORT || 5050;

async function bootstrap() {
  try {
    console.log('Initializing FarmBid Database...');
    await initSchema();
    await seedData();

    // Start automated auction status transition scheduler
    startAuctionScheduler(15000);

    server.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`🌾 FarmBid Server running on http://localhost:${PORT}`);
      console.log(`🌾 Real-time Socket.IO initialized`);
      console.log(`🌾 Static uploads served at http://localhost:${PORT}/uploads`);
      console.log(`===============================================`);
    });
  } catch (err) {
    console.error('Fatal initialization error:', err);
    process.exit(1);
  }
}

bootstrap();
