const path = require('path');
const fs = require('fs');

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  if (process.env.DATABASE_URL) {
    try {
      const { Pool } = require('pg');
      const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
      });
      console.log('Connected to external PostgreSQL via DATABASE_URL');
      dbInstance = {
        query: (text, params) => pool.query(text, params),
        pool
      };
      return dbInstance;
    } catch (err) {
      console.warn('Failed to connect to external PostgreSQL, falling back to embedded PGlite:', err.message);
    }
  }

  // Persistent embedded PostgreSQL via PGlite
  const { PGlite } = require('@electric-sql/pglite');
  const dataDir = path.resolve(__dirname, '../../data/farmbid_pg');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const pglite = new PGlite(dataDir);
  console.log(`Connected to persistent embedded PostgreSQL (PGlite) at ${dataDir}`);

  dbInstance = {
    query: async (text, params) => {
      const result = await pglite.query(text, params);
      return result;
    },
    raw: pglite
  };

  return dbInstance;
}

async function query(text, params) {
  const db = await getDb();
  return db.query(text, params);
}

module.exports = {
  getDb,
  query
};
