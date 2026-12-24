import { describe, expect, it } from 'vitest';
import {
  clearClinicBranding,
  CLINIC_BRANDING_STORAGE_KEY,
  DEFAULT_CLINIC_BRANDING,
  isValidLogoDataUrl,
  loadClinicBranding,
  MAX_LOGO_DATA_URL_CHARS,
  saveClinicBranding,
} from '@/data/clinicBranding';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('clinicBranding helper', () => {
  it('defaults all branding fields to empty strings', () => {
    expect(DEFAULT_CLINIC_BRANDING).toEqual({
      clinicName: '',
      therapistName: '',
      logoDataUrl: '',
    });
  });

  it('validates allowed image data URLs and rejects unsafe or oversized strings', () => {
    expect(isValidLogoDataUrl('')).toBe(true);
    expect(isValidLogoDataUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(true);
    expect(isValidLogoDataUrl('data:image/jpeg;base64,/9j/4AAQ')).toBe(true);
    expect(isValidLogoDataUrl('data:image/webp;base64,UklGR')).toBe(true);
    expect(isValidLogoDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(true);
    expect(isValidLogoDataUrl("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E")).toBe(true);

    expect(isValidLogoDataUrl('https://example.com/logo.png')).toBe(false);
    expect(isValidLogoDataUrl('javascript:alert(1)')).toBe(false);
    expect(isValidLogoDataUrl('data:text/html;base64,PHNjcmlwdD4=')).toBe(false);
    expect(isValidLogoDataUrl(`data:image/png;base64,${'A'.repeat(MAX_LOGO_DATA_URL_CHARS)}`)).toBe(false);
  });

  it('saves, loads, sanitizes corrupt data, and clears branding from storage', () => {
    const storage = createMemoryStorage();
    expect(loadClinicBranding(storage)).toEqual(DEFAULT_CLINIC_BRANDING);

    const sample = {
      clinicName: 'Harbour Physio Clinic',
      therapistName: 'Chan Wing Sze, RPT',
      logoDataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
    };
    expect(saveClinicBranding(sample, storage)).toBe(true);
    expect(loadClinicBranding(storage)).toEqual(sample);

    // Rejects invalid logo URLs during load
    storage.setItem(
      CLINIC_BRANDING_STORAGE_KEY,
      JSON.stringify({
        clinicName: 'Test Clinic',
        therapistName: 123,
        logoDataUrl: 'https://evil.example/logo.png',
      }),
    );
    expect(loadClinicBranding(storage)).toEqual({
      clinicName: 'Test Clinic',
      therapistName: '',
      logoDataUrl: '',
    });

    // Falls back gracefully on malformed JSON
    storage.setItem(CLINIC_BRANDING_STORAGE_KEY, '{bad-json');
    expect(loadClinicBranding(storage)).toEqual(DEFAULT_CLINIC_BRANDING);

    clearClinicBranding(storage);
    expect(loadClinicBranding(storage)).toEqual(DEFAULT_CLINIC_BRANDING);
  });
});
