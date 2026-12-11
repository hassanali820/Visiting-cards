import { env } from '../config/env.js';

function escapeVCard(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\n|\r/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function foldLine(line) {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;

  const parts = [];
  let start = 0;
  let limit = 75;

  while (start < bytes.length) {
    let end = Math.min(start + limit, bytes.length);
    while (end > start && (bytes[end] & 0xc0) === 0x80) end -= 1;
    if (end === start) end = Math.min(start + limit, bytes.length);
    const chunk = bytes.subarray(start, end).toString('utf8');
    parts.push(start === 0 ? chunk : ` ${chunk}`);
    start = end;
    limit = 74;
  }

  return parts.join('\r\n');
}

function splitName(fullName) {
  const parts = String(fullName).trim().split(/\s+/);
  if (parts.length === 1) return { given: '', family: parts[0] };
  return {
    given: parts.slice(0, -1).join(' '),
    family: parts[parts.length - 1],
  };
}

export function buildVCard(employee) {
  const { given, family } = splitName(employee.fullName);
  const website = employee.website || env.companyWebsite;
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'PRODID:-//Averox//Digital Business Card//EN',
    `N:${escapeVCard(family)};${escapeVCard(given)};;;`,
    `FN:${escapeVCard(employee.fullName)}`,
    `ORG:${escapeVCard(env.companyName)}`,
    `TITLE:${escapeVCard(employee.designation)}`,
    `TEL;TYPE=CELL:${escapeVCard(employee.phone)}`,
  ];

  if (employee.whatsapp && employee.whatsapp !== employee.phone) {
    lines.push(`TEL;TYPE=CELL:${escapeVCard(employee.whatsapp)}`);
  }

  lines.push(`EMAIL;TYPE=INTERNET,WORK:${escapeVCard(employee.email)}`);

  if (website) lines.push(`URL:${escapeVCard(website)}`);

  if (employee.officeAddress) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCard(employee.officeAddress)};;;;`);
  }

  if (employee.linkedinUrl) {
    lines.push(`X-SOCIALPROFILE;TYPE=linkedin:${escapeVCard(employee.linkedinUrl)}`);
    lines.push(`item1.URL:${escapeVCard(employee.linkedinUrl)}`);
    lines.push('item1.X-ABLabel:LinkedIn');
  }

  const notes = [];
  if (employee.department) notes.push(`Department: ${employee.department}`);
  if (employee.additionalContact) notes.push(employee.additionalContact);
  if (notes.length) lines.push(`NOTE:${escapeVCard(notes.join('\n'))}`);

  lines.push('END:VCARD');
  return `${lines.map(foldLine).join('\r\n')}\r\n`;
}
