import type { HexColor } from "@/lib/system-colors";

// Contrast a colored text needs against its background to stay readable (WCAG for bold and
// non-text elements)
export const MIN_TEXT_CONTRAST = 3;

// Relative luminance (sRGB, 0 black to 1 white); an alpha part ("#RRGGBBAA") is ignored
export function luminance(hex: HexColor): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG contrast ratio, 1 (same) to 21 (black on white)
export function contrastRatio(a: HexColor, b: HexColor): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

// Black or white, whichever reads better on the color
export function textOn(color: HexColor): HexColor {
  return contrastRatio(color, "#000000") >= contrastRatio(color, "#FFFFFF") ? "#000000" : "#FFFFFF";
}
