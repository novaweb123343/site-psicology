import type { CSSProperties } from 'react';
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_SECONDARY_COLOR,
  isValidHexColor,
} from '../types/psychologist';

interface RGB {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

function shiftColor(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  if (amount >= 0) {
    return rgbToHex({
      r: r + (255 - r) * amount,
      g: g + (255 - g) * amount,
      b: b + (255 - b) * amount,
    });
  }
  const factor = 1 + amount;
  return rgbToHex({
    r: r * factor,
    g: g * factor,
    b: b * factor,
  });
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function buildThemeStyle(primaryInput?: string, secondaryInput?: string): CSSProperties {
  const primary =
    primaryInput && isValidHexColor(primaryInput) ? primaryInput : DEFAULT_PRIMARY_COLOR;
  const secondary =
    secondaryInput && isValidHexColor(secondaryInput) ? secondaryInput : DEFAULT_SECONDARY_COLOR;
  const deep = shiftColor(primary, -0.22);
  const { r, g, b } = hexToRgb(primary);
  const primaryLum = relativeLuminance(primary);
  const secondaryLum = relativeLuminance(secondary);
  const btnText = primaryLum > 0.36 ? '#140F0D' : '#F8F4EF';

  // Ensure gradient text and accents stay crisp and vivid on the dark #0B0908 canvas
  const textPrimary =
    primaryLum < 0.16
      ? shiftColor(primary, 0.56)
      : primaryLum < 0.28
        ? shiftColor(primary, 0.34)
        : primary;
  const textSecondary =
    secondaryLum < 0.28
      ? shiftColor(secondary, 0.62)
      : secondaryLum < 0.44
        ? shiftColor(secondary, 0.36)
        : secondary;
  const textDeep =
    primaryLum < 0.16 ? shiftColor(primary, 0.36) : primary;

  return {
    ['--theme-primary' as string]: primary,
    ['--theme-secondary' as string]: secondary,
    ['--theme-deep' as string]: deep,
    ['--theme-text-primary' as string]: textPrimary,
    ['--theme-text-secondary' as string]: textSecondary,
    ['--theme-text-deep' as string]: textDeep,
    ['--theme-rgb' as string]: `${r}, ${g}, ${b}`,
    ['--theme-btn-text' as string]: btnText,
  };
}

