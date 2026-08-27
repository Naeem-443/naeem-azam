import React, { useState } from 'react';
import { AppDatabase, CmsPage } from '../../types';
import { 
  FileText, Plus, Edit3, Trash2, Copy, Eye, Globe, 
  Search, CheckCircle2, AlertCircle, Sparkles, ExternalLink, Sliders
} from 'lucide-react';

interface PagesManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  onPreviewPage?: (slug: string) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const PagesManager: React.FC<PagesManagerProps> = ({
  db,
  onUpdateDb,
  onPreviewPage,
  showToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [showNewPageModal, setShowNewPageModal] = useState(false);

  // New Page form state
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTemplate, setNewTemplate] = useState<'standard' | 'full-width' | 'blank'>('standard');
  const [newStatus, setNewStatus] = useState<'published' | 'draft'>('published');

  const pagesList = Array.isArray(db.cmsPages)
    ? db.cmsPages
    : Array.isArray(db.pages)
    ? db.pages
    : [];

  const filteredPages = pagesList.filter(
    (p) => {
      if (!p) return false;
      const q = (searchQuery || '').trim().toLowerCase();
      if (!q) return true;
      const title = (p.title || '').toLowerCase();
      const slug = (p.slug || '').toLowerCase();
      return title.includes(q) || slug.includes(q);
    }
  );

  const editingPage = pagesList.find((p) => p && p.id === editingPageId);

  // Create new page
  const handleCreatePage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSlug.trim()) {
      showToast('Please provide a title and URL slug', 'e');
      return;
    }

    const cleanSlug = newSlug.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    if (pagesList.some((p) => p && p.slug === cleanSlug)) {
      showToast('A page with this URL slug already exists!', 'e');
      return;
    }

    const newPage: CmsPage = {
      id: 'page-' + Date.now(),
      title: newTitle.trim(),
      slug: cleanSlug,
      description: newDescription.trim(),
      template: newTemplate,
      status: newStatus,
      visibility: 'public',
      sections: [
        {
          id: 'sec-' + Date.now(),
          type: 'heading',
          title: 'Page Heading',
          visible: true,
          data: {
            badge: 'Explore',
            heading: newTitle.trim(),
            subheading: newDescription.trim() || 'Welcome to our dedicated page.',
          },
          styles: { paddingY: 'py-6', textAlign: 'text-center' },
        },
      ],
      seo: {
        metaTitle: `${newTitle.trim()} | ${db.settings.siteName}`,
        metaDescription: newDescription.trim() || `Explore ${newTitle.trim()} on ${db.settings.siteName}`,
        metaKeywords: `${newTitle.trim().toLowerCase()}, studio, ai video`,
        ogTitle: newTitle.trim(),
        ogDescription: newDescription.trim(),
        ogImage: db.logo,
        robots: 'index, follow',
      },
      updatedAt: new Date().toLocaleDateString(),
    };

    onUpdateDb((prev) => {
      const curList = Array.isArray(prev.cmsPages) ? prev.cmsPages : Array.isArray(prev.pages) ? prev.pages : [];
      const updated = [...curList, newPage];
      return {
        ...prev,
        cmsPages: updated,
        pages: updated,
      };
    });

    setShowNewPageModal(false);
    setNewTitle('');
    setNewSlug('');
    setNewDescription('');
    setEditingPageId(newPage.id);
    showToast(`Created new page: "${newPage.title}"`, 's');
  };

  // Duplicate page
  const handleDuplicate = (page: CmsPage) => {
    const newSlug = `${page.slug}-copy-${Date.now().toString().slice(-4)}`;
    const duplicated: CmsPage = {
      ...JSON.parse(JSON.stringify(page)),
      id: 'page-' + Date.now(),
      title: `${page.title} (Copy)`,
      slug: newSlug,
      updatedAt: new Date().toLocaleDateString(),
    };

    onUpdateDb((prev) => {
      const curList = Array.isArray(prev.cmsPages) ? prev.cmsPages : Array.isArray(prev.pages) ? prev.pages : [];
      const updated = [...curList, duplicated];
      return {
        ...prev,
        cmsPages: updated,
        pages: updated,
      };
    });
    showToast(`Duplicated page: "${page.title}"`, 's');
  };

  // Delete page
  const handleDelete = (page: CmsPage) => {
    if (page.slug === 'home') {
      showToast('Cannot delete the primary Home page!', 'e');
      return;
    }
    if (confirm(`Are you sure you want to permanently delete page "${page.title}"?`)) {
      onUpdateDb((prev) => {
        const curList = Array.isArray(prev.cmsPages) ? prev.cmsPages : Array.isArray(prev.pages) ? prev.pages : [];
        const updated = curList.filter((p) => p.id !== page.id);
        return {
          ...prev,
          cmsPages: updated,
          pages: updated,
        };
      });
      if (editingPageId === page.id) setEditingPageId(null);
      showToast(`Deleted page: "${page.title}"`, 'i');
    }
  };

  // Update Page details
  const handleUpdatePageField = (field: keyof CmsPage, value: any) => {
    if (!editingPageId) return;
    onUpdateDb((prev) => {
      const curList = Array.isArray(prev.cmsPages) ? prev.cmsPages : Array.isArray(prev.pages) ? prev.pages : [];
      const updated = curList.map((p) =>
        p.id === editingPageId
          ? { ...p, [field]: value, updatedAt: new Date().toLocaleDateString() }
          : p
      );
      return {
        ...prev,
        cmsPages: updated,
        pages: updated,
      };
    });
  };

  // Update Page SEO
  const handleUpdatePageSeo = (field: string, value: any) => {
    if (!editingPageId || !editingPage) return;
    onUpdateDb((prev) => {
      const curList = Array.isArray(prev.cmsPages) ? prev.cmsPages : Array.isArray(prev.pages) ? prev.pages : [];
      const updated = curList.map((p) =>
        p.id === editingPageId
          ? {
              ...p,
              seo: { ...(p.seo || {}), [field]: value },
              updatedAt: new Date().toLocaleDateString(),
            }
          : p
      );
      return {
        ...prev,
        cmsPages: updated,
        pages: updated,
      };
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              CMS Pages Suite
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Website Pages & URL Routes
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pages..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowNewPageModal(true)}
            className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Page</span>
          </button>
        </div>
      </div>

      {/* Pages Grid + Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* PAGES TABLE / LIST (7 Cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="p-4 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase">
              <span>Page Title & URL Slug</span>
              <span>Status & Actions</span>
            </div>

            <div className="space-y-2 max-h-[580px] overflow-y-auto">
              {filteredPages.map((page) => {
                const isSelected = editingPageId === page.id;
                return (
                  <div
                    key={page.id}
                    onClick={() => setEditingPageId(page.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-orange-500/10 border-orange-500/80 shadow-sm ring-1 ring-orange-500/30'
                        : 'bg-white/80 hover:bg-white border-slate-100 hover:border-orange-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 truncate font-['Outfit']">
                          {page.title}
                        </h4>
                        {page.slug === 'home' && (
                          <span className="text-[10px] uppercase font-black bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">
                            Home
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                        /{page.slug}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          page.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {page.status}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          if (onPreviewPage) onPreviewPage(page.slug);
                        }}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                        title="Preview Page"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDuplicate(page)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                        title="Duplicate Page"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      {page.slug !== 'home' && (
                        <button
                          type="button"
                          onClick={() => handleDelete(page)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                          title="Delete Page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* PAGE SETTINGS & SEO PANEL (5 Cols) */}
        <div className="lg:col-span-5">
          {editingPage ? (
            <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4 max-h-[640px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-orange-600">
                    Page Settings & SEO
                  </span>
                  <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
                    {editingPage.title}
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-mono">
                    /{editingPage.slug}
                  </span>
                  {editingPage.slug !== 'home' && (
                    <button
                      type="button"
                      onClick={() => handleDelete(editingPage)}
                      className="py-1 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold flex items-center gap-1 transition"
                      title="Remove / Delete this page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Title & Slug */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Page Title
                  </label>
                  <input
                    type="text"
                    value={editingPage.title}
                    onChange={(e) => handleUpdatePageField('title', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    disabled={editingPage.slug === 'home'}
                    value={editingPage.slug}
                    onChange={(e) =>
                      handleUpdatePageField(
                        'slug',
                        e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '-')
                      )
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Publication Status
                  </label>
                  <select
                    value={editingPage.status}
                    onChange={(e) => handleUpdatePageField('status', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                  >
                    <option value="published">Published (Live to public)</option>
                    <option value="draft">Draft (Admin view only)</option>
                  </select>
                </div>
              </div>

              {/* Page SEO Section */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <h5 className="font-extrabold text-xs text-slate-900 font-['Outfit'] flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-orange-600" />
                  <span>Page Specific SEO & Meta Tags</span>
                </h5>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                    Meta Title
                  </label>
                  <input
                    type="text"
                    value={editingPage.seo?.metaTitle || ''}
                    onChange={(e) => handleUpdatePageSeo('metaTitle', e.target.value)}
                    placeholder="Page Title - Brand Name"
                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                    Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={editingPage.seo?.metaDescription || ''}
                    onChange={(e) => handleUpdatePageSeo('metaDescription', e.target.value)}
                    placeholder="Search engine snippet description..."
                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                    Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingPage.seo?.metaKeywords || ''}
                    onChange={(e) => handleUpdatePageSeo('metaKeywords', e.target.value)}
                    placeholder="ai generator, studio, dubbing"
                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 bg-white/60 rounded-3xl border border-white/80 text-center space-y-2">
              <FileText className="w-8 h-8 text-slate-400" />
              <h4 className="font-extrabold text-sm text-slate-700 font-['Outfit']">
                Select a Page to Configure
              </h4>
              <p className="text-xs text-slate-500 max-w-xs">
                Click any page on the left to edit its title, slug, publishing status, and SEO meta tags.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* CREATE PAGE MODAL */}
      {showNewPageModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePage}
            className="bg-white rounded-3xl p-6 max-w-md w-full border border-white/80 shadow-2xl space-y-4 animate-scaleUp"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
                Create New Website Page
              </h3>
              <button
                type="button"
                onClick={() => setShowNewPageModal(false)}
                className="text-slate-400 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Page Title *
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (!newSlug) {
                    setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '-'));
                  }
                }}
                placeholder="e.g. Terms of Service or Portfolio"
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="e.g. terms or portfolio"
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Page Brief / Description
              </label>
              <textarea
                rows={2}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Brief summary of what this page offers..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowNewPageModal(false)}
                className="py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black shadow-md transition"
              >
                Create Page
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
