import { z } from 'zod';
import { HttpError } from '../utils/http.js';

const requiredText = (label, max = 120) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(2, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);

const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal(''));

const phonePattern = /^[0-9+\-().\s]{6,30}$/;

const requiredPhone = z
  .string({ required_error: 'Mobile number is required' })
  .trim()
  .regex(phonePattern, 'Enter a valid mobile number');

const optionalPhone = z
  .string()
  .trim()
  .max(30)
  .optional()
  .or(z.literal(''))
  .refine((value) => !value || phonePattern.test(value), 'Enter a valid WhatsApp number');

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .optional()
  .or(z.literal(''))
  .transform((value, ctx) => {
    const cleaned = (value || '').trim();
    if (!cleaned) return '';
    const withProtocol = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    try {
      const url = new URL(withProtocol);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        ctx.addIssue({ code: 'custom', message: 'Enter a valid URL' });
        return z.NEVER;
      }
      return url.toString();
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Enter a valid URL' });
      return z.NEVER;
    }
  });

const employeeSchema = z.object({
  fullName: requiredText('Full name'),
  designation: requiredText('Designation'),
  department: requiredText('Department'),
  email: z.string().trim().email('Enter a valid official email').max(200),
  phone: requiredPhone,
  whatsapp: optionalPhone,
  linkedinUrl: optionalUrl,
  website: optionalUrl,
  officeAddress: optionalText(500),
  additionalContact: optionalText(500),
  slug: optionalText(80),
});

function fieldErrors(error) {
  const errors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] || 'form');
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

function emptyToNull(value) {
  const cleaned = String(value || '').trim();
  return cleaned ? cleaned : null;
}

export function parseEmployeeInput(body) {
  const result = employeeSchema.safeParse(body || {});
  if (!result.success) {
    throw new HttpError(400, 'Please correct the highlighted fields', fieldErrors(result.error));
  }

  const value = result.data;
  return {
    fullName: value.fullName.replace(/\s+/g, ' '),
    designation: value.designation.replace(/\s+/g, ' '),
    department: value.department.replace(/\s+/g, ' '),
    email: value.email.toLowerCase(),
    phone: value.phone.trim(),
    whatsapp: emptyToNull(value.whatsapp),
    linkedinUrl: emptyToNull(value.linkedinUrl),
    website: emptyToNull(value.website),
    officeAddress: emptyToNull(value.officeAddress),
    additionalContact: emptyToNull(value.additionalContact),
    slug: emptyToNull(value.slug)?.toLowerCase() || null,
  };
}

export const statusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE'], {
    errorMap: () => ({ message: 'Status must be ACTIVE or INACTIVE' }),
  }),
});
