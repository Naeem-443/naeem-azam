import React, { useState } from 'react';
import { 
  Folder, 
  FileCode, 
  FileText, 
  Image, 
  Plus, 
  Upload, 
  Download, 
  Trash2, 
  Edit3, 
  Search, 
  Eye, 
  Check, 
  Copy, 
  HardDrive, 
  ArrowLeft, 
  Save, 
  RefreshCw,
  FolderPlus,
  FilePlus,
  File,
  Code2,
  ExternalLink
} from 'lucide-react';
import { AppDatabase, WebsiteFile, HostingSystemConfig } from '../../../types';

interface WebsiteFileManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  siteId?: string;
  onBackToDashboard?: () => void;
}

export const WebsiteFileManager: React.FC<WebsiteFileManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
  siteId,
  onBackToDashboard,
}) => {
  const hosting: HostingSystemConfig = db.hosting || {
    activeSiteId: 'site-primary',
    sites: [],
    files: [],
    deployments: [],
    backups: [],
    dnsRecords: [],
  };

  const targetSiteId = siteId || hosting.activeSiteId || 'site-primary';
  const siteFiles = (hosting.files || []).filter((f) => f.siteId === targetSiteId);

  const [currentFolder, setCurrentFolder] = useState('/');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  
  // Modals state
  const [editingFile, setEditingFile] = useState<WebsiteFile | null>(null);
  const [editContent, setEditContent] = useState('');
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [newFileType, setNewFileType] = useState<'text/html' | 'text/css' | 'application/javascript' | 'application/json' | 'text/plain'>('text/html');

  // Filter files in current directory or search query
  const displayedFiles = siteFiles.filter((f) => {
    if (searchQuery.trim()) {
      return f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.path.toLowerCase().includes(searchQuery.toLowerCase());
    }
    // Simple folder structure match
    if (currentFolder === '/') {
      return !f.path.replace(/^\//, '').includes('/');
    } else {
      const relative = f.path.replace(currentFolder, '').replace(/^\//, '');
      return f.path.startsWith(currentFolder) && !relative.includes('/');
    }
  });

  const getFileIcon = (file: WebsiteFile) => {
    if (file.type === 'folder') return <Folder className="w-5 h-5 text-amber-500 fill-amber-500/20" />;
    if (file.mimeType.includes('html')) return <FileCode className="w-5 h-5 text-orange-500" />;
    if (file.mimeType.includes('css')) return <Code2 className="w-5 h-5 text-blue-500" />;
    if (file.mimeType.includes('javascript')) return <FileCode className="w-5 h-5 text-yellow-500" />;
    if (file.mimeType.includes('image')) return <Image className="w-5 h-5 text-purple-500" />;
    if (file.mimeType.includes('json')) return <FileText className="w-5 h-5 text-emerald-500" />;
    return <File className="w-5 h-5 text-slate-500" />;
  };

  const handleOpenFileEditor = (file: WebsiteFile) => {
    setEditingFile(file);
    setEditContent(file.content || '');
  };

  const handleSaveFileContent = () => {
    if (!editingFile) return;

    onUpdateDb((prev) => {
      const h = prev.hosting || hosting;
      const updatedFiles = h.files.map((f) => 
        f.id === editingFile.id 
          ? { 
              ...f, 
              content: editContent, 
              size: new Blob([editContent]).size, 
              updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
            } 
          : f
      );

      return {
        ...prev,
        hosting: {
          ...h,
          files: updatedFiles,
        },
      };
    });

    setEditingFile(null);
    showToast(`File "${editingFile.name}" saved successfully!`, 's');
  };

  const handleCreateNewFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    let extension = '';
    if (newFileType === 'text/html' && !newFileName.endsWith('.html')) extension = '.html';
    if (newFileType === 'text/css' && !newFileName.endsWith('.css')) extension = '.css';
    if (newFileType === 'application/javascript' && !newFileName.endsWith('.js')) extension = '.js';
    if (newFileType === 'application/json' && !newFileName.endsWith('.json')) extension = '.json';

    const fullFileName = `${newFileName.trim()}${extension}`;
    const filePath = currentFolder === '/' ? `/${fullFileName}` : `${currentFolder}/${fullFileName}`;

    const newFile: WebsiteFile = {
      id: `f-${Date.now()}`,
      siteId: targetSiteId,
      name: fullFileName,
      path: filePath,
      type: 'file',
      mimeType: newFileType,
      size: 120,
      content: newFileType === 'text/html' ? '<!DOCTYPE html>\n<html>\n<head><title>New Page</title></head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>' : '// New file content\n',
      updatedAt: 'Just now',
      isSystem: false,
    };

    onUpdateDb((prev) => ({
      ...prev,
      hosting: {
        ...(prev.hosting || hosting),
        files: [...(prev.hosting?.files || hosting.files), newFile],
      },
    }));

    setNewFileName('');
    setShowNewFileModal(false);
    showToast(`File "${fullFileName}" created!`, 's');
  };

  const handleDeleteFile = (file: WebsiteFile) => {
    if (file.isSystem && !window.confirm(`"${file.name}" is a critical system file. Are you sure you want to delete it?`)) {
      return;
    }

    onUpdateDb((prev) => ({
      ...prev,
      hosting: {
        ...(prev.hosting || hosting),
        files: (prev.hosting?.files || hosting.files).filter((f) => f.id !== file.id),
      },
    }));
    showToast(`Deleted "${file.name}"`, 's');
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    (Array.from(uploadedFiles) as File[]).forEach((file: File) => {
      const reader = new FileReader();
      const isImage = file.type.startsWith('image/');

      reader.onload = (event) => {
        const contentStr = event.target?.result as string;
        const newFile: WebsiteFile = {
          id: `f-up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          siteId: targetSiteId,
          name: file.name,
          path: currentFolder === '/' ? `/${file.name}` : `${currentFolder}/${file.name}`,
          type: 'file',
          mimeType: file.type || 'text/plain',
          size: file.size,
          content: isImage ? contentStr : (contentStr || ''),
          updatedAt: 'Just now',
          isSystem: false,
        };

        onUpdateDb((prev) => ({
          ...prev,
          hosting: {
            ...(prev.hosting || hosting),
            files: [...(prev.hosting?.files || hosting.files), newFile],
          },
        }));

        showToast(`Uploaded file "${file.name}" (${(file.size / 1024).toFixed(1)} KB)`, 's');
      };

      if (isImage) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    });

    e.target.value = '';
  };

  const handleExportZip = () => {
    const exportData = {
      siteId: targetSiteId,
      exportedAt: new Date().toISOString(),
      files: siteFiles,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `website-${targetSiteId}-files-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Website files bundle exported successfully!', 's');
  };

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* HEADER & ACTION BAR */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            {onBackToDashboard && (
              <button
                onClick={onBackToDashboard}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
                title="Back to Hosting Dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="text-xl font-black text-slate-900 font-['Outfit'] flex items-center gap-2">
                <FileCode className="w-6 h-6 text-blue-600" />
                <span>Website File Manager & Code Editor</span>
              </h2>
              <p className="text-xs text-slate-500">
                Manage all HTML, CSS, JavaScript, media assets, configuration files, and templates for this hosted site.
              </p>
            </div>
          </div>

          {/* Action Buttons Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Files</span>
              <input type="file" multiple onChange={handleUploadFile} className="hidden" />
            </label>

            <button
              onClick={() => setShowNewFileModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer"
            >
              <FilePlus className="w-3.5 h-3.5 text-amber-400" />
              <span>New File</span>
            </button>

            <button
              onClick={handleExportZip}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition active:scale-95 cursor-pointer"
              title="Download full files bundle"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Bundle</span>
            </button>
          </div>
        </div>

        {/* Directory Breadcrumbs & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-600 w-full sm:w-auto bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Folder className="w-3.5 h-3.5 text-amber-500" />
            <span>root</span>
            <span className="text-slate-400">/</span>
            <span className="font-bold text-slate-900">{currentFolder === '/' ? '' : currentFolder.replace(/^\//, '')}</span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search files by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium text-slate-900"
            />
          </div>
        </div>

        {/* Files Table List */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase font-black text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">File Name</th>
                <th className="px-4 py-3">File Path</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Last Modified</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedFiles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400 font-medium">
                    No files found. Click "Upload Files" or "New File" to add files to this hosted website.
                  </td>
                </tr>
              ) : (
                displayedFiles.map((file) => (
                  <tr key={file.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 font-bold text-slate-900 flex items-center gap-2.5">
                      {getFileIcon(file)}
                      <span className="font-mono">{file.name}</span>
                      {file.isSystem && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                          System
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500">{file.path}</td>
                    <td className="px-4 py-3 text-slate-600 font-medium">
                      {(file.size / 1024).toFixed(1)} KB
                    </td>
                    <td className="px-4 py-3 text-slate-500">{file.mimeType}</td>
                    <td className="px-4 py-3 text-slate-500">{file.updatedAt || 'Recently'}</td>
                    <td className="px-4 py-3 text-right space-x-1.5">
                      <button
                        onClick={() => handleOpenFileEditor(file)}
                        className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition cursor-pointer"
                        title="Edit Code / View Content"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteFile(file)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition cursor-pointer"
                        title="Delete File"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* IN-BROWSER CODE & ASSET EDITOR MODAL */}
      {/* ========================================================================= */}
      {editingFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-4xl h-[85vh] bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl flex flex-col text-white animate-in fade-in zoom-in duration-150">
            {/* Editor Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60 rounded-t-3xl">
              <div className="flex items-center gap-3">
                {getFileIcon(editingFile)}
                <div>
                  <h3 className="font-bold text-sm font-mono text-white flex items-center gap-2">
                    <span>{editingFile.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-sans font-semibold">
                      {editingFile.mimeType}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">{editingFile.path}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveFileContent}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md transition active:scale-95 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
                <button
                  onClick={() => setEditingFile(null)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Editor Body */}
            <div className="flex-1 p-4 overflow-hidden flex flex-col">
              {editingFile.mimeType.startsWith('image/') ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-950/40 rounded-2xl border border-slate-800/80 space-y-4">
                  <img
                    src={editingFile.content}
                    alt={editingFile.name}
                    className="max-h-96 max-w-full rounded-2xl object-contain shadow-lg border border-slate-700"
                  />
                  <div className="text-xs text-slate-400 font-mono">
                    Image Preview • Size: {(editingFile.size / 1024).toFixed(1)} KB
                  </div>
                </div>
              ) : (
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="flex-1 w-full p-4 rounded-2xl bg-slate-950 font-mono text-xs text-emerald-400 leading-relaxed border border-slate-800 focus:outline-none focus:border-orange-500/50 resize-none"
                  placeholder="Write code here..."
                  spellCheck={false}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* NEW FILE MODAL */}
      {/* ========================================================================= */}
      {showNewFileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-base text-slate-900 font-['Outfit'] flex items-center gap-2">
                <FilePlus className="w-5 h-5 text-orange-600" />
                <span>Create New Website File</span>
              </h3>
              <button onClick={() => setShowNewFileModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreateNewFile} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-800 block mb-1">File Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. custom-script.js or style.css"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">File Type</label>
                <select
                  value={newFileType}
                  onChange={(e) => setNewFileType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                >
                  <option value="text/html">HTML Document (.html)</option>
                  <option value="text/css">CSS Stylesheet (.css)</option>
                  <option value="application/javascript">JavaScript (.js)</option>
                  <option value="application/json">JSON Config (.json)</option>
                  <option value="text/plain">Plain Text (.txt)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewFileModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black shadow-md shadow-orange-500/20"
                >
                  Create File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
