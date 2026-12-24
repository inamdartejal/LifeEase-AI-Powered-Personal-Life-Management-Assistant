const mongoose = require('mongoose');
const env = require('./env');

const connectDB = async () => {
  mongoose.set('strictQuery', true);
  try {
    const conn = await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(
      `[DB] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`
    );
    return conn;
  } catch (error) {
    console.error('[DB] MongoDB connection error:', error.message);
    throw error;
  }
};

module.exports = connectDB;
