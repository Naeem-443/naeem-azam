import React, { useState } from 'react';
import { X, Plus, FileText, Sparkles, Check, Layers, LayoutTemplate } from 'lucide-react';
import { CmsPage, PageSection } from '../../types';

interface CreatePageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePage: (newPage: CmsPage) => void;
  existingPages: CmsPage[];
}

export const CreatePageModal: React.FC<CreatePageModalProps> = ({
  isOpen,
  onClose,
  onCreatePage,
  existingPages,
}) => {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<'blank' | 'landing' | 'services' | 'about' | 'contact'>('landing');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const PAGE_TEMPLATES = [
    {
      id: 'landing',
      name: 'High-Converting Landing Page',
      desc: 'Hero banner, 4-card feature grid, social testimonials, and pricing table.',
      icon: '🚀',
    },
    {
      id: 'services',
      name: 'Services & Capabilities',
      desc: 'Header, 6-card service showcase, statistics counter, and CTA banner.',
      icon: '⚡',
    },
    {
      id: 'about',
      name: 'About Company & Story',
      desc: 'Story heading, core values, team member grid, and certification badge.',
      icon: '🌟',
    },
    {
      id: 'contact',
      name: 'Contact & Support Desk',
      desc: 'Heading with contact details, interactive inquiry form, and FAQ accordion.',
      icon: '📬',
    },
    {
      id: 'blank',
      name: 'Blank Canvas',
      desc: 'Clean empty page ready for you to build from scratch with the section drawer.',
      icon: '📄',
    },
  ];

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    // Auto-generate clean slug
    const autoSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    setSlug(autoSlug);
  };

  const getTemplateSections = (tpl: string, pageTitle: string): PageSection[] => {
    const timeId = Date.now();
    switch (tpl) {
      case 'landing':
        return [
          {
            id: `sec-${timeId}-hero`,
            type: 'hero',
            title: 'Hero Banner',
            visible: true,
            data: {
              badge: 'NEXT-GENERATION SUITE',
              title: pageTitle || 'Build Stunning Websites & Media with AI',
              subtitle: 'Supercharge your digital presence with real-time visual editing, ultra-fast generation, and drag-and-drop flexibility.',
              ctaText: 'Get Started Now',
              ctaLink: 'pricing',
              showStats: true,
            },
            styles: { paddingY: 'py-16', textAlign: 'text-center' },
          },
          {
            id: `sec-${timeId}-feat`,
            type: 'features',
            title: 'Core Features',
            visible: true,
            data: {
              items: [
                { icon: 'Zap', title: 'Real-Time Live Editing', desc: 'Click any text or image on the frontend to edit instantly.' },
                { icon: 'Layers', title: '12+ Section Presets', desc: 'Drag and drop pre-designed modular blocks with zero coding required.' },
                { icon: 'Shield', title: 'Role-Based Control', desc: 'Admin, Editor, and Subscriber access boundaries.' },
                { icon: 'Sparkles', title: 'Universal Persistence', desc: 'Real-time database sync keeps all changes permanently saved.' },
              ],
            },
            styles: { paddingY: 'py-12', textAlign: 'text-center' },
          },
          {
            id: `sec-${timeId}-cta`,
            type: 'cta',
            title: 'Call to Action',
            visible: true,
            data: {
              badge: 'START TODAY',
              title: 'Ready to Experience Next-Level Web Creation?',
              subtitle: 'Join over 50,000 creators and teams building with AI Master Hub.',
              buttonText: 'View All Pricing Plans',
              buttonLink: 'pricing',
            },
            styles: { paddingY: 'py-12', textAlign: 'text-center' },
          },
        ];
      case 'services':
        return [
          {
            id: `sec-${timeId}-head`,
            type: 'heading',
            title: 'Services Header',
            visible: true,
            data: {
              badge: 'OUR CAPABILITIES',
              heading: pageTitle || 'Explore Our Creative Services',
              subheading: 'From high-speed generative video production to AI dubbing in 40+ languages.',
            },
            styles: { paddingY: 'py-10', textAlign: 'text-center' },
          },
          {
            id: `sec-${timeId}-grid`,
            type: 'card-grid',
            title: 'Service Offerings',
            visible: true,
            data: {
              columns: 3,
              cards: [
                { icon: 'Film', color: 'o', t: 'AI Video Synthesis', d: 'Cinema-quality 4K scene rendering from plain text prompts.', page: 'generator' },
                { icon: 'Megaphone', color: 'g', t: 'Viral Video Ads', d: 'Automated conversion scripts & high-energy product showcases.', page: 'ads' },
                { icon: 'Languages', color: 'r', t: 'Multilingual Dubbing', d: 'Natural lip-sync neural dubbing in 40+ languages.', page: 'dubbing' },
              ],
            },
            styles: { paddingY: 'py-8' },
          },
        ];
      case 'about':
        return [
          {
            id: `sec-${timeId}-head`,
            type: 'heading',
            title: 'About Heading',
            visible: true,
            data: {
              badge: 'WHO WE ARE',
              heading: pageTitle || 'Our Mission & Journey',
              subheading: 'Empowering global creators with state-of-the-art AI technology and intuitive visual tools.',
            },
            styles: { paddingY: 'py-10', textAlign: 'text-center' },
          },
          {
            id: `sec-${timeId}-text`,
            type: 'text',
            title: 'Company Story',
            visible: true,
            data: {
              content: 'AI Master Hub was founded with a singular mission: to make studio-quality video creation, voice translation, and high-converting marketing accessible to everyone. Our team combines neural network researchers, creative directors, and UX designers to build the future of digital storytelling.',
            },
            styles: { paddingY: 'py-6', maxWidth: 'max-w-4xl' },
          },
        ];
      case 'contact':
        return [
          {
            id: `sec-${timeId}-head`,
            type: 'heading',
            title: 'Contact Header',
            visible: true,
            data: {
              badge: 'GET IN TOUCH',
              heading: pageTitle || 'Let’s Build Something Amazing Together',
              subheading: 'Have questions, feedback, or need enterprise support? Our team is here 24/7.',
            },
            styles: { paddingY: 'py-10', textAlign: 'text-center' },
          },
          {
            id: `sec-${timeId}-form`,
            type: 'contact-form',
            title: 'Inquiry Form',
            visible: true,
            data: {
              buttonText: 'Send Message',
              successMsg: 'Thank you! Your message has been received. Our team will get back to you shortly.',
            },
            styles: { paddingY: 'py-8', maxWidth: 'max-w-3xl' },
          },
        ];
      case 'blank':
      default:
        return [
          {
            id: `sec-${timeId}-head`,
            type: 'heading',
            title: 'Page Header',
            visible: true,
            data: {
              badge: 'NEW CUSTOM PAGE',
              heading: pageTitle || 'Welcome to Your New Page',
              subheading: 'Open the section drawer from the top toolbar to add pre-built blocks and customize this page.',
            },
            styles: { paddingY: 'py-12', textAlign: 'text-center' },
          },
        ];
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanTitle = title.trim();
    const cleanSlug = slug.trim().toLowerCase();

    if (!cleanTitle) {
      setError('Please provide a page title');
      return;
    }
    if (!cleanSlug) {
      setError('Please provide a URL slug');
      return;
    }

    if (existingPages.some((p) => p.slug === cleanSlug)) {
      setError(`A page with slug "/${cleanSlug}" already exists! Choose another slug.`);
      return;
    }

    const newPage: CmsPage = {
      id: `page-${cleanSlug}-${Date.now()}`,
      title: cleanTitle,
      slug: cleanSlug,
      description: description.trim() || `Custom page for ${cleanTitle}`,
      status: 'published',
      visibility: 'public',
      isSystem: false,
      author: 'Live Editor',
      updatedAt: new Date().toISOString().slice(0, 10),
      publishedAt: new Date().toISOString().slice(0, 10),
      seo: {
        title: `${cleanTitle} - AI Master Hub`,
        metaDesc: description.trim() || cleanTitle,
        robotsIndex: true,
        robotsFollow: true,
      },
      sections: getTemplateSections(selectedTemplate, cleanTitle),
    };

    onCreatePage(newPage);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden text-slate-900 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
              <LayoutTemplate className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">Create New Dynamic Page</h3>
              <p className="text-xs text-slate-500">Pick a starting template, define URL slug, and launch live.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleCreate} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Page Title</label>
            <input
              type="text"
              value={title}
              onChange={handleTitleChange}
              placeholder="e.g. Case Studies, Enterprise Solutions, Partnership"
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-800 text-xs outline-none font-semibold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">URL Path / Slug</label>
            <div className="flex items-center rounded-xl border border-slate-300 overflow-hidden focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/20">
              <span className="px-3 bg-slate-100 text-slate-500 text-xs font-mono border-r border-slate-300 py-2.5">
                aimasterhub.com/
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="case-studies"
                className="w-full p-2.5 text-slate-800 text-xs outline-none font-mono"
                required
              />
            </div>
          </div>

          {/* Template Choice */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Choose Starter Template</label>
            <div className="space-y-2">
              {PAGE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplate(tpl.id as any)}
                  className={`w-full p-3 rounded-2xl border text-left transition flex items-center gap-3 ${
                    selectedTemplate === tpl.id
                      ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <span className="text-2xl">{tpl.icon}</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-slate-900">{tpl.name}</h4>
                    <p className="text-[11px] text-slate-500 truncate">{tpl.desc}</p>
                  </div>
                  {selectedTemplate === tpl.id && (
                    <div className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center flex-shrink-0 text-xs font-bold">
                      ✓
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">SEO Description (Optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary for search engines and social cards"
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-orange-500 text-slate-800 text-xs outline-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-xs transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-2.5 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-500/25 flex items-center gap-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create & Open Page</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
