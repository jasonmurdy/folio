import type { Config, Data } from '@measured/puck';
import { HeroCoverSpread } from '../viewer/spreads/HeroCoverSpread';
import { EditorialGallerySpread } from '../viewer/spreads/EditorialGallerySpread';
import { InteractiveMediaSpread } from '../viewer/spreads/InteractiveMediaSpread';
import { ContactCtaSpread } from '../viewer/spreads/ContactCtaSpread';
import type { SpreadData } from '../types/booklet';

export interface HeroCoverBlockProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  location: string;
  priceOrTag: string;
  coverImageUrl: string;
  ctaLabel: string;
}

export interface EditorialGalleryBlockProps {
  sectionNumber: string;
  heading: string;
  narrative: string;
  quote: string;
  images: {
    url: string;
    caption: string;
    aspect: 'tall' | 'wide' | 'square';
  }[];
}

export interface InteractiveMediaBlockProps {
  sectionNumber: string;
  heading: string;
  description: string;
  mediaType: 'video' | '3d_tour' | 'floor_plan';
  embedUrl: string;
  posterImageUrl: string;
  specs: { label: string; value: string }[];
  highlights: { text: string }[];
}

export interface ContactCtaBlockProps {
  sectionNumber: string;
  heading: string;
  subheading: string;
  agentName: string;
  agentTitle: string;
  agentPhotoUrl: string;
  phone: string;
  email: string;
  brokerageName: string;
  officeAddress: string;
  ctaButtonLabel: string;
}

export type BookletPuckProps = {
  HeroCover: HeroCoverBlockProps;
  EditorialGallery: EditorialGalleryBlockProps;
  InteractiveMedia: InteractiveMediaBlockProps;
  ContactCta: ContactCtaBlockProps;
};

