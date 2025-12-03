'use client';

import { useState, useEffect, useRef } from 'react';
import { FileText, Plus, Search, Grid, List, Upload, Download, Trash2, Edit2, X } from 'lucide-react';
import { templatesApi } from '@/lib/api';
import Modal from '@/components/ui/Modal';

const typeColors = {
  'הצעת מחיר': { bg: 'bg-[#8B5CF6]/10', border: 'border-[#8B5CF6]/20', text: 'text-[#8B5CF6]' },
  'חשבונית': { bg: 'bg-[#10b981]/10', border: 'border-[#10b981]/20', text: 'text-[#10b981]' },
  'חוזה': { bg: 'bg-[#F59E0B]/10', border: 'border-[#F59E0B]/20', text: 'text-[#F59E0B]' },
  'קבלה': { bg: 'bg-[#3B82F6]/10', border: 'border-[#3B82F6]/20', text: 'text-[#3B82F6]' },
  'מסמך Word': { bg: 'bg-[#2563EB]/10', border: 'border-[#2563EB]/20', text: 'text-[#2563EB]' },
};

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchValue, setSearchValue] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Upload modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [templateName, setTemplateName] = useState('');

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchTemplates = async () => {
    try {
      const data = await templatesApi.getAll();
      setTemplates(data);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Set pending file and open modal for naming
    setPendingFile(file);
    setTemplateName(file.name.replace('.docx', ''));
    setUploadModalOpen(true);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadConfirm = async () => {
    if (!pendingFile) return;

    setUploading(true);
    try {
      await templatesApi.upload(pendingFile, templateName.trim() || pendingFile.name.replace('.docx', ''));
      await fetchTemplates();
      setUploadModalOpen(false);
      setPendingFile(null);
      setTemplateName('');
    } catch (error) {
      console.error('Failed to upload template:', error);
      alert('שגיאה בהעלאת התבנית');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadCancel = () => {
    setUploadModalOpen(false);
    setPendingFile(null);
    setTemplateName('');
  };

  const handleDownload = (template) => {
    if (template.file_path) {
      window.open(templatesApi.download(template.id), '_blank');
    }
  };

  const handleDelete = async (template) => {
    if (!confirm(`האם למחוק את התבנית "${template.name}"?`)) return;

    try {
      await templatesApi.delete(template.id);
      await fetchTemplates();
    } catch (error) {
      console.error('Failed to delete template:', error);
      alert('שגיאה במחיקת התבנית');
    }
  };

  const handleEditClick = (template) => {
    setEditingTemplate(template);
    setEditName(template.name);
    setEditModalOpen(true);
  };

  const handleEditSave = async () => {
    if (!editingTemplate || !editName.trim()) return;

    setSaving(true);
    try {
      await templatesApi.updateName(editingTemplate.id, editName.trim());
      await fetchTemplates();
      setEditModalOpen(false);
      setEditingTemplate(null);
      setEditName('');
    } catch (error) {
      console.error('Failed to update template name:', error);
      alert('שגיאה בעדכון שם התבנית');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    (template.type && template.type.toLowerCase().includes(searchValue.toLowerCase()))
  );

  const getTypeStyle = (type) => {
    return typeColors[type] || { bg: 'bg-white/5', border: 'border-white/10', text: 'text-white/50' };
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 flex-wrap mb-8">
        {/* Search */}
        <div className="flex items-center gap-2">
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#111] border border-white/[0.08] text-white/50 hover:text-white hover:bg-white/[0.06] transition-all">
            <Search className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="חיפוש תבנית..."
            className="w-[240px] h-10 px-4 bg-[#111] border border-white/[0.08] rounded-lg text-sm text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center gap-1 p-1 bg-[#111] rounded-lg border border-white/[0.06]">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-all ${
                viewMode === 'grid'
                  ? 'bg-[#8B5CF6] text-white'
                  : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-all ${
                viewMode === 'list'
                  ? 'bg-[#8B5CF6] text-white'
                  : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 bg-[#8B5CF6] text-white text-sm font-medium rounded-lg hover:bg-[#A78BFA] transition-all disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>העלה תבנית Word</span>
          </button>

          {/* Hidden file input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".docx"
            className="hidden"
          />
        </div>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-[3/4] rounded-xl skeleton" />
          ))}
        </div>
      ) : (
        <div className={`grid gap-4 ${
          viewMode === 'grid'
            ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
            : 'grid-cols-1'
        }`}>
          {filteredTemplates.map((template) => {
            const style = getTypeStyle(template.type);

            if (viewMode === 'list') {
              return (
                <div
                  key={template.id}
                  className="group flex items-center gap-4 p-4 bg-[#111] border border-white/[0.06] rounded-xl hover:border-white/[0.12] transition-all"
                >
                  {/* Thumbnail or icon */}
                  {template.thumbnail_url ? (
                    <div className="w-12 h-16 rounded-lg overflow-hidden flex-shrink-0 border border-white/[0.08]">
                      <img src={template.thumbnail_url} alt={template.name} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className={`w-12 h-12 rounded-lg ${style.bg} border ${style.border} flex items-center justify-center flex-shrink-0`}>
                      <FileText className={`w-5 h-5 ${style.text}`} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-white group-hover:text-[#8B5CF6] transition-colors truncate">
                      {template.name}
                    </h3>
                    <p className="text-xs text-white/40 mt-0.5">עדכון: {formatDate(template.last_used)}</p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full ${style.bg} ${style.text} border ${style.border}`}>
                    {template.type || 'כללי'}
                  </span>
                  {/* Action buttons */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEditClick(template)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:bg-[#8B5CF6]/20 hover:text-[#8B5CF6] transition-all"
                      title="עריכת שם"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {template.file_path && (
                      <button
                        onClick={() => handleDownload(template)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:bg-[#8B5CF6]/20 hover:text-[#8B5CF6] transition-all"
                        title="הורדה"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(template)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:bg-red-500/20 hover:text-red-400 transition-all"
                      title="מחיקה"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={template.id}
                className="group cursor-pointer"
              >
                <div className={`aspect-[3/4] rounded-xl ${template.thumbnail_url ? 'bg-white' : style.bg} border ${style.border} flex flex-col items-center justify-center mb-3 relative overflow-hidden transition-all group-hover:scale-[1.02]`}>
                  {/* Thumbnail or icon */}
                  {template.thumbnail_url ? (
                    <img src={template.thumbnail_url} alt={template.name} className="w-full h-full object-cover object-top" />
                  ) : (
                    <>
                      <FileText className={`w-12 h-12 ${style.text}`} />
                      <span className={`mt-3 text-xs px-3 py-1 rounded-full bg-black/20 ${style.text}`}>
                        {template.type || 'כללי'}
                      </span>
                    </>
                  )}

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                    <button
                      onClick={() => handleEditClick(template)}
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white text-sm rounded-lg hover:bg-white/20 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                      עריכת שם
                    </button>
                    {template.file_path && (
                      <button
                        onClick={() => handleDownload(template)}
                        className="flex items-center gap-2 px-4 py-2 bg-[#8B5CF6] text-white text-sm rounded-lg hover:bg-[#A78BFA] transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        הורדה
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(template)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-500/80 text-white text-sm rounded-lg hover:bg-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      מחיקה
                    </button>
                  </div>
                </div>

                <div className="text-center">
                  <h3 className="text-sm font-medium text-white group-hover:text-[#8B5CF6] transition-colors truncate px-2">
                    {template.name}
                  </h3>
                  <p className="text-xs text-white/30 mt-1">עדכון: {formatDate(template.last_used)}</p>
                </div>
              </div>
            );
          })}

          {/* Add New Template */}
          <div
            className="group cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="aspect-[3/4] rounded-xl border-2 border-dashed border-white/[0.08] hover:border-[#8B5CF6]/30 flex flex-col items-center justify-center mb-3 transition-all hover:bg-[#8B5CF6]/5">
              <div className="w-12 h-12 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mb-3 group-hover:bg-[#8B5CF6]/10 group-hover:border-[#8B5CF6]/30 transition-colors">
                <Upload className="w-5 h-5 text-white/30 group-hover:text-[#8B5CF6] transition-colors" />
              </div>
              <span className="text-sm text-white/30 group-hover:text-[#8B5CF6] transition-colors">
                העלה תבנית Word
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <p className="text-white/40">לא נמצאו תבניות</p>
        </div>
      )}

      {/* Upload Modal - Name Input */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={handleUploadCancel}
        title="העלאת תבנית חדשה"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              שם התבנית
            </label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="הכנס שם לתבנית"
              className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
              autoFocus
            />
          </div>
          {pendingFile && (
            <p className="text-xs text-white/40">
              קובץ: {pendingFile.name}
            </p>
          )}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleUploadConfirm}
              disabled={uploading || !templateName.trim()}
              className="flex-1 h-10 bg-[#8B5CF6] text-white font-medium rounded-lg hover:bg-[#A78BFA] transition-all disabled:opacity-50"
            >
              {uploading ? 'מעלה...' : 'העלה תבנית'}
            </button>
            <button
              onClick={handleUploadCancel}
              className="h-10 px-6 bg-white/[0.04] border border-white/[0.08] text-white/70 rounded-lg hover:bg-white/[0.06] transition-all"
            >
              ביטול
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Name Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setEditingTemplate(null);
          setEditName('');
        }}
        title="עריכת שם תבנית"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              שם התבנית
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="הכנס שם לתבנית"
              className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
              autoFocus
            />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleEditSave}
              disabled={saving || !editName.trim()}
              className="flex-1 h-10 bg-[#8B5CF6] text-white font-medium rounded-lg hover:bg-[#A78BFA] transition-all disabled:opacity-50"
            >
              {saving ? 'שומר...' : 'שמור'}
            </button>
            <button
              onClick={() => {
                setEditModalOpen(false);
                setEditingTemplate(null);
                setEditName('');
              }}
              className="h-10 px-6 bg-white/[0.04] border border-white/[0.08] text-white/70 rounded-lg hover:bg-white/[0.06] transition-all"
            >
              ביטול
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
