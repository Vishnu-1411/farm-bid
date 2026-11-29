const { query } = require('../config/db');

let ioInstance = null;

function setSchedulerSocketIO(io) {
  ioInstance = io;
}

async function checkAuctionStatuses() {
  try {
    const now = new Date();

    // 1. Activate upcoming auctions whose start time has arrived
    const upcomingToLive = await query(
      `UPDATE listings
       SET status = 'live'
       WHERE status = 'upcoming' AND start_time <= NOW()
       RETURNING id, title, current_bid`,
      []
    );

    if (upcomingToLive.rows.length > 0) {
      upcomingToLive.rows.forEach(item => {
        console.log(`[AuctionScheduler] Auction #${item.id} ("${item.title}") is now LIVE.`);
        if (ioInstance) {
          ioInstance.emit('auction_status_changed', {
            listingId: item.id,
            status: 'live',
            title: item.title
          });
        }
      });
    }

    // 2. Conclude live auctions whose end time has passed
    const expiredListings = await query(
      `SELECT id, seller_id, title, reserve_price, current_bid, total_bids
       FROM listings
       WHERE status = 'live' AND end_time <= NOW()`,
      []
    );

    for (const listing of expiredListings.rows) {
      const listingId = listing.id;

      // Find highest bid
      const highBidRes = await query(
        `SELECT b.id, b.amount, b.bidder_id, u.name as bidder_name, u.email as bidder_email
         FROM bids b
         JOIN users u ON b.bidder_id = u.id
         WHERE b.listing_id = $1
         ORDER BY b.amount DESC, b.created_at DESC
         LIMIT 1`,
        [listingId]
      );

      if (highBidRes.rows.length > 0) {
        const topBid = highBidRes.rows[0];

        // Mark listing as completed with winner
        await query(
          `UPDATE listings
           SET status = 'completed',
               winner_id = $1,
               winner_bid = $2
           WHERE id = $3`,
          [topBid.bidder_id, topBid.amount, listingId]
        );

        // Generate automated order for escrow checkout & tracking
        const orderRes = await query(
          `INSERT INTO orders (listing_id, buyer_id, seller_id, amount, status, tracking_number)
           VALUES ($1, $2, $3, $4, 'processing', $5)
           RETURNING id`,
          [
            listingId,
            topBid.bidder_id,
            listing.seller_id,
            topBid.amount,
            'FB-TRK-' + Math.floor(100000 + Math.random() * 900000)
          ]
        );

        // Notify winner
        await query(
          `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
          [
            topBid.bidder_id,
            'Congratulations! You Won the Auction',
            `You won the auction for "${listing.title}" with a winning bid of $${parseFloat(topBid.amount).toLocaleString()}. Proceed to your orders to coordinate delivery.`,
            'auction_won',
            '/dashboard/buyer?tab=orders'
          ]
        );

        // Notify seller
        await query(
          `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
          [
            listing.seller_id,
            'Auction Successfully Concluded!',
            `Your auction for "${listing.title}" ended with a winning bid of $${parseFloat(topBid.amount).toLocaleString()} from ${topBid.bidder_name}.`,
            'auction_ended',
            '/dashboard/seller?tab=orders'
          ]
        );

        console.log(`[AuctionScheduler] Auction #${listingId} concluded. Winner: ${topBid.bidder_name} ($${topBid.amount})`);

        if (ioInstance) {
          ioInstance.to(`auction_${listingId}`).emit('auction_concluded', {
            listingId,
            winnerId: topBid.bidder_id,
            winnerName: topBid.bidder_name,
            finalBid: topBid.amount
          });
          ioInstance.emit('auction_status_changed', {
            listingId,
            status: 'completed'
          });
        }
      } else {
        // No bids placed
        await query(
          `UPDATE listings SET status = 'completed' WHERE id = $1`,
          [listingId]
        );

        await query(
          `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
          [
            listing.seller_id,
            'Auction Ended Without Bids',
            `Your auction for "${listing.title}" has concluded with no bids placed. You can adjust the starting price and relist at any time.`,
            'auction_ended',
            '/dashboard/seller?tab=listings'
          ]
        );

        console.log(`[AuctionScheduler] Auction #${listingId} ended with no bids.`);

        if (ioInstance) {
          ioInstance.to(`auction_${listingId}`).emit('auction_concluded', {
            listingId,
            winnerId: null,
            finalBid: listing.current_bid
          });
          ioInstance.emit('auction_status_changed', {
            listingId,
            status: 'completed'
          });
        }
      }
    }
  } catch (err) {
    console.error('[AuctionScheduler] Error checking auction statuses:', err);
  }
}

function startAuctionScheduler(intervalMs = 15000) {
  console.log(`Auction scheduler started. Polling every ${intervalMs / 1000}s for auction state transitions.`);
  // Run check immediately
  checkAuctionStatuses();
  // Set recurring interval
  const interval = setInterval(checkAuctionStatuses, intervalMs);
  return interval;
}

module.exports = {
  setSchedulerSocketIO,
  startAuctionScheduler,
  checkAuctionStatuses
};
