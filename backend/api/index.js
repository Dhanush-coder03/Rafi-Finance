const { createApp } = require('../dist/app');
const { connectDB } = require('../dist/config/database');
const { Admin } = require('../dist/models/Admin');
const { env } = require('../dist/config/env');

let isConnected = false;
const app = createApp();

module.exports = async (req, res) => {
  if (!isConnected) {
    await connectDB();
    try {
      const adminCount = await Admin.countDocuments();
      if (adminCount === 0) {
        await Admin.create({
          username: env.ADMIN_USERNAME,
          password: env.ADMIN_PASSWORD,
          name: 'Rafi Finance Administrator',
          email: 'admin@rafifinance.com',
          role: 'superadmin',
        });
      }
    } catch (err) {
      console.error('[Vercel Bootstrap Admin Check]', err);
    }
    isConnected = true;
  }
  return app(req, res);
};
