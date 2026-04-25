require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('../src/models');

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');

    const existing = await User.findOne({ where: { email: 'admin@emcure.com' } });
    if (existing) {
      console.log('Admin user already exists.');
      process.exit(0);
    }

    const hashed = await bcrypt.hash('Admin@123', 12);
    await User.create({
      name: 'System Admin',
      email: 'admin@emcure.com',
      password_hash: hashed,
      role: 'admin',
      is_active: true,
    });

    console.log('Admin user created: admin@emcure.com / Admin@123');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
