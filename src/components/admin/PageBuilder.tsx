import React, { useState } from 'react';
import { AppDatabase, CmsPage, PageSection, SectionType } from '../../types';
import { 
  Layers, Plus, Trash2, Copy, Eye, EyeOff, ArrowUp, ArrowDown, 
  Settings, Edit3, Sparkles, CheckCircle2, ChevronRight, Layout,
  Type, Image as ImageIcon, Video, HelpCircle, Mail, Code, Star, Zap, AlignLeft
} from 'lucide-react';
import { DynamicIcon } from '../DynamicIcon';

interface PageBuilderProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const PageBuilder: React.FC<PageBuilderProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const cmsPagesList = Array.isArray(db.cmsPages)
    ? db.cmsPages
    : Array.isArray(db.pages)
    ? db.pages
    : [];

  const [selectedPageSlug, setSelectedPageSlug] = useState<string>(cmsPagesList[0]?.slug || 'home');
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const currentPage = cmsPagesList.find((p) => p && p.slug === selectedPageSlug) || cmsPagesList[0];

  // Helper to update current page's sections
  const updateCurrentPageSections = (updater: (sections: PageSection[]) => PageSection[]) => {
    onUpdateDb((prev) => {
      const prevList = Array.isArray(prev.cmsPages) ? prev.cmsPages : Array.isArray(prev.pages) ? prev.pages : [];
      const updatedPages = prevList.map((page) => {
        if (page.slug === selectedPageSlug) {
          const newSections = updater(page.sections || []);
          return { ...page, sections: newSections, updatedAt: new Date().toLocaleDateString() };
        }
        return page;
      });
      return { ...prev, cmsPages: updatedPages, pages: updatedPages };
    });
  };

  // Move section up
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    updateCurrentPageSections((sections) => {
      const newSections = [...sections];
      const temp = newSections[index - 1];
      newSections[index - 1] = newSections[index];
      newSections[index] = temp;
      return newSections;
    });
    showToast('Section moved up', 'i');
  };

  // Move section down
  const handleMoveDown = (index: number) => {
    const sections = currentPage.sections || [];
    if (index >= sections.length - 1) return;
    updateCurrentPageSections((secs) => {
      const newSections = [...secs];
      const temp = newSections[index + 1];
      newSections[index + 1] = newSections[index];
      newSections[index] = temp;
      return newSections;
    });
    showToast('Section moved down', 'i');
  };

  // Toggle section visibility
  const handleToggleVisibility = (secId: string) => {
    updateCurrentPageSections((sections) =>
      sections.map((s) => (s.id === secId ? { ...s, visible: !s.visible } : s))
    );
    showToast('Visibility toggled', 's');
  };

  // Duplicate section
  const handleDuplicate = (sec: PageSection) => {
    const duplicated: PageSection = {
      ...JSON.parse(JSON.stringify(sec)),
      id: 'sec-' + Date.now(),
      title: `${sec.title} (Copy)`,
    };
    updateCurrentPageSections((sections) => [...sections, duplicated]);
    showToast('Section duplicated', 's');
  };

  // Delete section
  const handleDelete = (secId: string) => {
    if (confirm('Are you sure you want to remove this section?')) {
      updateCurrentPageSections((sections) => sections.filter((s) => s.id !== secId));
      if (editingSectionId === secId) setEditingSectionId(null);
      showToast('Section removed', 'i');
    }
  };

  // Add new Section
  const handleAddSection = (type: SectionType) => {
    const newId = 'sec-' + Date.now();
    let newSec: PageSection;

    switch (type) {
      case 'heading':
        newSec = {
          id: newId,
          type: 'heading',
          title: 'Section Heading',
          visible: true,
          data: {
            badge: 'Feature Spotlight',
            heading: 'Powerful Creative Solutions',
            subheading: 'Engineered for top creators and media studios worldwide.',
          },
          styles: { paddingY: 'py-6', textAlign: 'text-center' },
        };
        break;
      case 'text':
        newSec = {
          id: newId,
          type: 'text',
          title: 'Paragraph / Article Content',
          visible: true,
          data: {
            content: 'Write your comprehensive narrative, instructions, or studio details here. Markdown and paragraph breaks are supported.',
          },
          styles: { paddingY: 'py-4', textAlign: 'text-left' },
        };
        break;
      case 'card-grid':
        newSec = {
          id: newId,
          type: 'card-grid',
          title: 'Interactive Feature Cards',
          visible: true,
          data: {
            columns: 2,
            cards: [
              { icon: 'Sparkles', color: 'o', title: 'Neural Upscaler', desc: 'AI enhancement up to 4K 60FPS with zero artifacting.' },
              { icon: 'Zap', color: 'g', title: 'Instant Voice Sync', desc: 'Auto-align multilingual voiceovers in under 2 seconds.' },
            ],
          },
          styles: { paddingY: 'py-6' },
        };
        break;
      case 'features':
        newSec = {
          id: newId,
          type: 'features',
          title: 'Feature Showcase List',
          visible: true,
          data: {
            items: [
              { icon: 'Shield', title: 'Enterprise Encryption', desc: 'Bank-grade 256-bit encryption for all generated assets.' },
              { icon: 'Zap', title: 'Lightning Render Engine', desc: 'Distributed cloud GPU nodes for sub-second rendering.' },
            ],
          },
          styles: { paddingY: 'py-6' },
        };
        break;
      case 'faq':
        newSec = {
          id: newId,
          type: 'faq',
          title: 'Frequently Asked Questions',
          visible: true,
          data: {
            faqs: [
              { q: 'How many credits are included per month?', a: 'Free plans start with 10 daily credits. Pro and Studio tiers offer unlimited high-speed renders.' },
              { q: 'Can I export in 4K resolution?', a: 'Yes, full 4K UHD and ProRes format exports are supported on Pro plans.' },
            ],
          },
          styles: { paddingY: 'py-6' },
        };
        break;
      case 'contact-form':
        newSec = {
          id: newId,
          type: 'contact-form',
          title: 'Interactive Contact & Inquiry Form',
          visible: true,
          data: {
            emailPlaceholder: 'you@studio.com',
            buttonText: 'Send Direct Message',
          },
          styles: { paddingY: 'py-6' },
        };
        break;
      case 'custom-html':
        newSec = {
          id: newId,
          type: 'custom-html',
          title: 'Custom HTML / Widget Embed',
          visible: true,
          data: {
            html: '<div class="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-center text-xs font-bold text-orange-800">Custom Embedded Banner or Widget</div>',
          },
          styles: { paddingY: 'py-4' },
        };
        break;
      default:
        newSec = {
          id: newId,
          type: 'heading',
          title: 'New Section',
          visible: true,
          data: { heading: 'New Section Title', subheading: 'Section description here' },
          styles: { paddingY: 'py-6' },
        };
    }

    updateCurrentPageSections((sections) => [...sections, newSec]);
    setShowAddModal(false);
    setEditingSectionId(newId);
    showToast(`Added new ${type} section`, 's');
  };

  const editingSection = currentPage?.sections?.find((s) => s.id === editingSectionId);

  return (
    <div className="space-y-6">
      {/* Top Header & Page Selector */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <Layout className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              Modular Page Builder
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Construct & Reorder Page Sections
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600">Editing Page:</span>
          <select
            value={selectedPageSlug}
            onChange={(e) => {
              setSelectedPageSlug(e.target.value);
              setEditingSectionId(null);
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-orange-500/20"
          >
            {cmsPagesList.map((page) => (
              <option key={page.id} value={page.slug}>
                {page.title} (/{page.slug})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Section</span>
          </button>

          {currentPage && currentPage.slug !== 'home' && (
            <button
              type="button"
              onClick={() => {
                if (confirm(`Are you sure you want to delete the page "${currentPage.title}" (/${currentPage.slug})?`)) {
                  onUpdateDb((prev) => {
                    const curList = Array.isArray(prev.cmsPages) ? prev.cmsPages : Array.isArray(prev.pages) ? prev.pages : [];
                    const updated = curList.filter((p) => p.slug !== currentPage.slug);
                    return {
                      ...prev,
                      cmsPages: updated,
                      pages: updated,
                    };
                  });
                  setSelectedPageSlug('home');
                  setEditingSectionId(null);
                  showToast(`Deleted page "${currentPage.title}"`, 'i');
                }
              }}
              className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-xs flex items-center gap-1.5 transition"
              title="Delete this page"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Page</span>
            </button>
          )}
        </div>
      </div>

      {/* Sections List + Section Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SECTIONS LIST (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h4 className="font-extrabold text-xs text-slate-700 uppercase tracking-wider">
              Sections on this page ({currentPage?.sections?.length || 0})
            </h4>
            <span className="text-[11px] text-slate-400">Click to edit details</span>
          </div>

          <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
            {currentPage?.sections?.map((sec, idx) => {
              const isSelected = editingSectionId === sec.id;
              return (
                <div
                  key={sec.id}
                  onClick={() => setEditingSectionId(sec.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-orange-500/10 border-orange-500/80 shadow-md ring-1 ring-orange-500/30'
                      : sec.visible
                      ? 'bg-white/80 hover:bg-white border-white/80 shadow-xs'
                      : 'bg-slate-100/70 border-slate-200 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-[11px] font-bold">
                      {idx + 1}
                    </span>
                    <div className="truncate">
                      <h5 className="font-bold text-xs text-slate-900 truncate">
                        {sec.title}
                      </h5>
                      <span className="text-[10px] uppercase font-bold text-orange-600 bg-orange-100/70 px-1.5 py-0.5 rounded">
                        {sec.type}
                      </span>
                    </div>
                  </div>

                  {/* Section Controls */}
                  <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveUp(idx)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 disabled:opacity-30 text-slate-600"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === (currentPage.sections?.length || 0) - 1}
                      onClick={() => handleMoveDown(idx)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 disabled:opacity-30 text-slate-600"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleVisibility(sec.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600"
                      title={sec.visible ? 'Hide Section' : 'Show Section'}
                    >
                      {sec.visible ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(sec)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(sec.id)}
                      className="p-1.5 rounded-lg hover:bg-red-100 text-red-600"
                      title="Delete Section"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {(!currentPage?.sections || currentPage.sections.length === 0) && (
              <div className="p-8 text-center bg-white/60 rounded-3xl border border-white/80 text-xs text-slate-500">
                No sections yet. Click "Add Section" above to start building!
              </div>
            )}
          </div>
        </div>

        {/* SECTION DETAIL EDITOR (7 Cols) */}
        <div className="lg:col-span-7">
          {editingSection ? (
            <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4 max-h-[640px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-orange-600">
                    Editing Section
                  </span>
                  <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
                    {editingSection.title} ({editingSection.type})
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingSectionId(null)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  Close Editor
                </button>
              </div>

              {/* Title label */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                  Section Admin Label
                </label>
                <input
                  type="text"
                  value={editingSection.title}
                  onChange={(e) => {
                    const newTitle = e.target.value;
                    updateCurrentPageSections((sections) =>
                      sections.map((s) => (s.id === editingSection.id ? { ...s, title: newTitle } : s))
                    );
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-900"
                />
              </div>

              {/* Style controls (Padding & Text Align) */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                    Vertical Spacing
                  </label>
                  <select
                    value={editingSection.styles?.paddingY || 'py-6'}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateCurrentPageSections((sections) =>
                        sections.map((s) =>
                          s.id === editingSection.id
                            ? { ...s, styles: { ...s.styles, paddingY: val } }
                            : s
                        )
                      );
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
                  >
                    <option value="py-2">Compact (py-2)</option>
                    <option value="py-6">Standard (py-6)</option>
                    <option value="py-12">Spacious (py-12)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                    Text Alignment
                  </label>
                  <select
                    value={editingSection.styles?.textAlign || 'text-left'}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateCurrentPageSections((sections) =>
                        sections.map((s) =>
                          s.id === editingSection.id
                            ? { ...s, styles: { ...s.styles, textAlign: val } }
                            : s
                        )
                      );
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
                  >
                    <option value="text-left">Left Align</option>
                    <option value="text-center">Center Align</option>
                    <option value="text-right">Right Align</option>
                  </select>
                </div>
              </div>

              {/* TYPE-SPECIFIC EDITORS */}
              {editingSection.type === 'heading' && (
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Badge Text
                    </label>
                    <input
                      type="text"
                      value={editingSection.data?.badge || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateCurrentPageSections((sections) =>
                          sections.map((s) =>
                            s.id === editingSection.id
                              ? { ...s, data: { ...s.data, badge: val } }
                              : s
                          )
                        );
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Main Heading Text
                    </label>
                    <input
                      type="text"
                      value={editingSection.data?.heading || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateCurrentPageSections((sections) =>
                          sections.map((s) =>
                            s.id === editingSection.id
                              ? { ...s, data: { ...s.data, heading: val } }
                              : s
                          )
                        );
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Subheading Paragraph
                    </label>
                    <textarea
                      rows={3}
                      value={editingSection.data?.subheading || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateCurrentPageSections((sections) =>
                          sections.map((s) =>
                            s.id === editingSection.id
                              ? { ...s, data: { ...s.data, subheading: val } }
                              : s
                          )
                        );
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                    />
                  </div>
                </div>
              )}

              {editingSection.type === 'text' && (
                <div className="space-y-3 pt-2">
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Paragraph Content (Markdown supported)
                  </label>
                  <textarea
                    rows={8}
                    value={editingSection.data?.content || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateCurrentPageSections((sections) =>
                        sections.map((s) =>
                          s.id === editingSection.id
                            ? { ...s, data: { ...s.data, content: val } }
                            : s
                        )
                      );
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs leading-relaxed"
                  />
                </div>
              )}

              {editingSection.type === 'faq' && (
                <div className="space-y-3 pt-2">
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    FAQ Questions & Answers
                  </label>
                  {(editingSection.data?.faqs || []).map((faq: any, fIdx: number) => (
                    <div key={fIdx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <input
                        type="text"
                        value={faq.q}
                        onChange={(e) => {
                          const newFaqs = [...(editingSection.data.faqs || [])];
                          newFaqs[fIdx].q = e.target.value;
                          updateCurrentPageSections((sections) =>
                            sections.map((s) =>
                              s.id === editingSection.id
                                ? { ...s, data: { ...s.data, faqs: newFaqs } }
                                : s
                            )
                          );
                        }}
                        placeholder="Question"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold"
                      />
                      <textarea
                        rows={2}
                        value={faq.a}
                        onChange={(e) => {
                          const newFaqs = [...(editingSection.data.faqs || [])];
                          newFaqs[fIdx].a = e.target.value;
                          updateCurrentPageSections((sections) =>
                            sections.map((s) =>
                              s.id === editingSection.id
                                ? { ...s, data: { ...s.data, faqs: newFaqs } }
                                : s
                            )
                          );
                        }}
                        placeholder="Answer"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const newFaqs = [
                        ...(editingSection.data?.faqs || []),
                        { q: 'New Question Here?', a: 'Detailed answer response.' },
                      ];
                      updateCurrentPageSections((sections) =>
                        sections.map((s) =>
                          s.id === editingSection.id
                            ? { ...s, data: { ...s.data, faqs: newFaqs } }
                            : s
                        )
                      );
                    }}
                    className="py-1.5 px-3 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-700 text-xs font-bold transition flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Question</span>
                  </button>
                </div>
              )}

              {editingSection.type === 'custom-html' && (
                <div className="space-y-3 pt-2">
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Raw HTML / Embed Code
                  </label>
                  <textarea
                    rows={8}
                    value={editingSection.data?.html || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateCurrentPageSections((sections) =>
                        sections.map((s) =>
                          s.id === editingSection.id
                            ? { ...s, data: { ...s.data, html: val } }
                            : s
                        )
                      );
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 text-emerald-400 font-mono text-xs leading-relaxed"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 bg-white/60 rounded-3xl border border-white/80 text-center space-y-2">
              <Settings className="w-8 h-8 text-slate-400" />
              <h4 className="font-extrabold text-sm text-slate-700 font-['Outfit']">
                No Section Selected
              </h4>
              <p className="text-xs text-slate-500 max-w-xs">
                Select any section from the left list or click "Add Section" to configure its contents and styling.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: ADD SECTION COMPONENT CATALOG */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full border border-white/80 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] uppercase font-extrabold text-orange-600">
                  Component Catalog
                </span>
                <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
                  Choose a Section Type to Insert
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
              {[
                { type: 'heading' as SectionType, icon: Type, title: 'Heading & Subtitle', desc: 'Display headline with badge and descriptive lead' },
                { type: 'text' as SectionType, icon: AlignLeft, title: 'Rich Text Block', desc: 'Comprehensive narrative with multi-paragraph layout' },
                { type: 'card-grid' as SectionType, icon: Layout, title: 'Card Grid (2 or 3 cols)', desc: 'Interactive feature cards with icons and color accents' },
                { type: 'features' as SectionType, icon: Zap, title: 'Feature Highlights', desc: 'Grid of feature items with icons and descriptions' },
                { type: 'faq' as SectionType, icon: HelpCircle, title: 'FAQ Accordion', desc: 'Collapsible questions & answers' },
                { type: 'contact-form' as SectionType, icon: Mail, title: 'Contact / Inquiry Form', desc: 'Direct visitor email inquiry form' },
                { type: 'custom-html' as SectionType, icon: Code, title: 'Custom HTML / Embed', desc: 'Insert raw HTML, iframe embeds, or widgets' },
              ].map((item) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={item.type}
                    onClick={() => handleAddSection(item.type)}
                    className="p-4 rounded-2xl bg-slate-50 hover:bg-orange-50/80 border border-slate-200/80 hover:border-orange-300 transition cursor-pointer group space-y-1"
                  >
                    <div className="w-8 h-8 rounded-xl bg-white group-hover:bg-orange-500 text-slate-700 group-hover:text-white flex items-center justify-center shadow-xs transition mb-2">
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <h5 className="font-extrabold text-xs text-slate-900 group-hover:text-orange-700">
                      {item.title}
                    </h5>
                    <p className="text-[11px] text-slate-500">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
