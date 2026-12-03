import { createApp } from './app';
import { connectDB, disconnectDB } from './config/database';
import { env } from './config/env';
import { Admin } from './models/Admin';

const startServer = async () => {
  const app = createApp();

  // Bind immediately to 0.0.0.0:$PORT so Render detects the open port promptly
  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`=======================================================`);
    console.log(`🚀 Rafi Finance Backend running on http://0.0.0.0:${env.PORT}`);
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

  // Connect to MongoDB asynchronously after HTTP port is open
  try {
    console.log('[Server] Connecting to database...');
    await connectDB();

    // Auto-create initial admin if none exists
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      console.log('[Server] No admin found. Auto-creating initial superadmin...');
      await Admin.create({
        username: env.ADMIN_USERNAME,
        password: env.ADMIN_PASSWORD,
        name: 'Rafi Finance Administrator',
        email: 'admin@rafifinance.com',
        role: 'superadmin',
      });
      console.log('[Server] Initial superadmin created successfully!');
    }
  } catch (error) {
    console.error('[Server] Database initialization error (HTTP server remains active):', error);
  }
};

startServer();
