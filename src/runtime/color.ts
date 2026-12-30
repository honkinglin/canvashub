export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export const hexToRgb = (hex: string): Rgb => {
  const normalized = hex.trim().replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((char) => char + char)
          .join('')
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return { r: 255, g: 255, b: 255 };
  }

  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
};

/** Hue in degrees, saturation and lightness in percent, as `hsl()` takes them. */
export const hexToHsl = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const range = max - min;
  const l = (max + min) / 2;
  let h = 0;
  if (range > 0) {
    if (max === r / 255) h = ((g - b) / 255 / range + 6) % 6;
    else if (max === g / 255) h = (b - r) / 255 / range + 2;
    else h = (r - g) / 255 / range + 4;
  }
  return { h: h * 60, s: range === 0 ? 0 : (range / (1 - Math.abs(2 * l - 1))) * 100, l: l * 100 };
};
