export type ServiceGroupId = string;

export type SpaceMode = "day" | "night";

export type ColorTone = "kem-trang" | "do-do" | "hong-phan" | "vang-dong";

export type PlaceholderVariant =
  | "hero-cinematic"
  | "day-tent"
  | "night-stage"
  | "floral-gate"
  | "ancestral"
  | "banquet"
  | "sound-light"
  | "mc-stage"
  | "fireworks"
  | "birthday"
  | "cake"
  | "accessories"
  | "before-yard"
  | "after-tent"
  | "team"
  | "couple";

export interface BrandSettings {
  brandName: string;
  tagline: string;
  hotline: string;
  hotlineRaw: string;
  zaloPhone: string;
  zaloUrl: string;
  email: string;
  address: string;
  warehouseAddress: string;
  workingHours: string;
  facebookUrl: string;
  tiktokUrl: string;
  mapsEmbedUrl: string;
  mapsDirectionsUrl: string;
}

export interface HeroMedia {
  headline: string;
  subheadline: string;
  eyebrow: string;
  mediaType: "placeholder" | "image" | "video";
  mediaUrl: string | null;
  posterUrl: string | null;
}

export interface ServiceGroup {
  id: ServiceGroupId;
  number: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  highlights: string[];
  previewImageUrl: string | null;
  placeholderVariant: PlaceholderVariant;
}

export interface ServiceItem {
  id: string;
  slug: string;
  groupId: ServiceGroupId;
  name: string;
  shortDesc: string;
  fullDesc: string;
  unitLabel: string;
  /** Pricing mode for Smart Quote Estimator */
  pricingMode: "fixed" | "per_table";
  basePriceMin: number;
  basePriceMax: number;
  perTablePriceMin: number;
  perTablePriceMax: number;
  priceDisplay: string;
  materials: string;
  dimensions: string;
  setupProcess: string;
  featuredImageUrl: string | null;
  galleryImages: string[];
  placeholderVariant: PlaceholderVariant;
  crossSellSlugs: string[];
  popular?: boolean;
}

export interface LookbookSlide {
  id: string;
  code: string;
  title: string;
  collection: string;
  subtitle: string;
  space: SpaceMode;
  tone: ColorTone;
  imageUrl: string | null;
  placeholderVariant: PlaceholderVariant;
  specs: string;
}

export interface GalleryItem {
  id: string;
  code: string;
  title: string;
  category:
    | "rap-voan"
    | "cong-hoa"
    | "ban-ghe-gia-tien"
    | "san-khau-phao-sang"
    | "sinh-nhat-su-kien";
  tone: ColorTone;
  space: SpaceMode;
  aspect: "tall" | "wide" | "square" | "portrait";
  mediaType: "image" | "video";
  imageUrl: string | null;
  placeholderVariant: PlaceholderVariant;
  location: string;
  description: string;
  featuredHome?: boolean;
}

export interface BeforeAfterPair {
  id: string;
  code: string;
  title: string;
  location: string;
  areaSpec: string;
  setupDuration: string;
  space: SpaceMode;
  beforeLabel: string;
  afterLabel: string;
  beforeImageUrl: string | null;
  afterImageUrl: string | null;
  description: string;
}

export interface WeddingPackage {
  id: string;
  name: string;
  subtitle: string;
  priceLabel: string;
  priceNote: string;
  recommendedTables: string;
  featured: boolean;
  badge?: string;
  includedServiceIds: string[];
  features: string[];
}

export interface IndividualPriceGroup {
  id: string;
  title: string;
  items: {
    name: string;
    unit: string;
    priceRange: string;
    note: string;
  }[];
}

export interface Testimonial {
  id: string;
  coupleName: string;
  eventTitle: string;
  location: string;
  quote: string;
  avatarUrl: string | null;
  serviceTags: { label: string; slug: string }[];
  rating: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  experience: string;
  bio: string;
  imageUrl: string | null;
  placeholderVariant: PlaceholderVariant;
}

export interface QuoteLead {
  id: string;
  customerName: string;
  phone: string;
  eventDate: string;
  tableCount: number;
  selectedServiceIds: string[];
  selectedServiceNames: string[];
  selectedPackageName?: string;
  estimatedMin: number;
  estimatedMax: number;
  notes: string;
  status: "new" | "contacted" | "confirmed";
  createdAt: string;
}

export interface WeddingMusicSettings {
  enabled: boolean;
  title: string;
  artist: string;
  audioUrl: string | null;
}

export interface CmsDatabase {
  brand: BrandSettings;
  hero: HeroMedia;
  music: WeddingMusicSettings;
  serviceGroups: ServiceGroup[];
  services: ServiceItem[];
  lookbook: LookbookSlide[];
  gallery: GalleryItem[];
  beforeAfter: BeforeAfterPair[];
  packages: WeddingPackage[];
  individualPrices: IndividualPriceGroup[];
  testimonials: Testimonial[];
  team: TeamMember[];
  leads: QuoteLead[];
}
