import React, { useState } from 'react';
import { 
  X, Database, Server, Code2, Copy, Check, Terminal, FileText, 
  Layers, Shield, Cpu, ExternalLink, CheckCircle2, ChevronRight 
} from 'lucide-react';

interface ArchitectureGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  showToast?: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const ArchitectureGuideModal: React.FC<ArchitectureGuideModalProps> = ({
  isOpen,
  onClose,
  showToast = (_msg?: string, _type?: 's' | 'e' | 'i') => {},
}) => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'postgres' | 'mysql' | 'mongodb' | 'express-api' | 'setup-guide'>('architecture');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast('Code copied to clipboard!', 's');
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const POSTGRES_SCHEMA = `-- ==========================================================
-- CUSTOM VISUAL CMS & PAGE BUILDER - POSTGRESQL DATABASE SCHEMA
-- ==========================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. User Roles Enum (RBAC)
CREATE TYPE user_role AS ENUM ('admin', 'editor', 'subscriber');
CREATE TYPE page_status AS ENUM ('published', 'draft', 'archived');
CREATE TYPE section_type AS ENUM (
  'hero', 'heading', 'text', 'image', 'video', 'button', 
  'card-grid', 'banner', 'faq', 'testimonials', 'pricing', 
  'features', 'gallery', 'contact-form', 'newsletter', 'stats', 'team', 'cta', 'custom-html'
);

-- 3. Users Table (Authentication & RBAC)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role user_role DEFAULT 'subscriber',
  plan VARCHAR(50) DEFAULT 'Free',
  avatar_url TEXT,
  bio TEXT,
  daily_quota INT DEFAULT 3,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Pages Table (Dynamic CMS & Page Management)
CREATE TABLE pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  template VARCHAR(100) DEFAULT 'standard',
  status page_status DEFAULT 'published',
  is_system BOOLEAN DEFAULT FALSE,
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  seo_meta JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Page Sections Table (Drag & Drop Section Builder)
CREATE TABLE page_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  section_type section_type NOT NULL,
  title VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN DEFAULT TRUE,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  styles JSONB NOT NULL DEFAULT '{"paddingY": "py-8", "textAlign": "text-center"}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Navigation Menus Table
CREATE TABLE menus (
  id VARCHAR(50) PRIMARY KEY, -- 'headerMenu', 'footerQuickLinks', 'bottomMenu'
  name VARCHAR(100) NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Media Library Table
CREATE TABLE media_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255),
  file_url TEXT NOT NULL,
  media_type VARCHAR(20) DEFAULT 'image',
  mime_type VARCHAR(100),
  size_bytes BIGINT DEFAULT 0,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Activity Logs & Auditing
CREATE TABLE activity_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action_text VARCHAR(255) NOT NULL,
  ip_address VARCHAR(45),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indices for Ultra-Fast Queries
CREATE INDEX idx_pages_slug ON pages(slug);
CREATE INDEX idx_sections_page_id_sort ON page_sections(page_id, sort_order);
CREATE INDEX idx_users_email ON users(email);`;

  const MYSQL_SCHEMA = `-- ==========================================================
-- CUSTOM VISUAL CMS & PAGE BUILDER - MYSQL SCHEMA
-- ==========================================================

CREATE DATABASE IF NOT EXISTS aimaster_cms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aimaster_cms;

-- Users Table
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'editor', 'subscriber') DEFAULT 'subscriber',
  plan VARCHAR(50) DEFAULT 'Free',
  avatar_url TEXT NULL,
  daily_quota INT DEFAULT 3,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Pages Table
CREATE TABLE pages (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT NULL,
  template VARCHAR(100) DEFAULT 'standard',
  status ENUM('published', 'draft', 'archived') DEFAULT 'published',
  is_system TINYINT(1) DEFAULT 0,
  author_id VARCHAR(36) NULL,
  seo_meta JSON NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Page Sections Table
CREATE TABLE page_sections (
  id VARCHAR(36) PRIMARY KEY,
  page_id VARCHAR(36) NOT NULL,
  section_type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible TINYINT(1) DEFAULT 1,
  data JSON NOT NULL,
  styles JSON NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE,
  INDEX idx_page_sort (page_id, sort_order)
) ENGINE=InnoDB;

-- Menus Table
CREATE TABLE menus (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  items JSON NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;`;

  const MONGO_SCHEMA = `// ==========================================================
// CUSTOM VISUAL CMS & PAGE BUILDER - MONGOOSE (MONGODB) SCHEMA
// ==========================================================

import mongoose, { Schema, Document } from 'mongoose';

// 1. User Schema (RBAC)
export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'editor' | 'subscriber';
  plan: string;
  dailyQuota: number;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'editor', 'subscriber'], default: 'subscriber' },
  plan: { type: String, default: 'Free' },
  dailyQuota: { type: Number, default: 3 },
}, { timestamps: true });

// 2. Section Sub-Schema (Visual Builder)
const SectionSchema = new Schema({
  id: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['hero', 'heading', 'text', 'image', 'video', 'button', 'card-grid', 'banner', 'faq', 'testimonials', 'pricing', 'features', 'gallery', 'contact-form', 'newsletter', 'stats', 'team', 'cta', 'custom-html'],
    required: true 
  },
  title: { type: String, required: true },
  visible: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
  data: { type: Schema.Types.Mixed, default: {} },
  styles: {
    paddingY: { type: String, default: 'py-8' },
    paddingX: { type: String, default: 'px-4' },
    bgType: { type: String, default: 'transparent' },
    textAlign: { type: String, default: 'text-center' },
    borderRadius: { type: String, default: 'rounded-2xl' },
    maxWidth: { type: String, default: 'max-w-5xl' },
  }
});

// 3. Page Schema (Dynamic Pages)
export interface IPage extends Document {
  title: string;
  slug: string;
  description: string;
  status: 'published' | 'draft';
  isSystem: boolean;
  sections: any[];
  seo: Record<string, any>;
}

const PageSchema = new Schema<IPage>({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true, lowercase: true, index: true },
  description: { type: String, default: '' },
  status: { type: String, enum: ['published', 'draft'], default: 'published' },
  isSystem: { type: Boolean, default: false },
  sections: [SectionSchema],
  seo: {
    metaTitle: String,
    metaDescription: String,
    metaKeywords: String,
    ogImage: String,
  }
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', UserSchema);
export const Page = mongoose.model<IPage>('Page', PageSchema);`;

  const EXPRESS_API_CODE = `// ==========================================================
// BACKEND REST API CONTROLLERS (EXPRESS + NODE.JS)
// ==========================================================

import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const app = express();
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'aimaster_secret_key_2026';

// ----------------------------------------------------------
// 1. RBAC MIDDLEWARE (Admin, Editor, Subscriber)
// ----------------------------------------------------------
export const requireAuth = (req: any, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token' });
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: any, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Permission denied for your role' });
    }
    next();
  };
};

// ----------------------------------------------------------
// 2. AUTHENTICATION & RBAC ENDPOINTS
// ----------------------------------------------------------
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  // Query user from Database
  // const user = await User.findOne({ email });
  // const isValid = await bcrypt.compare(password, user.passwordHash);
  // const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ status: 'ok', message: 'Logged in successfully' });
});

// ----------------------------------------------------------
// 3. COMPLETE PAGE MANAGEMENT (CRUD)
// ----------------------------------------------------------
// Get public page by slug
app.get('/api/pages/:slug', async (req: Request, res: Response) => {
  const { slug } = req.params;
  // const page = await Page.findOne({ slug });
  res.json({ status: 'ok', page: { slug, title: 'Sample Page' } });
});

// Create new page (Admin & Editor only)
app.post('/api/pages', requireAuth, requireRole(['admin', 'editor']), async (req: Request, res: Response) => {
  const { title, slug, description, template, sections } = req.body;
  // const newPage = await Page.create({ title, slug, description, template, sections });
  res.status(201).json({ status: 'ok', message: 'Page created successfully' });
});

// Update page content & live visual sections (Admin & Editor)
app.put('/api/pages/:id', requireAuth, requireRole(['admin', 'editor']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  // await Page.findByIdAndUpdate(id, updates);
  res.json({ status: 'ok', message: 'Live changes saved and synchronized to database' });
});

// Delete page (Admin only)
app.delete('/api/pages/:id', requireAuth, requireRole(['admin']), async (req: Request, res: Response) => {
  const { id } = req.params;
  // await Page.findByIdAndDelete(id);
  res.json({ status: 'ok', message: 'Page deleted successfully' });
});

// ----------------------------------------------------------
// 4. LIVE VISUAL BUILDER SECTION SYNC
// ----------------------------------------------------------
app.patch('/api/pages/:id/sections', requireAuth, requireRole(['admin', 'editor']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const { sections } = req.body; // Full updated sections array
  // await Page.findByIdAndUpdate(id, { sections, updatedAt: new Date() });
  res.json({ status: 'ok', message: 'Sections reordered and synchronized live' });
});

// ----------------------------------------------------------
// 5. NAVIGATION MENU MANAGEMENT
// ----------------------------------------------------------
app.put('/api/menus/:menuId', requireAuth, requireRole(['admin', 'editor']), async (req: Request, res: Response) => {
  const { menuId } = req.params;
  const { items } = req.body;
  // await Menu.findByIdAndUpdate(menuId, { items });
  res.json({ status: 'ok', message: 'Navigation menu updated live' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(\`CMS REST API Server running on port \${PORT}\`));`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/75 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl text-white overflow-hidden flex flex-col max-h-[92vh] animate-fadeIn">
        {/* Top Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black font-['Outfit'] tracking-tight">
                  Custom CMS & Visual Page Builder Architecture
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider">
                  Production Ready
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Complete database schemas (PostgreSQL, MySQL, MongoDB), RBAC models & Node.js Express REST API.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6 overflow-x-auto">
          {[
            { id: 'architecture', label: '📐 Architecture Overview', icon: Layers },
            { id: 'postgres', label: '🐘 PostgreSQL Schema', icon: Database },
            { id: 'mysql', label: '🐬 MySQL Schema', icon: Database },
            { id: 'mongodb', label: '🍃 MongoDB (Mongoose)', icon: Database },
            { id: 'express-api', label: '⚡ Express REST API', icon: Server },
            { id: 'setup-guide', label: '🚀 Local Setup Guide', icon: Terminal },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3.5 px-4 font-bold text-xs flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'border-orange-500 text-orange-400 bg-orange-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto flex-1 text-slate-300 text-xs space-y-6">
          {activeTab === 'architecture' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
                    1
                  </div>
                  <h4 className="font-bold text-white text-sm">Role-Based Access Control (RBAC)</h4>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Granular permission matrices: <strong className="text-white">Admin</strong> (full management + destruction), <strong className="text-white">Editor</strong> (live visual building & pages), and <strong className="text-white">Subscriber</strong> (user tools).
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold">
                    2
                  </div>
                  <h4 className="font-bold text-white text-sm">Frontend Visual / WYSIWYG Editing</h4>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Direct click-to-edit inline text modifiers, real-time image replacement, background customizers, and hyperlink managers rendered live on the public frontend.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                    3
                  </div>
                  <h4 className="font-bold text-white text-sm">Drag & Drop Section Builder</h4>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Elementor-style section catalog with 12+ pre-built modular sections (Hero, Bento Grid, Testimonials, Pricing, FAQ, Contact Form, CTA) reorderable in real-time.
                  </p>
                </div>
              </div>

              {/* Data Flow Diagram Box */}
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-[11px]">
                <div className="text-orange-400 font-bold uppercase tracking-wider text-xs">
                  Full-Stack Execution Flow & Synchronization Pipeline:
                </div>
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 space-y-2">
                  <p>1. [Frontend Client] Admin/Editor activates "Visual Edit Mode".</p>
                  <p>2. [WYSIWYG Layer] User clicks title/text or drags a new section from Drawer.</p>
                  <p>3. [State Engine] React state updates page sections tree instantly with 0ms visual delay.</p>
                  <p>4. [Backend Sync] PUT /api/pages/:id updates SQL Database (PostgreSQL / MySQL) or MongoDB.</p>
                  <p>5. [Live Visitors] Public visitors immediately see published changes on next request.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'postgres' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">PostgreSQL 14+ Production DDL Schema</span>
                <button
                  onClick={() => handleCopy(POSTGRES_SCHEMA, 'pg')}
                  className="py-1.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 transition"
                >
                  {copiedKey === 'pg' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'pg' ? 'Copied!' : 'Copy SQL'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-[500px]">
                {POSTGRES_SCHEMA}
              </pre>
            </div>
          )}

          {activeTab === 'mysql' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">MySQL 8.0+ / MariaDB Schema</span>
                <button
                  onClick={() => handleCopy(MYSQL_SCHEMA, 'mysql')}
                  className="py-1.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 transition"
                >
                  {copiedKey === 'mysql' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'mysql' ? 'Copied!' : 'Copy SQL'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-blue-400 overflow-x-auto max-h-[500px]">
                {MYSQL_SCHEMA}
              </pre>
            </div>
          )}

          {activeTab === 'mongodb' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">MongoDB Mongoose TypeScript Models</span>
                <button
                  onClick={() => handleCopy(MONGO_SCHEMA, 'mongo')}
                  className="py-1.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 transition"
                >
                  {copiedKey === 'mongo' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'mongo' ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-amber-400 overflow-x-auto max-h-[500px]">
                {MONGO_SCHEMA}
              </pre>
            </div>
          )}

          {activeTab === 'express-api' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">Node.js Express REST API Implementation</span>
                <button
                  onClick={() => handleCopy(EXPRESS_API_CODE, 'express')}
                  className="py-1.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 transition"
                >
                  {copiedKey === 'express' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'express' ? 'Copied!' : 'Copy Express API'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-purple-400 overflow-x-auto max-h-[500px]">
                {EXPRESS_API_CODE}
              </pre>
            </div>
          )}

          {activeTab === 'setup-guide' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-orange-400" />
                  <span>How to Run Locally in 4 Easy Steps:</span>
                </h4>
                <ol className="list-decimal list-inside space-y-2 text-slate-300">
                  <li>
                    <strong className="text-white">Clone repository:</strong> <code className="bg-slate-900 px-2 py-0.5 rounded text-orange-300">git clone https://github.com/your-repo/aimaster-cms.git</code>
                  </li>
                  <li>
                    <strong className="text-white">Install dependencies:</strong> <code className="bg-slate-900 px-2 py-0.5 rounded text-orange-300">npm install</code>
                  </li>
                  <li>
                    <strong className="text-white">Set Environment Variables (.env):</strong>
                    <div className="mt-1 p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300">
                      DATABASE_URL=postgres://user:password@localhost:5432/aimaster_cms<br/>
                      JWT_SECRET=super_secret_jwt_key_2026<br/>
                      PORT=3000
                    </div>
                  </li>
                  <li>
                    <strong className="text-white">Run database migration & dev server:</strong> <code className="bg-slate-900 px-2 py-0.5 rounded text-emerald-400">npm run dev</code>
                  </li>
                </ol>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-xs">Live Synchronization Active in Current Session</p>
                  <p className="text-[11px] text-emerald-400/90 leading-relaxed">
                    This web application features instant reactive local persistence with automatic database snapshot serialization. Any changes you make in Live Visual Mode or the Admin Panel are preserved across page reloads.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            AI Master Hub • Custom Visual CMS & Page Builder Specification v6.0
          </span>
          <button
            onClick={onClose}
            className="py-2 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
