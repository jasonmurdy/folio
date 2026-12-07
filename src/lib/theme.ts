import type { BrandTheme, FontPairing } from '../types/booklet';

export const FONT_PAIRING_MAP: Record<
  FontPairing,
  { label: string; display: string; sans: string; preview: string }
> = {
  editorial_serif: {
    label: 'Editorial Serif',
    display: "'Cormorant Garamond', Georgia, serif",
    sans: "'Inter', system-ui, sans-serif",
    preview: 'Cormorant + Inter',
  },
  modern_luxury: {
    label: 'Modern Luxury',
    display: "'Playfair Display', Georgia, serif",
    sans: "'Plus Jakarta Sans', system-ui, sans-serif",
    preview: 'Playfair + Jakarta',
  },
  architectural_sans: {
    label: 'Architectural Sans',
    display: "'Space Grotesk', system-ui, sans-serif",
    sans: "'Inter', system-ui, sans-serif",
    preview: 'Space Grotesk + Inter',
  },
};

export interface BrandPreset {
  id: string;
  name: string;
  description: string;
  theme: Partial<BrandTheme>;
}

export const BRAND_PRESETS: BrandPreset[] = [
  {
    id: 'copper-ivory',
    name: 'Copper & Ivory',
    description: 'Warm editorial limestone with brushed copper',
    theme: {
      accent: '#a67852',
      bg: '#faf8f5',
      surface: '#ffffff',
      text: '#141414',
      muted: '#6b6560',
      border: '#e6e0d8',
      fontPairing: 'editorial_serif',
    },
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidian & Gold',
    description: 'Nocturnal gallery dark with champagne gold',
    theme: {
      accent: '#c8a464',
      bg: '#111111',
      surface: '#1a1917',
      text: '#f5f2ed',
      muted: '#9e978e',
      border: '#2d2a26',
      fontPairing: 'modern_luxury',
    },
  },
  {
    id: 'sage-parchment',
    name: 'Sage & Parchment',
    description: 'Botanical coastal estate with deep olive',
    theme: {
      accent: '#4a6b5b',
      bg: '#f4f5f0',
      surface: '#ffffff',
      text: '#18211c',
      muted: '#5d6b63',
      border: '#dce1da',
      fontPairing: 'editorial_serif',
    },
  },
  {
    id: 'monolith-slate',
    name: 'Monolith Slate',
    description: 'Architectural swiss minimalism in cobalt & slate',
    theme: {
      accent: '#284b7a',
      bg: '#f7f8fa',
      surface: '#ffffff',
      text: '#0f172a',
      muted: '#64748b',
      border: '#e2e8f0',
      fontPairing: 'architectural_sans',
    },
  },
];

export function applyBrandThemeVars(theme: BrandTheme): Record<string, string> {
  const fonts = FONT_PAIRING_MAP[theme.fontPairing];
  return {
    '--brand-accent': theme.accent,
    '--brand-bg': theme.bg,
    '--brand-surface': theme.surface,
    '--brand-text': theme.text,
    '--brand-muted': theme.muted,
    '--brand-border': theme.border,
    '--brand-font-display': fonts.display,
    '--brand-font-sans': fonts.sans,
  };
}
