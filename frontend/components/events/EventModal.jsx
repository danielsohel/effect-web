'use client';

import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import { eventsApi } from '@/lib/api';

const initialFormData = {
  name: '',
  date: '',
  time: '',
  location: '',
  guests: '',
  budget: '',
  status: 'טיוטה',
  notes: '',
};

export default function EventModal({ isOpen, onClose, event, onSave }) {
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!event;

  useEffect(() => {
    if (event) {
      setFormData({
        name: event.name || '',
        date: event.date || '',
        time: event.time || '',
        location: event.location || '',
        guests: event.guests || '',
        budget: event.budget || '',
        status: event.status || 'טיוטה',
        notes: event.notes || '',
      });
    } else {
      setFormData(initialFormData);
    }
    setError('');
  }, [event, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('שם האירוע הוא שדה חובה');
      return;
    }

    if (!formData.date) {
      setError('תאריך הוא שדה חובה');
      return;
    }

    setLoading(true);

    try {
      const data = {
        ...formData,
        guests: parseInt(formData.guests) || 0,
        budget: parseFloat(formData.budget) || 0,
      };

      if (isEditing) {
        await eventsApi.update(event.id, data);
      } else {
        await eventsApi.create(data);
      }

      onSave?.();
      onClose();
    } catch (err) {
      setError(err.message || 'שגיאה בשמירת האירוע');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'עריכת אירוע' : 'אירוע חדש'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Event Name */}
        <div>
          <label className="block text-sm text-white/60 mb-1.5">שם האירוע *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="לדוגמה: חתונה - משפחת כהן"
            className="w-full h-10 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 outline-none transition-all"
          />
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-white/60 mb-1.5">תאריך *</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full h-10 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white focus:border-[#8B5CF6]/50 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5">שעה</label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              className="w-full h-10 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white focus:border-[#8B5CF6]/50 outline-none transition-all"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm text-white/60 mb-1.5">מיקום</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="לדוגמה: אולם האירועים, תל אביב"
            className="w-full h-10 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 outline-none transition-all"
          />
        </div>

        {/* Guests & Budget */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-white/60 mb-1.5">מספר אורחים</label>
            <input
              type="number"
              name="guests"
              value={formData.guests}
              onChange={handleChange}
              placeholder="0"
              min="0"
              className="w-full h-10 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5">תקציב (₪)</label>
            <input
              type="number"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              placeholder="0"
              min="0"
              className="w-full h-10 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 outline-none transition-all"
            />
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm text-white/60 mb-1.5">סטטוס</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full h-10 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white focus:border-[#8B5CF6]/50 outline-none transition-all"
          >
            <option value="טיוטה">טיוטה</option>
            <option value="בהמתנה">בהמתנה</option>
            <option value="מאושר">מאושר</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm text-white/60 mb-1.5">הערות</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="הערות נוספות..."
            rows={3}
            className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 outline-none transition-all resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t border-white/[0.06]">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 h-10 bg-[#8B5CF6] text-white font-medium rounded-lg hover:bg-[#A78BFA] transition-all disabled:opacity-50"
          >
            {loading ? 'שומר...' : isEditing ? 'עדכן אירוע' : 'צור אירוע'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-6 bg-white/[0.04] border border-white/[0.08] text-white/70 rounded-lg hover:bg-white/[0.06] transition-all"
          >
            ביטול
          </button>
        </div>
      </form>
    </Modal>
  );
}
