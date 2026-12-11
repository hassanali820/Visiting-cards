import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

const nextPassword = process.env.NEW_ADMIN_PASSWORD || '';

if (nextPassword.length < 8) {
  console.error('Set NEW_ADMIN_PASSWORD to at least 8 characters.');
  process.exit(1);
}

const admin = await prisma.admin.findUnique({ where: { email: env.adminEmail } });

if (!admin) {
  console.error('No admin account exists yet. Start the application once so the initial account can be created.');
  await prisma.$disconnect();
  process.exit(1);
}

const passwordHash = await bcrypt.hash(nextPassword, 12);
await prisma.admin.update({
  where: { id: admin.id },
  data: { passwordHash },
});

console.log(`Password updated for ${admin.email}.`);
await prisma.$disconnect();
