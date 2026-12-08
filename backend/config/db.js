const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose with clean connection logging.
 */
const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/findit_platform';
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri, {
    autoIndex: true,
  });
  return conn;
};

module.exports = connectDB;
