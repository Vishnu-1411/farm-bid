const app = require('../server/src/app');
const { initSchema } = require('../server/src/db/schema');

let databaseReady;

module.exports = async function farmBidApi(req, res) {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({
      error: 'FarmBid API is not configured. Set DATABASE_URL to the Neon pooled connection string in Vercel.'
    });
  }

  try {
    if (!databaseReady) {
      databaseReady = initSchema().catch((err) => {
        databaseReady = null;
        throw err;
      });
    }
    await databaseReady;
    return app(req, res);
  } catch (err) {
    console.error('FarmBid Vercel function initialization failed:', err);
    return res.status(503).json({ error: 'FarmBid could not connect to its database. Check the Vercel DATABASE_URL setting.' });
  }
};
