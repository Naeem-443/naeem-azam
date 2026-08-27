import React, { useState } from 'react';
import { 
  Sparkles, Star, Check, ChevronDown, ChevronUp, Mail, Send, 
  ArrowRight, Play, Image as ImageIcon, Edit2, Link as LinkIcon, 
  Plus, Video, Users, CheckCircle2, Shield, Flame,
  Megaphone, Maximize2, ExternalLink, Settings2, LayoutGrid, Eye, Trash2
} from 'lucide-react';
import { AppDatabase, CmsPage, PageSection, PageSectionType, Plan } from '../../types';
import { LiveSectionWrapper } from './LiveSectionWrapper';
import { InlineTextEditor } from './InlineTextEditor';
import { ImagePickerModal } from './ImagePickerModal';
import { LinkEditorModal } from './LinkEditorModal';
import { SectionSettingsModal } from './SectionSettingsModal';
import { DynamicIcon } from '../DynamicIcon';

interface LiveEditablePageProps {
  page: CmsPage;
  db: AppDatabase;
  isEditMode: boolean;
  onUpdateSections: (newSections: PageSection[]) => void;
  onOpenSectionDrawer: (insertIndex?: number) => void;
  onNavigate: (pageSlug: string) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const LiveEditablePage: React.FC<LiveEditablePageProps> = ({
  page,
  db,
  isEditMode,
  onUpdateSections,
  onOpenSectionDrawer,
  onNavigate,
  showToast,
}) => {
  const sections = page.sections || [];

  // Editing state for inline text, images, links, and section styles
  const [textEditState, setTextEditState] = useState<{
    isOpen: boolean;
    sectionId: string;
    fieldPath: string;
    initialText: string;
    title: string;
    multiline?: boolean;
  }>({
    isOpen: false,
    sectionId: '',
    fieldPath: '',
    initialText: '',
    title: '',
  });

  const [imageEditState, setImageEditState] = useState<{
    isOpen: boolean;
    sectionId: string;
    fieldPath: string;
    currentUrl: string;
    title: string;
  }>({
    isOpen: false,
    sectionId: '',
    fieldPath: '',
    currentUrl: '',
    title: '',
  });

  const [linkEditState, setLinkEditState] = useState<{
    isOpen: boolean;
    sectionId: string;
    labelPath: string;
    urlPath: string;
    initialText: string;
    initialUrl: string;
    initialStyle?: string;
  }>({
    isOpen: false,
    sectionId: '',
    labelPath: '',
    urlPath: '',
    initialText: '',
    initialUrl: '',
  });

  const [settingsModalSection, setSettingsModalSection] = useState<PageSection | null>(null);

  // FAQ Accordion Open States
  const [openFaqIndex, setOpenFaqIndex] = useState<Record<string, number | null>>({});

  // Contact Form Inputs
  const [contactInputs, setContactInputs] = useState<Record<string, { name: string; email: string; message: string; submitted: boolean }>>({});

  // Helper to deep update a section property
  const updateSectionField = (sectionId: string, path: string, value: any) => {
    const updated = sections.map((sec) => {
      if (sec.id !== sectionId) return sec;
      const cloneData = { ...sec.data };
      
      const keys = path.split('.');
      let current: any = cloneData;
      for (let i = 0; i < keys.length - 1; i++) {
        const k = keys[i];
        if (!current[k]) current[k] = {};
        current = current[k];
      }
      current[keys[keys.length - 1]] = value;

      return { ...sec, data: cloneData };
    });

    onUpdateSections(updated);
    showToast('Changes saved live to page!', 's');
  };

  // Section Reordering and Manipulation Handlers
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const reordered = [...sections];
    const temp = reordered[index - 1];
    reordered[index - 1] = reordered[index];
    reordered[index] = temp;
    onUpdateSections(reordered);
    showToast('Section moved up', 's');
  };

  const handleMoveDown = (index: number) => {
    if (index === sections.length - 1) return;
    const reordered = [...sections];
    const temp = reordered[index + 1];
    reordered[index + 1] = reordered[index];
    reordered[index] = temp;
    onUpdateSections(reordered);
    showToast('Section moved down', 's');
  };

  const handleDuplicate = (index: number) => {
    const target = sections[index];
    const duplicated: PageSection = {
      ...target,
      id: `sec-${Date.now()}-${target.type}`,
      title: `${target.title} (Copy)`,
      data: JSON.parse(JSON.stringify(target.data)),
      styles: target.styles ? JSON.parse(JSON.stringify(target.styles)) : undefined,
    };
    const newSections = [...sections];
    newSections.splice(index + 1, 0, duplicated);
    onUpdateSections(newSections);
    showToast('Section duplicated', 's');
  };

  const handleDeleteSection = (index: number) => {
    if (confirm(`Delete section "${sections[index].title}"?`)) {
      const newSections = sections.filter((_, i) => i !== index);
      onUpdateSections(newSections);
      showToast('Section removed', 'i');
    }
  };

  const handleSaveSectionStyles = (styles: Record<string, any>) => {
    if (!settingsModalSection) return;
    const updated = sections.map((sec) =>
      sec.id === settingsModalSection.id ? { ...sec, styles } : sec
    );
    onUpdateSections(updated);
    showToast('Section styling applied', 's');
  };

