const mongoose = require('mongoose');

// Connects to MongoDB Atlas using MONGO_URI from .env
module.exports = async function connectDB() {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.mongourl;
    if (!mongoUri) {
      throw new Error('MONGO_URI is not set. Add your MongoDB connection string to backend/.env.');
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    if (/bad auth|authentication failed/i.test(err.message)) {
      console.error('Check the MongoDB Atlas database username and password. URL-encode special characters in the password.');
    }
    throw err;
  }
};
