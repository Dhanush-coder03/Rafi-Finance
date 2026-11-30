import { connectDB, disconnectDB } from '../config/database';
import { Admin } from '../models/Admin';
import { env } from '../config/env';

const runSeed = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await connectDB();

    console.log('[Seed] Checking for existing Admin...');
    const existingAdmin = await Admin.findOne({ username: env.ADMIN_USERNAME });
    if (!existingAdmin) {
      console.log(`[Seed] Creating initial superadmin (${env.ADMIN_USERNAME} / ${env.ADMIN_PASSWORD})...`);
      await Admin.create({
        username: env.ADMIN_USERNAME,
        password: env.ADMIN_PASSWORD,
        name: 'Rafi Finance Administrator',
        role: 'superadmin',
        email: 'admin@rafifinance.com',
        status: 'active',
      });
      console.log('[Seed] Admin created successfully.');
    } else {
      console.log('[Seed] Admin account already exists.');
    }

    console.log('[Seed] System is initialized with zero dummy records.');
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
};

runSeed();
