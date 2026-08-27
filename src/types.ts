export type PageId = 
  | 'home' 
  | 'generator' 
  | 'ads' 
  | 'dubbing' 
  | 'thematic' 
  | 'pricing' 
  | 'account' 
  | 'profile'
  | 'blog'
  | 'about'
  | 'services'
  | 'contact'
  | 'faq'
  | 'terms'
  | 'privacy'
  | string;

export interface User {
  id: number;
  name: string;
  email: string;
  pw: string;
  plan: 'Free' | 'Pro' | 'Studio' | string;
  status: 'active' | 'suspended';
  joined: string;
  videos: number;
  used: number;
  usageDate: string;
  bio?: string;
  avatarUrl?: string;
  avatarColor?: string;
  role?: 'admin' | 'superadmin' | 'user' | string;
  customQuota?: number; // Override daily limit
  prefRes?: string;
  prefRatio?: string;
  prefVoice?: string;
  autoPlay?: boolean;
}

export interface ContentItem {
  id: number;
  type: 'video' | 'ads' | 'dubbing' | 'thematic';
  title: string;
  user: string;
  status: 'published' | 'pending' | 'flagged';
  date: string;
  previewUrl?: string;
}

export interface Plan {
  id: number | string;
  name: string;
  priceM: number;
  priceY: number;
  popular: boolean;
  features: string[];
  isFree?: boolean; // If true, auto-activates immediately upon user click without payment
  planType?: 'free' | 'paid'; // 'free' = auto active, 'paid' = bank deposit transfer
  autoApprove?: boolean;
  currency?: string;
  quota?: number; // Daily generations allowed (or 999999 for unlimited)
  discountBadge?: string; // e.g. "50% OFF"
  offerText?: string; // e.g. "Limited Time Offer"
  offerExpires?: string; // Date string
  isCustom?: boolean;
  active?: boolean;
  description?: string;
  billingInterval?: 'monthly' | 'yearly' | 'lifetime' | 'one-time';
}

export interface BankAccount {
  id: string | number;
  bankName: string; // e.g. "Meezan Bank", "EasyPaisa", "JazzCash", "HBL", "SadaPay", "Raast ID", "Binance USDT"
  accountTitle: string; // e.g. "Naeem Azam"
  accountNumber: string; // e.g. "010203040506"
  iban?: string; // e.g. "PK78MEZN00012345678901"
  branchName?: string;
  branchCode?: string;
  branchCity?: string;
  raastId?: string;
  swiftCode?: string;
  qrCodeUrl?: string;
  instructions?: string;
  currency?: string; // "PKR", "USD", etc.
  conversionRate?: number; // e.g. 280 (1 USD = 280 PKR)
  isActive: boolean;
  category?: 'Bank' | 'Mobile Wallet' | 'Crypto' | 'Other' | 'bank' | 'wallet' | 'crypto' | 'other';
}

