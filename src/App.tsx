import React, { useState, useEffect, useCallback } from 'react';
import { 
  AppDatabase, PageId, SessionUser, ToastMessage, User as DbUser, ContentItem, Plan, PaymentRequest 
} from './types';
import { 
  loadDatabase, saveDatabase, getTodayStr, SKEY, 
  DEFAULT_DATABASE, adjustBrightness, hexToRgba 
} from './utils/db';

import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HomeSection } from './components/HomeSection';
import { GeneratorSection } from './components/GeneratorSection';
import { AdsSection } from './components/AdsSection';
import { DubbingSection } from './components/DubbingSection';
import { ThematicSection } from './components/ThematicSection';
import { PricingSection } from './components/PricingSection';
import { PaymentCheckoutModal } from './components/PaymentCheckoutModal';
import { AccountSection } from './components/AccountSection';
import { ProfileSection } from './components/ProfileSection';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { DynamicPageView } from './components/DynamicPageView';
import { BlogView } from './components/BlogView';
import { AdBanner } from './components/AdBanner';
import { Footer } from './components/Footer';

import { LiveFrontendToolbar } from './components/live-editor/LiveFrontendToolbar';
import { ArchitectureGuideModal } from './components/live-editor/ArchitectureGuideModal';
import { CreatePageModal } from './components/live-editor/CreatePageModal';
import { SectionBuilderDrawer } from './components/live-editor/SectionBuilderDrawer';
import { MenuManagerModal } from './components/live-editor/MenuManagerModal';
import { LiveEditablePage } from './components/live-editor/LiveEditablePage';
import { PageSection } from './types';

