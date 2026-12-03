const { query } = require('../config/db');
const bidController = require('./bidController');

const roundMoney = (value) => Math.round(Number(value) * 100) / 100;

exports.getBuyerOffers = async (req, res) => {
  try {
    const result = await query(
      `SELECT o.*, l.title AS listing_title, l.status AS listing_status,
              l.current_bid, l.starting_price, l.reserve_price, l.bid_increment, l.total_bids, l.end_time,
              s.name AS seller_name, s.farm_name
       FROM price_offers o
       JOIN listings l ON l.id = o.listing_id
       JOIN users s ON s.id = o.seller_id
       WHERE o.buyer_id = $1
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json({ offers: result.rows });
  } catch (err) {
    console.error('getBuyerOffers error:', err);
    res.status(500).json({ error: 'Could not load your price offers.' });
  }
};

exports.getSellerOffers = async (req, res) => {
  try {
    const result = await query(
      `SELECT o.*, l.title AS listing_title, l.status AS listing_status,
              l.current_bid, l.starting_price, l.reserve_price, l.bid_increment, l.total_bids, l.end_time,
              b.name AS buyer_name, b.rating AS buyer_rating, b.trust_rating AS buyer_trust_rating,
              b.honesty_rating AS buyer_honesty_rating, b.review_count AS buyer_review_count
       FROM price_offers o
       JOIN listings l ON l.id = o.listing_id
       JOIN users b ON b.id = o.buyer_id
       WHERE o.seller_id = $1
       ORDER BY CASE WHEN o.status IN ('pending', 'countered') THEN 0 ELSE 1 END, o.created_at DESC
       LIMIT 100`,
      [req.user.id]
    );
    res.json({ offers: result.rows });
  } catch (err) {
    console.error('getSellerOffers error:', err);
    res.status(500).json({ error: 'Could not load offers for your auctions.' });
  }
};

exports.createOffer = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { amount, note } = req.body;
    const offerAmount = roundMoney(amount);
    if (!Number.isFinite(offerAmount) || offerAmount <= 0) {
      return res.status(400).json({ error: 'Enter a positive offer amount in INR.' });
    }
    if (note != null && String(note).trim().length > 500) {
      return res.status(400).json({ error: 'The offer note must be 500 characters or fewer.' });
    }

    const listingRes = await query(
      `SELECT id, seller_id, title, status, starting_price, reserve_price, current_bid,
              bid_increment, total_bids, start_time, end_time
       FROM listings WHERE id = $1`,
      [listingId]
    );
    const listing = listingRes.rows[0];
    if (!listing) return res.status(404).json({ error: 'Auction not found.' });
    if (listing.seller_id === req.user.id) return res.status(403).json({ error: 'You cannot make an offer on your own listing.' });
    if (listing.status !== 'live' || new Date(listing.end_time) <= new Date()) {
      return res.status(400).json({ error: 'Offers are available only while the auction is live.' });
    }

    const reserve = Number(listing.reserve_price ?? listing.starting_price);
    const minimum = Number(listing.total_bids) === 0
      ? 0.01
      : Math.max(Number(listing.current_bid) + Number(listing.bid_increment), reserve);
    if (offerAmount < minimum) {
      return res.status(400).json({ error: `Because bidding has started, offers must be at least ₹${minimum.toLocaleString('en-IN')}.` });
    }

    const existing = await query(
      `SELECT id FROM price_offers
       WHERE listing_id = $1 AND buyer_id = $2 AND status IN ('pending', 'countered') AND expires_at > NOW()
       LIMIT 1`,
      [listingId, req.user.id]
    );
    if (existing.rows.length) return res.status(409).json({ error: 'You already have an open offer for this auction.' });

    const created = await query(
      `INSERT INTO price_offers (listing_id, buyer_id, seller_id, offer_amount, buyer_note, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [listingId, req.user.id, listing.seller_id, offerAmount, String(note || '').trim() || null, listing.end_time]
    );
    await query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES ($1, $2, $3, $4, $5)`,
      [listing.seller_id, 'New buyer price offer', `${req.user.name} sent an offer of ₹${offerAmount.toLocaleString('en-IN')} for "${listing.title}".`, 'price_offer', '/dashboard/seller?tab=offers']
    );
    res.status(201).json({ message: 'Offer sent to the farmer.', offer: created.rows[0] });
  } catch (err) {
    console.error('createOffer error:', err);
    res.status(500).json({ error: 'Could not send the offer.' });
  }
};

async function acceptOfferAsBid({ offerId, actorId, expectedStatus, acceptedAmount }) {
  const result = await query(
    `WITH matched_offer AS (
       SELECT o.id, o.listing_id, o.buyer_id, o.seller_id,
              COALESCE($4::numeric, o.counter_amount, o.offer_amount) AS accepted_amount
       FROM price_offers o
       WHERE o.id = $1 AND o.status = $3 AND o.expires_at > NOW()
         AND (($3 = 'pending' AND o.seller_id = $2) OR ($3 = 'countered' AND o.buyer_id = $2))
       FOR UPDATE
     ), changed_listing AS (
       UPDATE listings l
       SET starting_price = CASE
             WHEN l.total_bids = 0 AND m.accepted_amount < l.starting_price THEN m.accepted_amount
             ELSE l.starting_price END,
           reserve_price = CASE
             WHEN l.total_bids = 0 AND m.accepted_amount < COALESCE(l.reserve_price, l.starting_price) THEN m.accepted_amount
             ELSE l.reserve_price END,
           current_bid = m.accepted_amount,
           total_bids = l.total_bids + 1,
           end_time = CASE WHEN l.end_time - NOW() <= INTERVAL '2 minutes'
             THEN NOW() + INTERVAL '2 minutes' ELSE l.end_time END
       FROM matched_offer m
       WHERE l.id = m.listing_id AND l.status = 'live' AND l.end_time > NOW()
         AND ((l.total_bids = 0 AND m.accepted_amount > 0)
           OR (l.total_bids > 0
             AND m.accepted_amount >= l.current_bid + l.bid_increment
             AND m.accepted_amount >= COALESCE(l.reserve_price, l.starting_price)))
       RETURNING l.id, l.current_bid, l.total_bids, l.end_time, l.title
     ), created_bid AS (
       INSERT INTO bids (listing_id, bidder_id, amount, created_at)
       SELECT l.id, m.buyer_id, m.accepted_amount, NOW()
       FROM matched_offer m JOIN changed_listing l ON l.id = m.listing_id
       RETURNING id, listing_id, bidder_id, amount, created_at
     ), completed_offer AS (
       UPDATE price_offers o
       SET status = 'accepted', offer_amount = b.amount, counter_amount = NULL, updated_at = NOW()
       FROM created_bid b WHERE o.id = $1
       RETURNING o.*
     )
     SELECT b.*, l.current_bid, l.total_bids, l.end_time, l.title,
            u.name AS bidder_name, o.id AS offer_id
     FROM created_bid b
     JOIN changed_listing l ON l.id = b.listing_id
     JOIN users u ON u.id = b.bidder_id
     JOIN completed_offer o ON o.id = $1`,
    [offerId, actorId, expectedStatus, acceptedAmount == null ? null : roundMoney(acceptedAmount)]
  );
  return result.rows[0] || null;
}

async function publishAcceptedBid(bid) {
  const listingId = Number(bid.listing_id);
  const previous = await query(
    `SELECT bidder_id FROM bids WHERE listing_id = $1 AND id <> $2 ORDER BY amount DESC, created_at DESC LIMIT 1`,
    [listingId, bid.id]
  );
  if (previous.rows[0] && previous.rows[0].bidder_id !== bid.bidder_id) {
    await query(
      `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
      [previous.rows[0].bidder_id, 'You have been outbid', `A negotiated offer was accepted as a public bid of ₹${Number(bid.amount).toLocaleString('en-IN')} on "${bid.title}".`, 'outbid', `/auctions/${listingId}`]
    );
  }
  await query(
    `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
    [bid.bidder_id, 'Your offer became a public auction bid', `The farmer accepted your offer of ₹${Number(bid.amount).toLocaleString('en-IN')} on "${bid.title}". Your bid is now visible to all bidders.`, 'bid_placed', `/auctions/${listingId}`]
  );
  const payload = {
    listingId,
    newBid: Number(bid.amount),
    totalBids: Number(bid.total_bids),
    bidderId: bid.bidder_id,
    bidderName: bid.bidder_name,
    createdAt: bid.created_at,
    endTime: new Date(bid.end_time).toISOString(),
    extensionApplied: false
  };
  bidController.broadcastBidUpdate(payload);
}

exports.respondToOffer = async (req, res) => {
  try {
    const { offerId } = req.params;
    const { action, counter_amount, note } = req.body;
    if (action === 'accept') {
      const bid = await acceptOfferAsBid({ offerId, actorId: req.user.id, expectedStatus: 'pending' });
      if (!bid) return res.status(409).json({ error: 'The auction changed or the offer expired. Refresh the listing and review the new minimum bid.' });
      await publishAcceptedBid(bid);
      return res.json({ message: 'Offer accepted and recorded as a public auction bid.', bid });
    }
    if (!['reject', 'counter'].includes(action)) return res.status(400).json({ error: 'Choose accept, reject, or counter.' });
    const counter = action === 'counter' ? roundMoney(counter_amount) : null;
    if (action === 'counter' && (!Number.isFinite(counter) || counter <= 0)) return res.status(400).json({ error: 'Enter a positive counteroffer in INR.' });
    if (note != null && String(note).trim().length > 500) return res.status(400).json({ error: 'The response note must be 500 characters or fewer.' });

    const result = await query(
      `UPDATE price_offers o
       SET status = $1, counter_amount = $2, seller_note = $3, updated_at = NOW()
       FROM listings l
       WHERE o.id = $4 AND o.seller_id = $5 AND o.status = 'pending'
         AND o.expires_at > NOW() AND l.id = o.listing_id AND l.status = 'live' AND l.end_time > NOW()
         AND ($1 <> 'countered' OR l.total_bids = 0 OR
           ($2 >= l.current_bid + l.bid_increment AND $2 >= COALESCE(l.reserve_price, l.starting_price)))
       RETURNING o.*`,
      [action === 'counter' ? 'countered' : 'rejected', counter, String(note || '').trim() || null, offerId, req.user.id]
    );
    if (!result.rows.length) return res.status(409).json({ error: 'This offer is no longer open or the counter would be below the current auction minimum.' });
    const offer = result.rows[0];
    await query(
      `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
      [offer.buyer_id, action === 'counter' ? 'Farmer sent a counteroffer' : 'Farmer declined your offer', action === 'counter' ? `The farmer countered at ₹${counter.toLocaleString('en-IN')}. Accepting records it as a public bid.` : 'The farmer declined your price offer.', 'price_offer', '/dashboard/buyer?tab=offers']
    );
    res.json({ message: action === 'counter' ? 'Counteroffer sent to the buyer.' : 'Offer declined.', offer });
  } catch (err) {
    console.error('respondToOffer error:', err);
    res.status(500).json({ error: 'Could not respond to the offer.' });
  }
};

exports.acceptCounteroffer = async (req, res) => {
  try {
    const bid = await acceptOfferAsBid({ offerId: req.params.offerId, actorId: req.user.id, expectedStatus: 'countered' });
    if (!bid) return res.status(409).json({ error: 'The auction changed or the counteroffer expired. Refresh and review the current minimum bid.' });
    await publishAcceptedBid(bid);
    res.json({ message: 'Counteroffer accepted and recorded as a public auction bid.', bid });
  } catch (err) {
    console.error('acceptCounteroffer error:', err);
    res.status(500).json({ error: 'Could not accept the counteroffer.' });
  }
};

exports.declineCounteroffer = async (req, res) => {
  try {
    const result = await query(
      `UPDATE price_offers SET status = 'rejected', updated_at = NOW()
       WHERE id = $1 AND buyer_id = $2 AND status = 'countered' AND expires_at > NOW()
       RETURNING id`,
      [req.params.offerId, req.user.id]
    );
    if (!result.rows.length) return res.status(409).json({ error: 'Counteroffer is no longer open.' });
    res.json({ message: 'Counteroffer declined.' });
  } catch (err) {
    console.error('declineCounteroffer error:', err);
    res.status(500).json({ error: 'Could not decline the counteroffer.' });
  }
};
