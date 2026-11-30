import { createApp } from './app';
import { connectDB, disconnectDB } from './config/database';
import { env } from './config/env';
import { Admin } from './models/Admin';

const startServer = async () => {
  try {
    console.log('[Server] Connecting to database...');
    await connectDB();

    // Auto-create initial admin if none exists
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      console.log('[Server] No admin found. Auto-creating initial superadmin (admin / admin@123)...');
      await Admin.create({
        username: env.ADMIN_USERNAME,
        password: env.ADMIN_PASSWORD,
        name: 'Rafi Finance Administrator',
        email: 'admin@rafifinance.com',
        role: 'superadmin',
      });
      console.log('[Server] Initial superadmin created successfully!');
    }

    const app = createApp();

    const server = app.listen(env.PORT, () => {
      console.log(`=======================================================`);
      console.log(`🚀 Rafi Finance Backend running on http://localhost:${env.PORT}`);
      console.log(`📁 Environment: ${env.NODE_ENV}`);
      console.log(`📡 CORS Origin: ${env.CORS_ORIGIN}`);
      console.log(`=======================================================`);
    });

    const shutdown = async () => {
      console.log('\n[Server] Graceful shutdown initiated...');
      server.close(async () => {
        await disconnectDB();
        console.log('[Server] Terminated gracefully.');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('[Server] Fatal bootstrap error:', error);
    process.exit(1);
  }
};

startServer();
