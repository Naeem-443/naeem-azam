import React from 'react';
import { PageId, AppDatabase } from '../types';
import { DynamicIcon } from './DynamicIcon';

interface BottomNavProps {
  db: AppDatabase;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  db,
  activePage,
  onNavigate,
}) => {
  const navItems = db.site.nav.filter((item) => {
    if (!item.on) return false;
    if (item.id === 'generator' && !db.features.video) return false;
    if (item.id === 'ads' && !db.features.ads) return false;
    if (item.id === 'dubbing' && !db.features.dubbing) return false;
    if (item.id === 'thematic' && !db.features.thematic) return false;
    return true;
  });

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-40 px-3 pb-2 pt-1 pointer-events-none">
      <nav className="pointer-events-auto w-full bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 rounded-3xl p-1.5 flex items-center justify-around shadow-2xl shadow-orange-600/35 border border-white/30 backdrop-blur-xl">
        {navItems.map((item) => {
          const isActive = activePage === item.id || 
            (item.id === 'profile' && activePage === 'account') ||
            (item.id === 'account' && activePage === 'profile');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl min-w-[56px] transition-all duration-200 ${
                isActive
                  ? 'bg-white/25 text-white shadow-inner scale-105 font-bold'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <DynamicIcon name={item.icon} className="w-4 h-4 mb-0.5" />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