export const puckConfig: Config<BookletPuckProps> = {
  root: {
    fields: {
      title: { type: 'text', label: 'Booklet Title' },
    },
    render: ({ children }) => (
      <div className="min-h-screen bg-brand-bg px-4 py-8 text-brand-text sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-8">{children}</div>
      </div>
    ),
  },
  categories: {
    spreads: {
      title: 'Editorial Spreads',
      components: [
        'HeroCover',
        'EditorialGallery',
        'InteractiveMedia',
        'ContactCta',
      ],
    },
  },
  components: {
    HeroCover: {
      label: 'Hero Cover Spread',
      fields: {
        eyebrow: { type: 'text', label: 'Eyebrow / Issue' },
        title: { type: 'text', label: 'Headline Title' },
        subtitle: { type: 'textarea', label: 'Editorial Subtitle' },
        location: { type: 'text', label: 'Location' },
        priceOrTag: { type: 'text', label: 'Price / Offering Badge' },
        coverImageUrl: { type: 'text', label: 'Cover Image URL' },
        ctaLabel: { type: 'text', label: 'CTA Button Label' },
      },
      defaultProps: {
        eyebrow: 'Private Offering · New Release',
        title: 'The Horizon Residence',
        subtitle:
          'A minimalist architectural sanctuary with unobstructed ocean panoramas.',
        location: 'Malibu, California',
        priceOrTag: '$24,000,000',
        coverImageUrl:
          'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=85',
        ctaLabel: 'Open Residence Dossier',
      },
      render: (props) => (
        <HeroCoverSpread
          data={{
            id: props.id,
            type: 'hero_cover',
            eyebrow: props.eyebrow,
            title: props.title,
            subtitle: props.subtitle,
            location: props.location,
            priceOrTag: props.priceOrTag,
            coverImageUrl: props.coverImageUrl,
            ctaLabel: props.ctaLabel,
          }}
        />
      ),
    },
    EditorialGallery: {
      label: 'Editorial Gallery Spread',
      fields: {
        sectionNumber: { type: 'text', label: 'Section Label' },
        heading: { type: 'text', label: 'Section Heading' },
        narrative: { type: 'textarea', label: 'Editorial Copy' },
        quote: { type: 'text', label: 'Pull Quote (Optional)' },
        images: {
          type: 'array',
          label: 'Gallery Images',
          getItemSummary: (item) => item.caption || 'Gallery Photo',
          arrayFields: {
            url: { type: 'text', label: 'Image URL' },
            caption: { type: 'text', label: 'Caption' },
            aspect: {
              type: 'select',
              label: 'Aspect',
              options: [
                { label: 'Tall', value: 'tall' },
                { label: 'Wide', value: 'wide' },
                { label: 'Square', value: 'square' },
              ],
            },
          },
          defaultItemProps: {
            url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85',
            caption: 'Architectural interior detail',
            aspect: 'wide',
          },
        },
      },
      defaultProps: {
        sectionNumber: '01 / Architecture & Light',
        heading: 'Sculpted in Stone & Timber',
        narrative:
          'Floor-to-ceiling glass walls dissolve the threshold between interior living and coastal horizons.',
        quote: '“Architecture should frame the horizon without competing with it.”',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85',
            caption: 'Main salon with ocean view',
            aspect: 'tall',
          },
          {
            url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=85',
            caption: 'Travertine chef kitchen',
            aspect: 'wide',
          },
        ],
      },
      render: (props) => (
        <EditorialGallerySpread
          data={{
            id: props.id,
            type: 'editorial_gallery',
            sectionNumber: props.sectionNumber,
            heading: props.heading,
            narrative: props.narrative,
            quote: props.quote || undefined,
            images: (props.images ?? []).map((img, i) => ({
              id: `${props.id}-img-${i}`,
              url: img.url,
              caption: img.caption,
              aspect: img.aspect ?? 'square',
            })),
          }}
        />
      ),
    },
    InteractiveMedia: {
      label: 'Interactive Media & Specs',
      fields: {
        sectionNumber: { type: 'text', label: 'Section Label' },
        heading: { type: 'text', label: 'Heading' },
        description: { type: 'textarea', label: 'Description' },
        mediaType: {
          type: 'select',
          label: 'Media Type',
          options: [
            { label: 'Architectural Film (Video)', value: 'video' },
            { label: '3D Virtual Walkthrough', value: '3d_tour' },
            { label: 'Interactive Floor Plan', value: 'floor_plan' },
          ],
        },
        embedUrl: { type: 'text', label: 'Embed URL (YouTube / Matterport)' },
        posterImageUrl: { type: 'text', label: 'Poster Thumbnail URL' },
        specs: {
          type: 'array',
          label: 'Key Property Specs',
          getItemSummary: (item) => `${item.label}: ${item.value}`,
          arrayFields: {
            label: { type: 'text', label: 'Spec Label' },
            value: { type: 'text', label: 'Spec Value' },
          },
          defaultItemProps: { label: 'Living Area', value: '6,200 sq ft' },
        },
        highlights: {
          type: 'array',
          label: 'Highlights',
          getItemSummary: (item) => item.text || 'Highlight',
          arrayFields: {
            text: { type: 'text', label: 'Highlight Bullet' },
          },
          defaultItemProps: { text: 'Private beach access & wellness spa' },
        },
      },
      defaultProps: {
        sectionNumber: '02 / Spatial Walkthrough',
        heading: 'Immersive Tour & Specifications',
        description:
          'Explore the residence floor plate in high definition or review architectural specifications.',
        mediaType: 'video',
        embedUrl: 'https://www.youtube.com/embed/ysz5S6PUM-U',
        posterImageUrl:
          'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1600&q=85',
        specs: [
          { label: 'Living Area', value: '8,450 sq ft' },
          { label: 'Suites', value: '6 Bed · 8 Bath' },
        ],
        highlights: [
          { text: 'Lutron HomeWorks architectural lighting' },
          { text: 'Temperature-controlled glass wine vault' },
        ],
      },
      render: (props) => (
        <InteractiveMediaSpread
          data={{
            id: props.id,
            type: 'interactive_media',
            sectionNumber: props.sectionNumber,
            heading: props.heading,
            description: props.description,
            mediaType: props.mediaType,
            embedUrl: props.embedUrl,
            posterImageUrl: props.posterImageUrl,
            specs: props.specs ?? [],
            highlights: (props.highlights ?? []).map((h) => h.text),
          }}
        />
      ),
    },
    ContactCta: {
      label: 'Contact & Agent CTA Spread',
      fields: {
        sectionNumber: { type: 'text', label: 'Section Label' },
        heading: { type: 'text', label: 'Heading' },
        subheading: { type: 'textarea', label: 'Subheading' },
        agentName: { type: 'text', label: 'Agent / Advisor Name' },
        agentTitle: { type: 'text', label: 'Title' },
        agentPhotoUrl: { type: 'text', label: 'Portrait Photo URL' },
        phone: { type: 'text', label: 'Phone Number' },
        email: { type: 'text', label: 'Email Address' },
        brokerageName: { type: 'text', label: 'Brokerage / Brand Name' },
        officeAddress: { type: 'text', label: 'Office Address' },
        ctaButtonLabel: { type: 'text', label: 'Primary CTA Label' },
      },
      defaultProps: {
        sectionNumber: '03 / Private Representation',
        heading: 'Arrange a Confidential Viewing',
        subheading: 'Private tours are conducted by appointment only.',
        agentName: 'Julianna Vance',
        agentTitle: 'Managing Partner · Private Estates',
        agentPhotoUrl:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=85',
        phone: '+1 (310) 555-0194',
        email: 'julianna@vanguardatelier.com',
        brokerageName: 'Vanguard Atelier Estates',
        officeAddress: '23410 Civic Center Way, Malibu, CA 90265',
        ctaButtonLabel: 'Request Private Viewing',
      },
      render: (props) => (
        <ContactCtaSpread
          bookletId="studio-preview"
          data={{
            id: props.id,
            type: 'contact_cta',
            sectionNumber: props.sectionNumber,
            heading: props.heading,
            subheading: props.subheading,
            agentName: props.agentName,
            agentTitle: props.agentTitle,
            agentPhotoUrl: props.agentPhotoUrl,
            phone: props.phone,
            email: props.email,
            brokerageName: props.brokerageName,
            officeAddress: props.officeAddress,
            ctaButtonLabel: props.ctaButtonLabel,
          }}
        />
      ),
    },
  },
};

