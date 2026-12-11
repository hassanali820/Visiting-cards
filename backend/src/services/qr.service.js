import QRCode from 'qrcode';
import { profileUrl } from '../utils/slug.js';

const QR_OPTIONS = {
  errorCorrectionLevel: 'H',
  margin: 4,
  color: {
    dark: '#000000',
    light: '#ffffff',
  },
};

export function employeeProfileUrl(slug) {
  return profileUrl(slug);
}

export async function renderQrPng(slug, width = 1200) {
  return QRCode.toBuffer(employeeProfileUrl(slug), {
    ...QR_OPTIONS,
    type: 'png',
    width,
  });
}

export async function renderQrSvg(slug) {
  return QRCode.toString(employeeProfileUrl(slug), {
    ...QR_OPTIONS,
    type: 'svg',
  });
}
