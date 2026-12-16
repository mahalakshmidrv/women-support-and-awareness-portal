require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');

/**
 * Safely creates or updates the production admin password using ADMIN_EMAIL
 * and ADMIN_PASSWORD from environment variables (never hardcoded in source).
 */
async function rotateAdminCredentials() {
  const adminName = (process.env.ADMIN_NAME || 'Portal Administrator').trim();
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';

  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables.');
  }

  if (adminPassword.length < 12) {
    throw new Error('Production ADMIN_PASSWORD should be at least 12 characters long.');
  }

  await connectDB();

  const existing = await Admin.findOne({ email: adminEmail }).select('+password');
  if (existing) {
    existing.name = adminName;
    existing.password = adminPassword; // Pre-save hook hashes with bcrypt
    await existing.save();
    console.log(`Updated bcrypt-hashed password for existing admin: ${adminEmail}`);
  } else {
    await Admin.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    console.log(`Created new admin account: ${adminEmail}`);
  }
}

rotateAdminCredentials()
  .then(async () => {
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('Admin rotation failed:', err.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(1);
  });
