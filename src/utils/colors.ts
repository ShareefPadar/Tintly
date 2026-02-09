export function generateRandomHex(): string {
  return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16),
    }
    : null;
}

export function getContrastColor(hex: string): 'black' | 'white' {
  const rgb = hexToRgb(hex);
  if (!rgb) return 'black';

  const { r, g, b } = rgb;
  const yiq = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return yiq > 128 ? 'black' : 'white';
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  let { r, g, b } = hexToRgb(hex) || { r: 0, g: 0, b: 0 };
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

export function generateShades(hex: string): string[] {
  const { h, s } = hexToHsl(hex);
  const shades = [];
  for (let i = 0; i < 10; i++) {
    shades.push(hslToHex(h, s, 5 + i * 10));
  }
  return shades;
}

export function hexToHsb(hex: string): { h: number; s: number; b: number } {
  let { r, g, b } = hexToRgb(hex) || { r: 0, g: 0, b: 0 };
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, bVal = max;

  const d = max - min;
  s = max === 0 ? 0 : d / max;

  if (max === min) {
    h = 0; // achromatic
  } else {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), b: Math.round(bVal * 100) };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.max(0, Math.min(255, Math.round(x))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('').toUpperCase();
}

export function hsbToHex(h: number, s: number, b: number): string {
  s /= 100;
  b /= 100;

  const k = (n: number) => (n + h / 60) % 6;
  const f = (n: number) => b * (1 - s * Math.max(0, Math.min(k(n), 4 - k(n), 1)));

  return rgbToHex(f(5) * 255, f(3) * 255, f(1) * 255);
}

/**
 * Expands short hex codes to full 6-character codes
 * F -> FFFFFF, 3A -> 3A3A3A, 123 -> 123123
 */
export function expandHexCode(input: string): string {
  const cleaned = input.toUpperCase().replace(/[^0-9A-F]/g, '');

  if (cleaned.length === 1) return cleaned.repeat(6);
  if (cleaned.length === 2) return cleaned.repeat(3);
  if (cleaned.length === 3) return cleaned.repeat(2);
  if (cleaned.length === 6) return cleaned;

  return '';
}

