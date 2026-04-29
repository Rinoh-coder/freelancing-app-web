// server.js
import { app } from './app.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import { bootstrapDatabase } from './config/bootstrap-db.js';

async function bootstrap() {
  try {
    // await bootstrapDatabase();
    await pool.query('SELECT 1');
    console.log('Database connection ready');
  } catch (error) {
    console.error('Database bootstrap failed:', error.message);
    process.exit(1);
  }

  app.listen(env.port, () => {
    console.log(`Bridge backend listening on port ${env.port}`);
    console.log(`Health endpoint available at http://localhost:${env.port}/health`);
  });
}

bootstrap();
