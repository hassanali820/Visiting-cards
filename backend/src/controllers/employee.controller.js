import { statusSchema } from '../validators/employee.js';
import { parseEmployeeInput } from '../validators/employee.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { fail, ok } from '../utils/http.js';
import { deletePhoto, deleteUploadedTemp, finalizePhoto } from '../utils/files.js';
import {
  createEmployee,
  getEmployee,
  getSummary,
  listEmployees,
  removeEmployee,
  setEmployeeStatus,
  toEmployeeDto,
  updateEmployee,
} from '../services/employee.service.js';
import { renderQrPng, renderQrSvg } from '../services/qr.service.js';
import { buildVCard } from '../services/vcard.service.js';
import { buildBusinessCard } from '../services/pdf.service.js';

function queryNumber(value, fallback, max) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

function sendFile(res, { type, filename, body, inline }) {
  res.setHeader('Content-Type', type);
  res.setHeader('Content-Disposition', `${inline ? 'inline' : 'attachment'}; filename="${filename}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.send(body);
}

export const summary = asyncHandler(async (req, res) => {
  const data = await getSummary();
  return ok(res, 'Dashboard summary', data);
});

export const list = asyncHandler(async (req, res) => {
  const status = String(req.query.status || 'ALL').toUpperCase();
  if (!['ALL', 'ACTIVE', 'INACTIVE'].includes(status)) {
    return fail(res, 400, 'Status filter must be ALL, ACTIVE, or INACTIVE');
  }

  const data = await listEmployees({
    search: String(req.query.search || '').trim().slice(0, 100),
    status,
    page: queryNumber(req.query.page, 1, 10000),
    limit: queryNumber(req.query.limit, 10, 50),
  });
  return ok(res, 'Employees loaded', data);
});

export const detail = asyncHandler(async (req, res) => {
  const employee = await getEmployee(req.params.id);
  return ok(res, 'Employee loaded', toEmployeeDto(employee));
});

export const create = asyncHandler(async (req, res) => {
  let photoName = null;
  try {
    const input = parseEmployeeInput(req.body);
    photoName = await finalizePhoto(req.file);
    const employee = await createEmployee(input, photoName);
    return ok(res, 'Employee created successfully', toEmployeeDto(employee), 201);
  } catch (error) {
    await deleteUploadedTemp(req.file);
    if (photoName) await deletePhoto(photoName);
    throw error;
  }
});

export const update = asyncHandler(async (req, res) => {
  let newPhoto = null;

  try {
    const existing = await getEmployee(req.params.id);
    const input = parseEmployeeInput(req.body);
    if (req.file) newPhoto = await finalizePhoto(req.file);
    const photoName = newPhoto || existing.profilePhoto;
    const { employee, slugChanged } = await updateEmployee(existing, input, photoName);
    if (newPhoto && existing.profilePhoto) await deletePhoto(existing.profilePhoto);

    const message = slugChanged
      ? 'Employee updated. The public link changed, so QR codes that use the old link will no longer open this profile.'
      : 'Employee updated successfully';
    return ok(res, message, toEmployeeDto(employee));
  } catch (error) {
    await deleteUploadedTemp(req.file);
    if (newPhoto) await deletePhoto(newPhoto);
    throw error;
  }
});

export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = statusSchema.parse(req.body);
  const employee = await setEmployeeStatus(req.params.id, status);
  const message = status === 'ACTIVE' ? 'Employee activated' : 'Employee deactivated';
  return ok(res, message, toEmployeeDto(employee));
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await removeEmployee(req.params.id);
  if (existing.profilePhoto) await deletePhoto(existing.profilePhoto);
  return ok(res, 'Employee deleted');
});

export const qrPreview = asyncHandler(async (req, res) => {
  const employee = await getEmployee(req.params.id);
  const format = req.query.format === 'svg' ? 'svg' : 'png';
  if (format === 'svg') {
    const svg = await renderQrSvg(employee.slug);
    return sendFile(res, {
      type: 'image/svg+xml; charset=utf-8',
      filename: `${employee.slug}-qr.svg`,
      body: svg,
      inline: true,
    });
  }

  const png = await renderQrPng(employee.slug);
  return sendFile(res, {
    type: 'image/png',
    filename: `${employee.slug}-qr.png`,
    body: png,
    inline: true,
  });
});

export const qrDownload = asyncHandler(async (req, res) => {
  const employee = await getEmployee(req.params.id);
  const format = req.query.format === 'svg' ? 'svg' : 'png';
  if (format === 'svg') {
    const svg = await renderQrSvg(employee.slug);
    return sendFile(res, {
      type: 'image/svg+xml; charset=utf-8',
      filename: `${employee.slug}-qr.svg`,
      body: svg,
      inline: false,
    });
  }

  const png = await renderQrPng(employee.slug);
  return sendFile(res, {
    type: 'image/png',
    filename: `${employee.slug}-qr.png`,
    body: png,
    inline: false,
  });
});

export const vcard = asyncHandler(async (req, res) => {
  const employee = await getEmployee(req.params.id);
  const body = buildVCard(employee);
  return sendFile(res, {
    type: 'text/vcard; charset=utf-8',
    filename: `${employee.slug}.vcf`,
    body,
    inline: false,
  });
});

export const businessCard = asyncHandler(async (req, res) => {
  const employee = await getEmployee(req.params.id);
  const pdf = await buildBusinessCard(employee);
  return sendFile(res, {
    type: 'application/pdf',
    filename: `${employee.slug}-business-card.pdf`,
    body: pdf,
    inline: req.query.disposition === 'inline',
  });
});
