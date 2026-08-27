import React, { useState } from 'react';
import { AppDatabase, CustomCodeConfig } from '../../types';
import { 
  Code2, Save, Sparkles, CheckCircle2, AlertTriangle, 
  Terminal, ShieldCheck
} from 'lucide-react';

interface CustomCodeEditorProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const CustomCodeEditor: React.FC<CustomCodeEditorProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<'css' | 'headerHtml' | 'footerHtml' | 'js'>('css');
  const [customCode, setCustomCode] = useState<CustomCodeConfig>(db.customCode || {
    customCss: '',
    headerHtml: '',
    footerHtml: '',
    customJs: '',
  });

  const handleSave = () => {
    onUpdateDb((prev) => ({
      ...prev,
      customCode,
    }));
    showToast('Custom code updated and active!', 's');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              Developer Extensions
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Custom HTML, CSS & Script Injection
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="py-2 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 text-white text-xs font-black shadow-md shadow-orange-500/25 flex items-center gap-1.5 transition"
        >
          <Save className="w-4 h-4" />
          <span>Save Code</span>
        </button>
      </div>

      {/* Warning Notice */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Advanced Developer Sandbox:</span> Custom styles and code injected here take effect directly across the website. Ensure valid syntax before publishing.
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab('css')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition ${
              activeTab === 'css' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Custom CSS Styles
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('headerHtml')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition ${
              activeTab === 'headerHtml' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Header &lt;head&gt; HTML / Tracking Tags
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('footerHtml')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition ${
              activeTab === 'footerHtml' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Footer &lt;body&gt; HTML / Widgets
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('js')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition ${
              activeTab === 'js' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Custom JavaScript
          </button>
        </div>

        {activeTab === 'css' && (
          <div className="space-y-2">
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase">
              Custom CSS Rules (e.g. .my-class &#123; border: 2px solid orange; &#125;)
            </label>
            <textarea
              rows={14}
              value={customCode.customCss || ''}
              onChange={(e) => setCustomCode({ ...customCode, customCss: e.target.value })}
              placeholder="/* Add custom global CSS overrides here */"
              className="w-full p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-500/40"
            />
          </div>
        )}

        {activeTab === 'headerHtml' && (
          <div className="space-y-2">
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase">
              Header HTML / Google Analytics / Meta Tags
            </label>
            <textarea
              rows={14}
              value={customCode.headerHtml || ''}
              onChange={(e) => setCustomCode({ ...customCode, headerHtml: e.target.value })}
              placeholder="<!-- Injected before </head> (e.g. Google Tag Manager, custom fonts) -->"
              className="w-full p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-500/40"
            />
          </div>
        )}

        {activeTab === 'footerHtml' && (
          <div className="space-y-2">
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase">
              Footer HTML / Live Chat / Script Embeds
            </label>
            <textarea
              rows={14}
              value={customCode.footerHtml || ''}
              onChange={(e) => setCustomCode({ ...customCode, footerHtml: e.target.value })}
              placeholder="<!-- Injected before </body> (e.g. Crisp, Intercom, Tidio Chat) -->"
              className="w-full p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-500/40"
            />
          </div>
        )}

        {activeTab === 'js' && (
          <div className="space-y-2">
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase">
              Custom JavaScript Code
            </label>
            <textarea
              rows={14}
              value={customCode.customJs || ''}
              onChange={(e) => setCustomCode({ ...customCode, customJs: e.target.value })}
              placeholder="// Execute custom client-side logic on page load"
              className="w-full p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-500/40"
            />
          </div>
        )}
      </div>
    </div>
  );
};
