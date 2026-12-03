const { query } = require('../config/db');

let ioInstance = null;

function setNotificationSocketIO(io) {
  ioInstance = io;
}

async function createNotification({ userId, title, message, type, link }) {
  try {
    const result = await query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, message, type, link, is_read, created_at`,
      [userId, title, message, type, link]
    );
    const notification = result.rows[0];
    if (ioInstance) ioInstance.to(`user_${userId}`).emit('user_notification', notification);
    return notification;
  } catch (error) {
    console.error(`[Notifications] Could not create ${type} notification for user ${userId}:`, error);
    return null;
  }
}

async function notifyBuyersAuctionStarted(listing) {
  const result = await query(
    `INSERT INTO notifications (user_id, title, message, type, link)
     SELECT id, $1, $2, 'auction_started', $3
     FROM users
     WHERE role = 'buyer' AND id <> $4
     RETURNING user_id, id, title, message, type, link, is_read, created_at`,
    [
      'New auction is live',
      `A new auction, "${listing.title}", has started. Open it to view details and place a bid.`,
      `/auctions/${listing.id}`,
      listing.seller_id
    ]
  );
  if (ioInstance) {
    for (const notification of result.rows) {
      ioInstance.to(`user_${notification.user_id}`).emit('user_notification', notification);
    }
  }
  return result.rows.length;
}

module.exports = { setNotificationSocketIO, createNotification, notifyBuyersAuctionStarted };
