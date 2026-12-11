import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { fail, ok } from '../utils/http.js';
import { getEmployeeBySlug, toPublicDto } from '../services/employee.service.js';
import { buildVCard } from '../services/vcard.service.js';

export const publicProfile = asyncHandler(async (req, res) => {
  const employee = await getEmployeeBySlug(req.params.slug);
  if (!employee) return fail(res, 404, 'Employee not found');

  if (employee.status !== 'ACTIVE') {
    return ok(res, 'This digital business card is currently unavailable.', {
      status: 'INACTIVE',
      unavailable: true,
      companyName: env.companyName,
      companyWebsite: env.companyWebsite,
    });
  }

  return ok(res, 'Profile loaded', toPublicDto(employee));
});

export const publicVcard = asyncHandler(async (req, res) => {
  const employee = await getEmployeeBySlug(req.params.slug);
  if (!employee || employee.status !== 'ACTIVE') {
    return fail(res, 404, 'This digital business card is currently unavailable.');
  }

  const body = buildVCard(employee);
  res.setHeader('Content-Type', 'text/vcard; charset=utf-8');
  res.setHeader('Content-Disposition', `inline; filename="${employee.slug}.vcf"`);
  res.setHeader('Cache-Control', 'private, no-store');
  return res.send(body);
});
