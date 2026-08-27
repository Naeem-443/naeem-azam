import React, { useState } from 'react';
import { 
  X, Menu, Plus, ArrowUp, ArrowDown, Trash2, Check, 
  ExternalLink, Eye, EyeOff, GripVertical 
} from 'lucide-react';
import { AppDatabase, CmsPage, MenuItem } from '../../types';

interface MenuManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  db: AppDatabase;
  onSaveMenus: (updatedMenus: any) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const MenuManagerModal: React.FC<MenuManagerModalProps> = ({
  isOpen,
  onClose,
  db,
  onSaveMenus,
  showToast,
}) => {
  if (!isOpen) return null;

  const currentMenus = db.menus || { headerMenu: [], bottomMenu: [], footerQuickLinks: [] };
  const [headerItems, setHeaderItems] = useState<MenuItem[]>(currentMenus.headerMenu || []);
  const [footerItems, setFooterItems] = useState<MenuItem[]>(currentMenus.footerQuickLinks || []);
  const [activeTab, setActiveTab] = useState<'header' | 'footer'>('header');

  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const handleMoveUp = (items: MenuItem[], setItems: React.Dispatch<React.SetStateAction<MenuItem[]>>, idx: number) => {
    if (idx === 0) return;
    const clone = [...items];
    const temp = clone[idx - 1];
    clone[idx - 1] = clone[idx];
    clone[idx] = temp;
    setItems(clone);
  };

  const handleMoveDown = (items: MenuItem[], setItems: React.Dispatch<React.SetStateAction<MenuItem[]>>, idx: number) => {
    if (idx === items.length - 1) return;
    const clone = [...items];
    const temp = clone[idx + 1];
    clone[idx + 1] = clone[idx];
    clone[idx] = temp;
    setItems(clone);
  };

  const handleToggleVisible = (items: MenuItem[], setItems: React.Dispatch<React.SetStateAction<MenuItem[]>>, idx: number) => {
    const clone = [...items];
    clone[idx] = { ...clone[idx], visible: !clone[idx].visible };
    setItems(clone);
  };

  const handleDelete = (items: MenuItem[], setItems: React.Dispatch<React.SetStateAction<MenuItem[]>>, idx: number) => {
    const clone = items.filter((_, i) => i !== idx);
    setItems(clone);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newUrl.trim()) return;

    const newItem: MenuItem = {
      id: `menu-item-${Date.now()}`,
      label: newLabel.trim(),
      url: newUrl.trim(),
      visible: true,
      openNewTab: false,
    };

    if (activeTab === 'header') {
      setHeaderItems([...headerItems, newItem]);
    } else {
      setFooterItems([...footerItems, newItem]);
    }

    setNewLabel('');
    setNewUrl('');
    showToast('Menu item added', 's');
  };

  const handleSave = () => {
    onSaveMenus({
      ...currentMenus,
      headerMenu: headerItems,
      footerQuickLinks: footerItems,
    });
    showToast('Navigation menus updated successfully!', 's');
    onClose();
  };

  const currentList = activeTab === 'header' ? headerItems : footerItems;
  const setList = activeTab === 'header' ? setHeaderItems : setFooterItems;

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
              <Menu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">Navigation Menu Manager</h3>
              <p className="text-xs text-slate-500">Reorder links, add custom pages, and toggle visibility.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-white px-5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('header')}
            className={`py-3 px-4 border-b-2 transition ${
              activeTab === 'header' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500'
            }`}
          >
            Header Navigation Menu ({headerItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('footer')}
            className={`py-3 px-4 border-b-2 transition ${
              activeTab === 'footer' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500'
            }`}
          >
            Footer Quick Links ({footerItems.length})
          </button>
        </div>

        {/* List of Menu Items */}
        <div className="p-5 overflow-y-auto space-y-2.5 flex-1">
          {currentList.map((item, index) => (
            <div
              key={item.id || index}
              className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition ${
                item.visible !== false ? 'bg-slate-50 border-slate-200' : 'bg-slate-100/50 border-slate-200 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <GripVertical className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-xs text-slate-900 truncate">{item.label}</h4>
                  <span className="text-[10px] text-slate-500 font-mono">/{item.url}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMoveUp(currentList, setList, index)}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-600 disabled:opacity-30 transition"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === currentList.length - 1}
                  onClick={() => handleMoveDown(currentList, setList, index)}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-600 disabled:opacity-30 transition"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleVisible(currentList, setList, index)}
                  className={`p-1 rounded-lg hover:bg-slate-200 transition ${
                    item.visible !== false ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                  title={item.visible !== false ? 'Visible' : 'Hidden'}
                >
                  {item.visible !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(currentList, setList, index)}
                  className="p-1 rounded-lg hover:bg-rose-100 text-rose-600 transition"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {/* Quick Add Form */}
          <form onSubmit={handleAddItem} className="pt-3 border-t border-slate-100 flex items-center gap-2">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Label (e.g. Services)"
              className="flex-1 p-2 rounded-xl border border-slate-300 text-xs text-slate-800 outline-none"
            />
            <input
              type="text"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="slug (e.g. services)"
              className="flex-1 p-2 rounded-xl border border-slate-300 text-xs text-slate-800 outline-none font-mono"
            />
            <button
              type="submit"
              className="py-2 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs transition cursor-pointer flex-shrink-0"
            >
              + Add
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-xs transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="py-2 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save Navigation</span>
          </button>
        </div>
      </div>
    </div>
  );
};
