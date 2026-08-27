import { AppDatabase, PageId } from '../types';

export const LOGO_URL = "https://z-cdn-media.chatglm.cn/files/172cce94-f381-42f8-aea0-be16bcd2c91c.jpeg?auth_key=1886871439-7cc0fea3f738431e9cb8f814c40b373a-0-aafdd71f274af198317901eb21ca3d60";

export const LOGO_FALLBACK_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23f97316'/%3E%3Cstop offset='1' stop-color='%23059669'/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='48' fill='url(%23g)'/%3E%3Ctext x='50' y='60' font-size='28' font-family='Arial' font-weight='bold' fill='white' text-anchor='middle'%3EAI%3C/text%3E%3C/svg%3E`;

export const DKEY = 'aimh_db_v4';
export const SKEY = 'aimh_session_v4';

export const DEFAULT_DATABASE: AppDatabase = {
  settings: {
    siteName: 'AI MASTER HUB',
    footer: '2025 AI MASTER HUB. All rights reserved.',
    email: 'naeemazam732@gmail.com',
    pin: '804804',
    adminUsername: 'aimasterhum',
    adminPassword: '804804',
    freeLimit: 3,
    proLimit: 50,
    guestLimit: 1,
    maxDuration: 120,
    maintenance: false,
  },
  apikeys: {
    openai: {
      key: '',
      enabled: false,
      label: 'OpenAI (GPT-4o)',
      icon: 'Cpu',
      color: '#10a37f',
      desc: 'Ad scripts, natural translations & cinematic scene prompts',
      test: 'openai',
    },
    elevenlabs: {
      key: '',
      enabled: false,
      label: 'ElevenLabs (Voices)',
      icon: 'Mic',
      color: '#e11d48',
      desc: 'Real human-grade emotional AI voices for video dubbing',
      test: 'eleven',
    },
    stability: {
      key: '',
      enabled: false,
      label: 'Stability AI',
      icon: 'Image',
      color: '#7c3aed',
      desc: 'Premium photorealistic keyframes & visual rendering',
      test: 'stab',
    },
    runway: {
      key: '',
      enabled: false,
      label: 'Runway ML (Gen-2/3)',
      icon: 'Film',
      color: '#059669',
      desc: 'Motion generation engine for high-end video render pipelines',
      test: 'none',
    },
  },
  features: {
    video: true,
    ads: true,
    dubbing: true,
    thematic: true,
  },
  announcement: {
    enabled: false,
    text: '🚀 Special Launch: Upgrade to AI Master Hub PRO today and get 50% discount!',
  },
  theme: {
    primary: '#f97316',
    secondary: '#059669',
  },
  logo: '',
  guestUsage: {
    date: '',
    n: 0,
  },
  site: {
    hero: {
      badge: 'LEARN • CREATE • GROW',
      t1: 'Create Stunning',
      t2: 'AI Videos',
      t3: 'in Minutes',
      sub: 'Generate professional videos, viral ads, multilingual dubbing, and thematic cinematics from plain text prompts — powered by real AI.',
      stats: [
        { v: '50K+', l: 'Creators' },
        { v: '2.4M+', l: 'Videos' },
        { v: '4.9/5', l: 'Rating' },
      ],
      cta: 'View Pricing & Plans',
    },
    cards: [
      { icon: 'Film', color: 'o', t: 'Video Generator', d: 'Text to dynamic video keyframes', page: 'generator' },
      { icon: 'Megaphone', color: 'g', t: 'Ads Creator', d: 'AI ad script + product visual', page: 'ads' },
      { icon: 'Languages', color: 'r', t: 'Dubbing Studio', d: '40+ languages voiceover', page: 'dubbing' },
      { icon: 'Palette', color: 'p', t: 'Thematic Generator', d: 'Cinematic color grading', page: 'thematic' },
    ],
    social: {
      youtube: 'https://youtube.com',
      tiktok: 'https://tiktok.com',
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com',
    },
    nav: [
      { id: 'home', icon: 'Home', label: 'Home', on: true },
      { id: 'generator', icon: 'Film', label: 'Create', on: true },
      { id: 'ads', icon: 'Megaphone', label: 'Ads', on: true },
      { id: 'dubbing', icon: 'Languages', label: 'Dub', on: true },
      { id: 'pricing', icon: 'Tag', label: 'Pricing', on: true },
      { id: 'profile', icon: 'User', label: 'Profile', on: true },
    ],
    pages: {
      home: { title: 'Home', sub: '' },
      generator: { title: 'AI Video Generator', sub: 'Generate real AI keyframe videos with custom resolution, aspect ratio and styles' },
      ads: { title: 'AI Ads Creator', sub: 'AI writes high-converting viral ad copy & generates professional product visuals' },
      dubbing: { title: 'Multilingual Dubbing', sub: 'Translate and generate realistic AI voiceovers in 40+ worldwide languages' },
      thematic: { title: 'Thematic Generator', sub: 'Transform normal video clips with cinematic lighting, neon hues and artistic color grades' },
      pricing: { title: 'Subscription Plans', sub: 'Simple and transparent pricing for individuals, creators and production studios' },
      account: { title: 'User Profile & Settings', sub: 'Manage your profile, daily limits, active subscriptions and generation history' },
      profile: { title: 'User Profile & Settings', sub: 'Manage personal info, AI preferences, generation quota, and subscription plan' },
    },
  },
  tools: {
    genStyles: ['Cinematic', 'Hyper-Realistic', '3D Animation', 'Anime', 'Cyberpunk', 'Watercolor', 'Studio Photography'],
    genDurations: ['5s', '10s', '15s', '30s', '60s'],
    genRes: ['720p HD', '1080p Full HD', '4K Ultra HD'],
    genRatios: ['16:9 Landscape', '9:16 Vertical Story', '1:1 Square', '4:3 Classic'],
    adPlatforms: ['Instagram Reels / Feed', 'TikTok Viral', 'YouTube Shorts / In-Stream', 'Facebook Commercial', 'LinkedIn Business'],
    adTones: ['High-Energy & Urgent', 'Luxury & Elegant', 'Tech & Modern', 'Playful & Engaging', 'Corporate & Trustworthy'],
    dubSrc: ['English', 'Spanish', 'French', 'Hindi', 'Urdu', 'Arabic', 'Chinese', 'German'],
    dubTgt: ['Hindi', 'Urdu', 'Spanish', 'French', 'Japanese', 'Korean', 'Arabic', 'Portuguese', 'Telugu', 'Bengali', 'Punjabi', 'Turkish', 'Russian', 'German'],
    voices: ['Natural Male (Aarav)', 'Natural Female (Priya)', 'Deep Narrator (Marcus)', 'Warm Soft Voice (Elena)', 'High-Energy Host (Zack)', 'Calm Meditation (Serena)'],
    intensities: ['Subtle Glow (25%)', 'Moderate Balance (50%)', 'Strong Artistic (75%)', 'Maximum Cinematic (100%)'],
    themes: [
      { n: 'Cinematic Gold', i: 'Film', c: '#f97316' },
      { n: 'Cyberpunk Neon', i: 'Zap', c: '#7c3aed' },
      { n: 'Emerald Forest', i: 'Sparkles', c: '#059669' },
      { n: 'Vintage Retro', i: 'Camera', c: '#a16207' },
      { n: 'Crimson Horror', i: 'Flame', c: '#e11d48' },
      { n: 'Romantic Pastel', i: 'Heart', c: '#f43f5e' },
      { n: 'Deep Sci-Fi Blue', i: 'Bot', c: '#0284c7' },
      { n: 'Dreamy Ethereal', i: 'CloudSun', c: '#8b5cf6' },
    ],
  },
  authAd: {
    enabled: true,
    badge: 'AI MASTER HUB • NEXT-GEN SUITE',
    offerBadge: '🔥 50% OFF PRO MEMBERSHIP TODAY',
    headline: 'Supercharge Your Creative Workflow with AI Master Hub',
    subHeadline: 'Unlock cinema-quality AI video generation, automated multilingual voice dubbing, high-converting ad creation, and ultra-fast rendering.',
    showLogo: true,
    logoGlow: true,
    logoSize: 84,
    features: [
      {
        icon: 'Video',
        title: 'Ultra-HD AI Video Generator',
        desc: 'Produce photorealistic scenes with customized frame ratios & cinematic camera motions.',
        highlight: true,
      },
      {
        icon: 'Languages',
        title: '40+ Languages Voice Dubbing',
        desc: 'Instant translation with lip-sync ready neural voice synthesis in natural accents.',
      },
      {
        icon: 'Megaphone',
        title: 'High-Converting Viral Ads Studio',
        desc: 'Automated scriptwriting with hook, body and CTA paired with crisp product photography.',
      },
      {
        icon: 'Palette',
        title: 'Cinematic Thematic Color Grading',
        desc: 'Hollywood-style lighting filters, neon aesthetics, and instant atmospheric mood presets.',
      },
    ],
    stats: [
      { value: '50K+', label: 'Active Creators' },
      { value: '2.4M+', label: 'Videos Rendered' },
      { value: '99.9%', label: 'Uptime & Speed' },
    ],
    testimonialQuote: '“AI Master Hub cut our video production time by 80%. The ad generation tool alone tripled our ROAS!”',
    testimonialAuthor: 'Farhan Azam',
    testimonialRole: 'Lead Creative Director, MediaPulse Studio',
    bgGradientStyle: 'cyber-sunset',
    enableLivePreviewMini: true,
    ctaText: 'Discover Pro Creative Tools',
    ctaAction: 'pricing',
  },
  footer: {
    about: 'AI Master Hub is an all-in-one next-generation creative workstation. Turn text into cinema-grade keyframe videos, create viral social ads, produce realistic multilingual voice dubbing in 40+ languages, and apply Hollywood color grading with ease.',
    phone: '+92 300 1234567',
    email: 'naeemazam732@gmail.com',
    website: 'https://aimasterhub.com',
    address: 'Silicon Valley Innovation Hub, Creative Suite 400, San Francisco, CA',
    hours: '24/7 Cloud AI GPU Processing & Support',
    copyright: '© 2026 AI Master Hub. All Rights Reserved. Empowering Global Storytellers.',
    badge: '⚡ Powered by Advanced Generative AI Neural Engines',
    orgLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
    orgName: 'AI Master Global Media Foundation',
    certificateTitle: 'ISO 9001:2026 Certified AI Studio',
    certificateSubtitle: 'Accreditation ID: #AIM-2026-804804 • Globally Audited & Verified',
    certificateBadge: 'Officially Certified',
    certificateUrl: 'https://aimasterhub.com/verify-certificate',
    certificateVerified: true,
    certificateImageUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
    certificateIssueDate: '2026-01-15',
    certificateIssuer: 'Global AI Media & Technology Standards Board',
    bgType: 'default',
    bgImageUrl: '',
    bgVideoUrl: '',
    bgOpacity: 90,
    bgBlur: 8,
    bgOverlayColor: '#0f172a',
    social: {
      youtube: 'https://youtube.com/@aimasterhub',
      tiktok: 'https://tiktok.com/@aimasterhub',
      instagram: 'https://instagram.com/aimasterhub',
      facebook: 'https://facebook.com/aimasterhub',
      twitter: 'https://twitter.com/aimasterhub',
      linkedin: 'https://linkedin.com/company/aimasterhub',
      whatsapp: 'https://wa.me/923001234567',
      telegram: 'https://t.me/aimasterhub',
      discord: 'https://discord.gg/aimasterhub',
    },
    visibility: {
      showSocials: true,
      showContact: true,
      showQuickLinks: true,
      showNewsletter: true,
      showAdminButton: true,
      showCertificate: true,
      showOrgLogo: true,
      showBgOverlay: true,
    },
  },
  themeDesign: {
    bgPreset: 'warm-sunset',
    bgGradientFrom: '#fef3c7',
    bgGradientVia: '#f0fdf4',
    bgGradientTo: '#fff7ed',
    bgAngle: 135,
    bgMeshPattern: true,
    glassOpacity: 85,
    glassBlur: 16,
    glassBorderOpacity: 35,
    fullGlassMode: false,
    bgImageUrl: '',
    bgVideoUrl: '',
    bgLogoUrl: '',
    bgLogoOpacity: 15,
    bgLogoPosition: 'bottom-right',
    bgOverlayDarkness: 0,
    primaryColor: '#f97316',
    secondaryColor: '#059669',
    accentGlow: '#f59e0b',
    cardRadius: 'rounded-3xl',
  },
  users: [
    {
      id: 999,
      name: 'Admin Master',
      email: 'admin@aimasterhub.com',
      pw: '804804',
      plan: 'Studio',
      status: 'active',
      joined: '2025-01-01',
      videos: 999,
      used: 0,
      usageDate: '',
      role: 'admin',
    },
    {
      id: 888,
      name: 'Elena Vance (Lead Editor)',
      email: 'editor@aimasterhub.com',
      pw: 'editor123',
      plan: 'Pro',
      status: 'active',
      joined: '2025-01-15',
      videos: 120,
      used: 5,
      usageDate: '',
      role: 'editor',
    },
    {
      id: 777,
      name: 'Alex Rivera (Subscriber)',
      email: 'subscriber@aimasterhub.com',
      pw: 'sub123',
      plan: 'Pro',
      status: 'active',
      joined: '2025-02-01',
      videos: 28,
      used: 1,
      usageDate: '',
      role: 'subscriber',
    },
    {
      id: 1,
      name: 'Aarav Sharma',
      email: 'aarav@mail.com',
      pw: 'demo123',
      plan: 'Pro',
      status: 'active',
      joined: '2025-01-12',
      videos: 48,
      used: 2,
      usageDate: '',
      role: 'user',
    },
    {
      id: 2,
      name: 'Priya Patel',
      email: 'priya@mail.com',
      pw: 'demo123',
      plan: 'Free',
      status: 'active',
      joined: '2025-02-03',
      videos: 6,
      used: 0,
      usageDate: '',
      role: 'subscriber',
    },
    {
      id: 3,
      name: 'Naeem Azam',
      email: 'naeem@aimaster.com',
      pw: 'admin123',
      plan: 'Studio',
      status: 'active',
      joined: '2025-02-18',
      videos: 132,
      used: 0,
      usageDate: '',
      role: 'admin',
    },
  ],
  content: [
    { id: 101, type: 'video', title: 'Cinematic Mountain Sunrise 4K', user: 'Aarav Sharma', status: 'published', date: '2025-06-10' },
    { id: 102, type: 'ads', title: 'NovaTech Wireless Headphones Promo', user: 'Naeem Azam', status: 'published', date: '2025-06-09' },
    { id: 103, type: 'dubbing', title: 'Hindi Dubbing — AI Tech Keynote', user: 'Priya Patel', status: 'pending', date: '2025-06-09' },
    { id: 105, type: 'video', title: 'Ocean Waves Drone Sequence', user: 'Aarav Sharma', status: 'published', date: '2025-06-08' },
    { id: 106, type: 'thematic', title: 'Cyberpunk Tokyo Night Rain', user: 'Naeem Azam', status: 'published', date: '2025-06-07' },
  ],
  plans: [
    {
      id: 1,
      name: 'Free',
      priceM: 0,
      priceY: 0,
      popular: false,
      isFree: true,
      planType: 'free',
      autoApprove: true,
      quota: 3,
      description: 'Perfect for beginners starting out with AI creative tools',
      features: ['3 AI generations per day', '720p HD resolution export', 'Standard speed processing', 'Community support', 'Watermark on preview'],
    },
    {
      id: 2,
      name: 'Pro',
      priceM: 19,
      priceY: 190,
      popular: true,
      isFree: false,
      planType: 'paid',
      autoApprove: false,
      quota: 50,
      discountBadge: 'POPULAR',
      description: 'Ideal for freelance creators, influencers & marketers',
      features: ['50 AI generations per day', '1080p Full HD resolution', 'No watermark', 'Priority cloud rendering', '40+ Dubbing voice languages', 'Commercial usage license'],
    },
    {
      id: 3,
      name: 'Studio',
      priceM: 49,
      priceY: 490,
      popular: false,
      isFree: false,
      planType: 'paid',
      autoApprove: false,
      quota: 999999,
      discountBadge: 'MAX VALUE',
      description: 'Maximum power & bandwidth for studios and production agencies',
      features: ['Unlimited AI generations', '4K Ultra-HD resolution', 'Instant queue priority', 'Custom brand watermark', '5 team member seats', 'Direct API access & export', '24/7 dedicated creative support'],
    },
  ],
  bankAccounts: [
    {
      id: 1,
      bankName: 'Meezan Bank Ltd',
      accountTitle: 'Naeem Azam',
      accountNumber: '02010108923451',
      iban: 'PK78MEZN0002010108923451',
      branchCode: '0201',
      branchCity: 'Main Commercial Branch',
      currency: 'PKR',
      conversionRate: 280,
      isActive: true,
      category: 'bank',
      instructions: 'Please send payment via Mobile App / ATM Transfer. Mention your username in comments and save screenshot.',
    },
    {
      id: 2,
      bankName: 'EasyPaisa Wallet',
      accountTitle: 'Naeem Azam',
      accountNumber: '03001234567',
      raastId: '03001234567',
      currency: 'PKR',
      conversionRate: 280,
      isActive: true,
      category: 'wallet',
      instructions: 'Instant Transfer via EasyPaisa App or USSD *786#. Paste Transaction ID (TID) after sending.',
    },
    {
      id: 3,
      bankName: 'JazzCash Wallet',
      accountTitle: 'Naeem Azam',
      accountNumber: '03007654321',
      raastId: '03007654321',
      currency: 'PKR',
      conversionRate: 280,
      isActive: true,
      category: 'wallet',
      instructions: 'Instant Transfer via JazzCash App. Enter Transaction ID for immediate verification.',
    },
    {
      id: 4,
      bankName: 'Raast Instant Payment',
      accountTitle: 'Naeem Azam',
      accountNumber: '03001234567',
      raastId: '03001234567',
      currency: 'PKR',
      conversionRate: 280,
      isActive: true,
      category: 'bank',
      instructions: 'Zero-fee instant bank-to-bank transfer across Pakistan via SBP Raast ID.',
    },
    {
      id: 5,
      bankName: 'Binance Pay / USDT (Crypto)',
      accountTitle: 'AI Master Hub Official',
      accountNumber: '248901234 (Binance Pay ID)',
      iban: 'TRC20: TYDxhK8...491bX (USDT)',
      currency: 'USD',
      conversionRate: 1,
      isActive: true,
      category: 'crypto',
      instructions: 'Send exact USDT (TRC20 or Binance Pay). Attach TXID / Hash in the submission box.',
    },
  ],
  paymentRequests: [
    {
      id: 'REQ-101',
      userId: 2,
      userName: 'Priya Patel',
      userEmail: 'priya@mail.com',
      planName: 'Pro',
      billingCycle: 'monthly',
      amount: 19,
      currency: 'USD',
      bankName: 'EasyPaisa Wallet',
      transactionId: 'EP-982341908',
      senderName: 'Priya Patel',
      senderAccount: '03129876543',
      screenshotUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80',
      notes: 'Paid for 1 month Pro subscription upgrade',
      status: 'approved',
      adminNotes: 'Verified via EasyPaisa statement #890',
      createdAt: '2026-08-20 14:20',
      reviewedAt: '2026-08-20 14:35',
      reviewedBy: 'Naeem Azam',
    },
    {
      id: 'REQ-102',
      userId: 1,
      userName: 'Aarav Sharma',
      userEmail: 'aarav@mail.com',
      planName: 'Studio',
      billingCycle: 'yearly',
      amount: 490,
      currency: 'USD',
      bankName: 'Meezan Bank Ltd',
      transactionId: 'MEZN-774412091',
      senderName: 'Aarav Sharma',
      senderAccount: 'PK12MEZN00099887711',
      screenshotUrl: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=600&auto=format&fit=crop&q=80',
      notes: 'Transferred Rs. 137,200 via Meezan mobile app for Yearly Studio Plan',
      status: 'pending',
      createdAt: '2026-08-23 09:15',
    },
  ],
  customApiKeys: [
    {
      id: 'key-1',
      provider: 'gemini',
      name: 'Google Gemini 2.0 Flash Pro Key',
      key: 'AIzaSyDemo-GeminiFlashProductionKey2026',
      model: 'gemini-2.0-flash',
      enabled: true,
      addedAt: '2026-08-20',
      lastTested: '2026-08-23 10:30',
      status: 'active',
    },
    {
      id: 'key-2',
      provider: 'openai',
      name: 'OpenAI GPT-4o Master Key',
      key: 'sk-proj-demoOpenAiGpt4oHighSpeedProductionKey2026',
      model: 'gpt-4o',
      enabled: true,
      addedAt: '2026-08-18',
      lastTested: '2026-08-23 09:45',
      status: 'active',
    },
  ],
  paymentSettings: {
    exchangeRateUsdToPkr: 280,
    defaultCurrency: 'PKR',
    instructions: '1. Select your preferred Bank or Wallet from the tabs.\n2. Transfer the exact subscription amount.\n3. Enter the Transaction ID (TID) and upload deposit slip / screenshot.\n4. Click Submit Proof. Our team verifies payments within minutes!',
    supportWhatsApp: '+92 300 1234567',
    supportEmail: 'naeemazam732@gmail.com',
    enableManualVerification: true,
  },
  activity: [
    { t: 'High-converting Ad created by Naeem Azam', time: 'Today, 14:32' },
    { t: 'New user "Priya Patel" joined AI Master Hub', time: 'Today, 11:08' },
    { t: '4K Thematic video rendered by Aarav Sharma', time: 'Yesterday, 09:12' },
  ],
  stats: {
    baseUsers: 50231,
    baseVideos: 2140563,
    revenue: 48250,
    trend: [35, 42, 38, 50, 58, 54, 66, 72, 68, 78, 85, 92],
    byType: {
      video: 48,
      ads: 27,
      dubbing: 15,
      thematic: 10,
    },
  },

  // =====================================
  // INITIAL CMS PAGES & MODULAR SECTIONS
  // =====================================
  cmsPages: [
    {
      id: 'home',
      slug: 'home',
      title: 'Home Page',
      description: 'The main landing page with interactive AI generator highlights, real-time counters, and tools showcase.',
      isSystem: true,
      status: 'published',
      visibility: 'public',
      updatedAt: '2026-08-22',
      publishedAt: '2026-08-22',
      author: 'SuperAdmin',
      seo: {
        title: 'AI Master Hub - Create Stunning AI Videos in Minutes',
        metaDesc: 'Generate cinema-grade keyframe videos, viral ads, and 40+ language voice dubbing powered by cutting-edge generative AI.',
        keywords: 'AI video, text to video, AI ads, dubbing, video generator, cinematic AI',
        ogTitle: 'AI Master Hub - Next-Gen Video Creation Suite',
        ogDesc: 'Turn ideas into high-converting videos, ads and voiceovers in minutes.',
        robotsIndex: true,
        robotsFollow: true,
      },
      sections: [
        {
          id: 'sec-hero-1',
          type: 'hero',
          title: 'Hero Section',
          visible: true,
          data: {
            badge: 'LEARN • CREATE • GROW',
            t1: 'Create Stunning',
            t2: 'AI Videos',
            t3: 'in Minutes',
            sub: 'Generate professional videos, viral ads, multilingual dubbing, and thematic cinematics from plain text prompts — powered by real AI.',
            cta: 'View Pricing & Plans',
            ctaLink: 'pricing',
            stats: [
              { v: '50K+', l: 'Creators' },
              { v: '2.4M+', l: 'Videos' },
              { v: '4.9/5', l: 'Rating' },
            ],
          },
          styles: {
            paddingY: 'py-8',
            textAlign: 'text-center',
          },
        },
        {
          id: 'sec-cards-1',
          type: 'card-grid',
          title: 'Core Creative Tools',
          visible: true,
          data: {
            columns: 2,
            cards: [
              { icon: 'Film', color: 'o', t: 'Video Generator', d: 'Text to dynamic video keyframes with customizable prompt styles.', page: 'generator' },
              { icon: 'Megaphone', color: 'g', t: 'Ads Creator', d: 'AI ad script + product visuals with high-converting marketing hooks.', page: 'ads' },
              { icon: 'Languages', color: 'r', t: 'Dubbing Studio', d: '40+ languages voiceover translation with natural lip-sync accents.', page: 'dubbing' },
              { icon: 'Palette', color: 'p', t: 'Thematic Generator', d: 'Cinematic color grading, atmospheric lighting filters and mood styles.', page: 'thematic' },
            ],
          },
        },
      ],
    },
    {
      id: 'about',
      slug: 'about',
      title: 'About AI Master Hub',
      description: 'The story, vision, and technology stack behind AI Master Hub creative cloud.',
      isSystem: false,
      status: 'published',
      visibility: 'public',
      updatedAt: '2026-08-22',
      publishedAt: '2026-08-22',
      author: 'Editorial Team',
      seo: {
        title: 'About Us - AI Master Hub Creative Cloud',
        metaDesc: 'Learn about our mission to democratize cinema-grade AI video generation and multilingual content creation worldwide.',
        keywords: 'about AI Master Hub, generative AI company, video production tech',
        robotsIndex: true,
        robotsFollow: true,
      },
      sections: [
        {
          id: 'sec-about-hero',
          type: 'heading',
          title: 'About Heading',
          visible: true,
          data: {
            badge: 'OUR MISSION & TECH',
            heading: 'Democratizing Cinema-Grade AI Creation for Global Storytellers',
            subheading: 'We build high-performance neural video synthesis engines, multilingual voice dubbing pipelines, and marketing ad generators designed to turn any prompt into studio-grade media.',
          },
          styles: {
            paddingY: 'py-8',
            textAlign: 'text-center',
          },
        },
        {
          id: 'sec-about-features',
          type: 'features',
          title: 'Why Creators Choose AI Master Hub',
          visible: true,
          data: {
            items: [
              { icon: 'Zap', title: 'Ultra-Fast Cloud GPUs', desc: 'Render complex 4K keyframe scenes in under 60 seconds with dedicated GPU pipelines.' },
              { icon: 'Languages', title: '40+ Global Accents', desc: 'Expand your audience worldwide with natural, emotion-aware multilingual dubbing.' },
              { icon: 'Shield', title: 'Commercial Licensing', desc: 'Every video, image, and voice generated comes with full commercial rights for YouTube and client projects.' },
              { icon: 'Sparkles', title: 'Continuous Model Upgrades', desc: 'Access state-of-the-art models including GPT-4o, Stability SDXL, ElevenLabs, and Runway ML.' },
            ],
          },
        },
      ],
    },
    {
      id: 'services',
      slug: 'services',
      title: 'Our AI Services & Capabilities',
      description: 'Comprehensive overview of all generative video, advertising, audio, and color grading services.',
      isSystem: false,
      status: 'published',
      visibility: 'public',
      updatedAt: '2026-08-22',
      publishedAt: '2026-08-22',
      author: 'Services Dept',
      seo: {
        title: 'AI Services & Enterprise Capabilities - AI Master Hub',
        metaDesc: 'Explore automated video production, AI voice dubbing, social ads creation, and enterprise rendering solutions.',
        keywords: 'AI video services, enterprise AI video, dubbing API, video ads agency',
        robotsIndex: true,
        robotsFollow: true,
      },
      sections: [
        {
          id: 'sec-srv-head',
          type: 'heading',
          title: 'Services Header',
          visible: true,
          data: {
            badge: 'ENTERPRISE & CREATOR SUITE',
            heading: 'Full-Spectrum Generative Video & Audio Solutions',
            subheading: 'From single-click social media clips to end-to-end commercial ad campaigns, our AI suite delivers unmatched speed and quality.',
          },
          styles: { paddingY: 'py-6', textAlign: 'text-center' },
        },
        {
          id: 'sec-srv-grid',
          type: 'card-grid',
          title: 'Services Grid',
          visible: true,
          data: {
            columns: 3,
            cards: [
              { icon: 'Film', color: 'o', t: 'Text-to-Video Engine', d: 'Prompt-driven 4K cinematic scene synthesis with realistic camera movements.', page: 'generator' },
              { icon: 'Megaphone', color: 'g', t: 'Viral TikTok & Reels Ads', d: 'Automated scriptwriting with hook, pain points, and call-to-action overlays.', page: 'ads' },
              { icon: 'Languages', color: 'r', t: 'Multilingual Dubbing', d: 'Instant translation and voice cloning in Urdu, Hindi, Spanish, French, and 40+ languages.', page: 'dubbing' },
              { icon: 'Palette', color: 'p', t: 'Thematic Color Grading', d: 'Moody neon, vintage film grain, golden hour, and cyberpunk aesthetics.', page: 'thematic' },
              { icon: 'Key', color: 'o', t: 'API Integration', d: 'Connect directly to your app, CMS, or pipeline via our REST API.', page: 'pricing' },
              { icon: 'Tag', color: 'g', t: 'Custom Enterprise Training', d: 'Fine-tune AI models on your brand voice and visual style guidelines.', page: 'pricing' },
            ],
          },
        },
      ],
    },
    {
      id: 'faq',
      slug: 'faq',
      title: 'Frequently Asked Questions',
      description: 'Answers to common questions regarding quotas, commercial licenses, rendering speeds, and subscription tiers.',
      isSystem: false,
      status: 'published',
      visibility: 'public',
      updatedAt: '2026-08-22',
      publishedAt: '2026-08-22',
      author: 'Support Team',
      seo: {
        title: 'FAQ - AI Master Hub Questions & Answers',
        metaDesc: 'Find answers about quotas, video export formats, licensing, refund policies, and team collaboration.',
        keywords: 'AI video FAQ, pricing questions, commercial license video',
        robotsIndex: true,
        robotsFollow: true,
      },
      sections: [
        {
          id: 'sec-faq-head',
          type: 'heading',
          title: 'FAQ Header',
          visible: true,
          data: {
            badge: 'GOT QUESTIONS? WE HAVE ANSWERS',
            heading: 'Frequently Asked Questions',
            subheading: 'Everything you need to know about subscriptions, video generation limits, commercial rights, and platform security.',
          },
          styles: { paddingY: 'py-6', textAlign: 'text-center' },
        },
        {
          id: 'sec-faq-acc',
          type: 'faq',
          title: 'FAQ Accordion List',
          visible: true,
          data: {
            faqs: [
              { q: 'Can I use generated videos and ads for commercial client projects?', a: 'Yes! All videos, images, ad scripts, and voice dubbing created on Pro and Studio plans include 100% royalty-free commercial rights for YouTube monetization, client deliverables, and paid social ads.' },
              { q: 'How do daily generation quotas work?', a: 'Free accounts receive 3 generations per day. Pro accounts enjoy 50 high-speed 1080p renders daily, while Studio plan members receive unlimited 4K generation privileges with zero queue delays.' },
              { q: 'What AI models power AI Master Hub?', a: 'We utilize a multi-model hybrid cloud architecture combining OpenAI GPT-4o for scripts, ElevenLabs neural speech engines for 40+ language voiceovers, Stability SDXL for visual keyframes, and Runway Gen-3 for motion synthesis.' },
              { q: 'How fast is video rendering?', a: 'Most standard 1080p clips render within 15 to 45 seconds. 4K Ultra-HD clips with heavy thematic color grading typically process in 60 to 90 seconds.' },
              { q: 'Can I cancel or switch my plan anytime?', a: 'Yes, you can upgrade, downgrade, or cancel your subscription at any moment from your account settings with zero cancellation penalties.' },
            ],
          },
        },
      ],
    },
    {
      id: 'contact',
      slug: 'contact',
      title: 'Contact Support & Inquiries',
      description: 'Get in touch with our engineering team, customer success, or request custom enterprise onboarding.',
      isSystem: false,
      status: 'published',
      visibility: 'public',
      updatedAt: '2026-08-22',
      publishedAt: '2026-08-22',
      author: 'Naeem Azam',
      seo: {
        title: 'Contact Support - AI Master Hub',
        metaDesc: 'Reach our 24/7 support desk, email our engineering leads, or request a customized enterprise demo.',
        keywords: 'contact AI Master Hub, support email, phone number, studio location',
        robotsIndex: true,
        robotsFollow: true,
      },
      sections: [
        {
          id: 'sec-contact-head',
          type: 'heading',
          title: 'Contact Header',
          visible: true,
          data: {
            badge: 'WE ARE HERE TO HELP 24/7',
            heading: 'Get in Touch with Our Studio Team',
            subheading: 'Have questions about API keys, custom video pipelines, or need assistance with your subscription? Send us a message below.',
          },
          styles: { paddingY: 'py-6', textAlign: 'text-center' },
        },
        {
          id: 'sec-contact-form',
          type: 'contact-form',
          title: 'Direct Inquiry Form',
          visible: true,
          data: {
            emailPlaceholder: 'your.name@company.com',
            subjectPlaceholder: 'Enterprise inquiry / Support request',
            buttonText: 'Send Message to Studio Desk',
          },
        },
      ],
    },
    {
      id: 'terms',
      slug: 'terms',
      title: 'Terms of Service',
      description: 'Legal terms, acceptable use policies, and user agreements for AI Master Hub.',
      isSystem: false,
      status: 'published',
      visibility: 'public',
      updatedAt: '2026-08-22',
      publishedAt: '2026-08-22',
      author: 'Legal Team',
      seo: {
        title: 'Terms of Service - AI Master Hub',
        metaDesc: 'Review the terms and conditions governing the use of AI Master Hub video generation tools.',
        keywords: 'terms of service, user agreement, legal',
        robotsIndex: false,
        robotsFollow: true,
      },
      sections: [
        {
          id: 'sec-terms-text',
          type: 'text',
          title: 'Terms Content',
          visible: true,
          data: {
            content: `### 1. Acceptance of Terms
By accessing or using AI Master Hub, you agree to comply with and be bound by these Terms of Service. If you do not agree with any portion of these terms, you must not access or utilize our generative AI services.

### 2. Intellectual Property & Commercial Rights
Users retain full ownership and commercial distribution rights for all original content and prompts created through their paid AI Master Hub accounts. You agree not to generate illegal, infringing, or harmful deepfake media.

### 3. Fair Use & Rate Limiting
To ensure reliable service for all creators, automated script abuse, denial-of-service attempts, or bypassing subscription quotas will result in immediate account suspension.`,
          },
          styles: { paddingY: 'py-6', textAlign: 'text-left' },
        },
      ],
    },
    {
      id: 'privacy',
      slug: 'privacy',
      title: 'Privacy Policy & Data Security',
      description: 'How we collect, protect, and process your personal data and creative prompt logs.',
      isSystem: false,
      status: 'published',
      visibility: 'public',
      updatedAt: '2026-08-22',
      publishedAt: '2026-08-22',
      author: 'Security Officer',
      seo: {
        title: 'Privacy Policy - AI Master Hub',
        metaDesc: 'Learn how we protect your personal credentials, generated video assets, and account data.',
        keywords: 'privacy policy, data protection, GDPR, CCPA',
        robotsIndex: false,
        robotsFollow: true,
      },
      sections: [
        {
          id: 'sec-privacy-text',
          type: 'text',
          title: 'Privacy Content',
          visible: true,
          data: {
            content: `### 1. Data We Collect
We collect minimal necessary information to process video generation and maintain your account, including your email address, generation usage counts, and user preferences.

### 2. Zero Prompt Selling
We do not sell, rent, or share your creative prompts, uploaded voice samples, or generated video keyframes with third-party advertisers.

### 3. Encryption & Storage
All communication is encrypted using industry-standard TLS 1.3 encryption. Your API keys are stored securely within your private account workspace.`,
          },
          styles: { paddingY: 'py-6', textAlign: 'text-left' },
        },
      ],
    },
  ],

  // =====================================
  // MEDIA LIBRARY ASSETS
  // =====================================
  media: [
    {
      id: 'med-1',
      title: 'Cyberpunk Neon Studio Scene',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      type: 'image',
      alt: 'Neon abstract fluid digital wave art',
      size: '420 KB',
      date: '2026-08-20',
      category: 'Backgrounds',
    },
    {
      id: 'med-2',
      title: 'Cinema Camera 4K Lens',
      url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
      type: 'image',
      alt: 'Professional studio camera with macro lens',
      size: '580 KB',
      date: '2026-08-19',
      category: 'Equipment',
    },
    {
      id: 'med-3',
      title: 'AI Neural Audio Waveform',
      url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
      type: 'image',
      alt: 'Microphone and glowing sound wave frequencies',
      size: '390 KB',
      date: '2026-08-18',
      category: 'Dubbing',
    },
    {
      id: 'med-4',
      title: 'Futuristic AI Avatar Robot',
      url: 'https://images.unsplash.com/photo-1617791160505-6f00504e3519?auto=format&fit=crop&w=800&q=80',
      type: 'image',
      alt: 'Cyborg portrait rendering in studio lighting',
      size: '640 KB',
      date: '2026-08-17',
      category: 'Avatars',
    },
  ],

  // =====================================
  // BLOG POSTS (CMS)
  // =====================================
  blog: [
    {
      id: 'post-1',
      title: 'How to Generate Viral TikTok & Reels Ads in Under 2 Minutes with AI',
      slug: 'how-to-generate-viral-tiktok-ads-with-ai',
      status: 'published',
      category: 'Marketing & Ads',
      tags: ['TikTok', 'AI Ads', 'Viral Marketing', 'Video Generation'],
      featuredImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      author: 'Naeem Azam',
      date: '2026-08-21',
      excerpt: 'Learn the exact 3-step prompt framework top agencies use to craft high-converting video ad hooks and product visuals.',
      content: `### The Power of AI Hook Generation
In modern short-form video advertising on TikTok and Instagram Reels, the first 2.5 seconds dictate whether a user scrolls past or converts into a paying customer.

#### 1. The Curiosity Gap Hook
Start with an unexpected question or shocking visual statement. Use AI Master Hub's Ads Studio with the **"High-Energy & Urgent"** tone to produce scripts that immediately grab attention.

#### 2. Dynamic Keyframe Transitions
Pair your hook with crisp 9:16 vertical keyframe images. Avoid blurry static photos; instead, leverage Stability SDXL prompt styles to showcase your product in hyper-realistic lighting.

#### 3. Clear, Frictionless Call to Action
End every video with a definitive instruction like *"Click the link below for 50% off during our limited launch event."*`,
      readTime: '4 min read',
      seo: {
        metaTitle: 'How to Generate Viral TikTok Ads with AI - AI Master Hub Guide',
        metaDesc: 'Step-by-step guide to writing high-converting scripts and rendering video keyframes using AI Master Hub.',
        keywords: 'viral tiktok ads, AI video ads, reels marketing, e-commerce ads',
        ogImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      },
    },
    {
      id: 'post-2',
      title: 'Mastering Multilingual Video Dubbing: Expand Your Reach to 40+ Languages',
      slug: 'mastering-multilingual-video-dubbing-guide',
      status: 'published',
      category: 'Dubbing & Audio',
      tags: ['Dubbing', 'Voiceover', 'ElevenLabs', 'Multilingual'],
      featuredImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
      author: 'Priya Patel',
      date: '2026-08-19',
      excerpt: 'Translate YouTube tutorials, commercials, and reels into Hindi, Urdu, Spanish, Arabic, and French without hiring voice actors.',
      content: `### Global Audience Scaling with AI Voices
Over 75% of internet video consumers prefer watching content localized in their native dialect. With neural voice synthesis, you can translate and voice-dub any script seamlessly.

#### Tips for Perfect Pronunciation
- **Select Matching Dialect**: When dubbing into Spanish, choose Latin American or Castilian depending on your target demographic.
- **Adjust Speaking Pacing**: Use natural speech markers and commas to ensure neural voice models introduce realistic breathing pauses.`,
      readTime: '5 min read',
      seo: {
        metaTitle: 'Mastering Multilingual Video Dubbing Guide - AI Master Hub',
        metaDesc: 'Complete tutorial on using AI neural voice dubbing to translate videos into 40+ worldwide languages.',
        keywords: 'multilingual dubbing, AI voiceover, video translation, elevenlabs',
      },
    },
    {
      id: 'post-3',
      title: 'Cinematic Prompt Engineering: Camera Motions, Lighting, & Aspect Ratios',
      slug: 'cinematic-prompt-engineering-guide',
      status: 'published',
      category: 'AI Video',
      tags: ['Prompts', 'Cinematic', 'Lighting', 'Keyframes'],
      featuredImage: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
      author: 'Aarav Sharma',
      date: '2026-08-15',
      excerpt: 'Discover master keywords like anamorphic flare, volumetric fog, golden hour lighting, and 35mm film grain.',
      content: `### Crafting Cinema-Grade Prompts
Achieving photorealistic results requires specifying three crucial layers: subject detail, environmental lighting, and camera lens characteristics.

- **Lighting**: *Volumetric morning god rays, rim lighting, 3200K warm tungsten glow.*
- **Optics**: *Shot on ARRI Alexa 65, Cooke anamorphic lens, shallow depth of field, f/1.4 bokeh.*`,
      readTime: '6 min read',
      seo: {
        metaTitle: 'Cinematic Prompt Engineering for AI Video Creators',
        metaDesc: 'Master prompt formulas for photorealistic cinematic lighting, anamorphic lenses, and camera moves.',
        keywords: 'cinematic prompts, AI camera motions, video prompt guide',
      },
    },
  ],

  // =====================================
  // AD MANAGEMENT SYSTEM (CAMPAIGNS)
  // =====================================
  ads: [
    {
      id: 'ad-header-1',
      title: 'Pro Membership 50% Launch Discount',
      position: 'below-header',
      enabled: true,
      image: '',
      link: 'pricing',
      target: '_self',
      code: '',
      device: 'all',
      startDate: '2026-08-01',
      endDate: '2026-12-31',
      clicks: 1420,
      impressions: 28900,
    },
    {
      id: 'ad-home-mid-1',
      title: 'Discover Multilingual Dubbing in 40+ Languages',
      position: 'homepage-mid',
      enabled: true,
      image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
      link: 'dubbing',
      target: '_self',
      device: 'all',
      clicks: 890,
      impressions: 15400,
    },
    {
      id: 'ad-before-footer-1',
      title: 'Upgrade to Unlimited 4K Studio Plan',
      position: 'before-footer',
      enabled: true,
      image: '',
      link: 'pricing',
      target: '_self',
      device: 'all',
      clicks: 610,
      impressions: 11200,
    },
  ],

  // =====================================
  // MENUS & NAVIGATION CONFIGURATION
  // =====================================
  menus: {
    headerMenu: [
      { id: 'menu-home', label: 'Home', url: 'home', visible: true, order: 1, target: '_self' },
      { id: 'menu-gen', label: 'AI Generator', url: 'generator', visible: true, order: 2, target: '_self' },
      { id: 'menu-ads', label: 'Ads Studio', url: 'ads', visible: true, order: 3, target: '_self' },
      { id: 'menu-dub', label: 'Dubbing', url: 'dubbing', visible: true, order: 4, target: '_self' },
      { id: 'menu-theme', label: 'Thematic', url: 'thematic', visible: true, order: 5, target: '_self' },
      { id: 'menu-pricing', label: 'Pricing', url: 'pricing', badge: 'PRO', visible: true, order: 6, target: '_self' },
      { id: 'menu-about', label: 'About', url: 'about', visible: true, order: 7, target: '_self' },
    ],
    bottomMenu: [
      { id: 'bmenu-home', label: 'Home', url: 'home', icon: 'Home', visible: true, order: 1, target: '_self' },
      { id: 'bmenu-gen', label: 'Create', url: 'generator', icon: 'Film', visible: true, order: 2, target: '_self' },
      { id: 'bmenu-ads', label: 'Ads', url: 'ads', icon: 'Megaphone', visible: true, order: 3, target: '_self' },
      { id: 'bmenu-dub', label: 'Dub', url: 'dubbing', icon: 'Languages', visible: true, order: 4, target: '_self' },
      { id: 'bmenu-pricing', label: 'Pricing', url: 'pricing', icon: 'Tag', visible: true, order: 5, target: '_self' },
      { id: 'bmenu-profile', label: 'Profile', url: 'profile', icon: 'User', visible: true, order: 6, target: '_self' },
    ],
    footerQuickLinks: [
      { id: 'fq-gen', label: 'AI Video Generator', url: 'generator', visible: true, order: 1, target: '_self' },
      { id: 'fq-ads', label: 'Viral Ads Creator', url: 'ads', visible: true, order: 2, target: '_self' },
      { id: 'fq-dub', label: 'Voice Dubbing Studio', url: 'dubbing', visible: true, order: 3, target: '_self' },
      { id: 'fq-theme', label: 'Thematic Filters', url: 'thematic', visible: true, order: 4, target: '_self' },
      { id: 'fq-pricing', label: 'Subscription Plans', url: 'pricing', visible: true, order: 5, target: '_self' },
    ],
    footerLegalMenu: [
      { id: 'fl-about', label: 'About Studio', url: 'about', visible: true, order: 1, target: '_self' },
      { id: 'fl-services', label: 'Enterprise Services', url: 'services', visible: true, order: 2, target: '_self' },
      { id: 'fl-faq', label: 'Help & FAQ', url: 'faq', visible: true, order: 3, target: '_self' },
      { id: 'fl-contact', label: 'Contact Support', url: 'contact', visible: true, order: 4, target: '_self' },
      { id: 'fl-terms', label: 'Terms of Service', url: 'terms', visible: true, order: 5, target: '_self' },
      { id: 'fl-privacy', label: 'Privacy Policy', url: 'privacy', visible: true, order: 6, target: '_self' },
    ],
  },

  // =====================================
  // HEADER CONFIGURATION
  // =====================================
  header: {
    logoSize: 36,
    showLogoText: true,
    showSubtitle: true,
    subtitleText: 'AI Video & Content Studio',
    sticky: true,
    showSearch: false,
    showThemeToggle: false,
    ctaText: 'Get Pro Access',
    ctaLink: 'pricing',
    ctaAction: 'pricing',
    height: 'h-16',
    backgroundStyle: 'glass',
  },

  // =====================================
  // GLOBAL SEO SETTINGS
  // =====================================
  seo: {
    title: 'AI Master Hub - Next-Gen Generative AI Video & Dubbing Studio',
    metaDesc: 'Generate professional cinema-grade videos, viral social ads, and 40+ language voice dubbing powered by GPT-4o, Stability, and ElevenLabs.',
    keywords: 'AI video generator, text to video, viral ad creator, multilingual voice dubbing, AI thematic grading',
    ogTitle: 'AI Master Hub - Create Cinema-Grade AI Media in Seconds',
    ogDesc: 'Turn ideas into high-converting videos, ads and voiceovers in minutes.',
    ogImage: LOGO_URL,
    canonical: 'https://aimasterhub.com',
    robotsIndex: true,
    robotsFollow: true,
  },

  // =====================================
  // CUSTOM CODE (HTML, CSS, JS)
  // =====================================
  customCode: {
    headerHtml: '',
    footerHtml: '',
    customCss: `/* Custom brand smooth typography enhancements */
.font-display { font-family: 'Outfit', sans-serif; }`,
    customJs: `// Custom user event hooks
console.log('AI Master Hub initialized with CMS & Visual Builder v5.0');`,
    enabled: true,
  },

  // =====================================
  // VERSION HISTORY SNAPSHOTS
  // =====================================
  versions: [
    {
      id: 'v-init-1',
      timestamp: '2026-08-22 10:00 AM',
      label: 'Initial System Release (CMS & Page Builder Active)',
      author: 'Master Admin',
      status: 'published',
      snapshot: {},
    },
  ],

  // =====================================
  // FULL WEB HOSTING & LIVE SYSTEM CONFIG
  // =====================================
  hosting: {
    activeSiteId: 'site-primary',
    serverMetrics: {
      uptimePercentage: 99.98,
      responseTimeMs: 42,
      totalBandwidthMonthlyGB: 500,
      bandwidthUsedGB: 18.4,
      maxStorageGB: 10,
    },
    sites: [
      {
        id: 'site-primary',
        name: 'AI Master Hub (Main Production Site)',
        slug: 'main',
        domain: 'aimasterhub.com',
        customDomain: 'app.aimasterhub.com',
        sslStatus: 'active',
        status: 'published',
        storageUsedBytes: 48500000,
        lastDeployedAt: '2026-08-24 10:45 AM',
        createdAt: '2026-08-15 08:00 AM',
        isPrimary: true,
        description: 'Primary public production portal for AI Video Generator, Dubbing & Ads creator.',
        favicon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=64&h=64&fit=crop&auto=format',
      },
      {
        id: 'site-landing-promo',
        name: 'Creator & Affiliate Promo Portal',
        slug: 'promo-portal',
        domain: 'creators.aimasterhub.com',
        customDomain: 'creators.aimasterhub.com',
        sslStatus: 'active',
        status: 'draft',
        storageUsedBytes: 12200000,
        lastDeployedAt: '2026-08-23 04:12 PM',
        createdAt: '2026-08-20 02:00 PM',
        isPrimary: false,
        description: 'Dedicated marketing & affiliate landing portal.',
      },
    ],
    files: [
      {
        id: 'f-index',
        siteId: 'site-primary',
        name: 'index.html',
        path: '/index.html',
        type: 'file',
        mimeType: 'text/html',
        size: 4230,
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Master Hub - Next-Gen Generative AI Studio</title>
  <link rel="stylesheet" href="/assets/css/main.css">
</head>
<body class="bg-slate-900 text-white font-sans antialiased">
  <div id="root">
    <!-- Live AI Master Hub Single Page Application Mount Point -->
    <header class="header-container"></header>
    <main class="main-content"></main>
    <footer class="footer-container"></footer>
  </div>
  <script src="/assets/js/app.js"></script>
</body>
</html>`,
        updatedAt: '2026-08-24 10:45 AM',
        isSystem: true,
      },
      {
        id: 'f-styles',
        siteId: 'site-primary',
        name: 'main.css',
        path: '/assets/css/main.css',
        type: 'file',
        mimeType: 'text/css',
        size: 8940,
        content: `/* AI Master Hub Global Production Styles */
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

:root {
  --primary-accent: #f97316;
  --primary-glow: rgba(249, 115, 22, 0.35);
  --canvas-bg: #0b0f17;
}

body {
  font-family: 'Plus Jakarta Sans', sans-serif;
  background-color: var(--canvas-bg);
  color: #f8fafc;
  overflow-x: hidden;
}

.font-outfit {
  font-family: 'Outfit', sans-serif;
}

.glass-panel {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}`,
        updatedAt: '2026-08-24 10:42 AM',
        isSystem: true,
      },
      {
        id: 'f-appjs',
        siteId: 'site-primary',
        name: 'app.js',
        path: '/assets/js/app.js',
        type: 'file',
        mimeType: 'application/javascript',
        size: 15400,
        content: `// AI Master Hub Client Application Runtime
console.log('AI Master Hub Production Engine Loaded v6.0');

window.AIMasterHub = {
  version: '6.0.0-PRO',
  initializedAt: new Date().toISOString(),
  checkStatus: () => ({ status: 'healthy', uptime: '99.98%' })
};`,
        updatedAt: '2026-08-24 10:40 AM',
        isSystem: true,
      },
      {
        id: 'f-robots',
        siteId: 'site-primary',
        name: 'robots.txt',
        path: '/robots.txt',
        type: 'file',
        mimeType: 'text/plain',
        size: 180,
        content: `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/private

Sitemap: https://aimasterhub.com/sitemap.xml`,
        updatedAt: '2026-08-24 09:00 AM',
        isSystem: false,
      },
      {
        id: 'f-sitemap',
        siteId: 'site-primary',
        name: 'sitemap.xml',
        path: '/sitemap.xml',
        type: 'file',
        mimeType: 'application/xml',
        size: 1200,
        content: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://aimasterhub.com/</loc><priority>1.0</priority></url>
  <url><loc>https://aimasterhub.com/generator</loc><priority>0.9</priority></url>
  <url><loc>https://aimasterhub.com/ads</loc><priority>0.9</priority></url>
  <url><loc>https://aimasterhub.com/dubbing</loc><priority>0.8</priority></url>
  <url><loc>https://aimasterhub.com/thematic</loc><priority>0.8</priority></url>
  <url><loc>https://aimasterhub.com/pricing</loc><priority>0.9</priority></url>
</urlset>`,
        updatedAt: '2026-08-24 09:00 AM',
        isSystem: false,
      },
      {
        id: 'f-siteconfig',
        siteId: 'site-primary',
        name: 'site.config.json',
        path: '/site.config.json',
        type: 'file',
        mimeType: 'application/json',
        size: 650,
        content: `{
  "siteName": "AI Master Hub",
  "version": "6.0.0",
  "theme": "dark-luxury",
  "cdnEnabled": true,
  "edgeCaching": true,
  "apiGateway": "https://api.aimasterhub.com/v1"
}`,
        updatedAt: '2026-08-24 10:45 AM',
        isSystem: true,
      },
    ],
    deployments: [
      {
        id: 'dep-108',
        siteId: 'site-primary',
        version: 'v6.0.4',
        status: 'success',
        triggeredBy: 'Master Admin',
        message: 'Production Live Sync & High-Performance Asset Optimization',
        timestamp: '2026-08-24 10:45 AM',
        durationSec: 3.4,
        bundleSizeBytes: 48500000,
        logs: [
          '[00:01] 📦 Packaging website project bundle...',
          '[00:02] 🛡️ Validating security rules, HTML tags & assets integrity...',
          '[00:02] ⚡ Minifying CSS stylesheets & compiling JavaScript runtime...',
          '[00:03] 🌐 Syncing artifacts with Edge CDN distribution nodes...',
          '[00:03] 🚀 Zero-Downtime Deployment Successful! Website is LIVE.',
        ],
      },
      {
        id: 'dep-107',
        siteId: 'site-primary',
        version: 'v6.0.3',
        status: 'success',
        triggeredBy: 'System Auto-Deploy',
        message: 'Global Header navigation update & Pricing plans sync',
        timestamp: '2026-08-23 03:20 PM',
        durationSec: 2.8,
        bundleSizeBytes: 47900000,
        logs: [
          '[00:01] 📦 Bundle received...',
          '[00:02] ⚡ Compilation complete.',
          '[00:03] 🚀 Successfully deployed to production cluster.',
        ],
      },
    ],
    backups: [
      {
        id: 'bk-20260824',
        siteId: 'site-primary',
        label: 'Production Release Snapshot (Verified Stable)',
        createdAt: '2026-08-24 09:00 AM',
        sizeBytes: 48200000,
        type: 'auto',
        data: {},
      },
    ],
    dnsRecords: [
      {
        id: 'dns-1',
        type: 'A',
        name: '@',
        value: '34.120.54.21',
        ttl: 3600,
        status: 'verified',
      },
      {
        id: 'dns-2',
        type: 'CNAME',
        name: 'www',
        value: 'cname.aimasterhub.app',
        ttl: 3600,
        status: 'verified',
      },
      {
        id: 'dns-3',
        type: 'CNAME',
        name: 'app',
        value: 'cname.aimasterhub.app',
        ttl: 3600,
        status: 'verified',
      },
      {
        id: 'dns-4',
        type: 'TXT',
        name: '_ai-verification',
        value: 'aimasterhub-site-verification=ai789x42-pro-cloud',
        ttl: 300,
        status: 'verified',
      },
    ],
  },
};

export function loadDatabase(): AppDatabase {
  try {
    const raw = localStorage.getItem(DKEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_DATABASE));
    const parsed = JSON.parse(raw);
    const merged: AppDatabase = { ...DEFAULT_DATABASE, ...parsed };
    
    // Deep merge critical sub-objects
    merged.settings = { ...DEFAULT_DATABASE.settings, ...(parsed.settings || {}) };
    merged.apikeys = { ...DEFAULT_DATABASE.apikeys, ...(parsed.apikeys || {}) };
    merged.features = { ...DEFAULT_DATABASE.features, ...(parsed.features || {}) };
    merged.site = { ...DEFAULT_DATABASE.site, ...(parsed.site || {}) };
    merged.site.hero = { ...DEFAULT_DATABASE.site.hero, ...(parsed.site?.hero || {}) };
    merged.site.pages = { ...DEFAULT_DATABASE.site.pages, ...(parsed.site?.pages || {}) };
    
    if (merged.site.nav && !merged.site.nav.some((n: any) => n.id === 'profile')) {
      merged.site.nav.push({ id: 'profile', icon: 'User', label: 'Profile', on: true });
    }
    
    merged.tools = { ...DEFAULT_DATABASE.tools, ...(parsed.tools || {}) };
    merged.authAd = { ...DEFAULT_DATABASE.authAd, ...(parsed.authAd || {}) };
    merged.footer = {
      ...DEFAULT_DATABASE.footer,
      ...(parsed.footer || {}),
      social: { ...DEFAULT_DATABASE.footer.social, ...(parsed.footer?.social || {}) },
      visibility: { ...DEFAULT_DATABASE.footer.visibility, ...(parsed.footer?.visibility || {}) },
    };
    merged.themeDesign = {
      ...DEFAULT_DATABASE.themeDesign,
      ...(parsed.themeDesign || {}),
    };
    
    if (!Array.isArray(merged.users) || merged.users.length === 0) {
      merged.users = DEFAULT_DATABASE.users;
    } else {
      // Ensure key RBAC accounts exist for testing
      const hasAdmin = merged.users.some(u => u.email === 'admin@aimasterhub.com' || u.role === 'admin' || u.role === 'Super Admin');
      const hasEditor = merged.users.some(u => u.email === 'editor@aimasterhub.com' || u.role === 'editor');
      const hasSubscriber = merged.users.some(u => u.email === 'subscriber@aimasterhub.com' || u.role === 'subscriber');
      
      const newUsers = [...merged.users];
      if (!hasAdmin) {
        const defAdmin = DEFAULT_DATABASE.users.find(u => u.role === 'admin');
        if (defAdmin) newUsers.unshift(defAdmin);
      }
      if (!hasEditor) {
        const defEditor = DEFAULT_DATABASE.users.find(u => u.role === 'editor');
        if (defEditor) newUsers.push(defEditor);
      }
      if (!hasSubscriber) {
        const defSub = DEFAULT_DATABASE.users.find(u => u.role === 'subscriber');
        if (defSub) newUsers.push(defSub);
      }
      merged.users = newUsers;
    }

    // Plans compatibility check
    if (Array.isArray(merged.plans)) {
      merged.plans = merged.plans.map((p) => {
        const defaultMatch = DEFAULT_DATABASE.plans.find((dp) => dp.name.toLowerCase() === (p.name || '').toLowerCase());
        return {
          ...p,
          isFree: p.isFree !== undefined ? p.isFree : (defaultMatch ? defaultMatch.isFree : p.priceM === 0),
          planType: p.planType || (p.isFree || p.priceM === 0 ? 'free' : 'paid'),
          autoApprove: p.autoApprove !== undefined ? p.autoApprove : (p.isFree || p.priceM === 0),
          quota: p.quota !== undefined ? p.quota : (defaultMatch?.quota || (p.name === 'Studio' ? 999999 : p.name === 'Pro' ? 50 : 3)),
        };
      });
    } else {
      merged.plans = DEFAULT_DATABASE.plans;
    }

    // Bank accounts & Payment requests fallback
    if (!Array.isArray(merged.bankAccounts) || merged.bankAccounts.length === 0) {
      merged.bankAccounts = DEFAULT_DATABASE.bankAccounts;
    }
    if (!Array.isArray(merged.paymentRequests)) {
      merged.paymentRequests = DEFAULT_DATABASE.paymentRequests;
    }
    merged.paymentSettings = {
      ...DEFAULT_DATABASE.paymentSettings,
      ...(parsed.paymentSettings || {}),
    };

    // Upgraded CMS fields fallback
    if (!Array.isArray(merged.cmsPages) || merged.cmsPages.length === 0) {
      merged.cmsPages = DEFAULT_DATABASE.cmsPages;
    }
    if (!Array.isArray(merged.media) || merged.media.length === 0) {
      merged.media = DEFAULT_DATABASE.media;
    }
    if (!Array.isArray(merged.blog) || merged.blog.length === 0) {
      merged.blog = DEFAULT_DATABASE.blog;
    }
    if (!Array.isArray(merged.ads) || merged.ads.length === 0) {
      merged.ads = DEFAULT_DATABASE.ads;
    }
    merged.menus = {
      ...DEFAULT_DATABASE.menus,
      ...(parsed.menus || {}),
      headerMenu: (Array.isArray(parsed.menus?.headerMenu) ? parsed.menus.headerMenu : DEFAULT_DATABASE.menus.headerMenu).filter((item: any) => item.url !== 'blog' && item.id !== 'menu-blog'),
      bottomMenu: Array.isArray(parsed.menus?.bottomMenu) ? parsed.menus.bottomMenu : DEFAULT_DATABASE.menus.bottomMenu,
      footerQuickLinks: (Array.isArray(parsed.menus?.footerQuickLinks) ? parsed.menus.footerQuickLinks : DEFAULT_DATABASE.menus.footerQuickLinks).filter((item: any) => item.url !== 'blog' && item.id !== 'fq-blog'),
      footerLegalMenu: Array.isArray(parsed.menus?.footerLegalMenu) ? parsed.menus.footerLegalMenu : DEFAULT_DATABASE.menus.footerLegalMenu,
    };
    merged.header = { ...DEFAULT_DATABASE.header, ...(parsed.header || {}) };
    merged.seo = { ...DEFAULT_DATABASE.seo, ...(parsed.seo || {}) };
    merged.customCode = { ...DEFAULT_DATABASE.customCode, ...(parsed.customCode || {}) };
    if (!Array.isArray(merged.customApiKeys) || merged.customApiKeys.length === 0) {
      merged.customApiKeys = DEFAULT_DATABASE.customApiKeys;
    }
    merged.footer = {
      ...DEFAULT_DATABASE.footer,
      ...(parsed.footer || {}),
      visibility: {
        ...DEFAULT_DATABASE.footer.visibility,
        ...(parsed.footer?.visibility || {}),
      },
      social: {
        ...DEFAULT_DATABASE.footer.social,
        ...(parsed.footer?.social || {}),
      },
    };
    merged.themeDesign = {
      ...DEFAULT_DATABASE.themeDesign,
      ...(parsed.themeDesign || {}),
    };
    if (!Array.isArray(merged.versions) || merged.versions.length === 0) {
      merged.versions = DEFAULT_DATABASE.versions;
    }

    // Merge Web Hosting system config
    if (!merged.hosting || !Array.isArray(merged.hosting.sites) || merged.hosting.sites.length === 0) {
      merged.hosting = DEFAULT_DATABASE.hosting;
    } else {
      merged.hosting = {
        ...DEFAULT_DATABASE.hosting,
        ...parsed.hosting,
        sites: Array.isArray(parsed.hosting?.sites) && parsed.hosting.sites.length > 0 ? parsed.hosting.sites : DEFAULT_DATABASE.hosting!.sites,
        files: Array.isArray(parsed.hosting?.files) && parsed.hosting.files.length > 0 ? parsed.hosting.files : DEFAULT_DATABASE.hosting!.files,
        deployments: Array.isArray(parsed.hosting?.deployments) && parsed.hosting.deployments.length > 0 ? parsed.hosting.deployments : DEFAULT_DATABASE.hosting!.deployments,
        backups: Array.isArray(parsed.hosting?.backups) ? parsed.hosting.backups : DEFAULT_DATABASE.hosting!.backups,
        dnsRecords: Array.isArray(parsed.hosting?.dnsRecords) ? parsed.hosting.dnsRecords : DEFAULT_DATABASE.hosting!.dnsRecords,
        serverMetrics: {
          ...DEFAULT_DATABASE.hosting!.serverMetrics!,
          ...(parsed.hosting?.serverMetrics || {}),
        },
      };
    }

    return merged;
  } catch (e) {
    console.error('Error loading DB, reverting to defaults:', e);
    return JSON.parse(JSON.stringify(DEFAULT_DATABASE));
  }
}

export function saveDatabase(db: AppDatabase) {
  try {
    localStorage.setItem(DKEY, JSON.stringify(db));
  } catch (e) {
    console.error('Error saving DB to localStorage:', e);
  }
}

export function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatNumber(n: number): string {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return String(n);
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function adjustBrightness(hex: string, percent: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;

  const f = (val: number) => Math.max(0, Math.min(255, Math.round((val * (100 + percent)) / 100)));
  r = f(r);
  g = f(g);
  b = f(b);

  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

