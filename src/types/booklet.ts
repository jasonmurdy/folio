import { z } from 'zod';

export const FontPairingSchema = z.enum([
  'editorial_serif',
  'modern_luxury',
  'architectural_sans',
]);

export type FontPairing = z.infer<typeof FontPairingSchema>;

export const BrandThemeSchema = z.object({
  brandName: z.string().min(1).default('Atelier Estates'),
  tagline: z.string().optional().default('Private Portfolio'),
  logoUrl: z.string().optional().default(''),
  logoMarkText: z.string().max(4).optional().default('AE'),
  accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#a67852'),
  bg: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#faf8f5'),
  surface: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#ffffff'),
  text: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#141414'),
  muted: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#6b6560'),
  border: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#e6e0d8'),
  fontPairing: FontPairingSchema.default('editorial_serif'),
  showPoweredBy: z.boolean().default(false),
  customFooterText: z.string().optional().default('Confidential Client Presentation'),
  customSlug: z.string().min(1).default('villa-solaris-malibu'),
});

export type BrandTheme = z.infer<typeof BrandThemeSchema>;

export const HeroCoverSpreadSchema = z.object({
  id: z.string(),
  type: z.literal('hero_cover'),
  eyebrow: z.string(),
  title: z.string(),
  subtitle: z.string(),
  location: z.string(),
  priceOrTag: z.string(),
  coverImageUrl: z.string().url(),
  ctaLabel: z.string().default('Explore Residence'),
});

export type HeroCoverSpreadData = z.infer<typeof HeroCoverSpreadSchema>;

export const GalleryImageSchema = z.object({
  id: z.string(),
  url: z.string().url(),
  caption: z.string(),
  aspect: z.enum(['tall', 'wide', 'square']).default('square'),
});

export const EditorialGallerySpreadSchema = z.object({
  id: z.string(),
  type: z.literal('editorial_gallery'),
  sectionNumber: z.string(),
  heading: z.string(),
  narrative: z.string(),
  quote: z.string().optional(),
  images: z.array(GalleryImageSchema).min(1),
});

export type EditorialGallerySpreadData = z.infer<typeof EditorialGallerySpreadSchema>;

export const PropertySpecSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const InteractiveMediaSpreadSchema = z.object({
  id: z.string(),
  type: z.literal('interactive_media'),
  sectionNumber: z.string(),
  heading: z.string(),
  description: z.string(),
  mediaType: z.enum(['3d_tour', 'video', 'floor_plan']),
  embedUrl: z.string().url(),
  posterImageUrl: z.string().url(),
  specs: z.array(PropertySpecSchema),
  highlights: z.array(z.string()).default([]),
});

export type InteractiveMediaSpreadData = z.infer<typeof InteractiveMediaSpreadSchema>;

export const ContactCtaSpreadSchema = z.object({
  id: z.string(),
  type: z.literal('contact_cta'),
  sectionNumber: z.string(),
  heading: z.string(),
  subheading: z.string(),
  agentName: z.string(),
  agentTitle: z.string(),
  agentPhotoUrl: z.string().url(),
  phone: z.string(),
  email: z.string().email(),
  brokerageName: z.string(),
  officeAddress: z.string(),
  ctaButtonLabel: z.string().default('Request Private Viewing'),
});

export type ContactCtaSpreadData = z.infer<typeof ContactCtaSpreadSchema>;

export const SpreadSchema = z.discriminatedUnion('type', [
  HeroCoverSpreadSchema,
  EditorialGallerySpreadSchema,
  InteractiveMediaSpreadSchema,
  ContactCtaSpreadSchema,
]);

export type SpreadData = z.infer<typeof SpreadSchema>;

export const HotspotKindSchema = z.enum([
  'external_link',
  'media_modal',
  'info_popover',
]);

export type HotspotKind = z.infer<typeof HotspotKindSchema>;

export const HotspotSchema = z.object({
  id: z.string(),
  xPercent: z.number().min(0).max(100),
  yPercent: z.number().min(0).max(100),
  kind: HotspotKindSchema,
  title: z.string(),
  description: z.string().optional(),
  targetUrl: z.string().optional(),
});

export type Hotspot = z.infer<typeof HotspotSchema>;

export const PdfPageSchema = z.object({
  pageNumber: z.number().int().positive(),
  imageUrl: z.string(),
  width: z.number().positive().default(800),
  height: z.number().positive().default(1035),
  hotspots: z.array(HotspotSchema).default([]),
});

export type PdfPage = z.infer<typeof PdfPageSchema>;

export const BookletSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  mode: z.enum(['web_native', 'pdf_flipbook']),
  theme: BrandThemeSchema,
  spreads: z.array(SpreadSchema).default([]),
  pdfPages: z.array(PdfPageSchema).optional(),
  isPublished: z.boolean().default(true),
  updatedAt: z.string(),
});

export type Booklet = z.infer<typeof BookletSchema>;
