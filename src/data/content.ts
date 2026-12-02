export const BRAND = {
  name: 'ALVERA Interiors',
  shortName: 'ALVERA',
  instagramHandle: '@alverainteriordesign',
  instagramUrl: 'https://www.instagram.com/alverainteriordesign/',
  instagramDisplayName: 'Alvera Interiors | Furnishing | Investment Interiors',
  email: 'Info@alverainteriors.com',
  whatsappDisplay: '+971 52 605 3459',
  whatsappNumberRaw: '971526053459',
  whatsappBaseUrl: 'https://wa.me/971526053459',
  defaultWhatsappMessage:
    "Hello ALVERA Interiors, I'd like to enquire about your interior furnishing services.",
  trustStatus: 'DTCM Approved',
  highlights: ['SITE-VIEWINGS', 'DESIGN', 'PROJECTS', 'HOW IT WORKS'] as const,
  positioning: [
    'Furnishing interiors',
    'Holiday homes',
    'Investment interiors',
    'Modern finishes',
  ] as const,
  whoItsFor: [
    'Landlords',
    'Property owners',
    'Investors',
    'Property managers',
    'Airbnb / Holiday home hosts',
  ] as const,
  allInclusiveScope: [
    'Custom & curated furniture',
    'Styling & décor',
    'White goods & appliances',
    'Lighting & feature walls',
    'Artwork & accessories',
    'Full installation & on-site execution',
  ] as const,
  heroTypewriterSentences: [
    'Thoughtfully furnished interiors, refined finishes, and considered spaces for holiday homes and investment properties.',
    'Transforming empty apartments into fully furnished, design-led, move-in ready homes.',
    'Custom & curated furniture, lighting, feature walls, and modern finishes — every detail handled.',
    'DTCM Approved furnishing balanced for visual appeal, guest comfort, and everyday functionality.',
    'From budget alignment and mood boards to procurement and installation in a 2–3 week turnaround.',
  ] as const,
} as const;