export interface PaymentRequest {
  id: string | number;
  userId: number;
  userName: string;
  userEmail: string;
  planName: string;
  billingCycle: 'monthly' | 'yearly';
  amount: number;
  currency: string;
  bankId?: string | number;
  bankName: string;
  transactionId: string; // TID / Reference number
  senderName?: string;
  senderAccount?: string;
  screenshotUrl?: string; // Image base64 or URL
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface PaymentSettings {
  exchangeRateUsdToPkr: number;
  defaultCurrency: string;
  instructions: string;
  supportWhatsApp?: string;
  supportEmail?: string;
  enableManualVerification: boolean;
}

export interface ActivityItem {
  id?: string;
  t: string;
  time: string;
}

export interface ApiKeySetting {
  key: string;
  enabled: boolean;
  label: string;
  icon: string;
  color: string;
  desc: string;
  test: string;
}

export interface CustomApiKey {
  id: string;
  provider: 'openai' | 'gemini' | 'claude' | 'elevenlabs' | 'stability' | 'runway' | 'deepseek' | 'replicate' | 'custom' | string;
  name: string;
  key: string;
  endpoint?: string;
  model?: string;
  enabled: boolean;
  addedAt: string;
  lastTested?: string;
  status?: 'active' | 'invalid' | 'untested';
}

export interface ApiKeysConfig {
  openai: ApiKeySetting;
  elevenlabs: ApiKeySetting;
  stability: ApiKeySetting;
  runway: ApiKeySetting;
  gemini?: ApiKeySetting;
  claude?: ApiKeySetting;
  deepseek?: ApiKeySetting;
}

export interface SiteHeroConfig {
  badge: string;
  t1: string;
  t2: string;
  t3: string;
  sub: string;
  stats: { v: string; l: string }[];
  cta: string;
}

export interface SiteCardConfig {
  icon: string;
  color: 'o' | 'g' | 'r' | 'p';
  t: string;
  d: string;
  page: PageId;
  id?: string;
  title?: string;
  desc?: string;
  badge?: string;
}

export interface NavTabConfig {
  id: PageId;
  icon: string;
  label: string;
  on: boolean;
}

export interface SocialConfig {
  youtube: string;
  tiktok: string;
  instagram: string;
  facebook: string;
}

export type FooterData = FooterConfig;

export interface FooterSocialLinks {
  youtube?: string;
  tiktok?: string;
  instagram?: string;
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  whatsapp?: string;
  telegram?: string;
  discord?: string;
  [key: string]: string | undefined;
}

export interface FooterConfig {
  about: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  hours: string;
  copyright: string;
  badge?: string;
  orgLogo?: string;
  orgName?: string;
  certificateTitle?: string;
  certificateSubtitle?: string;
  certificateBadge?: string;
  certificateUrl?: string;
  certificateVerified?: boolean;
  certificateImageUrl?: string; // Uploaded certificate picture/seal
  certificateIssueDate?: string;
  certificateIssuer?: string;
  bgType?: 'default' | 'transparent' | 'image' | 'video' | 'gradient';
  bgImageUrl?: string; // Uploaded footer background photo
  bgVideoUrl?: string; // Uploaded/linked footer background video MP4
  bgOpacity?: number; // 10 to 100
  bgBlur?: number; // 0 to 30
  bgOverlayColor?: string;
  social?: FooterSocialLinks;
  socials?: FooterSocialLinks;
  visibility?: {
    showSocials: boolean;
    showContact: boolean;
    showQuickLinks: boolean;
    showNewsletter: boolean;
    showAdminButton: boolean;
    showCertificate?: boolean;
    showOrgLogo?: boolean;
    showBgOverlay?: boolean;
  };
}

export interface ThemeDesignConfig {
  bgPreset: 'warm-sunset' | 'emerald-aurora' | 'cyberpunk-neon' | 'midnight-nebula' | 'royal-amethyst' | 'classic-glass' | 'deep-twilight' | 'clean-minimal' | 'full-glass' | 'custom';
  bgGradientFrom: string;
  bgGradientVia: string;
  bgGradientTo: string;
  bgAngle: number;
  bgMeshPattern: boolean;
  glassOpacity: number; // 10 to 100
  glassBlur: number; // 0 to 32
  glassBorderOpacity: number; // 10 to 100
  fullGlassMode?: boolean; // Ultra-transparent glassmorphism across entire website
  bgImageUrl?: string; // Global background image URL
  bgVideoUrl?: string; // Global background video URL
  bgLogoUrl?: string; // Global background watermark logo
  bgLogoOpacity?: number; // 5 to 100
  bgLogoPosition?: 'center' | 'bottom-right' | 'top-right' | 'pattern';
  bgOverlayDarkness?: number; // 0 to 90%
  primaryColor: string;
  secondaryColor: string;
  accentGlow: string;
  cardRadius: 'rounded-xl' | 'rounded-2xl' | 'rounded-3xl';
  fontFamily?: string;
  headingFont?: string;
  maxWidth?: 'max-w-xl' | 'max-w-3xl' | 'max-w-5xl' | 'max-w-7xl' | 'max-w-full';
  darkMode?: boolean;
}

export interface PageMetaConfig {
  title: string;
  sub: string;
}

export interface ThemeOption {
  n: string;
  i: string;
  c: string;
}

export interface ToolsConfig {
  genStyles: string[];
  genDurations: string[];
  genRes: string[];
  genRatios: string[];
  adPlatforms: string[];
  adTones: string[];
  dubSrc: string[];
  dubTgt: string[];
  voices: string[];
  intensities: string[];
  themes: ThemeOption[];
}

export interface AuthAdFeature {
  icon: string;
  title: string;
  desc: string;
  highlight?: boolean;
}

export interface AuthAdStat {
  value: string;
  label: string;
}

export interface AuthAdConfig {
  enabled: boolean;
  badge: string;
  offerBadge: string;
  headline: string;
  subHeadline: string;
  showLogo: boolean;
  logoGlow: boolean;
  logoSize: number;
  features: AuthAdFeature[];
  stats: AuthAdStat[];
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialRole: string;
  bgGradientStyle: 'cyber-sunset' | 'emerald-aurora' | 'deep-glass' | 'fire-glow' | 'midnight-gold';
  customBannerUrl?: string;
  enableLivePreviewMini: boolean;
  ctaText: string;
  ctaAction: 'pricing' | 'generator' | 'signup';
}

export interface SiteSettings {
  siteName: string;
  footer: string;
  email: string;
  phone?: string;
  pin: string;
  adminUsername?: string;
  adminPassword?: string;
  freeLimit: number;
  proLimit: number;
  guestLimit: number;
  maxDuration: number;
  maintenance: boolean;
  defaultLanguage?: string;
  timezone?: string;
  currencySymbol?: string;
}

// ==========================================
// NEW CMS, PAGE BUILDER, MEDIA & ADS SCHEMAS
// ==========================================

export type PageSectionType = 
  | 'hero' 
  | 'heading' 
  | 'text' 
  | 'article'
  | 'image' 
  | 'video' 
  | 'button' 
  | 'card-grid' 
  | 'banner' 
  | 'custom-ad-box'
  | 'ad-banner'
  | 'page-box'
  | 'faq' 
  | 'testimonials' 
  | 'pricing' 
  | 'features' 
  | 'gallery' 
  | 'contact-form' 
  | 'newsletter' 
  | 'stats'
  | 'team'
  | 'cta'
  | 'custom-html';

export type SectionType = PageSectionType;

export interface PageSection {
  id: string;
  type: PageSectionType;
  title: string;
  visible: boolean;
  data: Record<string, any>;
  styles?: {
    paddingY?: 'py-4' | 'py-6' | 'py-8' | 'py-10' | 'py-12' | 'py-16' | 'py-20' | string;
    paddingX?: 'px-2' | 'px-4' | 'px-6' | 'px-8' | string;
    bgType?: 'transparent' | 'card' | 'gradient' | 'accent' | 'dark' | 'white' | 'glass-light' | 'dark-luxury' | 'warm-gradient' | 'cyber-gradient' | string;
    bgColor?: string;
    textAlign?: 'text-left' | 'text-center' | 'text-right' | string;
    borderRadius?: 'rounded-none' | 'rounded-xl' | 'rounded-2xl' | 'rounded-3xl' | string;
    shadow?: 'shadow-none' | 'shadow-sm' | 'shadow-md' | 'shadow-xl' | 'shadow-2xl' | string;
    maxWidth?: 'max-w-xl' | 'max-w-3xl' | 'max-w-4xl' | 'max-w-5xl' | 'max-w-6xl' | 'max-w-7xl' | 'w-full' | string;
  };
}

export interface SeoConfig {
  title?: string;
  metaTitle?: string;
  metaDesc?: string;
  metaDescription?: string;
  keywords?: string;
  metaKeywords?: string;
  ogTitle?: string;
  ogDesc?: string;
  ogDescription?: string;
  ogImage?: string;
  canonical?: string;
  canonicalUrl?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  robots?: string;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  description?: string;
  template?: string;
  isSystem?: boolean; // system pages like 'home', 'generator', etc.
  status: 'published' | 'draft';
  visibility?: 'public' | 'private' | 'hidden';
  sections: PageSection[];
  seo?: SeoConfig;
  createdAt?: string;
  updatedAt: string;
  publishedAt?: string;
  author?: string;
}

export interface MediaItem {
  id: string;
  title?: string;
  name?: string;
  url: string;
  type: 'image' | 'video';
  alt?: string;
  size?: string;
  date?: string;
  uploadedAt?: string;
  category?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  status: 'published' | 'draft';
  category: string;
  tags: string[];
  featuredImage: string;
  author: string;
  date: string;
  excerpt: string;
  content: string;
  readTime: string;
  views?: number;
  seo?: {
    metaTitle?: string;
    metaDesc?: string;
    keywords?: string;
    ogImage?: string;
  };
}

export type AdPosition = 
  | 'header-top' 
  | 'below-header' 
  | 'homepage-mid' 
  | 'between-sections' 
  | 'sidebar' 
  | 'sidebar_left'
  | 'sidebar_right'
  | 'blog-top' 
  | 'before-footer' 
  | 'footer-bottom' 
  | 'popup'
  | 'header_top'
  | 'bottom_bar'
  | 'in_content';

export interface AdItem {
  id: string;
  title: string;
  position: AdPosition;
  targetPage?: string; // e.g. 'all' | 'home' | 'generator' | 'ads' | 'pricing' etc.
  enabled: boolean;
  image?: string;
  imageUrl?: string;
  link?: string;
  targetUrl?: string;
  target?: '_blank' | '_self';
  code?: string;
  device?: 'all' | 'desktop' | 'mobile';
  deviceVisibility?: 'all' | 'desktop' | 'mobile';
  startDate?: string;
  endDate?: string;
  clicks: number;
  impressions: number;
  stats?: {
    clicks: number;
    impressions: number;
  };
}

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  icon?: string;
  target?: '_self' | '_blank' | string;
  openNewTab?: boolean;
  badge?: string;
  visible?: boolean;
  order?: number;
  children?: MenuItem[];
}

