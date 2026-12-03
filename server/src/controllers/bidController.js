const { query } = require('../config/db');

let ioInstance = null;
function setSocketIO(io) {
  ioInstance = io;
}

exports.setSocketIO = setSocketIO;

exports.placeBid = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { amount } = req.body;
    const bidderId = req.user.id;
    const bidderName = req.user.name;

    if (amount == null || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Please enter a valid numeric bid amount.' });
    }

    const bidAmount = Math.round(parseFloat(amount) * 100) / 100;

    // Fetch listing with lock / latest state
    const listRes = await query(
      `SELECT id, seller_id, title, status, starting_price, reserve_price, current_bid, bid_increment, start_time, end_time, total_bids
       FROM listings WHERE id = $1`,
      [listingId]
    );

    if (listRes.rows.length === 0) {
      return res.status(404).json({ error: 'Auction listing not found.' });
    }

    const listing = listRes.rows[0];

    // 1. Seller cannot bid on their own listing
    if (listing.seller_id === bidderId) {
      return res.status(403).json({ error: 'Sellers are strictly prohibited from bidding on their own listings.' });
    }

    const now = new Date();
    const startTime = new Date(listing.start_time);
    const endTime = new Date(listing.end_time);

    // 2. Status and time validation
    if (listing.status !== 'live' || now < startTime || now >= endTime) {
      return res.status(400).json({
        error: `This auction is currently ${listing.status}. Bids can only be accepted on live, active auctions.`
      });
    }

    const currentBid = parseFloat(listing.current_bid);
    const startingPrice = parseFloat(listing.starting_price);
    const reservePrice = listing.reserve_price == null ? startingPrice : parseFloat(listing.reserve_price);
    const bidIncrement = parseFloat(listing.bid_increment || 25);
    const totalBids = parseInt(listing.total_bids, 10);

    // 3. Minimum bid validation
    let minRequiredBid;
    if (totalBids === 0) {
      minRequiredBid = Math.max(startingPrice, reservePrice);
    } else {
      minRequiredBid = Math.max(Math.round((currentBid + bidIncrement) * 100) / 100, reservePrice);
    }

    if (bidAmount < minRequiredBid) {
      return res.status(400).json({
        error: `Your bid of ₹${bidAmount.toLocaleString('en-IN')} is below the minimum required bid of ₹${minRequiredBid.toLocaleString('en-IN')} (Current bid: ₹${currentBid.toLocaleString('en-IN')} + ₹${bidIncrement.toLocaleString('en-IN')} increment).`
      });
    }

    // Identify previous highest bidder for outbid notification
    const prevBidRes = await query(
      `SELECT bidder_id FROM bids WHERE listing_id = $1 ORDER BY amount DESC, created_at DESC LIMIT 1`,
      [listingId]
    );
    const prevBidderId = prevBidRes.rows.length > 0 ? prevBidRes.rows[0].bidder_id : null;

    // 4. Check for anti-sniping extension (if bid placed in last 2 minutes, add 2 minutes to end_time)
    let newEndTime = endTime;
    const secondsRemaining = (endTime.getTime() - now.getTime()) / 1000;
    let extensionApplied = false;

    if (secondsRemaining <= 120 && secondsRemaining > 0) {
      newEndTime = new Date(now.getTime() + 120 * 1000);
      extensionApplied = true;
    }

    // 5. Insert Bid
    const bidInsert = await query(
      `INSERT INTO bids (listing_id, bidder_id, amount, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING id, amount, created_at`,
      [listingId, bidderId, bidAmount]
    );
    const newBid = bidInsert.rows[0];

    // 6. Update Listing
    const newTotalBids = totalBids + 1;
    await query(
      `UPDATE listings
       SET current_bid = $1,
           total_bids = $2,
           end_time = $3
       WHERE id = $4`,
      [bidAmount, newTotalBids, newEndTime.toISOString(), listingId]
    );

    // 7. Notify previous bidder if outbid
    if (prevBidderId && prevBidderId !== bidderId) {
      await query(
        `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
        [
          prevBidderId,
          'You have been outbid!',
          `Another buyer has placed a higher bid of ₹${bidAmount.toLocaleString('en-IN')} on "${listing.title}". Bid again to reclaim the lead!`,
          'outbid',
          `/auctions/${listingId}`
        ]
      );
    }

    // 8. Notify seller of incoming bid
    await query(
      `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
      [
        listing.seller_id,
        'New Bid Received!',
        `A new bid of ₹${bidAmount.toLocaleString('en-IN')} was placed on "${listing.title}" by ${bidderName}.`,
        'bid_placed',
        `/auctions/${listingId}`
      ]
    );

    // 9. Real-time push via Socket.IO
    if (ioInstance) {
      const socketPayload = {
        listingId: parseInt(listingId, 10),
        newBid: bidAmount,
        totalBids: newTotalBids,
        bidderId,
        bidderName,
        createdAt: newBid.created_at,
        endTime: newEndTime.toISOString(),
        extensionApplied
      };

      // Broadcast to specific auction room
      ioInstance.to(`auction_${listingId}`).emit('bid_update', socketPayload);
      // Broadcast to live ticker on homepage/marketplace
      ioInstance.emit('global_bid_ticker', socketPayload);
    }

    res.status(201).json({
      message: 'Bid placed successfully!',
      bid: {
        id: newBid.id,
        amount: bidAmount,
        created_at: newBid.created_at,
        bidder_name: bidderName,
        bidder_id: bidderId
      },
      current_bid: bidAmount,
      total_bids: newTotalBids,
      end_time: newEndTime.toISOString(),
      extension_applied: extensionApplied
    });
  } catch (err) {
    console.error('placeBid error:', err);
    res.status(500).json({ error: 'Failed to record bid. Please try again.' });
  }
};

exports.getBidsByListing = async (req, res) => {
  try {
    const { listingId } = req.params;
    const result = await query(
      `SELECT b.id, b.amount, b.created_at, b.bidder_id, u.name as bidder_name, u.avatar as bidder_avatar
       FROM bids b
       JOIN users u ON b.bidder_id = u.id
       WHERE b.listing_id = $1
       ORDER BY b.amount DESC, b.created_at DESC`,
      [listingId]
    );

    res.json({ bids: result.rows });
  } catch (err) {
    console.error('getBidsByListing error:', err);
    res.status(500).json({ error: 'Failed to retrieve bid history.' });
  }
};