export function spreadsToPuckData(spreads: SpreadData[], title: string): Data {
  const content = spreads.map((spread) => {
    switch (spread.type) {
      case 'hero_cover':
        return {
          type: 'HeroCover',
          props: {
            id: spread.id,
            eyebrow: spread.eyebrow,
            title: spread.title,
            subtitle: spread.subtitle,
            location: spread.location,
            priceOrTag: spread.priceOrTag,
            coverImageUrl: spread.coverImageUrl,
            ctaLabel: spread.ctaLabel,
          },
        };
      case 'editorial_gallery':
        return {
          type: 'EditorialGallery',
          props: {
            id: spread.id,
            sectionNumber: spread.sectionNumber,
            heading: spread.heading,
            narrative: spread.narrative,
            quote: spread.quote ?? '',
            images: spread.images.map((img) => ({
              url: img.url,
              caption: img.caption,
              aspect: img.aspect,
            })),
          },
        };
      case 'interactive_media':
        return {
          type: 'InteractiveMedia',
          props: {
            id: spread.id,
            sectionNumber: spread.sectionNumber,
            heading: spread.heading,
            description: spread.description,
            mediaType: spread.mediaType,
            embedUrl: spread.embedUrl,
            posterImageUrl: spread.posterImageUrl,
            specs: spread.specs,
            highlights: spread.highlights.map((text) => ({ text })),
          },
        };
      case 'contact_cta':
        return {
          type: 'ContactCta',
          props: {
            id: spread.id,
            sectionNumber: spread.sectionNumber,
            heading: spread.heading,
            subheading: spread.subheading,
            agentName: spread.agentName,
            agentTitle: spread.agentTitle,
            agentPhotoUrl: spread.agentPhotoUrl,
            phone: spread.phone,
            email: spread.email,
            brokerageName: spread.brokerageName,
            officeAddress: spread.officeAddress,
            ctaButtonLabel: spread.ctaButtonLabel,
          },
        };
    }
  });

  return {
    root: { props: { title } },
    content,
  };
}

