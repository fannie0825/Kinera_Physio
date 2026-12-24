export const CLINIC_BRANDING_STORAGE_KEY = 'kinera-clinic-branding-v1';
export const MAX_LOGO_DATA_URL_CHARS = 500_000;
const MAX_RASTER_BYTES = 2 * 1024 * 1024;
const MAX_SVG_BYTES = 200 * 1024;
const ALLOWED_LOGO_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']);

export interface ClinicBranding {
  clinicName: string;
  therapistName: string;
  logoDataUrl: string;
}

export const DEFAULT_CLINIC_BRANDING: ClinicBranding = {
  clinicName: '',
  therapistName: '',
  logoDataUrl: '',
};

const BASE64_LOGO_RE = /^data:image\/(png|jpe?g|webp|svg\+xml)(;charset=[^;,]+)?;base64,/i;
const SVG_DATA_URL_RE = /^data:image\/svg\+xml(;charset=[^;,]+)?,/i;

export function isValidLogoDataUrl(value: string): boolean {
  if (value === '') return true;
  if (value.length > MAX_LOGO_DATA_URL_CHARS) return false;
  return BASE64_LOGO_RE.test(value) || SVG_DATA_URL_RE.test(value);
}

function sanitizeBranding(raw: unknown): ClinicBranding {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_CLINIC_BRANDING };
  const rec = raw as Record<string, unknown>;
  const clinicName = typeof rec.clinicName === 'string' ? rec.clinicName : '';
  const therapistName = typeof rec.therapistName === 'string' ? rec.therapistName : '';
  const rawLogo = typeof rec.logoDataUrl === 'string' ? rec.logoDataUrl : '';
  const logoDataUrl = isValidLogoDataUrl(rawLogo) ? rawLogo : '';
  return { clinicName, therapistName, logoDataUrl };
}

function getDefaultStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadClinicBranding(
  storage: Pick<Storage, 'getItem'> | null = getDefaultStorage(),
): ClinicBranding {
  if (!storage) return { ...DEFAULT_CLINIC_BRANDING };
  try {
    const raw = storage.getItem(CLINIC_BRANDING_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CLINIC_BRANDING };
    return sanitizeBranding(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_CLINIC_BRANDING };
  }
}

export function saveClinicBranding(
  branding: ClinicBranding,
  storage: Pick<Storage, 'setItem'> | null = getDefaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    const clean = sanitizeBranding(branding);
    storage.setItem(CLINIC_BRANDING_STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function clearClinicBranding(
  storage: Pick<Storage, 'removeItem'> | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(CLINIC_BRANDING_STORAGE_KEY);
  } catch {
    // ignore storage access errors
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Could not read logo file'));
    reader.readAsDataURL(file);
  });
}

function downscaleRasterDataUrl(dataUrl: string, maxW = 360, maxH = 120): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!w || !h) {
        reject(new Error('Invalid image dimensions'));
        return;
      }
      const scale = Math.min(1, maxW / w, maxH / h);
      const targetW = Math.max(1, Math.round(w * scale));
      const targetH = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Could not decode logo image'));
    img.src = dataUrl;
  });
}

export async function processLogoFile(file: File): Promise<string> {
  if (!ALLOWED_LOGO_TYPES.has(file.type)) {
    throw new Error('Unsupported logo format (use PNG, JPG, WebP, or SVG)');
  }
  if (file.type === 'image/svg+xml') {
    if (file.size > MAX_SVG_BYTES) {
      throw new Error('SVG logo must be 200 KB or smaller');
    }
    const url = await readFileAsDataUrl(file);
    if (!isValidLogoDataUrl(url)) {
      throw new Error('SVG logo is too large after encoding');
    }
    return url;
  }
  if (file.size > MAX_RASTER_BYTES) {
    throw new Error('Logo image must be 2 MB or smaller');
  }
  const rawUrl = await readFileAsDataUrl(file);
  try {
    const scaled = await downscaleRasterDataUrl(rawUrl, 360, 120);
    if (isValidLogoDataUrl(scaled)) return scaled;
  } catch {
    // fall back to raw Data URL if canvas scaling fails and size allows
  }
  if (isValidLogoDataUrl(rawUrl)) return rawUrl;
  throw new Error('Logo image is too large to store locally');
}
