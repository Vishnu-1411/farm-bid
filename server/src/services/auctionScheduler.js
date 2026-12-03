const { query } = require('../config/db');
const { createNotification, notifyBuyersAuctionStarted } = require('./notificationService');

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
       RETURNING id, seller_id, title, current_bid`,
      []
    );

    if (upcomingToLive.rows.length > 0) {
      for (const item of upcomingToLive.rows) {
        console.log(`[AuctionScheduler] Auction #${item.id} ("${item.title}") is now LIVE.`);
        try {
          await notifyBuyersAuctionStarted(item);
        } catch (notificationError) {
          console.error(`[AuctionScheduler] Could not notify buyers for auction #${item.id}:`, notificationError);
        }
        if (ioInstance) {
          ioInstance.emit('auction_status_changed', {
            listingId: item.id,
            status: 'live',
            title: item.title
          });
        }
      }
    }

    // 2. Conclude live auctions whose end time has passed
    const expiredListings = await query(
      `SELECT id, seller_id, title, starting_price, reserve_price, current_bid, total_bids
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

      const topBid = highBidRes.rows[0] || null;
      const sellerFloor = listing.reserve_price == null ? Number(listing.starting_price) : Number(listing.reserve_price);
      const reserveMet = topBid && Number(topBid.amount) >= sellerFloor;

      if (reserveMet) {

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
        await createNotification({
          userId: topBid.bidder_id,
          title: 'Congratulations! You Won the Auction',
          message: `You won the auction for "${listing.title}" with a winning bid of ₹${parseFloat(topBid.amount).toLocaleString('en-IN')}. Proceed to your orders to coordinate delivery.`,
          type: 'auction_won',
          link: '/dashboard/buyer?tab=orders'
        });

        // Notify seller
        await createNotification({
          userId: listing.seller_id,
          title: 'Your product has sold!',
          message: `Your auction for "${listing.title}" ended with a winning bid of ₹${parseFloat(topBid.amount).toLocaleString('en-IN')} from ${topBid.bidder_name}. View the order to coordinate delivery.`,
          type: 'auction_sold',
          link: '/dashboard/seller?tab=orders'
        });

        console.log(`[AuctionScheduler] Auction #${listingId} concluded. Winner: ${topBid.bidder_name} (₹${topBid.amount})`);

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
        // No sale when the seller's declared minimum was not reached.
        await query(
          `UPDATE listings SET status = 'completed', winner_id = NULL, winner_bid = NULL WHERE id = $1`,
          [listingId]
        );

        const noSaleMessage = topBid
          ? `Your auction for "${listing.title}" ended at ₹${Number(topBid.amount).toLocaleString('en-IN')}, below your minimum selling price of ₹${sellerFloor.toLocaleString('en-IN')}. No sale was created.`
          : `Your auction for "${listing.title}" ended without bids. You can adjust the quality-based opening price and relist.`;
        await createNotification({
          userId: listing.seller_id,
          title: topBid ? 'Minimum Selling Price Not Reached' : 'Auction Ended Without Bids',
          message: noSaleMessage,
          type: 'auction_ended',
          link: '/dashboard/seller?tab=listings'
        });

        console.log(topBid
          ? `[AuctionScheduler] Auction #${listingId} ended below its minimum selling price.`
          : `[AuctionScheduler] Auction #${listingId} ended with no bids.`);

        if (ioInstance) {
          ioInstance.to(`auction_${listingId}`).emit('auction_concluded', {
            listingId,
            winnerId: null,
            finalBid: topBid?.amount || listing.current_bid,
            reserveMet: false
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
