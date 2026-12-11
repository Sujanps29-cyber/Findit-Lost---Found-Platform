const mongoose = require('mongoose');

/**
 * Connect to MongoDB (local or MongoDB Atlas SRV cluster) with production-ready timeouts.
 */
const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/findit_platform';
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
  });
  return conn;
};

module.exports = connectDB;
