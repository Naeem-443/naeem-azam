import React from 'react';
import { CmsPage, PageSection, AppDatabase, SessionUser } from '../types';
import { ArrowLeft, Trash2, Shield, Plus, Sparkles, Layers } from 'lucide-react';
import { LiveEditablePage } from './live-editor/LiveEditablePage';

interface DynamicPageViewProps {
  page: CmsPage;
  db: AppDatabase;
  session?: SessionUser | null;
  isEditMode?: boolean;
  onNavigate: (pageId: string) => void;
  onOpenAuth: (mode: 'login' | 'signup' | 'admin') => void;
  onDeletePage?: (pageSlugOrId: string) => void;
  onUpdateDb?: (updater: (prev: AppDatabase) => AppDatabase) => void;
  onOpenSectionDrawer?: (insertIndex?: number) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const DynamicPageView: React.FC<DynamicPageViewProps> = ({
  page,
  db,
  session,
  isEditMode = false,
  onNavigate,
  onOpenAuth,
  onDeletePage,
  onUpdateDb,
  onOpenSectionDrawer,
  showToast,
}) => {
  const isPrivileged = session?.role === 'admin' || session?.role === 'editor';

  const handleUpdateSections = (newSections: PageSection[]) => {
    if (!onUpdateDb) return;
    onUpdateDb((prev) => {
      const curCms = Array.isArray(prev.cmsPages) ? prev.cmsPages : [];
      const updated = curCms.map((p) =>
        p.id === page.id || p.slug === page.slug
          ? { ...p, sections: newSections, updatedAt: new Date().toISOString().slice(0, 10) }
          : p
      );
      return {
        ...prev,
        cmsPages: updated,
        pages: updated,
      };
    });
  };

  const handleDeleteCurrentPage = () => {
    if (page.isSystem) {
      showToast('Core system page cannot be deleted', 'e');
      return;
    }
    if (confirm(`Are you sure you want to remove the page "${page.title}"?`)) {
      if (onDeletePage) {
        onDeletePage(page.slug || page.id);
      } else if (onUpdateDb) {
        onUpdateDb((prev) => {
          const curCms = Array.isArray(prev.cmsPages) ? prev.cmsPages : [];
          const updated = curCms.filter((p) => p.slug !== page.slug && p.id !== page.id);
          return {
            ...prev,
            cmsPages: updated,
            pages: updated,
          };
        });
        showToast(`Page "${page.title}" was removed successfully`, 'i');
        onNavigate('home');
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-2 sm:px-4 py-6 space-y-6 animate-fadeIn">
      {/* Top Page Control / Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/80 backdrop-blur-md p-3 rounded-2xl border border-slate-200/90 shadow-sm">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-600 hover:text-orange-700 py-1.5 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
            /{page.slug}
          </span>

          {isEditMode && onOpenSectionDrawer && (
            <button
              type="button"
              onClick={() => onOpenSectionDrawer(page.sections?.length || 0)}
              className="inline-flex items-center gap-1 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 py-1.5 px-3 rounded-xl shadow-xs transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Section</span>
            </button>
          )}

          {/* Remove / Delete Page Button */}
          {page.slug !== 'home' && isPrivileged && (
            <button
              type="button"
              onClick={handleDeleteCurrentPage}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 py-1.5 px-3 rounded-xl transition shadow-xs cursor-pointer"
              title="Remove this page permanently"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Page</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Editable Modular Sections */}
      <LiveEditablePage
        page={page}
        db={db}
        isEditMode={isEditMode}
        onUpdateSections={handleUpdateSections}
        onOpenSectionDrawer={(idx) => {
          if (onOpenSectionDrawer) {
            onOpenSectionDrawer(idx);
          }
        }}
        onNavigate={onNavigate}
        showToast={showToast}
      />
    </div>
  );
};
