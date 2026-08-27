import React, { useState } from 'react';
import { 
  Sparkles, Layers, Plus, Eye, EyeOff, Palette, Database, 
  Settings, CheckCircle2, ChevronDown, FileText, LayoutTemplate, 
  Shield, Edit3, Globe, ExternalLink, Menu
} from 'lucide-react';
import { AppDatabase, CmsPage, SessionUser } from '../../types';

interface LiveFrontendToolbarProps {
  session: SessionUser | null;
  isAdmin: boolean;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  currentPageSlug: string;
  onSelectPage: (slug: string) => void;
  onOpenSectionDrawer: () => void;
  onOpenNewPageModal: () => void;
  onOpenArchitectureModal: () => void;
  onOpenAdminPanel: () => void;
  onOpenThemeModal?: () => void;
  onOpenMenuManager?: () => void;
  cmsPages: CmsPage[];
}

export const LiveFrontendToolbar: React.FC<LiveFrontendToolbarProps> = ({
  session,
  isAdmin,
  isEditMode,
  onToggleEditMode,
  currentPageSlug,
  onSelectPage,
  onOpenSectionDrawer,
  onOpenNewPageModal,
  onOpenArchitectureModal,
  onOpenAdminPanel,
  onOpenThemeModal,
  onOpenMenuManager,
  cmsPages,
}) => {
  const [pageDropdownOpen, setPageDropdownOpen] = useState(false);

  // Role detection: Admin or Editor
  const userRole = session?.role || (isAdmin ? 'admin' : 'guest');
  const canEdit = isAdmin || userRole === 'admin' || userRole === 'editor';

  if (!canEdit) {
    return null;
  }

  const currentPage = cmsPages.find((p) => p.slug === currentPageSlug);
  const pageDisplayName = currentPage ? currentPage.title : (currentPageSlug.charAt(0).toUpperCase() + currentPageSlug.slice(1));

  return (
    <div className="sticky top-0 z-50 w-full bg-slate-950/95 text-white border-b border-orange-500/40 shadow-xl backdrop-blur-md px-3 sm:px-6 py-2.5 flex items-center justify-between flex-wrap gap-2 text-xs transition-all">
      {/* Left side: Role Badge & Live Visual Edit Toggle */}
      <div className="flex items-center gap-3">
        {/* Role Badge */}
        <div className="flex items-center gap-1.5 py-1 px-2.5 rounded-full bg-slate-900 border border-slate-700">
          {userRole === 'admin' ? (
            <>
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-extrabold text-[11px] text-amber-400">ADMIN</span>
            </>
          ) : (
            <>
              <Edit3 className="w-3.5 h-3.5 text-blue-400" />
              <span className="font-extrabold text-[11px] text-blue-400">EDITOR</span>
            </>
          )}
        </div>

        {/* Live Visual Edit Mode Switch */}
        <button
          type="button"
          onClick={onToggleEditMode}
          className={`flex items-center gap-2 py-1 px-3 rounded-full font-bold text-xs transition shadow-xs cursor-pointer ${
            isEditMode
              ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-400/50 animate-pulse'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
          title="Toggle WYSIWYG click-to-edit on live page"
        >
          <span className={`w-2 h-2 rounded-full ${isEditMode ? 'bg-slate-950' : 'bg-slate-500'}`} />
          <span>{isEditMode ? '🟢 Live Edit: ACTIVE' : '⚪ Live Edit: OFF'}</span>
        </button>

        {/* Page Switcher Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setPageDropdownOpen(!pageDropdownOpen)}
            className="flex items-center gap-1.5 py-1 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold transition"
          >
            <FileText className="w-3.5 h-3.5 text-orange-400" />
            <span className="max-w-[120px] truncate">{pageDisplayName}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {pageDropdownOpen && (
            <div 
              className="absolute top-full left-0 mt-1.5 w-60 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden py-1 z-50 text-xs"
              onClick={() => setPageDropdownOpen(false)}
            >
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                Switch Live Page
              </div>
              <div className="max-h-60 overflow-y-auto py-1">
                {/* Core App Pages */}
                {[
                  { slug: 'home', title: 'Home Page' },
                  { slug: 'generator', title: 'AI Video Generator' },
                  { slug: 'ads', title: 'AI Ads Creator' },
                  { slug: 'dubbing', title: 'Dubbing Studio' },
                  { slug: 'thematic', title: 'Thematic Color' },
                  { slug: 'pricing', title: 'Pricing & Plans' },
                ].map((core) => (
                  <button
                    key={core.slug}
                    type="button"
                    onClick={() => onSelectPage(core.slug)}
                    className={`w-full text-left px-3 py-1.5 hover:bg-slate-800 flex items-center justify-between transition ${
                      currentPageSlug === core.slug ? 'text-orange-400 font-bold bg-slate-800/60' : 'text-slate-300'
                    }`}
                  >
                    <span>{core.title}</span>
                    <span className="text-[10px] text-slate-500 font-mono">/{core.slug}</span>
                  </button>
                ))}

                {/* CMS Dynamic Pages */}
                {cmsPages.length > 0 && (
                  <>
                    <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-t border-slate-800 mt-1">
                      CMS Dynamic Pages
                    </div>
                    {cmsPages.map((page) => (
                      <button
                        key={page.id}
                        type="button"
                        onClick={() => onSelectPage(page.slug)}
                        className={`w-full text-left px-3 py-1.5 hover:bg-slate-800 flex items-center justify-between transition ${
                          currentPageSlug === page.slug ? 'text-orange-400 font-bold bg-slate-800/60' : 'text-slate-300'
                        }`}
                      >
                        <span className="truncate">{page.title}</span>
                        <span className="text-[10px] text-slate-500 font-mono">/{page.slug}</span>
                      </button>
                    ))}
                  </>
                )}
              </div>

              {/* Quick Add Page inside dropdown */}
              <div className="p-2 border-t border-slate-800 bg-slate-950">
                <button
                  type="button"
                  onClick={onOpenNewPageModal}
                  className="w-full py-1.5 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Create New Page</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center / Right side: Visual Builder Tools */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Add Section Button (Opens Section Drawer) */}
        {isEditMode && (
          <button
            type="button"
            onClick={onOpenSectionDrawer}
            className="flex items-center gap-1.5 py-1.5 px-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-500/25 transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>+ Add Section (Catalog)</span>
          </button>
        )}

        {/* Create New Page */}
        <button
          type="button"
          onClick={onOpenNewPageModal}
          className="flex items-center gap-1 py-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-semibold transition"
          title="Create a new dynamic page from templates"
        >
          <Plus className="w-3.5 h-3.5 text-emerald-400" />
          <span>New Page</span>
        </button>

        {/* Menu Manager */}
        {onOpenMenuManager && (
          <button
            type="button"
            onClick={onOpenMenuManager}
            className="flex items-center gap-1 py-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-semibold transition hidden md:flex"
            title="Configure Header and Footer navigation links"
          >
            <Menu className="w-3.5 h-3.5 text-blue-400" />
            <span>Menu Manager</span>
          </button>
        )}

        {/* Theme & Backgrounds */}
        {onOpenThemeModal && (
          <button
            type="button"
            onClick={onOpenThemeModal}
            className="flex items-center gap-1 py-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-semibold transition hidden sm:flex"
            title="Customize site backgrounds and glassmorphism styling"
          >
            <Palette className="w-3.5 h-3.5 text-amber-400" />
            <span>Theme & Colors</span>
          </button>
        )}

        {/* Database & Architecture Specification Guide */}
        <button
          type="button"
          onClick={onOpenArchitectureModal}
          className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-purple-500/40 text-purple-300 hover:text-purple-200 font-bold transition shadow-xs"
          title="View PostgreSQL / MySQL Schemas & Express REST API Controller Code"
        >
          <Database className="w-3.5 h-3.5 text-purple-400" />
          <span className="hidden sm:inline">Architecture & SQL Guide</span>
          <span className="sm:hidden">SQL</span>
        </button>

        {/* Admin Suite / Dashboard link */}
        {isAdmin && (
          <button
            type="button"
            onClick={onOpenAdminPanel}
            className="flex items-center gap-1 py-1.5 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold transition shadow-sm"
            title="Open complete backend Admin Dashboard"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Admin Suite</span>
          </button>
        )}
      </div>
    </div>
  );
};