export interface MenuConfig {
  headerMenu: MenuItem[];
  bottomMenu: MenuItem[];
  footerQuickLinks: MenuItem[];
  footerLegalMenu?: MenuItem[];
  footerLegalLinks?: MenuItem[];
  [key: string]: MenuItem[] | undefined;
}

export interface HeaderConfig {
  logoSize?: number; // e.g. 36
  logoUrl?: string;
  siteTitle?: string;
  siteSubtitle?: string;
  showLogoText?: boolean;
  showSubtitle?: boolean;
  subtitleText?: string;
  sticky?: boolean;
  showSearch?: boolean;
  showThemeToggle?: boolean;
  showCtaButton?: boolean;
  ctaText?: string;
  ctaLink?: string;
  ctaAction?: 'pricing' | 'generator' | 'login' | 'signup' | 'url';
  height?: 'h-14' | 'h-16' | 'h-20';
  backgroundStyle?: 'glass' | 'solid' | 'gradient';
  bgStyle?: 'glass' | 'solid' | 'gradient';
}

export interface CustomCodeConfig {
  headerHtml?: string;
  footerHtml?: string;
  customCss?: string;
  customJs?: string;
  enabled?: boolean;
}

export interface VersionSnapshot {
  id: string;
  timestamp: string;
  label: string;
  author?: string;
  status?: 'published' | 'draft' | 'backup';
  snapshot: Partial<AppDatabase>;
}

