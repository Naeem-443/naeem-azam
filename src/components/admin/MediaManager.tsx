import React, { useState, useRef } from 'react';
import { AppDatabase, MediaItem } from '../../types';
import { 
  Image as ImageIcon, Upload, Trash2, Copy, Search, 
  ExternalLink, CheckCircle2, Film, FileText, Sparkles, Plus, Edit2
} from 'lucide-react';

interface MediaManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const MediaManager: React.FC<MediaManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [altInput, setAltInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<'images' | 'icons' | 'videos' | 'banners'>('images');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredMedia = (db.media || []).filter((item) => {
    if (!item) return false;
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const q = (searchQuery || '').trim().toLowerCase();
    if (!q) return matchesCat;
    const nameMatch = (item.name || '').toLowerCase().includes(q);
    const altMatch = (item.alt || '').toLowerCase().includes(q);
    const matchesSearch = nameMatch || altMatch;
    return matchesCat && matchesSearch;
  });

  // Handle file upload (drag or browse)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const newItem: MediaItem = {
        id: 'media-' + Date.now(),
        name: file.name.replace(/\.[^/.]+$/, ''),
        url: dataUrl,
        type: file.type.startsWith('video') ? 'video' : 'image',
        size: `${Math.round(file.size / 1024)} KB`,
        uploadedAt: new Date().toLocaleDateString(),
        category: categoryInput,
        alt: nameInput || file.name,
      };

      onUpdateDb((prev) => ({
        ...prev,
        media: [newItem, ...(prev.media || [])],
      }));

      showToast(`Uploaded "${file.name}" to Media Library`, 's');
      setShowUploadModal(false);
      setUrlInput('');
      setNameInput('');
      setAltInput('');
    };

    reader.readAsDataURL(file);
  };

  // Add via Direct URL
  const handleAddViaUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      showToast('Please enter a valid image URL', 'e');
      return;
    }

    const newItem: MediaItem = {
      id: 'media-' + Date.now(),
      name: nameInput.trim() || 'Custom Asset',
      url: urlInput.trim(),
      type: 'image',
      size: 'Remote URL',
      uploadedAt: new Date().toLocaleDateString(),
      category: categoryInput,
      alt: altInput.trim() || nameInput.trim() || 'Media Asset',
    };

    onUpdateDb((prev) => ({
      ...prev,
      media: [newItem, ...(prev.media || [])],
    }));

    showToast('Asset URL added to Media Library', 's');
    setShowUploadModal(false);
    setUrlInput('');
    setNameInput('');
    setAltInput('');
  };

  // Copy URL
  const handleCopyUrl = (url: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      showToast('Media URL copied to clipboard!', 's');
    }
  };

  // Delete media item
  const handleDeleteMedia = (id: string, name: string) => {
    if (confirm(`Remove "${name}" from media library?`)) {
      onUpdateDb((prev) => ({
        ...prev,
        media: (prev.media || []).filter((m) => m.id !== id),
      }));
      showToast('Media item removed', 'i');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              Media Asset Hub
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Images, Logos & Video Library ({db.media?.length || 0})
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
              placeholder="Search assets..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Asset</span>
          </button>
        </div>
      </div>

      {/* Category filter tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white/70 backdrop-blur-md rounded-2xl border border-white/80 max-w-md">
        {['all', 'images', 'icons', 'banners', 'videos'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`py-1 px-3 rounded-xl text-xs font-bold capitalize transition ${
              selectedCategory === cat
                ? 'bg-orange-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredMedia.map((item) => (
          <div
            key={item.id}
            className="group rounded-2xl bg-white/80 backdrop-blur-md border border-white/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden flex flex-col"
          >
            <div className="h-32 bg-slate-100 relative overflow-hidden flex items-center justify-center">
              {item.type === 'video' ? (
                <Film className="w-10 h-10 text-slate-400" />
              ) : (
                <img
                  src={item.url}
                  alt={item.alt || item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              )}
              <span className="absolute top-2 left-2 text-[9px] uppercase font-black px-2 py-0.5 rounded bg-black/70 text-white">
                {item.category}
              </span>
            </div>

            <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <h5 className="font-bold text-xs text-slate-900 truncate" title={item.name}>
                  {item.name}
                </h5>
                <p className="text-[10px] text-slate-400 font-mono">
                  {item.size || 'Standard'} • {item.uploadedAt}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleCopyUrl(item.url)}
                  className="p-1 rounded-lg hover:bg-orange-50 text-orange-600 text-[11px] font-bold flex items-center gap-1"
                  title="Copy Direct URL"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteMedia(item.id, item.name)}
                  className="p-1 rounded-lg hover:bg-red-50 text-red-500"
                  title="Delete Asset"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredMedia.length === 0 && (
        <div className="p-12 text-center bg-white/60 backdrop-blur-md rounded-3xl border border-white/80 text-xs text-slate-500">
          No media assets found in this view. Click "Upload Asset" to add some!
        </div>
      )}

      {/* UPLOAD MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-white/80 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
                Add Asset to Media Library
              </h3>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Asset Category
              </label>
              <select
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value="images">General Images</option>
                <option value="icons">Logos & Icons</option>
                <option value="banners">Hero & Ad Banners</option>
                <option value="videos">Video Clips</option>
              </select>
            </div>

            {/* Drag & Drop File Upload Area */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Upload File from Computer
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-6 rounded-2xl border-2 border-dashed border-orange-300 hover:border-orange-500 bg-orange-50/50 hover:bg-orange-50 transition cursor-pointer text-center space-y-2"
              >
                <Upload className="w-8 h-8 text-orange-500 mx-auto" />
                <p className="text-xs font-bold text-slate-700">
                  Click to select PNG, JPG, WEBP, or MP4
                </p>
                <p className="text-[10px] text-slate-400">
                  Auto-converts and saves safely to database
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[11px] font-bold text-slate-400 uppercase">
                Or Add via Web URL
              </span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* URL Input */}
            <form onSubmit={handleAddViaUrl} className="space-y-3">
              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Image / Media URL
                </label>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Asset Name / Title
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Studio Banner 2026"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black shadow-md transition"
                >
                  Add Media
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
