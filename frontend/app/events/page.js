'use client';

import { useState, useEffect } from 'react';
import { MapPin, Users, Plus, Search, Edit2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { eventsApi } from '@/lib/api';
import EventModal from '@/components/events/EventModal';
import Modal from '@/components/ui/Modal';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchValue, setSearchValue] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchEvents = async () => {
    try {
      const data = await eventsApi.getAll();
      setEvents(data);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'מאושר':
        return 'bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/20';
      case 'בהמתנה':
        return 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20';
      default:
        return 'bg-white/5 text-white/50 border border-white/10';
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return { day: '--', month: '--' };
    const date = new Date(dateStr);
    return {
      day: date.toLocaleDateString('he-IL', { day: '2-digit' }),
      month: date.toLocaleDateString('he-IL', { month: 'short' }),
    };
  };

  // Get event countdown status and color
  const getEventStatus = (dateStr) => {
    if (!dateStr) return { daysRemaining: null, progress: 0, color: '#6B7280', text: '', isPast: false };

    const eventDate = new Date(dateStr);
    eventDate.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffTime = eventDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Progress: 0% at 30+ days, 100% on event day
    const progress = Math.max(0, Math.min(1, 1 - (daysRemaining / 30)));

    let color, text;
    const isPast = daysRemaining < 0;

    if (isPast) {
      color = '#3B82F6'; // Blue for past
      text = 'הסתיים';
    } else if (daysRemaining === 0) {
      color = '#EF4444'; // Red for today
      text = 'היום!';
    } else if (daysRemaining === 1) {
      color = '#EF4444'; // Red
      text = 'מחר!';
    } else if (daysRemaining < 14) {
      color = '#EF4444'; // Red for less than 2 weeks
      text = `עוד ${daysRemaining} ימים`;
    } else if (daysRemaining < 30) {
      color = '#F59E0B'; // Orange for 2 weeks to 1 month
      text = `עוד ${daysRemaining} ימים`;
    } else {
      color = '#10b981'; // Green for 30+ days
      text = `עוד ${daysRemaining} ימים`;
    }

    return { daysRemaining, progress, color, text, isPast };
  };

  const formatBudget = (budget) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      maximumFractionDigits: 0,
    }).format(budget || 0);
  };

  const filters = [
    { id: 'all', label: 'הכל' },
    { id: 'approved', label: 'מאושר' },
    { id: 'pending', label: 'בהמתנה' },
    { id: 'draft', label: 'טיוטה' },
  ];

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.name.toLowerCase().includes(searchValue.toLowerCase()) ||
                         (event.location && event.location.toLowerCase().includes(searchValue.toLowerCase()));
    const matchesFilter = activeFilter === 'all' ||
                         (activeFilter === 'approved' && event.status === 'מאושר') ||
                         (activeFilter === 'pending' && event.status === 'בהמתנה') ||
                         (activeFilter === 'draft' && event.status === 'טיוטה');
    return matchesSearch && matchesFilter;
  });

  // Sort events: upcoming first (by closest date), then past events at bottom
  const sortedEvents = [...filteredEvents].sort((a, b) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    const isPastA = dateA < today;
    const isPastB = dateB < today;

    // If one is past and one is upcoming, upcoming comes first
    if (isPastA && !isPastB) return 1;
    if (!isPastA && isPastB) return -1;

    // Both upcoming: sort by closest date first
    if (!isPastA && !isPastB) return dateA - dateB;

    // Both past: sort by most recent first
    return dateB - dateA;
  });

  // Event handlers
  const handleNewEvent = () => {
    setEditingEvent(null);
    setModalOpen(true);
  };

  const handleEditEvent = (e, event) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingEvent(event);
    setModalOpen(true);
  };

  const handleDeleteClick = (e, event) => {
    e.preventDefault();
    e.stopPropagation();
    setEventToDelete(event);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!eventToDelete) return;

    setDeleteLoading(true);
    try {
      await eventsApi.delete(eventToDelete.id);
      await fetchEvents();
      setDeleteConfirmOpen(false);
      setEventToDelete(null);
    } catch (error) {
      console.error('Failed to delete event:', error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSave = () => {
    fetchEvents();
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
            placeholder="חיפוש אירוע..."
            className="w-[240px] h-10 px-4 bg-[#111] border border-white/[0.08] rounded-lg text-sm text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Filters */}
          <div className="flex items-center gap-1 p-1 bg-[#111] rounded-lg border border-white/[0.06]">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  activeFilter === filter.id
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Add Event Button */}
          <button
            onClick={handleNewEvent}
            className="flex items-center gap-2 px-4 py-2 bg-[#8B5CF6] text-white text-sm font-medium rounded-lg hover:bg-[#A78BFA] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>אירוע חדש</span>
          </button>
        </div>
      </div>

      {/* Events List */}
      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-6 bg-[#111] border border-white/[0.06] rounded-xl border-r-4 border-r-white/10">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-lg skeleton" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-1/3 rounded skeleton" />
                  <div className="h-4 w-1/4 rounded skeleton" />
                </div>
                <div className="w-32 space-y-2">
                  <div className="h-2 w-full rounded-full skeleton" />
                  <div className="h-3 w-20 rounded skeleton" />
                </div>
                <div className="w-24 h-8 rounded skeleton" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {sortedEvents.map((event) => {
            const { day, month } = formatDate(event.date);
            const eventStatus = getEventStatus(event.date);
            return (
              <Link
                key={event.id}
                href={`/events/${event.id}`}
                className="group p-6 bg-[#111] border border-white/[0.06] rounded-xl hover:border-white/[0.12] transition-all"
                style={{ borderRightWidth: '4px', borderRightColor: eventStatus.color }}
              >
                {/* Main Content - Horizontal Layout */}
                <div className="flex items-center gap-6">
                  {/* Date Box */}
                  <div
                    className="w-16 h-16 rounded-lg flex flex-col items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${eventStatus.color}15`, border: `1px solid ${eventStatus.color}30` }}
                  >
                    <span className="text-xl font-bold" style={{ color: eventStatus.color }}>{day}</span>
                    <span className="text-[10px] text-white/40">{month}</span>
                  </div>

                  {/* Event Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white group-hover:text-[#8B5CF6] transition-colors truncate">
                      {event.name}
                    </h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-white/40">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate max-w-[150px]">{event.location || 'לא צוין מיקום'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 flex-shrink-0" />
                        <span>{event.guests || 0} אורחים</span>
                      </div>
                      <span>{event.time || '00:00'}</span>
                    </div>
                  </div>

                  {/* Countdown Progress Bar */}
                  {!eventStatus.isPast && eventStatus.daysRemaining !== null && (
                    <div className="w-36 flex-shrink-0">
                      <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${eventStatus.progress * 100}%`,
                            backgroundColor: eventStatus.color
                          }}
                        />
                      </div>
                      <p className="text-xs mt-1.5 font-medium" style={{ color: eventStatus.color }}>
                        {eventStatus.text}
                      </p>
                    </div>
                  )}

                  {/* Past Event Badge */}
                  {eventStatus.isPast && (
                    <div className="flex-shrink-0">
                      <span
                        className="text-xs px-3 py-1.5 rounded-full font-medium"
                        style={{ backgroundColor: `${eventStatus.color}20`, color: eventStatus.color }}
                      >
                        {eventStatus.text}
                      </span>
                    </div>
                  )}

                  {/* Budget & Status */}
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <span className="text-lg font-bold text-white">{formatBudget(event.budget)}</span>
                    <span className={`text-xs px-3 py-1.5 rounded-full ${getStatusStyle(event.status)}`}>
                      {event.status}
                    </span>
                  </div>

                  {/* Action Buttons - part of flex row */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button
                      onClick={(e) => handleEditEvent(e, event)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/[0.06] text-white/50 hover:bg-[#8B5CF6]/20 hover:text-[#8B5CF6] transition-all"
                      title="עריכה"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteClick(e, event)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/[0.06] text-white/50 hover:bg-red-500/20 hover:text-red-400 transition-all"
                      title="מחיקה"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Link>
            );
          })}

          {/* Add New Event Card */}
          <button
            onClick={handleNewEvent}
            className="group p-6 border-2 border-dashed border-white/[0.08] rounded-xl hover:border-[#8B5CF6]/30 hover:bg-[#8B5CF6]/5 transition-all flex items-center justify-center gap-3 h-20"
          >
            <div className="w-10 h-10 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center group-hover:bg-[#8B5CF6]/10 group-hover:border-[#8B5CF6]/30 transition-colors">
              <Plus className="w-5 h-5 text-white/30 group-hover:text-[#8B5CF6] transition-colors" />
            </div>
            <span className="text-sm text-white/30 group-hover:text-[#8B5CF6] transition-colors font-medium">
              הוסף אירוע חדש
            </span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && sortedEvents.length === 0 && (
        <div className="text-center py-12">
          <p className="text-white/40">לא נמצאו אירועים</p>
        </div>
      )}

      {/* Event Modal */}
      <EventModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingEvent(null);
        }}
        event={editingEvent}
        onSave={handleSave}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setEventToDelete(null);
        }}
        title="מחיקת אירוע"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-white/70">
            האם אתה בטוח שברצונך למחוק את האירוע "{eventToDelete?.name}"?
          </p>
          <p className="text-sm text-white/40">
            פעולה זו לא ניתנת לביטול.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
              className="flex-1 h-10 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition-all disabled:opacity-50"
            >
              {deleteLoading ? 'מוחק...' : 'מחק אירוע'}
            </button>
            <button
              onClick={() => {
                setDeleteConfirmOpen(false);
                setEventToDelete(null);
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
