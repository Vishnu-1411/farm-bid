require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { initSchema } = require('./db/schema');
const { seedData } = require('./db/seed');
const { setSocketIO } = require('./controllers/bidController');
const { setSchedulerSocketIO, startAuctionScheduler } = require('./services/auctionScheduler');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('./middleware/auth');
const { setNotificationSocketIO } = require('./services/notificationService');

const server = http.createServer(app);
const configuredOrigins = (process.env.CORS_ORIGIN || '*').split(',').map((origin) => origin.trim()).filter(Boolean);
const allowedOrigins = [...new Set([...configuredOrigins, 'https://farm-bid-delta.vercel.app'])];
const io = new Server(server, {
  cors: { origin: allowedOrigins.includes('*') ? '*' : allowedOrigins, methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

setSocketIO(io);
setSchedulerSocketIO(io);
setNotificationSocketIO(io);
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next();
  try {
    socket.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return next(new Error('Invalid or expired session'));
  }
});
io.on('connection', (socket) => {
  if (socket.user?.id) socket.join(`user_${socket.user.id}`);
  socket.on('join_auction', (listingId) => socket.join(`auction_${listingId}`));
  socket.on('leave_auction', (listingId) => socket.leave(`auction_${listingId}`));
});

async function bootstrap() {
  try {
    await initSchema();
    await seedData();
    startAuctionScheduler(15000);
    const port = process.env.PORT || 5050;
    server.listen(port, () => console.log(`FarmBid server running on http://localhost:${port}`));
  } catch (err) {
    console.error('FarmBid startup failed:', err);
    process.exit(1);
  }
}

if (require.main === module) bootstrap();

module.exports = { app, bootstrap };
