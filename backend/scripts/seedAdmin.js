require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

const seedAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || 'admin@findit.local').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe!Admin2026';
  const name = process.env.ADMIN_NAME || 'FindIt Administrator';
  const phone = process.env.ADMIN_PHONE || '+15550100000';

  await connectDB(process.env.MONGO_URI);

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      existing.accountStatus = 'active';
      await existing.save();
      console.log(`Existing account ${email} promoted to admin.`);
    } else {
      console.log(`Admin account already exists for ${email}.`);
    }
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await User.create({
    name,
    email,
    phone,
    passwordHash,
    role: 'admin',
    accountStatus: 'active',
    termsAccepted: true,
  });

  await AuditLog.create({
    actor: admin._id,
    actorEmail: admin.email,
    action: 'ADMIN_SEEDED',
    targetType: 'User',
    targetId: admin._id.toString(),
    metadata: { source: 'scripts/seedAdmin.js' },
  });

  console.log(`Initial administrator created successfully: ${admin.email}`);
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error('Admin seed failed:', err);
  process.exit(1);
});
