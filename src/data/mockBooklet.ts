import { BookletSchema, type Booklet } from '../types/booklet';

const rawMockBooklet: Booklet = {
  id: '00000000-0000-4000-8000-000000000001',
  slug: 'villa-solaris-malibu',
  title: 'Villa Solaris — Carbon Beach',
  mode: 'web_native',
  isPublished: true,
  updatedAt: '2026-12-06T12:00:00Z',
  theme: {
    brandName: 'Vanguard Atelier Estates',
    tagline: 'Private Architectural Collection',
    logoUrl: '',
    logoMarkText: 'VA',
    accent: '#a67852',
    bg: '#faf8f5',
    surface: '#ffffff',
    text: '#141414',
    muted: '#6b6560',
    border: '#e6e0d8',
    fontPairing: 'editorial_serif',
    showPoweredBy: false,
    customFooterText: 'Vanguard Atelier Estates · Confidential Client Dossier',
    customSlug: 'villa-solaris-malibu',
  },
  spreads: [
    {
      id: 'spread-cover',
      type: 'hero_cover',
      eyebrow: 'Issue No. 14 · Private Offering',
      title: 'Villa Solaris',
      subtitle:
        'A cantilevered travertine and glass sanctuary hovering above the Pacific horizon, crafted for effortless indoor-outdoor living.',
      location: 'Carbon Beach, Malibu · California',
      priceOrTag: '$28,500,000',
      coverImageUrl:
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=85',
      ctaLabel: 'Open Residence Dossier',
    },
    {
      id: 'spread-gallery',
      type: 'editorial_gallery',
      sectionNumber: '01 / Architecture & Light',
      heading: 'Sculpted in Limestone, Cedar & Sea Air',
      narrative:
        'Designed around a central sunlit courtyard, twelve-foot motorized Vitrocsa glass walls dissolve the boundary between the main salon and a zero-edge infinity terrace. Every surface is finished in honed Roman travertine, white oak millwork, and hand-rubbed bronze hardware.',
      quote:
        '“Architecture should frame the horizon without ever competing with it.”',
      images: [
        {
          id: 'img-1',
          url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85',
          caption: 'Great Room overlooking the Pacific terrace',
          aspect: 'tall',
        },
        {
          id: 'img-2',
          url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=85',
          caption: 'Bespoke monolithic travertine kitchen island',
          aspect: 'wide',
        },
        {
          id: 'img-3',
          url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85',
          caption: 'Cantilevered lap pool at twilight',
          aspect: 'square',
        },
        {
          id: 'img-4',
          url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85',
          caption: 'Primary suite with private oceanfront loggia',
          aspect: 'wide',
        },
      ],
    },
    {
      id: 'spread-media',
      type: 'interactive_media',
      sectionNumber: '02 / Spatial Walkthrough',
      heading: 'Immersive Residence Tour & Specifications',
      description:
        'Explore the three-level coastal floor plate in high-definition video or inspect the architectural program below. All exterior glazing is marine-grade acoustic glass with integrated solar shading.',
      mediaType: 'video',
      embedUrl: 'https://www.youtube.com/embed/ysz5S6PUM-U',
      posterImageUrl:
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1600&q=85',
      specs: [
        { label: 'Living Area', value: '8,450 sq ft' },
        { label: 'Ocean Frontage', value: '72 linear ft' },
        { label: 'Suites', value: '6 Bed · 8 Bath' },
        { label: 'Lot Area', value: '0.42 Acres' },
        { label: 'Wellness', value: 'Spa, Sauna & Gym' },
        { label: 'Garage', value: '4-Car Gallery' },
      ],
      highlights: [
        'Lutron HomeWorks lighting & invisible acoustic ceiling speakers',
        'Private beach staircase with bespoke teak outdoor shower',
        '750-bottle temperature-controlled glass wine vault',
      ],
    },
    {
      id: 'spread-contact',
      type: 'contact_cta',
      sectionNumber: '03 / Private Representation',
      heading: 'Arrange a Confidential Viewing',
      subheading:
        'Private tours are conducted by appointment only. Request the full architectural dossier, survey package, or a private sunset showing.',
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
  ],
};

export const MOCK_BOOKLET: Booklet = BookletSchema.parse(rawMockBooklet);
