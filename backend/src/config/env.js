//src/config/env.js
import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  dbHost: process.env.DB_HOST || 'localhost',
  dbPort: Number(process.env.DB_PORT || 3306),
  dbUser: process.env.DB_USER || 'root',
  dbPassword: process.env.DB_PASSWORD || 'root123',
  dbName: process.env.DB_NAME || 'bridge_db',
  jwtSecret: process.env.JWT_SECRET || 'dev-bridge-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  jwtIssuer: process.env.JWT_ISSUER || 'bridge-backend',
  jwtAudience: process.env.JWT_AUDIENCE || 'bridge-frontend',
  refreshSecret: process.env.REFRESH_SECRET || 'dev-bridge-refresh-secret',
  refreshExpiresIn: process.env.REFRESH_EXPIRES_IN || '7d',
  refreshCookieName: process.env.REFRESH_COOKIE_NAME || 'bridge_refresh_token',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 10),
};
