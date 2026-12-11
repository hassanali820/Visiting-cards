import { z } from 'zod';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/http.js';
import { isReservedSlug, profileUrl, SLUG_PATTERN, slugifyName } from '../utils/slug.js';

const idSchema = z.string().uuid();

export function assertEmployeeId(id) {
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) throw new HttpError(404, 'Employee not found');
  return parsed.data;
}

export function toEmployeeDto(employee) {
  return {
    id: employee.id,
    fullName: employee.fullName,
    slug: employee.slug,
    designation: employee.designation,
    department: employee.department,
    email: employee.email,
    phone: employee.phone,
    whatsapp: employee.whatsapp,
    linkedinUrl: employee.linkedinUrl,
    website: employee.website,
    officeAddress: employee.officeAddress,
    additionalContact: employee.additionalContact,
    profilePhoto: employee.profilePhoto,
    profilePhotoUrl: employee.profilePhoto ? `/api/uploads/${employee.profilePhoto}` : null,
    status: employee.status,
    profileUrl: profileUrl(employee.slug),
    companyName: env.companyName,
    companyWebsite: env.companyWebsite,
    createdAt: employee.createdAt,
    updatedAt: employee.updatedAt,
  };
}

export function toPublicDto(employee) {
  return {
    fullName: employee.fullName,
    slug: employee.slug,
    designation: employee.designation,
    department: employee.department,
    companyName: env.companyName,
    email: employee.email,
    phone: employee.phone,
    whatsapp: employee.whatsapp,
    linkedinUrl: employee.linkedinUrl,
    website: employee.website || env.companyWebsite,
    companyWebsite: env.companyWebsite,
    officeAddress: employee.officeAddress,
    additionalContact: employee.additionalContact,
    profilePhotoUrl: employee.profilePhoto ? `/api/uploads/${employee.profilePhoto}` : null,
    profileUrl: profileUrl(employee.slug),
    status: 'ACTIVE',
  };
}

async function allocateSlug(base, excludeId) {
  let slug = base;
  let suffix = 2;

  while (suffix < 1000) {
    const takenByReservation = isReservedSlug(slug);
    const existing = takenByReservation
      ? { id: 'reserved' }
      : await prisma.employee.findUnique({ where: { slug }, select: { id: true } });

    if (!existing || existing.id === excludeId) return slug;
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  throw new HttpError(409, 'Could not create a unique profile URL');
}

export async function resolveSlug(requested, fullName, excludeId) {
  if (!requested) {
    return allocateSlug(slugifyName(fullName), excludeId);
  }

  const slug = requested.toLowerCase();
  if (!SLUG_PATTERN.test(slug) || slug.length > 60) {
    throw new HttpError(400, 'Please correct the highlighted fields', {
      slug: 'Use lowercase letters, numbers, and single hyphens',
    });
  }
  if (isReservedSlug(slug)) {
    throw new HttpError(400, 'Please correct the highlighted fields', {
      slug: 'This profile URL is reserved. Choose another slug.',
    });
  }

  const existing = await prisma.employee.findUnique({ where: { slug }, select: { id: true } });
  if (existing && existing.id !== excludeId) {
    throw new HttpError(409, 'This profile URL is already in use', {
      slug: 'This profile URL is already in use',
    });
  }

  return slug;
}

export async function listEmployees({ search = '', status = 'ALL', page = 1, limit = 10 }) {
  const where = {};
  if (status === 'ACTIVE' || status === 'INACTIVE') where.status = status;
  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [total, rows] = await Promise.all([
    prisma.employee.count({ where }),
    prisma.employee.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return {
    employees: rows.map(toEmployeeDto),
    pagination: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit) || 1),
    },
  };
}

export async function getSummary() {
  const [total, active, inactive, recent] = await Promise.all([
    prisma.employee.count(),
    prisma.employee.count({ where: { status: 'ACTIVE' } }),
    prisma.employee.count({ where: { status: 'INACTIVE' } }),
    prisma.employee.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  return {
    total,
    active,
    inactive,
    cards: total,
    recent: recent.map(toEmployeeDto),
  };
}

export async function getEmployee(id) {
  const employee = await prisma.employee.findUnique({ where: { id: assertEmployeeId(id) } });
  if (!employee) throw new HttpError(404, 'Employee not found');
  return employee;
}

export async function getEmployeeBySlug(slug) {
  if (!SLUG_PATTERN.test(slug)) return null;
  return prisma.employee.findUnique({ where: { slug } });
}

export async function createEmployee(input, profilePhoto) {
  const slug = await resolveSlug(null, input.fullName);
  const employee = await prisma.employee.create({
    data: {
      fullName: input.fullName,
      slug,
      designation: input.designation,
      department: input.department,
      email: input.email,
      phone: input.phone,
      whatsapp: input.whatsapp,
      linkedinUrl: input.linkedinUrl,
      website: input.website,
      officeAddress: input.officeAddress,
      additionalContact: input.additionalContact,
      profilePhoto,
    },
  });
  return employee;
}

export async function updateEmployee(existing, input, profilePhoto) {
  const slug =
    input.slug && input.slug !== existing.slug
      ? await resolveSlug(input.slug, input.fullName, existing.id)
      : existing.slug;

  const employee = await prisma.employee.update({
    where: { id: existing.id },
    data: {
      fullName: input.fullName,
      slug,
      designation: input.designation,
      department: input.department,
      email: input.email,
      phone: input.phone,
      whatsapp: input.whatsapp,
      linkedinUrl: input.linkedinUrl,
      website: input.website,
      officeAddress: input.officeAddress,
      additionalContact: input.additionalContact,
      profilePhoto,
    },
  });

  return { employee, slugChanged: slug !== existing.slug };
}

export async function setEmployeeStatus(id, status) {
  await getEmployee(id);
  return prisma.employee.update({
    where: { id },
    data: { status },
  });
}

export async function removeEmployee(id) {
  const existing = await getEmployee(id);
  await prisma.employee.delete({ where: { id: existing.id } });
  return existing;
}
