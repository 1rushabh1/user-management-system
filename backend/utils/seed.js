require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/db');

const seedData = async () => {
  await connectDB();

  try {
    // Check if admin exists
    const adminExists = await User.findOne({ email: 'admin@ums.com' });
    if (adminExists) {
      console.log('⚠️  Seed data already exists. Skipping...');
      console.log('\n📋 Default credentials:');
      console.log('   Admin   → admin@ums.com    / Admin@123');
      console.log('   Manager → manager@ums.com  / Manager@123');
      console.log('   User    → user@ums.com     / User@123');
      process.exit(0);
    }

    // Create admin
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@ums.com',
      password: 'Admin@123',
      role: 'admin',
      status: 'active',
    });

    // Create manager
    const manager = await User.create({
      name: 'John Manager',
      email: 'manager@ums.com',
      password: 'Manager@123',
      role: 'manager',
      status: 'active',
      createdBy: admin._id,
    });

    // Create sample users
    await User.create({
      name: 'Alice User',
      email: 'user@ums.com',
      password: 'User@123',
      role: 'user',
      status: 'active',
      createdBy: admin._id,
    });

    await User.create({
      name: 'Bob Smith',
      email: 'bob@ums.com',
      password: 'Bob@123456',
      role: 'user',
      status: 'active',
      createdBy: manager._id,
    });

    await User.create({
      name: 'Carol Jones',
      email: 'carol@ums.com',
      password: 'Carol@123',
      role: 'user',
      status: 'inactive',
      createdBy: admin._id,
    });

    console.log('✅ Seed data created successfully!');
    console.log('\n📋 Default credentials:');
    console.log('   Admin   → admin@ums.com    / Admin@123');
    console.log('   Manager → manager@ums.com  / Manager@123');
    console.log('   User    → user@ums.com     / User@123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seedData();
