import React, { useState } from 'react';
import { AppDatabase } from '../../types';
import { 
  FolderEdit, Plus, Trash2, Edit3, Copy, Save, Sparkles, 
  HelpCircle, MessageSquare, Megaphone, CheckCircle2, RotateCcw
} from 'lucide-react';

interface CmsManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const CmsManager: React.FC<CmsManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<'announcements' | 'faq' | 'hero-cta' | 'footer-bio'>('announcements');

  // Announcement bar text
  const [announcementText, setAnnouncementText] = useState(db.settings.announcementText || '');
  const [announcementEnabled, setAnnouncementEnabled] = useState(db.settings.announcementEnabled ?? true);
  const [announcementLink, setAnnouncementLink] = useState(db.settings.announcementLink || '');

  // Save Announcement
  const handleSaveAnnouncement = () => {
    onUpdateDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        announcementText,
        announcementEnabled,
        announcementLink,
      },
    }));
    showToast('Announcement banner updated and published!', 's');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <FolderEdit className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              Content Management System
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Website Texts, Headings & Content Blocks
            </h3>
          </div>
        </div>

        {/* Tab pills */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => setActiveTab('announcements')}
            className={`py-1.5 px-3 rounded-xl text-xs font-bold transition ${
              activeTab === 'announcements'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Announcement Bar
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hero-cta')}
            className={`py-1.5 px-3 rounded-xl text-xs font-bold transition ${
              activeTab === 'hero-cta'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hero & Headings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('faq')}
            className={`py-1.5 px-3 rounded-xl text-xs font-bold transition ${
              activeTab === 'faq'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Site FAQs
          </button>
        </div>
      </div>

      {/* TAB 1: ANNOUNCEMENT BAR */}
      {activeTab === 'announcements' && (
        <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-orange-600" />
              <span>Top Announcement Ribbon Banner</span>
            </h4>

            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs font-bold text-slate-600">Show Ribbon:</span>
              <input
                type="checkbox"
                checked={announcementEnabled}
                onChange={(e) => setAnnouncementEnabled(e.target.checked)}
                className="w-4 h-4 accent-orange-500 rounded"
              />
            </label>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Banner Message Text
            </label>
            <input
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              placeholder="e.g. 🚀 Special Launch: Get 50% Off Lifetime Pro Access! Use code STUDIO50"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Action URL / Route (Optional)
            </label>
            <input
              type="text"
              value={announcementLink}
              onChange={(e) => setAnnouncementLink(e.target.value)}
              placeholder="e.g. pricing or https://..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-mono"
            />
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleSaveAnnouncement}
              className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 text-white font-extrabold text-xs shadow-md shadow-orange-500/25 transition flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save & Publish Ribbon</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: HERO & HEADINGS */}
      {activeTab === 'hero-cta' && (
        <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4 max-w-2xl">
          <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
            Homepage Headings & CTA Text
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Badge
              </label>
              <input
                type="text"
                value={db.site.hero.badge}
                onChange={(e) =>
                  onUpdateDb((prev) => ({
                    ...prev,
                    site: { ...prev.site, hero: { ...prev.site.hero, badge: e.target.value } },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Main CTA Button
              </label>
              <input
                type="text"
                value={db.site.hero.cta}
                onChange={(e) =>
                  onUpdateDb((prev) => ({
                    ...prev,
                    site: { ...prev.site, hero: { ...prev.site.hero, cta: e.target.value } },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Headline (Line 1 + Gradient Highlight + Line 3)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={db.site.hero.t1}
                onChange={(e) =>
                  onUpdateDb((prev) => ({
                    ...prev,
                    site: { ...prev.site, hero: { ...prev.site.hero, t1: e.target.value } },
                  }))
                }
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={db.site.hero.t2}
                onChange={(e) =>
                  onUpdateDb((prev) => ({
                    ...prev,
                    site: { ...prev.site, hero: { ...prev.site.hero, t2: e.target.value } },
                  }))
                }
                className="px-3 py-2 rounded-xl bg-white border border-orange-300 text-xs text-orange-600 font-bold"
              />
              <input
                type="text"
                value={db.site.hero.t3}
                onChange={(e) =>
                  onUpdateDb((prev) => ({
                    ...prev,
                    site: { ...prev.site, hero: { ...prev.site.hero, t3: e.target.value } },
                  }))
                }
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Subtitle Lead Text
            </label>
            <textarea
              rows={3}
              value={db.site.hero.sub}
              onChange={(e) =>
                onUpdateDb((prev) => ({
                  ...prev,
                  site: { ...prev.site, hero: { ...prev.site.hero, sub: e.target.value } },
                }))
              }
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs leading-relaxed"
            />
          </div>
        </div>
      )}

      {/* TAB 3: FAQ */}
      {activeTab === 'faq' && (
        <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-orange-600" />
              <span>Frequently Asked Questions Catalog</span>
            </h4>
          </div>

          <p className="text-xs text-slate-600">
            Edit FAQs directly inside the <strong>Page Builder</strong> tab under the FAQ page sections, or configure them on any custom page.
          </p>
        </div>
      )}
    </div>
  );
};
