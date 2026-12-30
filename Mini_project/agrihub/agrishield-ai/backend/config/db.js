const mongoose = require("mongoose");

let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    try {
      if (!process.env.MONGO_URI) {
        console.warn("MONGO_URI not set in environment. Skipping database connection.");
        return null;
      }
      let uri = process.env.MONGO_URI;
      // Strip accidental surrounding quotes and whitespace/newlines
      uri = uri.replace(/^['"]/, '').replace(/['"]$/, '').trim();
      uri = uri.replace(/\r?\n/g, '');

      if (uri.startsWith('your_mongodb_atlas') || uri.includes('your_mongodb_atlas')) {
        throw new Error("MONGO_URI is still using the placeholder value from .env.example. Replace it with a real MongoDB Atlas URI.");
      }

      // Auto-correct common mistake where 'db' is missing
      if (uri.startsWith('mongo+srv://')) {
        uri = uri.replace('mongo+srv://', 'mongodb+srv://');
      } else if (uri.startsWith('mongo://')) {
        uri = uri.replace('mongo://', 'mongodb://');
      }

      console.log(`[DEBUG] Attempting to connect to MongoDB using URI starting with: "${uri.substring(0, 20)}..."`);

      const conn = await mongoose.connect(uri, {
        dbName: 'AgriHub',
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
        minPoolSize: 2,
      });
      console.log(`[MongoDB] Successfully connected: ${conn.connection.host}`);
      return conn.connection;
    } catch (error) {
      console.error(`[MongoDB] Connection error: ${error.message}`);
      console.error(`[MongoDB] Tip: Verify that your current IP address is whitelisted in MongoDB Atlas Network Access.`);
      return null;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
};

/**
 * Ensures MongoDB is connected before running auth queries.
 * Returns immediately in 0ms when already connected; if currently connecting
 * during a cold start, waits for the active handshake instead of failing early.
 */
const ensureDB = async () => {
  if (mongoose.connection.readyState === 1) return true;
  await connectDB();
  return mongoose.connection.readyState === 1;
};

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB] Connection lost. Disconnected from database.');
});

mongoose.connection.on('reconnected', () => {
  console.log('[MongoDB] Successfully reconnected to database.');
});

module.exports = connectDB;
module.exports.ensureDB = ensureDB;
