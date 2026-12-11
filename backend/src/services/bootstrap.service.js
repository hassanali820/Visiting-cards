import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

export async function bootstrapAdmin() {
  const existing = await prisma.admin.findUnique({ where: { email: env.adminEmail } });
  if (existing) {
    console.log(`Admin account already exists for ${existing.email}. Password was left unchanged.`);
    return;
  }

  const passwordHash = await bcrypt.hash(env.adminPassword, 12);
  await prisma.admin.create({
    data: {
      name: env.adminName,
      email: env.adminEmail,
      passwordHash,
    },
  });

  console.log(`Created initial admin account for ${env.adminEmail}.`);
}
