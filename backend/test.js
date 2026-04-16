require('dotenv').config();
const mongoose = require('mongoose');

console.log("🔍 Testing MongoDB connection...");

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB Connected Successfully");
    process.exit(0);
  })
  .catch(err => {
    console.error("❌ Connection Failed:");
    console.error(err.message);
    process.exit(1);
  });