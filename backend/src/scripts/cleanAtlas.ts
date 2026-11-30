import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const ATLAS_URI = 'mongodb+srv://dhanusjd_db_user:CH0R2gWKqDkAVt7b@finance.vcavz3w.mongodb.net/rafi_finance?retryWrites=true&w=majority&appName=Finance';

const cleanAtlas = async () => {
  try {
    console.log('[Atlas] Connecting to MongoDB Atlas cloud cluster...');
    await mongoose.connect(ATLAS_URI, { serverSelectionTimeoutMS: 8000 });
    console.log('[Atlas] Connected successfully to finance.vcavz3w.mongodb.net/rafi_finance!');

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database instance unavailable');
    }

    console.log('[Atlas] Purging all dummy collections...');
    const collectionsToPurge = [
      'customers',
      'guarantors',
      'loans',
      'installments',
      'payments',
      'capitaltransactions',
      'expenses',
      'notifications',
      'penalties',
    ];

    for (const collName of collectionsToPurge) {
      try {
        const result = await db.collection(collName).deleteMany({});
        console.log(`- Cleared ${collName}: ${result.deletedCount} items removed`);
      } catch (e: any) {
        // collection might not exist yet
      }
    }

    // Ensure Admin account exists
    const adminsColl = db.collection('admins');
    const existingAdmin = await adminsColl.findOne({ username: 'admin' });
    if (!existingAdmin) {
      console.log('[Atlas] Creating clean initial superadmin (admin / admin@123)...');
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash('admin@123', salt);
      await adminsColl.insertOne({
        username: 'admin',
        password: hashedPassword,
        name: 'Rafi Finance Administrator',
        email: 'admin@rafifinance.com',
        role: 'superadmin',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log('[Atlas] Superadmin created successfully.');
    } else {
      console.log('[Atlas] Superadmin account is active and intact.');
    }

    console.log('\n======================================================');
    console.log('✨ MongoDB Atlas Cloud Database is 100% clean and ready!');
    console.log('======================================================');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error: any) {
    console.error('\n[Atlas Error]:', error.message);
    if (error.message.includes('whitelist') || error.message.includes('buffering timed out')) {
      console.error('\n⚠️  To push to MongoDB Atlas, you must whitelist your IP:');
      console.error('1. Open MongoDB Atlas -> Security -> Network Access');
      console.error('2. Click "+ ADD IP ADDRESS" -> Select "ALLOW ACCESS FROM ANYWHERE" (0.0.0.0/0)');
      console.error('3. Click Confirm and wait 15 seconds.');
    }
    process.exit(1);
  }
};

cleanAtlas();