import { Shield, Wrench, CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function App() {
  const [db, setDb] = useState<AppDatabase>(() => loadDatabase());
  const [session, setSession] = useState<SessionUser | null>(() => {
    try {
      const raw = localStorage.getItem(SKEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState<PageId>('home');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(true);

  // Live Editor Modals State
  const [isArchitectureModalOpen, setIsArchitectureModalOpen] = useState(false);
  const [isCreatePageModalOpen, setIsCreatePageModalOpen] = useState(false);
  const [isSectionDrawerOpen, setIsSectionDrawerOpen] = useState(false);
  const [sectionInsertIndex, setSectionInsertIndex] = useState<number | undefined>(undefined);
  const [isMenuManagerOpen, setIsMenuManagerOpen] = useState(false);

  const [authModalState, setAuthModalState] = useState<{
    isOpen: boolean;
    mode: 'login' | 'signup' | 'admin';
  }>({ isOpen: false, mode: 'login' });

  // Manual Bank Deposit & Payment Checkout Modal State
  const [paymentModalState, setPaymentModalState] = useState<{
    isOpen: boolean;
    plan: Plan | null;
    billingCycle: 'monthly' | 'yearly';
  }>({
    isOpen: false,
    plan: null,
    billingCycle: 'monthly',
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Apply dynamic theme colors to root
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary', db.theme.primary);
    root.style.setProperty('--secondary', db.theme.secondary);
  }, [db.theme]);

  // Persist session
  useEffect(() => {
    if (session) {
      localStorage.setItem(SKEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SKEY);
    }
  }, [session]);

  // Save database wrapper
  const handleUpdateDb = useCallback((updater: (prev: AppDatabase) => AppDatabase) => {
    setDb((prev) => {
      const updated = updater(prev);
      saveDatabase(updated);
      return updated;
    });
  }, []);

  // Toast dispatch
  const showToast = useCallback((text: string, type: 's' | 'e' | 'i' = 'i') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // Log activity
  const logActivity = useCallback((text: string) => {
    const time = new Date().toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    handleUpdateDb((prev) => ({
      ...prev,
      activity: [{ t: text, time }, ...prev.activity.slice(0, 7)],
    }));
  }, [handleUpdateDb]);

  // Check and consume generation quota
  const handleUseQuota = (): boolean => {
    const today = getTodayStr();

    // Guest check
    if (!session) {
      if (db.guestUsage.date !== today) {
        handleUpdateDb((prev) => ({ ...prev, guestUsage: { date: today, n: 0 } }));
      }
      if (db.guestUsage.n >= db.settings.guestLimit) {
        showToast(`Guest limit of ${db.settings.guestLimit} daily generation reached. Please sign in!`, 'e');
        setAuthModalState({ isOpen: true, mode: 'signup' });
        return false;
      }
      handleUpdateDb((prev) => ({
        ...prev,
        guestUsage: { date: today, n: prev.guestUsage.n + 1 },
      }));
      return true;
    }

    // Registered user check
    const user = (db.users || []).find((u) => u && u.id === session.id);
    if (!user) {
      showToast('Session expired. Please log in again.', 'e');
      setSession(null);
      setAuthModalState({ isOpen: true, mode: 'login' });
      return false;
    }

    const currentUsed = user.usageDate === today ? user.used : 0;
    const limit =
      user.plan === 'Studio'
        ? 999999
        : user.plan === 'Pro'
        ? db.settings.proLimit
        : db.settings.freeLimit;

    if (currentUsed >= limit) {
      showToast(`Daily quota (${limit}) reached. Upgrade to Pro or Studio!`, 'e');
      setActivePage('pricing');
      return false;
    }

    // Increment user usage
    handleUpdateDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === session.id
          ? {
              ...u,
              usageDate: today,
              used: (u.usageDate === today ? u.used : 0) + 1,
              videos: u.videos + 1,
            }
          : u
      ),
    }));

    return true;
  };

  // Add newly generated content
  const handleAddContent = (title: string, type: 'video' | 'ads' | 'dubbing' | 'thematic') => {
    const newItem: ContentItem = {
      id: Date.now(),
      type,
      title,
      user: session ? session.name : 'Guest User',
      status: 'pending',
      date: getTodayStr(),
    };
    handleUpdateDb((prev) => ({
      ...prev,
      content: [newItem, ...prev.content],
    }));
    logActivity(`${type.toUpperCase()} created: "${title}" by ${session ? session.name : 'Guest'}`);
  };

  // Plan Upgrade (Instant for free plans, or Admin approval for paid)
  const handleUpgradePlan = (planName: string) => {
    if (!session) {
      setAuthModalState({ isOpen: true, mode: 'login' });
      return;
    }
    handleUpdateDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === session.id ? { ...u, plan: planName } : u)),
    }));
    showToast(`Plan changed to ${planName}!`, 's');
    logActivity(`${session.name} switched subscription to ${planName}`);
  };

  // Open Payment / Bank Deposit Modal for Paid Plans
  const handleOpenPaymentModal = (plan: Plan, billingCycle: 'monthly' | 'yearly' = 'monthly') => {
    if (!session) {
      setAuthModalState({ isOpen: true, mode: 'login' });
      return;
    }
    setPaymentModalState({
      isOpen: true,
      plan,
      billingCycle,
    });
  };

  // Customer Submits Bank Deposit Proof (TID / Screenshot)
  const handleSubmitPaymentRequest = (paymentReq: PaymentRequest) => {
    handleUpdateDb((prev) => ({
      ...prev,
      paymentRequests: [paymentReq, ...(prev.paymentRequests || [])],
    }));
    showToast('Payment request submitted! Admin will verify and activate your plan shortly.', 's');
    logActivity(`Payment submitted by ${paymentReq.userName} for ${paymentReq.planName} (TID: ${paymentReq.transactionId})`);
    setPaymentModalState({ isOpen: false, plan: null, billingCycle: 'monthly' });
  };

  // Update User Profile & Preferences
  const handleUpdateUser = (updatedData: Partial<DbUser>) => {
    if (!session) return;
    handleUpdateDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id === session.id) {
          const updated = { ...u, ...updatedData };
          if (updatedData.name && updatedData.name !== session.name) {
            setSession({ id: u.id, name: updatedData.name });
          }
          return updated;
        }
        return u;
      }),
    }));
  };

  // Delete Content Item from history
  const handleDeleteContent = (id: number) => {
    handleUpdateDb((prev) => ({
      ...prev,
      content: prev.content.filter((c) => c.id !== id),
    }));
  };

  // Add section to active page handler
  const handleAddSectionToActivePage = (section: PageSection, insertIndex?: number) => {
    const targetSlug = activePage;
    handleUpdateDb((prev) => {
      const curList = Array.isArray(prev.cmsPages) ? prev.cmsPages : [];
      const pageExists = curList.find((p) => p.slug === targetSlug || p.id === targetSlug);

      if (!pageExists) {
        const homePage = curList.find((p) => p.slug === 'home');
        if (homePage) {
          const oldSections = homePage.sections || [];
          const newSections = [...oldSections];
          if (typeof insertIndex === 'number' && insertIndex >= 0) {
            newSections.splice(insertIndex, 0, section);
          } else {
            newSections.push(section);
          }
          return {
            ...prev,
            cmsPages: curList.map((p) => (p.slug === 'home' ? { ...p, sections: newSections } : p)),
          };
        }
        return prev;
      }

      const oldSections = pageExists.sections || [];
      const newSections = [...oldSections];
      if (typeof insertIndex === 'number' && insertIndex >= 0) {
        newSections.splice(insertIndex, 0, section);
      } else {
        newSections.push(section);
      }

      return {
        ...prev,
        cmsPages: curList.map((p) =>
          p.slug === targetSlug || p.id === targetSlug ? { ...p, sections: newSections } : p
        ),
      };
    });
    showToast(`Added section "${section.title}" to page`, 's');
  };

  // Find dynamic page if active (excluding built-in pages so home is never duplicated)
  const dynamicPagesList = Array.isArray(db.cmsPages)
    ? db.cmsPages
    : Array.isArray(db.pages)
    ? db.pages
    : [];

  const builtInPages = ['generator', 'ads', 'dubbing', 'thematic', 'pricing', 'profile', 'account', 'admin', 'blog'];

  // Check if home or dynamic page
  const isHomePage = activePage === 'home';
  const homeDynamicPage = dynamicPagesList.find((p) => p.slug === 'home');

  const currentDynamicPage = !builtInPages.includes(activePage) && activePage !== 'home'
    ? dynamicPagesList.find(
        (p) => p && (p.slug === activePage || p.id === activePage)
      )
    : null;
  const isBlogRoute = activePage === 'blog' || activePage.startsWith('blog:');
  const blogPostSlug = activePage.startsWith('blog:') ? activePage.replace('blog:', '') : undefined;

  // Compute theme background
  const pageBgStyle: React.CSSProperties = db.themeDesign
    ? {
        background: `linear-gradient(${db.themeDesign.bgAngle || 135}deg, ${db.themeDesign.bgGradientFrom || '#FFF5F0'} 0%, ${db.themeDesign.bgGradientVia || '#FFFDF9'} 50%, ${db.themeDesign.bgGradientTo || '#F0FAF7'} 100%)`,
      }
    : {};

  const themeDesign = db.themeDesign;

  return (
    <div className={`relative min-h-screen ${themeDesign?.fullGlassMode ? 'full-glass-active' : ''}`} style={pageBgStyle}>
      {/* GLOBAL BACKGROUND WALLPAPER LAYER */}
      {themeDesign?.bgImageUrl && (
        <div
          className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat bg-fixed transition-all duration-700"
          style={{
            backgroundImage: `url(${themeDesign.bgImageUrl})`,
          }}
        />
      )}

      {/* GLOBAL BACKGROUND VIDEO LAYER */}
      {themeDesign?.bgVideoUrl && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
            src={themeDesign.bgVideoUrl}
          />
        </div>
      )}

      {/* GLOBAL BACKGROUND DARKENING OVERLAY */}
      {(themeDesign?.bgImageUrl || themeDesign?.bgVideoUrl) && (
        <div
          className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-300"
          style={{
            backgroundColor: `rgba(0, 0, 0, ${(themeDesign.bgOverlayDarkness ?? 10) / 100})`,
          }}
        />
      )}

      {/* GLOBAL BACKGROUND WATERMARK LOGO */}
      {themeDesign?.bgLogoUrl && (
        <div
          className={`fixed pointer-events-none z-0 transition-all duration-500 ${
            themeDesign.bgLogoPosition === 'bottom-right'
              ? 'bottom-8 right-8'
              : themeDesign.bgLogoPosition === 'top-right'
              ? 'top-24 right-8'
              : themeDesign.bgLogoPosition === 'pattern'
              ? 'inset-0 flex flex-wrap items-center justify-around gap-20 p-10 overflow-hidden'
              : 'inset-0 flex items-center justify-center'
          }`}
          style={{
            opacity: (themeDesign.bgLogoOpacity ?? 12) / 100,
          }}
        >
          {themeDesign.bgLogoPosition === 'pattern' ? (
            Array.from({ length: 6 }).map((_, i) => (
              <img
                key={i}
                src={themeDesign.bgLogoUrl}
                alt="Watermark pattern"
                className="w-32 h-32 object-contain grayscale"
              />
            ))
          ) : (
            <img
              src={themeDesign.bgLogoUrl}
              alt="Watermark logo"
              className="max-w-[420px] max-h-[420px] w-auto h-auto object-contain select-none"
            />
          )}
        </div>
      )}

      {/* Custom CSS & Scripts Injection */}
      {db.customCode?.customCss && (
        <style dangerouslySetInnerHTML={{ __html: db.customCode.customCss }} />
      )}

      {/* Toast Notification Container */}
      <div className="fixed top-16 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto p-3 rounded-2xl shadow-xl backdrop-blur-xl border flex items-center gap-2.5 text-xs font-semibold animate-fadeIn ${
              t.type === 's'
                ? 'bg-white/95 text-emerald-900 border-emerald-200 shadow-emerald-500/10'
                : t.type === 'e'
                ? 'bg-white/95 text-rose-900 border-rose-200 shadow-rose-500/10'
                : 'bg-white/95 text-slate-900 border-orange-200 shadow-orange-500/10'
            }`}
          >
            {t.type === 's' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : t.type === 'e' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-orange-600 flex-shrink-0" />
            )}
            <span className="flex-1 leading-snug">{t.text}</span>
          </div>
        ))}
      </div>

      {/* ADMIN PANEL VIEW */}
      {isAdminOpen ? (
        <AdminPanel
          db={db}
          onUpdateDb={handleUpdateDb}
          onExitAdmin={() => setIsAdminOpen(false)}
          showToast={showToast}
          onOpenPricing={() => {
            setIsAdminOpen(false);
            setActivePage('pricing');
          }}
          onPreviewPage={(slug) => {
            setIsAdminOpen(false);
            setActivePage(slug);
          }}
        />
      ) : (
        <>
          {/* Global Maintenance Mode Screen */}
          {db.settings.maintenance && (
            <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-2xl text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
              <div className="p-4 rounded-3xl bg-orange-500/20 border border-orange-500/40 text-orange-400">
                <Wrench className="w-12 h-12 animate-pulse" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black font-['Outfit']">
                System Under Scheduled Maintenance
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
                We are currently upgrading our AI models and video rendering engines. We will be back online shortly.
              </p>
              <button
                type="button"
                onClick={() => setAuthModalState({ isOpen: true, mode: 'admin' })}
                className="py-2.5 px-6 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-500/30 transition"
              >
                <Shield className="w-4 h-4" />
                <span>Admin Login</span>
              </button>
            </div>
          )}

          {/* Top Header */}
          <LiveFrontendToolbar
            session={session}
            isAdmin={isAdminOpen}
            isEditMode={isEditMode}
            onToggleEditMode={() => setIsEditMode(!isEditMode)}
            currentPageSlug={activePage}
            onSelectPage={(slug) => setActivePage(slug)}
            onOpenSectionDrawer={() => {
              setSectionInsertIndex(undefined);
              setIsSectionDrawerOpen(true);
            }}
            onOpenNewPageModal={() => setIsCreatePageModalOpen(true)}
            onOpenArchitectureModal={() => setIsArchitectureModalOpen(true)}
            onOpenAdminPanel={() => setIsAdminOpen(true)}
            onOpenMenuManager={() => setIsMenuManagerOpen(true)}
            cmsPages={dynamicPagesList}
          />

          <Header
            db={db}
            session={session}
            activePage={activePage}
            onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
            onNavigate={(page) => setActivePage(page)}
            onLogout={() => {
              setSession(null);
              showToast('Signed out successfully', 'i');
              setActivePage('home');
            }}
          />

          {/* Top Header Ad Banner (if configured) */}
          <div className="pt-20 px-2 sm:px-4 max-w-7xl mx-auto">
            <AdBanner
              db={db}
              position="header_top"
              onUpdateDb={handleUpdateDb}
            />
          </div>

          {/* Main Content Area */}
          <main className="pt-2 pb-28 px-2 sm:px-4">
            {activePage === 'home' && (
              <HomeSection
                db={db}
                session={session}
                onNavigate={(p) => setActivePage(p)}
                onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
              />
            )}

            {activePage === 'generator' && (
              <GeneratorSection
                db={db}
                session={session}
                onUseQuota={handleUseQuota}
                onAddContent={(t) => handleAddContent(t, 'video')}
                showToast={showToast}
                onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
                onOpenPricing={() => setActivePage('pricing')}
              />
            )}

            {activePage === 'ads' && (
              <AdsSection
                db={db}
                session={session}
                onUseQuota={handleUseQuota}
                onAddContent={(t) => handleAddContent(t, 'ads')}
                showToast={showToast}
                onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
                onOpenPricing={() => setActivePage('pricing')}
              />
            )}

            {activePage === 'dubbing' && (
              <DubbingSection
                db={db}
                session={session}
                onUseQuota={handleUseQuota}
                onAddContent={(t) => handleAddContent(t, 'dubbing')}
                showToast={showToast}
                onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
                onOpenPricing={() => setActivePage('pricing')}
              />
            )}

            {activePage === 'thematic' && (
              <ThematicSection
                db={db}
                session={session}
                onUseQuota={handleUseQuota}
                onAddContent={(t) => handleAddContent(t, 'thematic')}
                showToast={showToast}
                onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
                onOpenPricing={() => setActivePage('pricing')}
              />
            )}

            {activePage === 'pricing' && (
              <PricingSection
                db={db}
                session={session}
                onUpgradePlan={handleUpgradePlan}
                onOpenPaymentModal={handleOpenPaymentModal}
                onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
              />
            )}

            {(activePage === 'profile' || activePage === 'account') && (
              <ProfileSection
                db={db}
                session={session}
                onUpdateUser={handleUpdateUser}
                onLogout={() => {
                  setSession(null);
                  showToast('Signed out successfully', 'i');
                  setActivePage('home');
                }}
                onOpenPricing={() => setActivePage('pricing')}
                onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
                onNavigate={(page) => setActivePage(page)}
                onDeleteContent={handleDeleteContent}
                showToast={showToast}
              />
            )}

            {/* DYNAMIC CMS PAGE RENDERER */}
            {currentDynamicPage && (
              <DynamicPageView
                page={currentDynamicPage}
                db={db}
                session={session}
                isEditMode={isEditMode && (session?.role === 'admin' || session?.role === 'editor')}
                onNavigate={(p) => setActivePage(p)}
                onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
                onOpenSectionDrawer={(idx) => {
                  setSectionInsertIndex(idx);
                  setIsSectionDrawerOpen(true);
                }}
                onUpdateDb={handleUpdateDb}
                onDeletePage={(slug) => {
                  handleUpdateDb((prev) => {
                    const curList = Array.isArray(prev.cmsPages) ? prev.cmsPages : Array.isArray(prev.pages) ? prev.pages : [];
                    const updated = curList.filter((p) => p.slug !== slug && p.id !== slug);
                    return {
                      ...prev,
                      cmsPages: updated,
                      pages: updated,
                    };
                  });
                  setActivePage('home');
                  showToast('Page removed successfully', 'i');
                }}
                showToast={showToast}
              />
            )}

            {/* BLOG CMS ARTICLES RENDERER */}
            {isBlogRoute && (
              <BlogView
                db={db}
                postSlug={blogPostSlug}
                onNavigate={(p) => setActivePage(p)}
                showToast={showToast}
              />
            )}
          </main>

          {/* Bottom Ad Banner (if configured) */}
          <div className="px-2 sm:px-4 max-w-7xl mx-auto pb-6">
            <AdBanner
              db={db}
              position="bottom_bar"
              onUpdateDb={handleUpdateDb}
            />
          </div>

          {/* Global Rich Footer & Contact Suite */}
          <Footer
            db={db}
            activePage={activePage}
            onNavigate={(p) => setActivePage(p)}
            onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
            onOpenAdminDirectly={() => setIsAdminOpen(true)}
            showToast={showToast}
          />

          {/* Bottom Floating Navigation */}
          <BottomNav
            db={db}
            activePage={activePage}
            onNavigate={(page) => setActivePage(page)}
          />

          {/* Split Auth & Professional Ad Banner Modal */}
          <AuthModal
            isOpen={authModalState.isOpen}
            initialMode={authModalState.mode}
            onClose={() => setAuthModalState({ isOpen: false, mode: 'login' })}
            db={db}
            onLoginSuccess={(user) => {
              setSession(user);
              logActivity(`User "${user.name}" logged in`);
            }}
            onAdminLoginSuccess={() => {
              setIsAdminOpen(true);
              logActivity('Administrator opened Control Suite');
            }}
            onRegisterUser={(newUser) => {
              handleUpdateDb((prev) => ({
                ...prev,
                users: [newUser, ...prev.users],
              }));
              setSession({ id: newUser.id, name: newUser.name, role: newUser.role || 'user' });
              logActivity(`New user "${newUser.name}" created account`);
            }}
            onOpenPricing={() => {
              setAuthModalState({ isOpen: false, mode: 'login' });
              setActivePage('pricing');
            }}
            showToast={showToast}
          />

          {/* Architecture & SQL Guide Modal */}
          <ArchitectureGuideModal
            isOpen={isArchitectureModalOpen}
            onClose={() => setIsArchitectureModalOpen(false)}
            showToast={showToast}
          />

          {/* Create Dynamic Page Modal */}
          <CreatePageModal
            isOpen={isCreatePageModalOpen}
            onClose={() => setIsCreatePageModalOpen(false)}
            existingPages={dynamicPagesList}
            onCreatePage={(newPage) => {
              handleUpdateDb((prev) => ({
                ...prev,
                cmsPages: [...(prev.cmsPages || []), newPage],
                pages: [...(prev.pages || []), newPage],
              }));
              setActivePage(newPage.slug);
              showToast(`Created new page "/${newPage.slug}"`, 's');
            }}
          />

          {/* Section Catalog & Builder Drawer */}
          <SectionBuilderDrawer
            isOpen={isSectionDrawerOpen}
            onClose={() => setIsSectionDrawerOpen(false)}
            insertPositionText={
              typeof sectionInsertIndex === 'number'
                ? `Section position ${sectionInsertIndex + 1}`
                : `End of "/${activePage}" page`
            }
            insertIndex={sectionInsertIndex}
            onAddSection={(sec, idx) => handleAddSectionToActivePage(sec, idx)}
          />

          {/* Navigation Menu Manager Modal */}
          <MenuManagerModal
            isOpen={isMenuManagerOpen}
            onClose={() => setIsMenuManagerOpen(false)}
            db={db}
            onSaveMenus={(updatedMenus) => {
              handleUpdateDb((prev) => ({
                ...prev,
                menus: updatedMenus,
              }));
            }}
            showToast={showToast}
          />

          {/* Payment / Bank Deposit Checkout Modal */}
          <PaymentCheckoutModal
            isOpen={paymentModalState.isOpen}
            onClose={() => setPaymentModalState({ isOpen: false, plan: null, billingCycle: 'monthly' })}
            plan={paymentModalState.plan}
            billingCycle={paymentModalState.billingCycle}
            db={db}
            session={session}
            onSubmitPayment={handleSubmitPaymentRequest}
            showToast={showToast}
          />
        </>
      )}
    </div>
  );
}
