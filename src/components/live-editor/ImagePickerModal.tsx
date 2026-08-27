import React, { useState } from 'react';
import { X, Image as ImageIcon, Upload, Link2, Check, Sparkles } from 'lucide-react';
import { MediaItem } from '../../types';

interface ImagePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUrl: string;
  onSelectImage: (newUrl: string, altText?: string) => void;
  mediaLibrary?: MediaItem[];
  title?: string;
}

export const ImagePickerModal: React.FC<ImagePickerModalProps> = ({
  isOpen,
  onClose,
  currentUrl,
  onSelectImage,
  mediaLibrary = [],
  title = 'Change Image & Media',
}) => {
  const [url, setUrl] = useState(currentUrl);
  const [alt, setAlt] = useState('');
  const [activeTab, setActiveTab] = useState<'url' | 'upload' | 'library' | 'stock'>('url');

  if (!isOpen) return null;

  const STOCK_PRESETS = [
    { title: 'AI Neural Cyberpunk', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80' },
    { title: 'Studio Video Production', url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80' },
    { title: 'Modern Workspace AI', url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=80' },
    { title: 'Glowing Digital Waves', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80' },
    { title: 'Audio Sound Mixing', url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80' },
    { title: 'Cinematic Camera Lens', url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80' },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const resultStr = event.target.result as string;
          setUrl(resultStr);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApply = () => {
    if (url.trim()) {
      onSelectImage(url.trim(), alt.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden text-slate-900 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">{title}</h3>
              <p className="text-xs text-slate-500">Choose from presets, media library, URL, or upload from device.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-white px-5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition ${activeTab === 'url' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Image URL</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stock')}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition ${activeTab === 'stock' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curated Stock</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition ${activeTab === 'upload' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload File</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Live Preview Box */}
          <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-200 flex-shrink-0 border border-slate-300">
              {url ? (
                <img src={url} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <ImageIcon className="w-6 h-6" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Image Preview</span>
              <p className="text-xs text-slate-700 truncate font-mono mt-0.5">{url || 'No image selected'}</p>
            </div>
          </div>

          {activeTab === 'url' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Image URL</label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-800 text-xs outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Alt Description</label>
                <input
                  type="text"
                  value={alt}
                  onChange={(e) => setAlt(e.target.value)}
                  placeholder="Descriptive caption for accessibility"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-800 text-xs outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'stock' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {STOCK_PRESETS.map((stock, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setUrl(stock.url);
                    setAlt(stock.title);
                  }}
                  className={`group relative rounded-xl overflow-hidden border-2 text-left transition ${
                    url === stock.url ? 'border-orange-500 ring-2 ring-orange-500/30' : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img src={stock.url} alt={stock.title} className="w-full h-24 object-cover group-hover:scale-105 transition" />
                  <div className="p-1.5 bg-white/95 text-[10px] font-bold text-slate-800 truncate">
                    {stock.title}
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-3">
              <label className="border-2 border-dashed border-slate-300 hover:border-orange-400 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer bg-slate-50 hover:bg-orange-50/50 transition">
                <Upload className="w-8 h-8 text-orange-500" />
                <span className="font-bold text-xs text-slate-700">Click to upload from device</span>
                <span className="text-[10px] text-slate-400">Supports JPG, PNG, WEBP, SVG up to 10MB</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          )}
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
            onClick={handleApply}
            className="py-2 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Image</span>
          </button>
        </div>
      </div>
    </div>
  );
};
