import mongoose from 'mongoose';
import net from 'net';
import path from 'path';
import fs from 'fs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env';

let embeddedMongo: MongoMemoryServer | null = null;

const isPortOpen = (port: number, host = '127.0.0.1'): Promise<boolean> => {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
};

export const connectDB = async (): Promise<void> => {
  mongoose.set('strictQuery', true);

  const isLocal = env.MONGODB_URI.includes('127.0.0.1') || env.MONGODB_URI.includes('localhost');

  if (isLocal) {
    const portOpen = await isPortOpen(27017);
    if (!portOpen) {
      console.log('[Database] Local MongoDB daemon on port 27017 not detected.');
      console.log('[Database] Automatically starting embedded MongoDB engine with persistent storage...');
      
      const candidatePaths = [
        path.resolve(process.cwd(), 'data/db'),
        path.resolve(process.cwd(), '../data/db'),
        path.resolve(__dirname, '../../../../data/db'),
      ];
      
      let dbPath = candidatePaths.find((p) => fs.existsSync(p)) || path.resolve(process.cwd(), '../data/db');
      if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
      }

      try {
        embeddedMongo = await MongoMemoryServer.create({
          instance: {
            port: 27017,
            dbPath,
          },
        });
        console.log(`[Database] Embedded MongoDB engine is ready on port 27017 (storage: ${dbPath})`);
      } catch (err: any) {
        console.warn(`[Database] Could not attach persistent dbPath: ${err.message}. Starting fallback instance...`);
        embeddedMongo = await MongoMemoryServer.create({
          instance: { port: 27017 },
        });
        console.log(`[Database] Embedded MongoDB fallback engine started on port 27017`);
      }
    }
  }

  try {
    console.log(`[Database] Connecting to MongoDB at ${env.MONGODB_URI}...`);
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 6000 });
    console.log(`[Database] Connected to MongoDB (${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}) successfully.`);
  } catch (error: any) {
    console.error('[Database] Fatal MongoDB connection error:', error.message);
    throw error;
  }

  mongoose.connection.on('error', (err) => {
    console.error('[Database] MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[Database] MongoDB connection disconnected.');
  });
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    console.log('[Database] MongoDB disconnected cleanly.');
    if (embeddedMongo) {
      await embeddedMongo.stop();
      console.log('[Database] Embedded MongoDB stopped.');
    }
  } catch (error) {
    console.error('[Database] Error disconnecting MongoDB:', error);
  }
};