export interface HostedWebsite {
  id: string;
  name: string;
  slug: string;
  domain: string;
  customDomain?: string;
  sslStatus: 'active' | 'pending' | 'expired' | 'disabled';
  status: 'published' | 'draft' | 'maintenance';
  storageUsedBytes: number;
  lastDeployedAt?: string;
  createdAt: string;
  isPrimary: boolean;
  description?: string;
  favicon?: string;
  settings?: Record<string, any>;
}

export interface WebsiteFile {
  id: string;
  siteId: string;
  name: string;
  path: string;
  type: 'file' | 'folder';
  mimeType: string;
  size: number;
  content?: string;
  updatedAt: string;
  isSystem?: boolean;
}

export interface DeploymentLog {
  id: string;
  siteId: string;
  version: string;
  status: 'success' | 'building' | 'failed' | 'queued';
  triggeredBy: string;
  message: string;
  timestamp: string;
  durationSec: number;
  bundleSizeBytes: number;
  logs: string[];
}

export interface BackupArchive {
  id: string;
  siteId: string;
  label: string;
  createdAt: string;
  sizeBytes: number;
  data: any;
  type: 'auto' | 'manual';
}

export interface DnsRecord {
  id: string;
  type: 'A' | 'CNAME' | 'TXT' | 'AAAA';
  name: string;
  value: string;
  ttl: number;
  status: 'verified' | 'pending' | 'error';
}