export function buildWhatsAppUrl(message: string = BRAND.defaultWhatsappMessage): string {
  return `${BRAND.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export interface NavItem {
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Contact', href: '#contact' },
];

export type ProjectCategory =
  | 'All'
  | 'Holiday Homes'
  | 'Furnishing Projects'
  | 'Contemporary Interiors'
  | 'Design Details';

export interface GalleryItem {
  id: string;
  label: string;
  category: Exclude<ProjectCategory, 'All'>;
  highlightRef: (typeof BRAND.highlights)[number];
  caption: string;
  alt: string;
  imageSrc: string;
  width: number;
  height: number;
  aspectClass: string;
  featured?: boolean;
}

export const GALLERY_CATEGORIES: ProjectCategory[] = [
  'All',
  'Holiday Homes',
  'Furnishing Projects',
  'Contemporary Interiors',
  'Design Details',
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'open-living-kitchen',
    label: 'Open-Plan Living & Kitchen Furnishing',
    category: 'Furnishing Projects',
    highlightRef: 'PROJECTS',
    caption:
      'Completed furnishing composition uniting curved lounge armchairs, neutral sofa seating, artwork, and kitchen island barstools.',
    alt: 'Furnished open-plan living and kitchen space featuring two curved ivory armchairs with brass trim, a neutral sofa, square coffee table, and four upholstered counter stools beneath glass pendant lights.',
    imageSrc: '/images/projects/open-living-kitchen-after.jpg',
    width: 720,
    height: 520,
    aspectClass: 'aspect-[16/11]',
    featured: true,
  },
  {
    id: 'illuminated-stone-bedroom',
    label: 'Feature Wall & Bedroom Suite',
    category: 'Contemporary Interiors',
    highlightRef: 'DESIGN',
    caption:
      'Recessed vertical warm lighting framing a textured stone accent channel beside matte wall paneling and upholstered bedhead.',
    alt: 'Contemporary bedroom featuring a textured rough stone vertical wall panel illuminated with recessed warm vertical lighting beside dark matte wall paneling, pendant lights, and an upholstered headboard.',
    imageSrc: '/images/projects/illuminated-stone-bedroom.jpg',
    width: 720,
    height: 875,
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'dining-boucle-suite',
    label: 'Sculptural Dining Arrangement',
    category: 'Contemporary Interiors',
    highlightRef: 'PROJECTS',
    caption:
      'Round blonde-oak dining table paired with curved bouclé armchairs, ceramic vessel styling, and black steel-framed glass partitions.',
    alt: 'Minimalist dining room with a round light wood table surrounded by curved ivory bouclé armchairs, styled with a textured ceramic vase, taper candles, and black-framed glass doors behind.',
    imageSrc: '/images/hero/dining-boucle-suite.jpg',
    width: 720,
    height: 1060,
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'living-lounge-corner',
    label: 'Modular Lounge & Natural Light',
    category: 'Holiday Homes',
    highlightRef: 'SITE-VIEWINGS',
    caption:
      'Soft-toned modular seating on warm wood flooring framed by slatted window blinds and potted greenery.',
    alt: 'Sunlit living room corner with a tailored cream modular lounge seat on light oak flooring, white window blinds, and an indoor olive tree in a matte planter.',
    imageSrc: '/images/projects/living-lounge-corner.jpg',
    width: 330,
    height: 525,
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'dining-nook-detail',
    label: 'Timber & Upholstered Dining Detail',
    category: 'Holiday Homes',
    highlightRef: 'SITE-VIEWINGS',
    caption:
      'Upholstered dining seating tucked neatly beneath an oval timber table with matte ceramic styling.',
    alt: 'Close view of upholstered arched dining chairs neatly positioned around an oval wood dining table topped with a neutral ceramic vessel and hardcover design book.',
    imageSrc: '/images/projects/dining-nook-detail.jpg',
    width: 356,
    height: 600,
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'upholstered-headboard-fluted-wood',
    label: 'Upholstered Headboard & Fluted Timber',
    category: 'Design Details',
    highlightRef: 'DESIGN',
    caption:
      'Soft suede-textured vertical headboard panels paired with fluted timber joinery and a floating wood bedside table.',
    alt: 'Detail of warm taupe channel-tufted fabric headboard panels meeting vertical fluted wood wall cladding and a floating timber bedside shelf.',
    imageSrc: '/images/projects/upholstered-headboard-fluted-wood.jpg',
    width: 720,
    height: 755,
    aspectClass: 'aspect-square',
  },
  {
    id: 'backlit-stone-feature-panels',
    label: 'Backlit Architectural Stone Channels',
    category: 'Design Details',
    highlightRef: 'DESIGN',
    caption:
      'Smooth matte wall panels separated by vertical recessed stone channels lit with warm perimeter illumination.',
    alt: 'Interior feature wall with matte grey-taupe panels separated by recessed vertical rough stone strips illuminated by warm concealed lighting.',
    imageSrc: '/images/projects/backlit-stone-feature-panels.jpg',
    width: 720,
    height: 925,
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'bespoke-wood-dining-table',
    label: 'Bespoke Timber Dining Table',
    category: 'Design Details',
    highlightRef: 'DESIGN',
    caption:
      'Custom solid wood dining table featuring an asymmetrical slab support and sculpted turned pedestal leg during fabrication.',
    alt: 'Custom solid pale timber dining table in a workshop, combining a flat slab base on one side with a sculpted stacked-sphere pedestal leg on the other.',
    imageSrc: '/images/projects/bespoke-wood-dining-table.jpg',
    width: 720,
    height: 855,
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'design-swatches',
    label: 'Wallcovering & Surface Finish Swatches',
    category: 'Design Details',
    highlightRef: 'DESIGN',
    caption:
      'Tonal wallcovering swatch index featuring plaster, linen, warm taupe, sand, and deep charcoal finishes.',
    alt: 'Wallcovering and surface finish swatch book showing neutral plaster, linen, warm taupe, sand, and charcoal material samples.',
    imageSrc: '/images/services/wallpaper-swatch-selection.jpg',
    width: 720,
    height: 640,
    aspectClass: 'aspect-[4/3]',
  },
];

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  formOptionValue: string;
  description: string;
  highlightRef: (typeof BRAND.highlights)[number];
  imageSrc: string;
  imageAlt: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'interior-furnishing',
    number: '01',
    title: 'Interior Furnishing',
    formOptionValue: 'Interior Furnishing',
    description:
      'Thoughtful furnishing solutions that bring together custom and curated furniture, styling, décor, artwork, and carefully selected details.',
    highlightRef: 'PROJECTS',
    imageSrc: '/images/projects/open-living-kitchen-after.jpg',
    imageAlt:
      'Open-plan living and kitchen interior furnished with curved accent chairs, sofa, artwork, and counter stools.',
  },
  {
    id: 'holiday-home-interiors',
    number: '02',
    title: 'Holiday Home Interiors',
    formOptionValue: 'Holiday Home Interiors',
    description:
      'Considered turnkey interior furnishing for holiday homes and Airbnb hosts, with attention to guest comfort, presentation, and functionality.',
    highlightRef: 'PROJECTS',
    imageSrc: '/images/projects/living-lounge-corner.jpg',
    imageAlt:
      'Bright holiday home living corner with modular cream lounge seating, light wood flooring, and indoor greenery.',
  },
  {
    id: 'investment-interiors',
    number: '03',
    title: 'Investment Interiors',
    formOptionValue: 'Investment Interiors',
    description:
      'Interior solutions for landlords, property owners, and investors, balancing attractive presentation with practical furnishing decisions.',
    highlightRef: 'SITE-VIEWINGS',
    imageSrc: '/images/hero/dining-boucle-suite.jpg',
    imageAlt:
      'Sculptural dining suite with round oak table, bouclé chairs, and steel-framed glass partitions.',
  },
  {
    id: 'modern-finishes',
    number: '04',
    title: 'Modern Finishes',
    formOptionValue: 'Modern Finishes',
    description:
      'A considered selection and combination of wallcoverings, natural stone textures, lighting, and feature walls that contribute to a cohesive interior.',
    highlightRef: 'DESIGN',
    imageSrc: '/images/services/wallpaper-swatch-selection.jpg',
    imageAlt:
      'Neutral wallpaper and textured finish swatch book curated for modern interior finishes.',
  },
];

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
  highlightTag: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Budget Alignment',
    description:
      'Initial consultation and site review to understand the space, scope, and target investment expectations.',
    highlightTag: 'HOW IT WORKS',
  },
  {
    step: '02',
    title: 'Design Concept & Mood Board',
    description:
      'Establish the furnishing direction, tonal palette, finishes, and material selections tailored to the property.',
    highlightTag: 'DESIGN',
  },
  {
    step: '03',
    title: 'BOQ & Approval',
    description:
      'Finalise itemised selections, furnishings, appliances, and feature elements for sign-off before ordering.',
    highlightTag: 'HOW IT WORKS',
  },
  {
    step: '04',
    title: 'Procurement & Installation',
    description:
      'Coordinate sourcing, delivery, lighting and feature-wall installation, styling, and on-site execution.',
    highlightTag: 'PROJECTS',
  },
  {
    step: '05',
    title: '2–3 Week Turnaround',
    description:
      'Delivered picture-perfect and guest-ready from day one — transforming bare apartments into move-in ready homes.',
    highlightTag: 'HOW IT WORKS',
  },
];

export const HERO_MEDIA = {
  imageSrc: '/images/hero/dining-boucle-suite.jpg',
  alt: 'Minimalist dining room by ALVERA Interiors with round light oak pedestal table, sculpted ivory bouclé armchairs, ceramic vase, and black steel-framed glass doors.',
  insetSrc: '/images/services/natural-stone-onix-veining.jpg',
  insetAlt: 'Natural veined stone material finish sample.',
} as const;

export const ABOUT_MEDIA = {
  imageSrc: '/images/about/studio-curation-portrait.jpg',
  alt: 'Interior design curation at ALVERA Interiors, reviewing an architectural lookbook against soft sheer linen drapery.',
} as const;