  // Click-to-edit triggers
  const triggerTextEdit = (sectionId: string, path: string, currentText: string, title: string, multiline = false) => {
    if (!isEditMode) return;
    setTextEditState({
      isOpen: true,
      sectionId,
      fieldPath: path,
      initialText: currentText || '',
      title,
      multiline,
    });
  };

  const triggerImageEdit = (sectionId: string, path: string, currentUrl: string, title: string) => {
    if (!isEditMode) return;
    setImageEditState({
      isOpen: true,
      sectionId,
      fieldPath: path,
      currentUrl: currentUrl || '',
      title,
    });
  };

  const triggerLinkEdit = (sectionId: string, labelPath: string, urlPath: string, initialText: string, initialUrl: string) => {
    if (!isEditMode) {
      if (initialUrl) onNavigate(initialUrl);
      return;
    }
    setLinkEditState({
      isOpen: true,
      sectionId,
      labelPath,
      urlPath,
      initialText,
      initialUrl,
    });
  };

  // Render individual section blocks
  const renderSectionContent = (section: PageSection, index: number) => {
    const data = section.data || {};
    const styles = section.styles || {};
    const textAlign = styles.textAlign || 'text-center';

    switch (section.type) {
      case 'hero': {
        const badge = data.badge || 'LEARN • CREATE • GROW';
        const title = data.title || 'Create Stunning AI Videos in Minutes';
        const subtitle = data.subtitle || 'Generate professional videos, viral ads, multilingual dubbing, and thematic cinematics from plain text prompts.';
        const ctaText = data.ctaText || 'Get Started with Free Account';
        const ctaLink = data.ctaLink || 'pricing';
        const showStats = data.showStats !== false;

        return (
          <div className={`space-y-6 ${textAlign}`}>
            {/* Badge */}
            <div>
              <span
                onClick={() => triggerTextEdit(section.id, 'badge', badge, 'Edit Hero Badge')}
                className={`inline-flex items-center gap-1.5 py-1 px-3.5 rounded-full bg-orange-500/10 text-orange-600 border border-orange-500/20 text-xs font-bold tracking-wider uppercase transition ${
                  isEditMode ? 'cursor-pointer hover:bg-orange-500/20 hover:scale-105 ring-1 ring-orange-400' : ''
                }`}
                title={isEditMode ? 'Click to edit badge' : undefined}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{badge}</span>
                {isEditMode && <Edit2 className="w-2.5 h-2.5 opacity-60 ml-1" />}
              </span>
            </div>

            {/* Main Title */}
            <h1
              onClick={() => triggerTextEdit(section.id, 'title', title, 'Edit Hero Headline', true)}
              className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight font-['Outfit'] leading-tight max-w-4xl mx-auto transition ${
                isEditMode ? 'cursor-pointer hover:text-orange-600 hover:outline-dashed hover:outline-2 hover:outline-orange-400 p-2 rounded-xl' : ''
              }`}
              title={isEditMode ? 'Click to edit headline' : undefined}
            >
              {title}
            </h1>

            {/* Subtitle */}
            <p
              onClick={() => triggerTextEdit(section.id, 'subtitle', subtitle, 'Edit Hero Subtitle', true)}
              className={`text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed transition ${
                isEditMode ? 'cursor-pointer hover:text-orange-600 hover:outline-dashed hover:outline-2 hover:outline-orange-400 p-2 rounded-xl' : ''
              }`}
              title={isEditMode ? 'Click to edit subtitle' : undefined}
            >
              {subtitle}
            </p>

            {/* CTA Button */}
            <div className="pt-2 flex items-center justify-center gap-4 flex-wrap">
              <button
                type="button"
                onClick={() => triggerLinkEdit(section.id, 'ctaText', 'ctaLink', ctaText, ctaLink)}
                className={`py-3.5 px-8 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-sm shadow-xl shadow-orange-500/25 hover:shadow-orange-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2 cursor-pointer ${
                  isEditMode ? 'ring-2 ring-orange-400 ring-offset-2' : ''
                }`}
                title={isEditMode ? 'Click to configure button & link' : undefined}
              >
                <span>{ctaText}</span>
                <ArrowRight className="w-4 h-4" />
                {isEditMode && <Edit2 className="w-3 h-3 ml-1 opacity-70" />}
              </button>
            </div>

            {/* Live Stats */}
            {showStats && (
              <div className="pt-8 border-t border-slate-200/80 grid grid-cols-3 max-w-lg mx-auto gap-4">
                {[
                  { v: '50K+', l: 'Creators' },
                  { v: '2.4M+', l: 'Videos' },
                  { v: '4.9/5', l: 'Rating' },
                ].map((st, i) => (
                  <div key={i} className="text-center">
                    <p className="text-2xl sm:text-3xl font-black text-slate-900 font-['Outfit']">{st.v}</p>
                    <p className="text-xs text-slate-500 font-semibold">{st.l}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'features': {
        const badge = data.badge || 'FEATURES & BENTO GRID';
        const heading = data.heading || 'Engineered for Real Studio Performance';
        const items = Array.isArray(data.items) ? data.items : [];

        return (
          <div className="space-y-8">
            <div className={textAlign}>
              <span
                onClick={() => triggerTextEdit(section.id, 'badge', badge, 'Edit Features Badge')}
                className={`inline-flex items-center gap-1.5 py-1 px-3 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider ${
                  isEditMode ? 'cursor-pointer hover:bg-emerald-500/20' : ''
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{badge}</span>
              </span>
              <h2
                onClick={() => triggerTextEdit(section.id, 'heading', heading, 'Edit Features Heading')}
                className={`text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 font-['Outfit'] mt-2 ${
                  isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                }`}
              >
                {heading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {items.map((item: any, i: number) => (
                <div
                  key={i}
                  className="p-6 rounded-3xl bg-white/90 border border-slate-200/90 shadow-sm hover:shadow-md transition-all space-y-3"
                >
                  <div className="p-3 rounded-2xl bg-orange-50 text-orange-600 w-fit">
                    <DynamicIcon name={item.icon || 'Sparkles'} className="w-6 h-6" />
                  </div>
                  <h3
                    onClick={() => triggerTextEdit(section.id, `items.${i}.title`, item.title, 'Edit Feature Title')}
                    className={`font-bold text-base text-slate-900 ${isEditMode ? 'cursor-pointer hover:text-orange-600' : ''}`}
                  >
                    {item.title}
                  </h3>
                  <p
                    onClick={() => triggerTextEdit(section.id, `items.${i}.desc`, item.desc, 'Edit Feature Description', true)}
                    className={`text-xs text-slate-600 leading-relaxed ${isEditMode ? 'cursor-pointer hover:text-orange-600' : ''}`}
                  >
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'card-grid': {
        const cards = Array.isArray(data.cards) ? data.cards : [];
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card: any, i: number) => (
              <div
                key={i}
                onClick={() => {
                  if (!isEditMode && card.page) onNavigate(card.page);
                }}
                className={`p-6 rounded-3xl bg-white/90 border border-slate-200 shadow-sm hover:shadow-lg transition-all space-y-3 ${
                  !isEditMode ? 'cursor-pointer hover:-translate-y-1' : ''
                }`}
              >
                <div className="p-3 rounded-2xl bg-orange-100 text-orange-600 w-fit">
                  <DynamicIcon name={card.icon || 'Film'} className="w-6 h-6" />
                </div>
                <h4
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerTextEdit(section.id, `cards.${i}.t`, card.t, 'Edit Card Title');
                  }}
                  className={`font-bold text-base text-slate-900 ${isEditMode ? 'cursor-pointer hover:text-orange-600' : ''}`}
                >
                  {card.t}
                </h4>
                <p
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerTextEdit(section.id, `cards.${i}.d`, card.d, 'Edit Card Description', true);
                  }}
                  className={`text-xs text-slate-600 leading-relaxed ${isEditMode ? 'cursor-pointer hover:text-orange-600' : ''}`}
                >
                  {card.d}
                </p>
              </div>
            ))}
          </div>
        );
      }

      case 'testimonials': {
        const badge = data.badge || 'TESTIMONIALS';
        const heading = data.heading || 'Loved by Over 50,000 Creators Worldwide';
        const items = Array.isArray(data.items) ? data.items : [];

        return (
          <div className="space-y-8">
            <div className={textAlign}>
              <span
                onClick={() => triggerTextEdit(section.id, 'badge', badge, 'Edit Testimonials Badge')}
                className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full bg-amber-500/10 text-amber-700 border border-amber-500/20 text-xs font-bold uppercase tracking-wider"
              >
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{badge}</span>
              </span>
              <h2
                onClick={() => triggerTextEdit(section.id, 'heading', heading, 'Edit Testimonials Heading')}
                className={`text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 font-['Outfit'] mt-2 ${
                  isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                }`}
              >
                {heading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {items.map((item: any, i: number) => (
                <div
                  key={i}
                  className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-4"
                >
                  {/* Star Rating */}
                  <div className="flex items-center gap-1">
                    {[...Array(item.rating || 5)].map((_, s) => (
                      <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  {/* Quote */}
                  <p
                    onClick={() => triggerTextEdit(section.id, `items.${i}.quote`, item.quote, 'Edit Testimonial Quote', true)}
                    className={`text-xs sm:text-sm text-slate-700 italic leading-relaxed ${
                      isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                    }`}
                  >
                    "{item.quote}"
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                    <img
                      src={item.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                      alt={item.author}
                      onClick={() => triggerImageEdit(section.id, `items.${i}.avatar`, item.avatar, 'Change Author Photo')}
                      className={`w-10 h-10 rounded-full object-cover border border-slate-200 ${
                        isEditMode ? 'cursor-pointer hover:ring-2 hover:ring-orange-500' : ''
                      }`}
                    />
                    <div>
                      <h4
                        onClick={() => triggerTextEdit(section.id, `items.${i}.author`, item.author, 'Edit Author Name')}
                        className={`font-bold text-xs text-slate-900 ${isEditMode ? 'cursor-pointer hover:text-orange-600' : ''}`}
                      >
                        {item.author}
                      </h4>
                      <p
                        onClick={() => triggerTextEdit(section.id, `items.${i}.role`, item.role, 'Edit Author Role')}
                        className={`text-[11px] text-slate-500 ${isEditMode ? 'cursor-pointer hover:text-orange-600' : ''}`}
                      >
                        {item.role}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'pricing': {
        const badge = data.badge || 'TRANSPARENT PRICING';
        const heading = data.heading || 'Flexible Plans for Every Creator & Studio';
        const plans = Array.isArray(db.plans) ? db.plans : [];

        return (
          <div className="space-y-8">
            <div className={textAlign}>
              <span
                onClick={() => triggerTextEdit(section.id, 'badge', badge, 'Edit Pricing Badge')}
                className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full bg-orange-500/10 text-orange-700 border border-orange-500/20 text-xs font-bold uppercase tracking-wider"
              >
                <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                <span>{badge}</span>
              </span>
              <h2
                onClick={() => triggerTextEdit(section.id, 'heading', heading, 'Edit Pricing Heading')}
                className={`text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 font-['Outfit'] mt-2 ${
                  isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                }`}
              >
                {heading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {plans.map((p, i) => (
                <div
                  key={p.name || i}
                  className={`p-6 sm:p-8 rounded-3xl bg-white border transition-all flex flex-col justify-between space-y-6 ${
                    p.popular
                      ? 'border-orange-500 shadow-xl shadow-orange-500/10 relative ring-2 ring-orange-500/30'
                      : 'border-slate-200 shadow-sm'
                  }`}
                >
                  {p.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 py-1 px-3 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-[10px] uppercase tracking-wider shadow-sm">
                      Most Popular
                    </div>
                  )}

                  <div className="space-y-3">
                    <h3 className="font-extrabold text-xl text-slate-900 font-['Outfit']">{p.name}</h3>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-black text-slate-900 font-['Outfit']">
                        ${p.priceM}
                      </span>
                      <span className="text-xs text-slate-500 font-semibold">/month</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {p.quota ? `${p.quota} Generations / Day` : 'Daily generation quota'}
                    </p>

                    <div className="pt-4 border-t border-slate-100 space-y-2">
                      {(p.feats || []).map((feat, f) => (
                        <div key={f} className="flex items-center gap-2 text-xs text-slate-700">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isEditMode) onNavigate('pricing');
                    }}
                    className={`w-full py-3 px-4 rounded-2xl font-bold text-xs transition cursor-pointer ${
                      p.popular
                        ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-md shadow-orange-500/25'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    Choose {p.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'faq': {
        const badge = data.badge || 'NEED HELP?';
        const heading = data.heading || 'Frequently Asked Questions';
        const faqs = Array.isArray(data.faqs) ? data.faqs : [];
        const activeOpen = openFaqIndex[section.id] ?? 0;

        return (
          <div className="space-y-8 max-w-4xl mx-auto">
            <div className={textAlign}>
              <span
                onClick={() => triggerTextEdit(section.id, 'badge', badge, 'Edit FAQ Badge')}
                className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full bg-blue-500/10 text-blue-700 border border-blue-500/20 text-xs font-bold uppercase tracking-wider"
              >
                <span>{badge}</span>
              </span>
              <h2
                onClick={() => triggerTextEdit(section.id, 'heading', heading, 'Edit FAQ Heading')}
                className={`text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 font-['Outfit'] mt-2 ${
                  isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                }`}
              >
                {heading}
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq: any, i: number) => {
                const isOpen = activeOpen === i;
                return (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs transition"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex({ ...openFaqIndex, [section.id]: isOpen ? null : i })}
                      className="w-full p-4 sm:p-5 flex items-center justify-between text-left gap-3"
                    >
                      <span
                        onClick={(e) => {
                          if (isEditMode) {
                            e.stopPropagation();
                            triggerTextEdit(section.id, `faqs.${i}.q`, faq.q, 'Edit FAQ Question');
                          }
                        }}
                        className={`font-bold text-sm text-slate-900 ${isEditMode ? 'hover:text-orange-600' : ''}`}
                      >
                        {faq.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-orange-500 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        <p
                          onClick={() => triggerTextEdit(section.id, `faqs.${i}.a`, faq.a, 'Edit FAQ Answer', true)}
                          className={isEditMode ? 'hover:text-orange-600 cursor-pointer' : ''}
                        >
                          {faq.a}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case 'contact-form': {
        const badge = data.badge || 'CONTACT SUPPORT';
        const heading = data.heading || 'Let’s Connect with Our Studio Team';
        const buttonText = data.buttonText || 'Send Message';
        const formState = contactInputs[section.id] || { name: '', email: '', message: '', submitted: false };

        const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          setContactInputs({
            ...contactInputs,
            [section.id]: { ...formState, submitted: true },
          });
          showToast('Thank you! Your message has been sent successfully.', 's');
        };

        return (
          <div className="space-y-6 max-w-xl mx-auto">
            <div className={textAlign}>
              <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider">
                <span>{badge}</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit'] mt-2">
                {heading}
              </h2>
            </div>

            {formState.submitted ? (
              <div className="p-8 rounded-3xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold text-emerald-900">Message Received!</h3>
                <p className="text-xs text-emerald-700">Our support engineers will reply to your email within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setContactInputs({ ...contactInputs, [section.id]: { ...formState, name: e.target.value } })}
                    placeholder="Jane Doe"
                    className="w-full p-3 rounded-xl border border-slate-300 focus:border-orange-500 text-xs text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => setContactInputs({ ...contactInputs, [section.id]: { ...formState, email: e.target.value } })}
                    placeholder="jane@example.com"
                    className="w-full p-3 rounded-xl border border-slate-300 focus:border-orange-500 text-xs text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Inquiry or Project Details</label>
                  <textarea
                    rows={4}
                    required
                    value={formState.message}
                    onChange={(e) => setContactInputs({ ...contactInputs, [section.id]: { ...formState, message: e.target.value } })}
                    placeholder="Describe your requirements or questions..."
                    className="w-full p-3 rounded-xl border border-slate-300 focus:border-orange-500 text-xs text-slate-800 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-500/25 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{buttonText}</span>
                </button>
              </form>
            )}
          </div>
        );
      }

      case 'cta': {
        const badge = data.badge || 'READY TO BUILD?';
        const title = data.title || 'Start Creating Studio-Grade AI Media Today';
        const subtitle = data.subtitle || 'Join 50,000+ storytellers, marketing agencies, and indie creators producing high-impact videos.';
        const buttonText = data.buttonText || 'View Pricing Plans';
        const buttonLink = data.buttonLink || 'pricing';

        return (
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white text-center space-y-5 shadow-2xl relative overflow-hidden">
            <span
              onClick={() => triggerTextEdit(section.id, 'badge', badge, 'Edit CTA Badge')}
              className={`inline-flex py-1 px-3 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-extrabold uppercase tracking-wider ${
                isEditMode ? 'cursor-pointer hover:bg-white/30' : ''
              }`}
            >
              {badge}
            </span>

            <h2
              onClick={() => triggerTextEdit(section.id, 'title', title, 'Edit CTA Headline', true)}
              className={`text-2xl sm:text-3xl md:text-4xl font-black font-['Outfit'] max-w-2xl mx-auto leading-tight ${
                isEditMode ? 'cursor-pointer hover:outline-dashed hover:outline-2 hover:outline-white p-2 rounded-xl' : ''
              }`}
            >
              {title}
            </h2>

            <p
              onClick={() => triggerTextEdit(section.id, 'subtitle', subtitle, 'Edit CTA Subtitle', true)}
              className={`text-xs sm:text-sm text-white/90 max-w-xl mx-auto leading-relaxed ${
                isEditMode ? 'cursor-pointer hover:outline-dashed hover:outline-2 hover:outline-white p-2 rounded-xl' : ''
              }`}
            >
              {subtitle}
            </p>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => triggerLinkEdit(section.id, 'buttonText', 'buttonLink', buttonText, buttonLink)}
                className="py-3.5 px-8 rounded-2xl bg-white hover:bg-slate-100 text-orange-600 font-black text-xs shadow-xl transition hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2"
              >
                <span>{buttonText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      }

      case 'stats': {
        const items = Array.isArray(data.items) ? data.items : [];
        return (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {items.map((st: any, i: number) => (
              <div
                key={i}
                className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm text-center space-y-1"
              >
                <p
                  onClick={() => triggerTextEdit(section.id, `items.${i}.value`, st.value, 'Edit Stat Number')}
                  className={`text-3xl sm:text-4xl font-black text-orange-600 font-['Outfit'] ${
                    isEditMode ? 'cursor-pointer hover:scale-105' : ''
                  }`}
                >
                  {st.value}
                </p>
                <p
                  onClick={() => triggerTextEdit(section.id, `items.${i}.label`, st.label, 'Edit Stat Label')}
                  className={`font-bold text-xs text-slate-800 ${isEditMode ? 'cursor-pointer' : ''}`}
                >
                  {st.label}
                </p>
                {st.desc && (
                  <p
                    onClick={() => triggerTextEdit(section.id, `items.${i}.desc`, st.desc, 'Edit Stat Note')}
                    className="text-[10px] text-slate-500"
                  >
                    {st.desc}
                  </p>
                )}
              </div>
            ))}
          </div>
        );
      }

      case 'team': {
        const members = Array.isArray(data.members) ? data.members : [];
        return (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {members.map((m: any, i: number) => (
              <div
                key={i}
                className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm text-center space-y-3"
              >
                <img
                  src={m.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                  alt={m.name}
                  onClick={() => triggerImageEdit(section.id, `members.${i}.photo`, m.photo, 'Change Member Photo')}
                  className={`w-24 h-24 rounded-full mx-auto object-cover border-2 border-orange-400/40 shadow-sm ${
                    isEditMode ? 'cursor-pointer hover:ring-2 hover:ring-orange-500' : ''
                  }`}
                />
                <h4
                  onClick={() => triggerTextEdit(section.id, `members.${i}.name`, m.name, 'Edit Member Name')}
                  className={`font-bold text-sm text-slate-900 ${isEditMode ? 'cursor-pointer hover:text-orange-600' : ''}`}
                >
                  {m.name}
                </h4>
                <p
                  onClick={() => triggerTextEdit(section.id, `members.${i}.role`, m.role, 'Edit Member Role')}
                  className={`text-xs text-orange-600 font-semibold ${isEditMode ? 'cursor-pointer' : ''}`}
                >
                  {m.role}
                </p>
              </div>
            ))}
          </div>
        );
      }

      case 'gallery': {
        const images = Array.isArray(data.images) ? data.images : [];
        return (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {images.map((img: any, i: number) => (
              <div
                key={i}
                onClick={() => triggerImageEdit(section.id, `images.${i}.url`, img.url, 'Replace Gallery Image')}
                className={`group relative rounded-3xl overflow-hidden shadow-sm border border-slate-200 ${
                  isEditMode ? 'cursor-pointer hover:ring-2 hover:ring-orange-500' : ''
                }`}
              >
                <img src={img.url} alt={img.title} className="w-full h-48 sm:h-56 object-cover group-hover:scale-105 transition" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-4">
                  <p className="text-xs font-bold text-white truncate">{img.title}</p>
                </div>
              </div>
            ))}
          </div>
        );
      }

      case 'heading': {
        const badge = data.badge || '';
        const heading = data.heading || section.title;
        const subheading = data.subheading || '';

        return (
          <div className={`space-y-3 ${textAlign}`}>
            {badge && (
              <span
                onClick={() => triggerTextEdit(section.id, 'badge', badge, 'Edit Heading Badge')}
                className="inline-flex py-1 px-3 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase tracking-wider"
              >
                {badge}
              </span>
            )}
            <h2
              onClick={() => triggerTextEdit(section.id, 'heading', heading, 'Edit Heading Title')}
              className={`text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 font-['Outfit'] ${
                isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
              }`}
            >
              {heading}
            </h2>
            {subheading && (
              <p
                onClick={() => triggerTextEdit(section.id, 'subheading', subheading, 'Edit Subheading', true)}
                className={`text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed ${
                  isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                }`}
              >
                {subheading}
              </p>
            )}
          </div>
        );
      }

      case 'text': {
        const title = data.title || '';
        const content = data.content || '';
        return (
          <div className="space-y-3 max-w-3xl mx-auto">
            {title && (
              <h3
                onClick={() => triggerTextEdit(section.id, 'title', title, 'Edit Article Title')}
                className={`text-xl font-bold text-slate-900 ${isEditMode ? 'cursor-pointer hover:text-orange-600' : ''}`}
              >
                {title}
              </h3>
            )}
            <div
              onClick={() => triggerTextEdit(section.id, 'content', content, 'Edit Article Content', true)}
              className={`text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line ${
                isEditMode ? 'cursor-pointer hover:outline-dashed hover:outline-2 hover:outline-orange-400 p-2 rounded-xl' : ''
              }`}
            >
              {content}
            </div>
          </div>
        );
      }

      case 'video': {
        const videoUrl = data.videoUrl || '';
        const title = data.title || '';
        return (
          <div className="space-y-4 max-w-4xl mx-auto text-center">
            {title && <h3 className="text-xl font-bold text-slate-900">{title}</h3>}
            <div className="rounded-3xl overflow-hidden shadow-xl border border-slate-200 aspect-video bg-black flex items-center justify-center">
              <video src={videoUrl} controls className="w-full h-full object-cover" />
            </div>
          </div>
        );
      }

      case 'custom-ad-box':
      case 'ad-banner': {
        const badge = data.badge || 'SPONSORED';
        const title = data.title || 'Featured Promotion';
        const description = data.description || '';
        const imageUrl = data.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80';
        const targetUrl = data.targetUrl || data.url || 'https://aimasterhub.com';
        const buttonText = data.buttonText || 'Visit Sponsor';
        const sizeLimit = data.sizeLimit || 'medium'; // 'small', 'medium', 'large', 'mobile', 'halfpage', 'full'

        // Sizing classes based on size limit
        const sizeStyles = {
          small: 'max-w-[320px] mx-auto',
          medium: 'max-w-[728px] mx-auto',
          large: 'max-w-[970px] mx-auto',
          mobile: 'max-w-[360px] mx-auto',
          halfpage: 'max-w-[300px] min-h-[500px] mx-auto',
          full: 'w-full',
        }[sizeLimit as string] || 'max-w-4xl mx-auto';

        const handleAdClick = (e: React.MouseEvent) => {
          if (isEditMode) {
            // In edit mode allow quick settings
            return;
          }
          if (targetUrl) {
            if (targetUrl.startsWith('http://') || targetUrl.startsWith('https://')) {
              window.open(targetUrl, '_blank', 'noopener,noreferrer');
            } else {
              onNavigate(targetUrl.replace(/^\//, ''));
            }
          }
        };

        return (
          <div className={`space-y-3 ${sizeStyles}`}>
            {/* Quick Size Preset Pill Controls in Edit Mode */}
            {isEditMode && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-slate-900 text-white rounded-2xl text-[11px] font-bold shadow-md">
                <div className="flex items-center gap-1.5 text-amber-400">
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Ad Box Size Limit (سائز لیمٹ):</span>
                </div>
                <div className="flex items-center gap-1">
                  {[
                    { id: 'small', label: '300x250 Box' },
                    { id: 'medium', label: '728x90 Banner' },
                    { id: 'large', label: '970x250 Leaderboard' },
                    { id: 'mobile', label: '320x100 Mobile' },
                    { id: 'full', label: 'Full 100%' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => updateSectionField(section.id, 'sizeLimit', s.id)}
                      className={`px-2 py-0.5 rounded-lg transition text-[10px] ${
                        sizeLimit === s.id
                          ? 'bg-amber-400 text-slate-950 font-black'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => triggerLinkEdit(section.id, 'buttonText', 'targetUrl', buttonText, targetUrl)}
                  className="px-2 py-0.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[10px] flex items-center gap-1"
                >
                  <LinkIcon className="w-3 h-3" /> Set Link / URL
                </button>
              </div>
            )}

            {/* Rendered Interactive Ad Container */}
            <div
              onClick={handleAdClick}
              className={`relative overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-purple-500/10 backdrop-blur-md shadow-lg group transition ${
                !isEditMode ? 'cursor-pointer hover:scale-[1.01] hover:shadow-xl' : ''
              }`}
            >
              {/* Badge */}
              <div className="absolute top-3 left-3 z-10">
                <span
                  onClick={(e) => {
                    if (isEditMode) {
                      e.stopPropagation();
                      triggerTextEdit(section.id, 'badge', badge, 'Edit Ad Badge');
                    }
                  }}
                  className={`inline-flex items-center gap-1 py-0.5 px-2.5 rounded-full bg-slate-900/80 backdrop-blur-md text-amber-300 text-[10px] font-black tracking-wider uppercase border border-amber-400/30 ${
                    isEditMode ? 'cursor-pointer hover:ring-1 hover:ring-amber-400' : ''
                  }`}
                >
                  <Megaphone className="w-3 h-3 text-amber-400" />
                  {badge}
                </span>
              </div>

              {/* Edit Image Button Overlay */}
              {isEditMode && (
                <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerImageEdit(section.id, 'imageUrl', imageUrl, 'Change Ad Creative / Banner Image');
                    }}
                    className="p-1.5 rounded-xl bg-slate-900/90 text-white text-[10px] font-bold hover:bg-purple-600 shadow-md transition flex items-center gap-1"
                  >
                    <ImageIcon className="w-3 h-3" /> Change Banner
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 sm:p-6">
                {/* Ad Creative Image */}
                {imageUrl && (
                  <div className="w-full sm:w-1/3 flex-shrink-0">
                    <img
                      src={imageUrl}
                      alt={title}
                      className="w-full h-32 sm:h-36 object-cover rounded-2xl border border-white/40 shadow-md group-hover:scale-105 transition duration-500"
                    />
                  </div>
                )}

                {/* Ad Content */}
                <div className="flex-1 text-left space-y-2">
                  <h4
                    onClick={(e) => {
                      if (isEditMode) {
                        e.stopPropagation();
                        triggerTextEdit(section.id, 'title', title, 'Edit Ad Headline');
                      }
                    }}
                    className={`text-base sm:text-lg font-extrabold text-slate-900 font-['Outfit'] leading-snug ${
                      isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                    }`}
                  >
                    {title}
                  </h4>

                  {description && (
                    <p
                      onClick={(e) => {
                        if (isEditMode) {
                          e.stopPropagation();
                          triggerTextEdit(section.id, 'description', description, 'Edit Ad Description', true);
                        }
                      }}
                      className={`text-xs text-slate-600 line-clamp-2 ${
                        isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                      }`}
                    >
                      {description}
                    </p>
                  )}

                  <div className="pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        if (isEditMode) {
                          e.stopPropagation();
                          triggerLinkEdit(section.id, 'buttonText', 'targetUrl', buttonText, targetUrl);
                        }
                      }}
                      className="py-2 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-orange-500/20 group-hover:from-orange-600 group-hover:to-amber-600 transition"
                    >
                      <span>{buttonText}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>

                    <span className="text-[10px] font-mono text-slate-500 truncate max-w-[200px]">
                      🔗 {targetUrl}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'page-box': {
        const heading = data.heading || 'Sub-Pages & Navigation Hub';
        const subheading = data.subheading || '';
        const columns = Number(data.columns || 3);
        const boxes = Array.isArray(data.boxes) ? data.boxes : [];

        const colClasses = {
          1: 'grid-cols-1',
          2: 'grid-cols-1 sm:grid-cols-2',
          3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
          4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4',
        }[columns] || 'grid-cols-1 sm:grid-cols-3';

        const handleAddBox = () => {
          const newBoxes = [
            ...boxes,
            {
              title: `New Sub-Page Box #${boxes.length + 1}`,
              desc: 'Click to edit description or connect custom page link',
              link: 'generator',
              color: '#8b5cf6',
              icon: 'Sparkles',
            },
          ];
          updateSectionField(section.id, 'boxes', newBoxes);
        };

        const handleDeleteBox = (idx: number) => {
          const newBoxes = boxes.filter((_, i) => i !== idx);
          updateSectionField(section.id, 'boxes', newBoxes);
        };

        return (
          <div className="space-y-6">
            {/* Header */}
            <div className={`space-y-1 ${textAlign}`}>
              <h3
                onClick={() => triggerTextEdit(section.id, 'heading', heading, 'Edit Sub-Pages Heading')}
                className={`text-2xl font-black text-slate-900 font-['Outfit'] ${
                  isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                }`}
              >
                {heading}
              </h3>
              {subheading && (
                <p
                  onClick={() => triggerTextEdit(section.id, 'subheading', subheading, 'Edit Subheading')}
                  className={`text-xs sm:text-sm text-slate-600 ${
                    isEditMode ? 'cursor-pointer hover:text-orange-600' : ''
                  }`}
                >
                  {subheading}
                </p>
              )}
            </div>

            {/* Column Selector Bar in Edit Mode */}
            {isEditMode && (
              <div className="flex items-center justify-between gap-2 p-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs">
                <span className="font-bold text-slate-700 text-[11px]">Grid Columns:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4].map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => updateSectionField(section.id, 'columns', col)}
                      className={`px-2 py-0.5 rounded-lg font-bold text-[10px] transition ${
                        columns === col ? 'bg-purple-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {col} Col{col > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleAddBox}
                  className="px-2.5 py-1 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> + Add Box
                </button>
              </div>
            )}

            {/* Boxes Grid */}
            <div className={`grid ${colClasses} gap-4`}>
              {boxes.map((b: any, idx: number) => (
                <div
                  key={idx}
                  onClick={() => {
                    if (!isEditMode) {
                      if (b.link?.startsWith('http://') || b.link?.startsWith('https://')) {
                        window.open(b.link, '_blank');
                      } else {
                        onNavigate(b.link?.replace(/^\//, '') || 'home');
                      }
                    }
                  }}
                  className={`p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm relative group space-y-3 transition duration-300 ${
                    !isEditMode ? 'hover:shadow-md hover:border-purple-300 hover:-translate-y-0.5 cursor-pointer' : ''
                  }`}
                >
                  {/* Top Bar with Icon & Delete in Edit Mode */}
                  <div className="flex items-center justify-between">
                    <div
                      style={{ backgroundColor: `${b.color || '#f97316'}20`, color: b.color || '#f97316' }}
                      className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold"
                    >
                      <DynamicIcon name={b.icon || 'Sparkles'} className="w-5 h-5" />
                    </div>

                    {isEditMode && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerLinkEdit(section.id, `boxes.${idx}.title`, `boxes.${idx}.link`, b.title, b.link || '');
                          }}
                          className="p-1 rounded-lg bg-slate-100 hover:bg-purple-50 text-purple-700 text-[10px]"
                          title="Edit link"
                        >
                          <LinkIcon className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteBox(idx);
                          }}
                          className="p-1 rounded-lg bg-slate-100 hover:bg-rose-50 text-rose-600 text-[10px]"
                          title="Delete box"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Title */}
                  <h4
                    onClick={(e) => {
                      if (isEditMode) {
                        e.stopPropagation();
                        triggerTextEdit(section.id, `boxes.${idx}.title`, b.title, `Edit Box #${idx + 1} Title`);
                      }
                    }}
                    className={`font-extrabold text-sm text-slate-900 ${
                      isEditMode ? 'cursor-pointer hover:text-purple-600' : ''
                    }`}
                  >
                    {b.title}
                  </h4>

                  {/* Description */}
                  <p
                    onClick={(e) => {
                      if (isEditMode) {
                        e.stopPropagation();
                        triggerTextEdit(section.id, `boxes.${idx}.desc`, b.desc || '', `Edit Box #${idx + 1} Description`);
                      }
                    }}
                    className={`text-xs text-slate-600 leading-relaxed ${
                      isEditMode ? 'cursor-pointer hover:text-purple-600' : ''
                    }`}
                  >
                    {b.desc}
                  </p>

                  {/* Link Target / Footer */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span className="truncate max-w-[150px] font-mono text-[10px]">
                      /{b.link || 'page'}
                    </span>
                    <span className="text-purple-600 flex items-center gap-0.5 group-hover:translate-x-1 transition">
                      Open <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      default:
        return (
          <div className="p-6 rounded-2xl bg-slate-100 border border-slate-200 text-center text-slate-500 text-xs">
            Section: {section.title} ({section.type})
          </div>
        );
    }
  };

  return (
    <div className="space-y-4 w-full">
      {/* Sections List with Live Wrapper */}
      {sections.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-slate-300 rounded-3xl bg-slate-50/50 space-y-4 my-8">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">This page has no sections yet</h3>
            <p className="text-xs text-slate-500 mt-1">Open the section catalog to insert pre-built headers, bento features, or pricing tables.</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenSectionDrawer(0)}
            className="py-2.5 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-500/20 transition cursor-pointer"
          >
            + Add First Section
          </button>
        </div>
      ) : (
        sections.map((section, index) => (
          <LiveSectionWrapper
            key={section.id || index}
            section={section}
            index={index}
            totalSections={sections.length}
            isEditMode={isEditMode}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            onAddAbove={(idx) => onOpenSectionDrawer(idx)}
            onAddBelow={(idx) => onOpenSectionDrawer(idx + 1)}
            onDuplicate={handleDuplicate}
            onOpenSettings={(sec) => setSettingsModalSection(sec)}
            onDelete={handleDeleteSection}
          >
            {renderSectionContent(section, index)}
          </LiveSectionWrapper>
        ))
      )}

      {/* Inline Text Editor Modal */}
      <InlineTextEditor
        isOpen={textEditState.isOpen}
        initialText={textEditState.initialText}
        title={textEditState.title}
        multiline={textEditState.multiline}
        onSave={(newText) => {
          updateSectionField(textEditState.sectionId, textEditState.fieldPath, newText);
        }}
        onClose={() => setTextEditState({ ...textEditState, isOpen: false })}
      />

      {/* Image Picker Modal */}
      <ImagePickerModal
        isOpen={imageEditState.isOpen}
        currentUrl={imageEditState.currentUrl}
        title={imageEditState.title}
        mediaLibrary={db.media}
        onSelectImage={(newUrl) => {
          updateSectionField(imageEditState.sectionId, imageEditState.fieldPath, newUrl);
        }}
        onClose={() => setImageEditState({ ...imageEditState, isOpen: false })}
      />

      {/* Link / CTA Editor Modal */}
      <LinkEditorModal
        isOpen={linkEditState.isOpen}
        initialText={linkEditState.initialText}
        initialUrl={linkEditState.initialUrl}
        cmsPages={db.cmsPages}
        onSave={(linkData) => {
          updateSectionField(linkEditState.sectionId, linkEditState.labelPath, linkData.text);
          updateSectionField(linkEditState.sectionId, linkEditState.urlPath, linkData.url);
        }}
        onClose={() => setLinkEditState({ ...linkEditState, isOpen: false })}
      />

      {/* Section Settings Modal */}
      <SectionSettingsModal
        isOpen={!!settingsModalSection}
        section={settingsModalSection}
        onSaveStyles={handleSaveSectionStyles}
        onClose={() => setSettingsModalSection(null)}
      />
    </div>
  );
};
