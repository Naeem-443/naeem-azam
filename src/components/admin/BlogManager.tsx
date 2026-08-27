import React, { useState } from 'react';
import { AppDatabase, BlogPost } from '../../types';
import { 
  BookOpen, Plus, Trash2, Edit3, Eye, Copy, 
  Calendar, Clock, User, Sparkles, Tag, CheckCircle2, Search
} from 'lucide-react';

interface BlogManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const BlogManager: React.FC<BlogManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [showNewPostModal, setShowNewPostModal] = useState(false);

  // New Post Form State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('AI Workflows');
  const [author, setAuthor] = useState('AI Master Team');
  const [readTime, setReadTime] = useState('4 min read');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [tagInput, setTagInput] = useState('AI, Video, Production');

  const blogList: BlogPost[] = Array.isArray(db.blog)
    ? db.blog
    : Array.isArray(db.blogs)
    ? db.blogs
    : [];

  const filteredPosts = blogList.filter(
    (p) => {
      if (!p) return false;
      const q = (searchQuery || '').trim().toLowerCase();
      if (!q) return true;
      const title = (p.title || '').toLowerCase();
      const cat = (p.category || '').toLowerCase();
      return title.includes(q) || cat.includes(q);
    }
  );

  const editingPost = blogList.find((p) => p && p.id === editingPostId);

  // Create post
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast('Please provide a title and article content', 'e');
      return;
    }

    const cleanSlug = (slug.trim() || title.toLowerCase().replace(/[^a-z0-9-_]/g, '-')).toLowerCase();
    const tagsArray = tagInput.split(',').map((t) => t.trim()).filter(Boolean);

    const newPost: BlogPost = {
      id: 'post-' + Date.now(),
      title: title.trim(),
      slug: cleanSlug,
      category: category.trim(),
      author: author.trim(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      readTime: readTime.trim(),
      excerpt: excerpt.trim() || title.trim(),
      content: content.trim(),
      featuredImage: featuredImage.trim() || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
      tags: tagsArray,
      status: 'published',
      views: 0,
    };

    onUpdateDb((prev) => ({
      ...prev,
      blog: [newPost, ...(prev.blog || [])],
    }));

    setShowNewPostModal(false);
    setTitle('');
    setSlug('');
    setExcerpt('');
    setContent('');
    setEditingPostId(newPost.id);
    showToast(`Published article: "${newPost.title}"`, 's');
  };

  // Delete post
  const handleDeletePost = (id: string, postTitle: string) => {
    if (confirm(`Are you sure you want to delete article "${postTitle}"?`)) {
      onUpdateDb((prev) => ({
        ...prev,
        blog: prev.blog.filter((p) => p.id !== id),
      }));
      if (editingPostId === id) setEditingPostId(null);
      showToast('Article deleted', 'i');
    }
  };

  // Update field on active editing post
  const handleUpdateField = (field: keyof BlogPost, value: any) => {
    if (!editingPostId) return;
    onUpdateDb((prev) => ({
      ...prev,
      blog: prev.blog.map((p) => (p.id === editingPostId ? { ...p, [field]: value } : p)),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              Editorial Studio
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Blog Posts & Creative Articles ({db.blog?.length || 0})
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
              placeholder="Search articles..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowNewPostModal(true)}
            className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Write Article</span>
          </button>
        </div>
      </div>

      {/* Grid: Left Posts List + Right Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* POSTS LIST (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
            {filteredPosts.map((post) => {
              const isSelected = editingPostId === post.id;
              return (
                <div
                  key={post.id}
                  onClick={() => setEditingPostId(post.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-orange-500/10 border-orange-500/80 shadow-md ring-1 ring-orange-500/30'
                      : 'bg-white/80 hover:bg-white border-white/80 shadow-xs'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {post.featuredImage && (
                      <img
                        src={post.featuredImage}
                        alt={post.title}
                        className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                      />
                    )}
                    <div className="truncate">
                      <h4 className="font-extrabold text-xs text-slate-900 truncate font-['Outfit']">
                        {post.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {post.category} • {post.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                    <span
                      className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-full ${
                        post.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {post.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id, post.title)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* POST EDITOR (7 Cols) */}
        <div className="lg:col-span-7">
          {editingPost ? (
            <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4 max-h-[640px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
                  Edit Article: {editingPost.title}
                </h4>
                <button
                  type="button"
                  onClick={() => setEditingPostId(null)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-800"
                >
                  Close
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Article Title
                </label>
                <input
                  type="text"
                  value={editingPost.title}
                  onChange={(e) => handleUpdateField('title', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editingPost.category}
                    onChange={(e) => handleUpdateField('category', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Author
                  </label>
                  <input
                    type="text"
                    value={editingPost.author}
                    onChange={(e) => handleUpdateField('author', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Featured Image URL
                </label>
                <input
                  type="url"
                  value={editingPost.featuredImage || ''}
                  onChange={(e) => handleUpdateField('featuredImage', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Brief Excerpt / Summary
                </label>
                <textarea
                  rows={2}
                  value={editingPost.excerpt}
                  onChange={(e) => handleUpdateField('excerpt', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Full Article Body
                </label>
                <textarea
                  rows={10}
                  value={editingPost.content}
                  onChange={(e) => handleUpdateField('content', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs leading-relaxed"
                />
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 bg-white/60 rounded-3xl border border-white/80 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-slate-400" />
              <h4 className="font-extrabold text-sm text-slate-700 font-['Outfit']">
                Select an Article to Edit
              </h4>
              <p className="text-xs text-slate-500 max-w-xs">
                Click any post on the left to edit its markdown text, featured cover, author, category, or publishing state.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* CREATE ARTICLE MODAL */}
      {showNewPostModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePost}
            className="bg-white rounded-3xl p-6 max-w-lg w-full border border-white/80 shadow-2xl space-y-4 animate-scaleUp max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
                Write New Blog Article
              </h3>
              <button
                type="button"
                onClick={() => setShowNewPostModal(false)}
                className="text-slate-400 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Article Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. How to Craft 4K Viral Cinematic Ads with AI"
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Author Name
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Featured Cover Image URL
              </label>
              <input
                type="url"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Summary / Excerpt
              </label>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Short lead preview for cards..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Full Article Content *
              </label>
              <textarea
                rows={6}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your article narrative..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowNewPostModal(false)}
                className="py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black shadow-md transition"
              >
                Publish Article
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
