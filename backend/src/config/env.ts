import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rafi_finance',
  USE_EMBEDDED_MONGODB: process.env.USE_EMBEDDED_MONGODB !== 'false',
  JWT_SECRET: process.env.JWT_SECRET || 'rafi_finance_secure_jwt_token_key_987654321_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  UPLOAD_DIR: process.env.UPLOAD_DIR || 'uploads',
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'admin',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'admin@123',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
