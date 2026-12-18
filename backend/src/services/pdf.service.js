import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { jsPDF } from 'jspdf';
import { env } from '../config/env.js';
import { renderQrPng } from './qr.service.js';

// Keep these in step with the brand tokens in frontend/src/styles/global.css.
const BRAND = [46, 123, 255];
const INK = [18, 32, 51];
const MUTED = [92, 107, 130];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logoPath = path.join(__dirname, '../../assets/averox-logo.png');

let cachedLogo;
let logoRatio = 178 / 1260;

function logoDataUrl() {
  if (cachedLogo !== undefined) return cachedLogo;
  try {
    const buffer = fs.readFileSync(logoPath);
    const width = buffer.readUInt32BE(16);
    const height = buffer.readUInt32BE(20);
    if (width > 0 && height > 0) logoRatio = height / width;
    cachedLogo = `data:image/png;base64,${buffer.toString('base64')}`;
  } catch (error) {
    console.error('Averox logo could not be read for the business card PDF.');
    cachedLogo = null;
  }
  return cachedLogo;
}

function shortUrl(url) {
  return String(url || '')
    .replace(/^https?:\/\//i, '')
    .replace(/\/$/, '');
}

function paintPage(doc) {
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 90, 50, 'F');
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, 2.4, 50, 'F');
}

function drawLogo(doc, x, y, width) {
  const logo = logoDataUrl();
  const height = width * logoRatio;
  if (!logo) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    doc.text(env.companyName.toUpperCase(), x, y + 4);
    return height;
  }

  try {
    doc.addImage(logo, 'PNG', x, y, width, height);
  } catch (error) {
    console.error('Could not embed the logo in the business card PDF.');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    doc.text(env.companyName.toUpperCase(), x, y + 4);
  }
  return height;
}

function drawFront(doc, employee) {
  paintPage(doc);
  drawLogo(doc, 6, 4.5, 42);

  doc.setDrawColor(...BRAND);
  doc.setLineWidth(0.35);
  doc.line(6, 13.2, 84, 13.2);

  const nameSize = employee.fullName.length > 32 ? 11 : employee.fullName.length > 22 ? 13 : 15;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(nameSize);
  doc.setTextColor(...INK);
  const nameLines = doc.splitTextToSize(employee.fullName, 76).slice(0, 2);
  doc.text(nameLines, 6, 20);

  let y = 20 + nameLines.length * 5.2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...BRAND);
  const roleLines = doc.splitTextToSize(employee.designation, 76).slice(0, 2);
  doc.text(roleLines, 6, y);
  y += roleLines.length * 4.2;

  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(doc.splitTextToSize(employee.department, 76).slice(0, 1), 6, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...INK);
  doc.text(env.companyName, 6, 44.5);
}

function drawBack(doc, employee, qrDataUrl) {
  doc.addPage([90, 50], 'landscape');
  paintPage(doc);

  const website = shortUrl(employee.website || env.companyWebsite);
  const rows = [
    ['Phone', employee.phone],
    ['Email', employee.email],
    ['Website', website],
  ];
  if (employee.officeAddress) rows.push(['Address', employee.officeAddress]);

  let y = 8;
  for (const [label, value] of rows) {
    if (y > 45) break;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), 6, y);
    y += 3.3;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...INK);
    const lines = doc.splitTextToSize(String(value), 46).slice(0, 2);
    doc.text(lines, 6, y);
    y += lines.length * 3.5 + 1.8;
  }

  doc.addImage(qrDataUrl, 'PNG', 57, 6, 28, 28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(...INK);
  const caption = doc.splitTextToSize('Scan to Save Contact', 30);
  doc.text(caption, 71, 38.5, { align: 'center' });
}

export async function buildBusinessCard(employee) {
  const qr = await renderQrPng(employee.slug, 800);
  const qrDataUrl = `data:image/png;base64,${qr.toString('base64')}`;

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [90, 50],
    compress: true,
  });

  doc.setProperties({
    title: `${employee.fullName} — ${env.companyName}`,
    author: env.companyName,
    subject: 'Business card',
  });

  drawFront(doc, employee);
  drawBack(doc, employee, qrDataUrl);

  return Buffer.from(doc.output('arraybuffer'));
}
