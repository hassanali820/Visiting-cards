import { execSync } from 'node:child_process';
import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { bootstrapAdmin } from './services/bootstrap.service.js';
import { ensureUploadDir } from './utils/files.js';

function applyMigrations() {
  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: process.env,
  });
}

async function start() {
  ensureUploadDir();
  applyMigrations();
  await bootstrapAdmin();

  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`Averox cards API listening on port ${env.port}`);
  });

  async function shutdown() {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  }

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