export function puckDataToSpreads(data: Data): SpreadData[] {
  const spreads: SpreadData[] = [];

  for (const item of data.content ?? []) {
    const p = item.props as Record<string, unknown>;
    const id = typeof p.id === 'string' ? p.id : `spread-${spreads.length + 1}`;

    if (item.type === 'HeroCover') {
      spreads.push({
        id,
        type: 'hero_cover',
        eyebrow: String(p.eyebrow ?? ''),
        title: String(p.title ?? ''),
        subtitle: String(p.subtitle ?? ''),
        location: String(p.location ?? ''),
        priceOrTag: String(p.priceOrTag ?? ''),
        coverImageUrl: String(p.coverImageUrl ?? ''),
        ctaLabel: String(p.ctaLabel ?? 'Explore Residence'),
      });
    } else if (item.type === 'EditorialGallery') {
      const rawImages = Array.isArray(p.images) ? p.images : [];
      spreads.push({
        id,
        type: 'editorial_gallery',
        sectionNumber: String(p.sectionNumber ?? ''),
        heading: String(p.heading ?? ''),
        narrative: String(p.narrative ?? ''),
        quote: p.quote ? String(p.quote) : undefined,
        images: rawImages.map((img, i) => {
          const rec = img as Record<string, unknown>;
          const aspect =
            rec.aspect === 'tall' || rec.aspect === 'wide' || rec.aspect === 'square'
              ? rec.aspect
              : 'square';
          return {
            id: `${id}-img-${i}`,
            url: String(rec.url ?? ''),
            caption: String(rec.caption ?? ''),
            aspect,
          };
        }),
      });
    } else if (item.type === 'InteractiveMedia') {
      const rawSpecs = Array.isArray(p.specs) ? p.specs : [];
      const rawHighlights = Array.isArray(p.highlights) ? p.highlights : [];
      const mediaType =
        p.mediaType === '3d_tour' || p.mediaType === 'floor_plan'
          ? p.mediaType
          : 'video';
      spreads.push({
        id,
        type: 'interactive_media',
        sectionNumber: String(p.sectionNumber ?? ''),
        heading: String(p.heading ?? ''),
        description: String(p.description ?? ''),
        mediaType,
        embedUrl: String(p.embedUrl ?? ''),
        posterImageUrl: String(p.posterImageUrl ?? ''),
        specs: rawSpecs.map((s) => {
          const rec = s as Record<string, unknown>;
          return {
            label: String(rec.label ?? ''),
            value: String(rec.value ?? ''),
          };
        }),
        highlights: rawHighlights.map((h) => {
          const rec = h as Record<string, unknown>;
          return String(rec.text ?? '');
        }),
      });
    } else if (item.type === 'ContactCta') {
      spreads.push({
        id,
        type: 'contact_cta',
        sectionNumber: String(p.sectionNumber ?? ''),
        heading: String(p.heading ?? ''),
        subheading: String(p.subheading ?? ''),
        agentName: String(p.agentName ?? ''),
        agentTitle: String(p.agentTitle ?? ''),
        agentPhotoUrl: String(p.agentPhotoUrl ?? ''),
        phone: String(p.phone ?? ''),
        email: String(p.email ?? ''),
        brokerageName: String(p.brokerageName ?? ''),
        officeAddress: String(p.officeAddress ?? ''),
        ctaButtonLabel: String(p.ctaButtonLabel ?? 'Request Private Viewing'),
      });
    }
  }

  return spreads;
}