export interface HostingSystemConfig {
  sites: HostedWebsite[];
  files: WebsiteFile[];
  deployments: DeploymentLog[];
  backups: BackupArchive[];
  dnsRecords: DnsRecord[];
  activeSiteId: string;
  serverMetrics?: {
    uptimePercentage: number;
    responseTimeMs: number;
    totalBandwidthMonthlyGB: number;
    bandwidthUsedGB: number;
    maxStorageGB: number;
  };
}

export interface AppDatabase {
  settings: SiteSettings;
  apikeys: ApiKeysConfig;
  features: {
    video: boolean;
    ads: boolean;
    dubbing: boolean;
    thematic: boolean;
  };
  announcement: {
    enabled: boolean;
    text: string;
  };
  theme: {
    primary: string;
    secondary: string;
  };
  logo: string;
  guestUsage: {
    date: string;
    n: number;
  };
  site: {
    hero: SiteHeroConfig;
    cards: SiteCardConfig[];
    social: SocialConfig;
    nav: NavTabConfig[];
    pages: Record<string, PageMetaConfig>;
  };
  tools: ToolsConfig;
  authAd: AuthAdConfig;
  footer: FooterConfig;
  themeDesign: ThemeDesignConfig;
  users: User[];
  content: ContentItem[];
  plans: Plan[];
  activity: ActivityItem[];
  stats: {
    baseUsers: number;
    baseVideos: number;
    revenue: number;
    trend: number[];
    byType: {
      video: number;
      ads: number;
      dubbing: number;
      thematic: number;
    };
  };

  // Monetization, Bank Accounts & Payments
  bankAccounts?: BankAccount[];
  paymentRequests?: PaymentRequest[];
  paymentSettings?: PaymentSettings;
  customApiKeys?: CustomApiKey[];

  // Upgraded CMS Modules
  cmsPages?: CmsPage[];
  pages?: CmsPage[];
  media?: MediaItem[];
  blog?: BlogPost[];
  blogs?: BlogPost[];
  ads?: AdItem[];
  menus?: MenuConfig;
  header: HeaderConfig;
  seo: SeoConfig;
  customCode?: CustomCodeConfig;
  versions?: VersionSnapshot[];

  // Full Web Hosting & Live Website Management System
  hosting?: HostingSystemConfig;
}

export interface SessionUser {
  id: number;
  name: string;
  email?: string;
  role?: 'admin' | 'editor' | 'subscriber' | 'user';
  plan?: string;
}

export interface ToastMessage {
  id: string;
  type: 's' | 'e' | 'i';
  text: string;
}

