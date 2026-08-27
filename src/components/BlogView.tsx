import React, { useState } from 'react';
import { BlogPost, AppDatabase } from '../types';
import { 
  Calendar, Clock, User, ArrowLeft, ArrowRight, Tag, 
  Share2, Sparkles, BookOpen, Search, CheckCircle2 
} from 'lucide-react';

interface BlogViewProps {
  db: AppDatabase;
  onNavigate: (page: string) => void;
  postSlug?: string;
  showToast?: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const BlogView: React.FC<BlogViewProps> = ({
  db,
  onNavigate,
  postSlug,
  showToast,
}) => {
  const blogList: BlogPost[] = Array.isArray(db.blog)
    ? db.blog
    : Array.isArray(db.blogs)
    ? db.blogs
    : [];

  const initialPostId = postSlug
    ? blogList.find((p) => p.slug === postSlug || p.id === postSlug)?.id || null
    : null;

  const [selectedPostId, setSelectedPostId] = useState<string | null>(initialPostId);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const publishedPosts = blogList.filter((p) => p.status === 'published');
  const categories = ['All', ...Array.from(new Set(blogList.map((p) => p.category)))];

  const filteredPosts = publishedPosts.filter((post) => {
    if (!post) return false;
    const matchesCat = selectedCategory === 'All' || post.category === selectedCategory;
    const q = (searchQuery || '').trim().toLowerCase();
    if (!q) return matchesCat;
    const titleMatch = (post.title || '').toLowerCase().includes(q);
    const excerptMatch = (post.excerpt || '').toLowerCase().includes(q);
    const tagsMatch = Array.isArray(post.tags) && post.tags.some((t) => typeof t === 'string' && t.toLowerCase().includes(q));
    const matchesSearch = titleMatch || excerptMatch || tagsMatch;
    return matchesCat && matchesSearch;
  });

  const selectedPost = blogList.find((p) => p.id === selectedPostId || p.slug === selectedPostId);

  const handleShare = (title: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      if (showToast) {
        showToast('Article link copied to clipboard!', 's');
      }
    }
  };

  if (selectedPost) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6 animate-fadeIn">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => setSelectedPostId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-600 hover:text-orange-700 p-2 rounded-xl bg-orange-50 hover:bg-orange-100 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Articles</span>
        </button>

        {/* Article Header */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
              {selectedPost.category}
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {selectedPost.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 font-['Outfit'] leading-tight">
            {selectedPost.title}
          </h1>

          <div className="flex items-center justify-between py-2 border-y border-slate-200/60 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center font-bold text-xs">
                {selectedPost.author.charAt(0)}
              </div>
              <span className="font-bold text-slate-800">{selectedPost.author}</span>
              <span className="text-slate-300">|</span>
              <span>{selectedPost.date}</span>
            </div>

            <button
              onClick={() => handleShare(selectedPost.title)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition flex items-center gap-1 text-xs font-semibold"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Featured Image */}
        {selectedPost.featuredImage && (
          <div className="rounded-3xl overflow-hidden shadow-lg border border-white/80 max-h-96">
            <img
              src={selectedPost.featuredImage}
              alt={selectedPost.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Article Body */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md text-xs sm:text-sm text-slate-700 leading-relaxed space-y-4 whitespace-pre-line">
          {selectedPost.content}
        </div>

        {/* Tags */}
        {selectedPost.tags && selectedPost.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2">
            <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5" /> Tags:
            </span>
            {selectedPost.tags.map((t, idx) => (
              <span
                key={idx}
                className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200/60"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Blog Hero Header */}
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 py-1 px-3.5 rounded-full bg-orange-100/80 text-xs font-bold text-orange-700">
          <BookOpen className="w-3.5 h-3.5" />
          CREATIVE KNOWLEDGE & TUTORIALS
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 font-['Outfit']">
          AI Master Hub Journal & Insights
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          Explore expert guides on text-to-video generation, viral ad frameworks, multilingual voice synthesis, and Hollywood cinematic color grading.
        </p>

        {/* Search & Categories Bar */}
        <div className="max-w-md mx-auto pt-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles, prompts, dubbing tips..."
            className="w-full pl-9.5 pr-4 py-2.5 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200 text-xs font-semibold text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
          />
        </div>

        {/* Categories Chips */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedCategory === cat
                  ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/25'
                  : 'bg-white/70 hover:bg-white text-slate-600 border border-slate-200/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Blog Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPosts.map((post) => (
          <div
            key={post.id}
            onClick={() => setSelectedPostId(post.id)}
            className="group rounded-3xl bg-white/75 hover:bg-white backdrop-blur-xl border border-white/80 hover:border-orange-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer flex flex-col"
          >
            {post.featuredImage && (
              <div className="h-44 overflow-hidden relative">
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 text-[10px] uppercase font-black px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-white">
                  {post.category}
                </span>
              </div>
            )}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
                  <span>{post.date}</span>
                  <span>•</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 group-hover:text-orange-600 transition font-['Outfit'] line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-orange-600">
                <span>Read Full Article</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPosts.length === 0 && (
        <div className="p-12 text-center bg-white/60 backdrop-blur-md rounded-3xl border border-white/80 text-slate-500 text-xs">
          No articles found matching "{searchQuery}".
        </div>
      )}
    </div>
  );
};
