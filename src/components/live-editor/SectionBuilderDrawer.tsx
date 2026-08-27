import React, { useState } from 'react';
import { 
  X, Plus, Sparkles, Film, Megaphone, Languages, Palette, 
  HelpCircle, MessageSquare, CreditCard, LayoutGrid, Image, 
  Mail, Users, BarChart3, Video, Type, CheckCircle2, ChevronRight, Layers
} from 'lucide-react';
import { PageSection, PageSectionType } from '../../types';

interface SectionBuilderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSection: (section: PageSection, insertIndex?: number) => void;
  insertPositionText?: string;
  insertIndex?: number;
}

export const SectionBuilderDrawer: React.FC<SectionBuilderDrawerProps> = ({
  isOpen,
  onClose,
  onAddSection,
  insertPositionText = 'Bottom of page',
  insertIndex,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  if (!isOpen) return null;

  const SECTION_PRESETS: Array<{
    type: PageSectionType;
    category: 'hero' | 'content' | 'features' | 'cta' | 'social';
    title: string;
    description: string;
    icon: any;
    badge?: string;
    defaultData: Record<string, any>;
    defaultStyles?: Record<string, any>;
  }> = [
    {
      type: 'custom-ad-box',
      category: 'content',
      title: '📢 Custom Ad Box & Affiliate Banner (سائز لیمٹ اور لنک کے ساتھ ایڈ باکس)',
      description: 'Create a custom sized advertisement box or promotional banner with custom size limit, image, destination link, badge, and CTA.',
      icon: Megaphone,
      badge: 'Monetization',
      defaultData: {
        badge: 'SPONSORED ADVERTISEMENT',
        title: 'Special Partner Deal - 50% Off Lifetime Access',
        description: 'Explore exclusive high-performance cloud tools and enterprise AI solutions.',
        imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
        targetUrl: 'https://aimasterhub.com/partner-special',
        buttonText: 'Claim Offer Now',
        sizeLimit: 'medium', // 'small' (300x250), 'medium' (728x90), 'large' (970x250), 'mobile' (320x100), 'halfpage' (300x600), 'full' (fluid 100%)
        customWidth: '100%',
        customHeight: 'auto',
        openNewTab: true,
      },
      defaultStyles: { paddingY: 'py-6', textAlign: 'text-center', maxWidth: 'max-w-4xl' },
    },
    {
      type: 'page-box',
      category: 'features',
      title: '📦 Sub-Page Navigation Boxes & Cards (ڈبے اور سب پیجز گرڈ)',
      description: 'Display interactive cards/boxes linking to sub-pages or custom URLs with custom columns and icons.',
      icon: LayoutGrid,
      badge: 'Page Boxes',
      defaultData: {
        heading: 'Explore Creative Studios & Sub-Pages',
        subheading: 'Choose a tool suite or custom page to begin creating immediately.',
        columns: 3,
        boxes: [
          { title: '🎬 AI Video Generator', desc: 'Create 4K cinematic scenes from prompts', link: 'generator', color: '#ea580c', icon: 'Film' },
          { title: '📢 Ads Creator Studio', desc: 'Generate high-converting video ad hooks', link: 'ads', color: '#9333ea', icon: 'Megaphone' },
          { title: '🎙️ AI Voice Dubbing', desc: 'Translate & dub videos in 40+ languages', link: 'dubbing', color: '#2563eb', icon: 'Languages' },
          { title: '🎨 Thematic Color Grade', desc: 'Hollywood LUTs & film presets', link: 'thematic', color: '#059669', icon: 'Palette' },
          { title: '💎 Pro Membership', desc: 'Unlock unlimited rendering quotas', link: 'pricing', color: '#f59e0b', icon: 'CreditCard' },
          { title: '📰 Official Blog & Guides', desc: 'Tutorials & masterclass articles', link: 'blog', color: '#6366f1', icon: 'Sparkles' },
        ],
      },
      defaultStyles: { paddingY: 'py-10', textAlign: 'text-center' },
    },
    {
      type: 'hero',
      category: 'hero',
      title: '🌟 Hero Banner (AI Studio)',
      description: 'High-impact headline with gradient accent, subtitle, CTA button and live metrics.',
      icon: Sparkles,
      badge: 'Popular',
      defaultData: {
        badge: 'LEARN • CREATE • GROW',
        title: 'Create Cinema-Grade AI Videos in Minutes',
        subtitle: 'Generate professional scenes, viral ad scripts, neural voice dubbing and Hollywood color grades from plain text prompts.',
        ctaText: 'Explore Pro Tools',
        ctaLink: 'generator',
        showStats: true,
      },
      defaultStyles: { paddingY: 'py-16', textAlign: 'text-center' },
    },
    {
      type: 'features',
      category: 'features',
      title: '⚡ 4-Card Bento Grid',
      description: 'Bento box style grid highlighting core system capabilities with custom icon badges.',
      icon: LayoutGrid,
      badge: 'Interactive',
      defaultData: {
        badge: 'WHY CREATORS LOVE US',
        heading: 'Built for High-Speed Visual Storytelling',
        items: [
          { icon: 'Zap', title: 'Ultra-Fast GPU Renders', desc: '4K keyframe scenes synthesized in under 60 seconds with dedicated clusters.' },
          { icon: 'Languages', title: '40+ Neural Voices', desc: 'Natural lip-sync translations with emotion-aware voice pitch control.' },
          { icon: 'Shield', title: 'Commercial License', desc: 'Every output includes 100% royalty-free commercial distribution rights.' },
          { icon: 'Sparkles', title: 'State-of-the-Art Models', desc: 'Access GPT-4o, Runway ML Gen-3, Stability SDXL and ElevenLabs.' },
        ],
      },
      defaultStyles: { paddingY: 'py-12', textAlign: 'text-center' },
    },
    {
      type: 'testimonials',
      category: 'social',
      title: '💬 Client Testimonials & Reviews',
      description: '3-column social proof cards with star ratings, quotes, author avatars and company tags.',
      icon: MessageSquare,
      badge: 'Social Proof',
      defaultData: {
        badge: 'TESTIMONIALS',
        heading: 'Trusted by 50,000+ Creators Worldwide',
        items: [
          {
            quote: 'AI Master Hub reduced our video editing cycle from 3 days to 45 minutes. The ads creator quadrupled our client conversion rates.',
            author: 'Farhan Azam',
            role: 'Lead Creative Director, MediaPulse Studio',
            rating: 5,
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          },
          {
            quote: 'The multilingual voice dubbing tool is the most natural AI voiceover pipeline we have ever tested. Flawless Spanish and Hindi dubbing.',
            author: 'Sarah Jenkins',
            role: 'Head of Global Content, StreamWave',
            rating: 5,
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
          },
          {
            quote: 'The thematic color grading presets bring raw clips to Hollywood cinema level with a single click. Unbelievable fidelity!',
            author: 'Marcus Vance',
            role: 'Independent Filmmaker & YouTuber',
            rating: 5,
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
          },
        ],
      },
      defaultStyles: { paddingY: 'py-12', textAlign: 'text-center' },
    },
    {
      type: 'pricing',
      category: 'features',
      title: '💳 Subscription Pricing Table',
      description: 'Clear pricing tiers with monthly/yearly rates, feature checklists, and upgrade buttons.',
      icon: CreditCard,
      badge: 'High Conversion',
      defaultData: {
        badge: 'TRANSPARENT PRICING',
        heading: 'Simple Plans for Every Creator & Studio',
        subheading: 'No hidden fees. Instant access to high-performance GPU clusters and cloud tools.',
      },
      defaultStyles: { paddingY: 'py-12', textAlign: 'text-center' },
    },
    {
      type: 'faq',
      category: 'content',
      title: '❓ FAQ Accordion List',
      description: 'Collapsible questions and answers with smooth accordion animation.',
      icon: HelpCircle,
      defaultData: {
        badge: 'NEED HELP?',
        heading: 'Frequently Asked Questions',
        subheading: 'Find answers about quotas, video exports, API keys, and commercial rights.',
        faqs: [
          { q: 'How many AI videos can I generate per day?', a: 'Free accounts receive 3 generations daily. Pro members get 50 high-definition generations, and Studio accounts have unlimited cloud rendering.' },
          { q: 'Do I own commercial rights to created videos?', a: 'Yes! 100% of all generated videos, scripts, audio dubs, and images are fully licensed for commercial use on YouTube, TikTok, client ads, and broadcasts.' },
          { q: 'Can I export in 4K resolution?', a: 'Yes! Pro and Studio members can export in 720p, 1080p Full HD, and 4K Ultra HD in both 16:9 Landscape and 9:16 Vertical formats.' },
        ],
      },
      defaultStyles: { paddingY: 'py-12', textAlign: 'text-center' },
    },
    {
      type: 'contact-form',
      category: 'content',
      title: '📬 Interactive Contact Desk',
      description: 'Clean user inquiry form with name, email, subject, and message inputs.',
      icon: Mail,
      defaultData: {
        badge: 'CONTACT OUR TEAM',
        heading: 'Get in Touch with Studio Specialists',
        subheading: 'We are available 24/7 for custom enterprise AI pipelines, partnerships, and technical inquiries.',
        buttonText: 'Send Inquiry Now',
      },
      defaultStyles: { paddingY: 'py-10', textAlign: 'text-center' },
    },
    {
      type: 'cta',
      category: 'cta',
      title: '🎯 High-Impact CTA Banner',
      description: 'Vibrant gradient banner with strong call-to-action headline and dual action buttons.',
      icon: Sparkles,
      badge: 'Recommended',
      defaultData: {
        badge: 'READY TO START?',
        title: 'Supercharge Your Creative Production with AI Master Hub',
        subtitle: 'Join over 50,000 creators transforming text into cinema-grade media today.',
        buttonText: 'Get Started with Free Account',
        buttonLink: 'pricing',
        secondaryText: 'Explore AI Tools',
        secondaryLink: 'generator',
      },
      defaultStyles: { paddingY: 'py-12', textAlign: 'text-center' },
    },
    {
      type: 'gallery',
      category: 'content',
      title: '🖼️ Visual Media Showcase Gallery',
      description: 'Curated photo and video portfolio grid with interactive image cards.',
      icon: Image,
      defaultData: {
        badge: 'PORTFOLIO & SHOWCASE',
        heading: 'Recent Cinema-Grade Generations',
        images: [
          { url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80', title: 'Cyberpunk Tokyo Rain' },
          { url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&auto=format&fit=crop&q=80', title: 'Studio Production Suite' },
          { url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80', title: 'Neon Digital Horizon' },
        ],
      },
      defaultStyles: { paddingY: 'py-12', textAlign: 'text-center' },
    },
    {
      type: 'stats',
      category: 'features',
      title: '📊 Milestone Numbers & Stats',
      description: '4-column numeric stats grid displaying community scale and uptime metrics.',
      icon: BarChart3,
      defaultData: {
        items: [
          { value: '50K+', label: 'Active Creators', desc: 'Worldwide storytelling community' },
          { value: '2.4M+', label: 'Videos Synthesized', desc: 'Over 85,000 hours rendered' },
          { value: '99.98%', label: 'Cloud GPU Uptime', desc: 'Zero-downtime render nodes' },
          { value: '4.9 / 5', label: 'Average Rating', desc: 'Based on 8,200+ creator reviews' },
        ],
      },
      defaultStyles: { paddingY: 'py-10', textAlign: 'text-center' },
    },
    {
      type: 'team',
      category: 'social',
      title: '👥 Team & Authors Grid',
      description: 'Team member cards with portrait photos, job titles, and social handles.',
      icon: Users,
      defaultData: {
        badge: 'OUR TEAM',
        heading: 'Meet the AI Master Hub Creators & Engineers',
        members: [
          { name: 'Naeem Azam', role: 'Founder & Chief Architect', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80' },
          { name: 'Elena Vance', role: 'Lead AI Video Researcher', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80' },
          { name: 'Marcus Chen', role: 'Neural Audio & Dubbing Director', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80' },
        ],
      },
      defaultStyles: { paddingY: 'py-12', textAlign: 'text-center' },
    },
    {
      type: 'text',
      category: 'content',
      title: '📝 Formatted Rich Article / Story',
      description: 'Clean readable text block with heading, lead paragraph and callout note.',
      icon: Type,
      defaultData: {
        title: 'Our Architectural Vision for Generative Media',
        content: 'Generative AI represents a fundamental paradigm shift in digital storytelling. By eliminating technical bottlenecks in keyframe rendering, acoustic voiceover translation, and cinematic color correction, we empower creators everywhere to focus purely on imagination and story craft.',
      },
      defaultStyles: { paddingY: 'py-8', maxWidth: 'max-w-4xl' },
    },
    {
      type: 'video',
      category: 'content',
      title: '🎬 Video Player Showcase',
      description: 'Embedded media video player with custom thumbnail and play preview overlay.',
      icon: Video,
      defaultData: {
        badge: 'FEATURED SHOWCASE',
        title: 'Watch AI Master Hub in Action',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-robotic-arm-working-41619-large.mp4',
        posterUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      },
      defaultStyles: { paddingY: 'py-10', textAlign: 'text-center' },
    },
  ];

  const filteredPresets = SECTION_PRESETS.filter((preset) => {
    const matchesCat = activeCategory === 'all' || preset.category === activeCategory;
    const matchesQuery = 
      preset.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      preset.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleSelectPreset = (preset: typeof SECTION_PRESETS[0]) => {
    const newSection: PageSection = {
      id: `sec-${Date.now()}-${preset.type}`,
      type: preset.type,
      title: preset.title.replace(/^[^\w]+/, ''), // Clean emoji prefix
      visible: true,
      data: JSON.parse(JSON.stringify(preset.defaultData)),
      styles: preset.defaultStyles || { paddingY: 'py-10', textAlign: 'text-center' },
    };

    onAddSection(newSection, insertIndex);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fadeIn">
      {/* Drawer Panel */}
      <div 
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden text-slate-900 animate-slideLeft"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">Section Catalog & Builder</h3>
              <p className="text-[11px] text-slate-500">Insert destination: <strong className="text-orange-600">{insertPositionText}</strong></p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Category Pills */}
        <div className="p-4 border-b border-slate-100 bg-white space-y-2.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sections (Hero, FAQ, Bento, Pricing)..."
            className="w-full p-2.5 rounded-xl bg-slate-100 border border-slate-200 focus:border-orange-500 focus:bg-white text-xs text-slate-800 outline-none transition"
          />

          <div className="flex gap-1.5 overflow-x-auto pb-1 text-[11px] font-bold">
            {[
              { id: 'all', label: 'All (12)' },
              { id: 'hero', label: '🌟 Hero' },
              { id: 'features', label: '⚡ Features' },
              { id: 'social', label: '💬 Social Proof' },
              { id: 'content', label: '📝 Content & Media' },
              { id: 'cta', label: '🎯 CTA Banners' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`py-1 px-3 rounded-lg whitespace-nowrap transition ${
                  activeCategory === cat.id
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Catalog List */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {filteredPresets.map((preset, index) => {
            const Icon = preset.icon;
            return (
              <div
                key={index}
                className="p-4 rounded-2xl border border-slate-200 hover:border-orange-400 hover:shadow-md bg-white transition-all group relative flex flex-col justify-between space-y-2"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600 group-hover:bg-orange-500 group-hover:text-white transition-colors flex-shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs text-slate-900 group-hover:text-orange-600 transition truncate">
                        {preset.title}
                      </h4>
                      {preset.badge && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-orange-100 text-orange-700 font-bold">
                          {preset.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                      {preset.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                  <span className="text-slate-400 font-mono text-[10px] uppercase">
                    Type: {preset.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className="py-1 px-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center gap-1 shadow-xs transition hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Insert Section</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="p-3.5 border-t border-slate-100 bg-slate-50 text-center">
          <p className="text-[11px] text-slate-500">
            Clicking <strong>Insert Section</strong> adds the pre-built block directly to your live page.
          </p>
        </div>
      </div>
    </div>
  );
};
