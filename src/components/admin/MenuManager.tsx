import React, { useState } from 'react';
import { AppDatabase, MenuConfig, MenuItem } from '../../types';
import { 
  Menu, Plus, Trash2, Edit3, ArrowUp, ArrowDown, 
  ExternalLink, Sparkles, CheckCircle2, Link2, Eye
} from 'lucide-react';
import { DynamicIcon } from '../DynamicIcon';

interface MenuManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const MenuManager: React.FC<MenuManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const [selectedMenu, setSelectedMenu] = useState<'headerMenu' | 'bottomMenu' | 'footerQuickLinks' | 'footerLegalLinks'>('headerMenu');
  const [showAddModal, setShowAddModal] = useState(false);

  // New item form
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [icon, setIcon] = useState('Sparkles');
  const [badge, setBadge] = useState('');
  const [target, setTarget] = useState<'_self' | '_blank'>('_self');

  const currentItems: MenuItem[] = (db.menus && db.menus[selectedMenu]) || [];

  const updateMenu = (updater: (items: MenuItem[]) => MenuItem[]) => {
    onUpdateDb((prev) => ({
      ...prev,
      menus: {
        ...(prev.menus || {}),
        [selectedMenu]: updater(prev.menus?.[selectedMenu] || []),
      },
    }));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    updateMenu((items) => {
      const newItems = [...items];
      const temp = newItems[index - 1];
      newItems[index - 1] = newItems[index];
      newItems[index] = temp;
      return newItems;
    });
    showToast('Menu item moved up', 'i');
  };

  const handleMoveDown = (index: number) => {
    if (index >= currentItems.length - 1) return;
    updateMenu((items) => {
      const newItems = [...items];
      const temp = newItems[index + 1];
      newItems[index + 1] = newItems[index];
      newItems[index] = temp;
      return newItems;
    });
    showToast('Menu item moved down', 'i');
  };

  const handleDelete = (id: string, itemLabel: string) => {
    if (confirm(`Remove "${itemLabel}" from menu?`)) {
      updateMenu((items) => items.filter((i) => i.id !== id));
      showToast('Menu item removed', 'i');
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !url.trim()) {
      showToast('Please provide a label and URL/route', 'e');
      return;
    }

    const newItem: MenuItem = {
      id: 'menu-' + Date.now(),
      label: label.trim(),
      url: url.trim(),
      icon: icon.trim() || undefined,
      badge: badge.trim() || undefined,
      target,
    };

    updateMenu((items) => [...items, newItem]);
    setShowAddModal(false);
    setLabel('');
    setUrl('');
    setBadge('');
    showToast(`Added "${newItem.label}" to menu`, 's');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <Menu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              Site Navigation
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Header & Footer Navigation Menus
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Menu Item</span>
        </button>
      </div>

      {/* Menu selector tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white/70 backdrop-blur-md rounded-2xl border border-white/80">
        {[
          { key: 'headerMenu', label: 'Main Header Navigation' },
          { key: 'bottomMenu', label: 'Floating Mobile / Bottom Bar' },
          { key: 'footerQuickLinks', label: 'Footer Quick Links' },
          { key: 'footerLegalLinks', label: 'Footer Legal & Policy Links' },
        ].map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setSelectedMenu(m.key as any)}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition ${
              selectedMenu === m.key
                ? 'bg-orange-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Items list */}
      <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase">
          <span>Menu Item & Destination</span>
          <span>Order & Actions</span>
        </div>

        <div className="space-y-2">
          {currentItems.map((item, idx) => (
            <div
              key={item.id}
              className="p-3 rounded-2xl bg-slate-50 hover:bg-white border border-slate-200/80 transition flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold">
                  {idx + 1}
                </span>
                {item.icon && (
                  <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                    <DynamicIcon name={item.icon} className="w-4 h-4" />
                  </div>
                )}
                <div className="truncate">
                  <div className="flex items-center gap-2">
                    <h5 className="font-extrabold text-xs text-slate-900 truncate">
                      {item.label}
                    </h5>
                    {item.badge && (
                      <span className="text-[9px] uppercase font-black px-1.5 py-0.5 rounded bg-orange-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {item.url}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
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
                  disabled={idx === currentItems.length - 1}
                  onClick={() => handleMoveDown(idx)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 disabled:opacity-30 text-slate-600"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.label)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {currentItems.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-500">
              No menu items yet in this menu. Click "Add Menu Item" above to add one.
            </div>
          )}
        </div>
      </div>

      {/* ADD ITEM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddItem}
            className="bg-white rounded-3xl p-6 max-w-md w-full border border-white/80 shadow-2xl space-y-4 animate-scaleUp"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
                Add Menu Navigation Item
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Menu Label Text *
              </label>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Video Studio or Pricing"
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Destination URL or Route *
              </label>
              <input
                type="text"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="e.g. generator, pricing, or https://..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Icon Name
                </label>
                <input
                  type="text"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  placeholder="Sparkles, Film, Zap"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Badge Tag (Optional)
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="PRO, HOT, NEW"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black shadow-md transition"
              >
                Add to Menu
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
