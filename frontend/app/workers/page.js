'use client';

import { useState, useEffect } from 'react';
import { Users, Plus, Search, Edit2, Trash2, Phone, Mail, Briefcase, X } from 'lucide-react';
import { workersApi } from '@/lib/api';
import Modal from '@/components/ui/Modal';

export default function WorkersPage() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchValue, setSearchValue] = useState('');

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    phone: '',
    email: '',
    notes: '',
  });

  // Delete confirmation
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [workerToDelete, setWorkerToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchWorkers = async () => {
    try {
      const data = await workersApi.getAll();
      setWorkers(data);
    } catch (error) {
      console.error('Failed to fetch workers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  const handleNewWorker = () => {
    setEditingWorker(null);
    setFormData({ name: '', role: '', phone: '', email: '', notes: '' });
    setModalOpen(true);
  };

  const handleEditWorker = (worker) => {
    setEditingWorker(worker);
    setFormData({
      name: worker.name || '',
      role: worker.role || '',
      phone: worker.phone || '',
      email: worker.email || '',
      notes: worker.notes || '',
    });
    setModalOpen(true);
  };

  const handleDeleteClick = (worker) => {
    setWorkerToDelete(worker);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!workerToDelete) return;

    setDeleteLoading(true);
    try {
      await workersApi.delete(workerToDelete.id);
      await fetchWorkers();
      setDeleteConfirmOpen(false);
      setWorkerToDelete(null);
    } catch (error) {
      console.error('Failed to delete worker:', error);
      alert('שגיאה במחיקת העובד');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      alert('יש להזין שם עובד');
      return;
    }

    setSaving(true);
    try {
      if (editingWorker) {
        await workersApi.update(editingWorker.id, formData);
      } else {
        await workersApi.create(formData);
      }
      await fetchWorkers();
      setModalOpen(false);
      setEditingWorker(null);
      setFormData({ name: '', role: '', phone: '', email: '', notes: '' });
    } catch (error) {
      console.error('Failed to save worker:', error);
      alert('שגיאה בשמירת העובד');
    } finally {
      setSaving(false);
    }
  };

  const filteredWorkers = workers.filter(worker =>
    worker.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    (worker.role && worker.role.toLowerCase().includes(searchValue.toLowerCase()))
  );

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
            placeholder="חיפוש עובד..."
            className="w-[240px] h-10 px-4 bg-[#111] border border-white/[0.08] rounded-lg text-sm text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Add Worker Button */}
          <button
            onClick={handleNewWorker}
            className="flex items-center gap-2 px-4 py-2 bg-[#8B5CF6] text-white text-sm font-medium rounded-lg hover:bg-[#A78BFA] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>עובד חדש</span>
          </button>
        </div>
      </div>

      {/* Workers List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="p-6 bg-[#111] border border-white/[0.06] rounded-xl">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full skeleton" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-2/3 rounded skeleton" />
                  <div className="h-4 w-1/2 rounded skeleton" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWorkers.map((worker) => (
            <div
              key={worker.id}
              className="group p-6 bg-[#111] border border-white/[0.06] rounded-xl hover:border-white/[0.12] transition-all"
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-[#8B5CF6]" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white group-hover:text-[#8B5CF6] transition-colors truncate">
                    {worker.name}
                  </h3>
                  {worker.role && (
                    <div className="flex items-center gap-1.5 mt-1 text-sm text-white/40">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span className="truncate">{worker.role}</span>
                    </div>
                  )}
                  {worker.phone && (
                    <div className="flex items-center gap-1.5 mt-1 text-sm text-white/40">
                      <Phone className="w-3.5 h-3.5" />
                      <span dir="ltr">{worker.phone}</span>
                    </div>
                  )}
                  {worker.email && (
                    <div className="flex items-center gap-1.5 mt-1 text-sm text-white/40">
                      <Mail className="w-3.5 h-3.5" />
                      <span className="truncate" dir="ltr">{worker.email}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditWorker(worker)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:bg-[#8B5CF6]/20 hover:text-[#8B5CF6] transition-all"
                    title="עריכה"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(worker)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:bg-red-500/20 hover:text-red-400 transition-all"
                    title="מחיקה"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Notes */}
              {worker.notes && (
                <p className="mt-4 pt-4 border-t border-white/[0.06] text-sm text-white/40 line-clamp-2">
                  {worker.notes}
                </p>
              )}
            </div>
          ))}

          {/* Add New Worker Card */}
          <button
            onClick={handleNewWorker}
            className="group p-6 border-2 border-dashed border-white/[0.08] rounded-xl hover:border-[#8B5CF6]/30 hover:bg-[#8B5CF6]/5 transition-all flex flex-col items-center justify-center min-h-[160px]"
          >
            <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center group-hover:bg-[#8B5CF6]/10 group-hover:border-[#8B5CF6]/30 transition-colors">
              <Plus className="w-6 h-6 text-white/30 group-hover:text-[#8B5CF6] transition-colors" />
            </div>
            <span className="mt-3 text-sm text-white/30 group-hover:text-[#8B5CF6] transition-colors font-medium">
              הוסף עובד חדש
            </span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredWorkers.length === 0 && (
        <div className="text-center py-12">
          <p className="text-white/40">לא נמצאו עובדים</p>
        </div>
      )}

      {/* Worker Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingWorker(null);
          setFormData({ name: '', role: '', phone: '', email: '', notes: '' });
        }}
        title={editingWorker ? 'עריכת עובד' : 'עובד חדש'}
        size="md"
      >
        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              שם העובד <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="הכנס שם"
              className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
              autoFocus
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              תפקיד
            </label>
            <input
              type="text"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              placeholder="למשל: צלם, מנהל אירועים, DJ"
              className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
            />
          </div>

          {/* Phone & Email Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                טלפון
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="050-0000000"
                dir="ltr"
                className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none text-left"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                אימייל
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@example.com"
                dir="ltr"
                className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none text-left"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              הערות
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="הערות נוספות..."
              rows={3}
              className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving || !formData.name.trim()}
              className="flex-1 h-10 bg-[#8B5CF6] text-white font-medium rounded-lg hover:bg-[#A78BFA] transition-all disabled:opacity-50"
            >
              {saving ? 'שומר...' : editingWorker ? 'שמור שינויים' : 'הוסף עובד'}
            </button>
            <button
              onClick={() => {
                setModalOpen(false);
                setEditingWorker(null);
                setFormData({ name: '', role: '', phone: '', email: '', notes: '' });
              }}
              className="h-10 px-6 bg-white/[0.04] border border-white/[0.08] text-white/70 rounded-lg hover:bg-white/[0.06] transition-all"
            >
              ביטול
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setWorkerToDelete(null);
        }}
        title="מחיקת עובד"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-white/70">
            האם אתה בטוח שברצונך למחוק את העובד "{workerToDelete?.name}"?
          </p>
          <p className="text-sm text-white/40">
            העובד יוסר מכל האירועים שהוקצה אליהם. פעולה זו לא ניתנת לביטול.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
              className="flex-1 h-10 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition-all disabled:opacity-50"
            >
              {deleteLoading ? 'מוחק...' : 'מחק עובד'}
            </button>
            <button
              onClick={() => {
                setDeleteConfirmOpen(false);
                setWorkerToDelete(null);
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
