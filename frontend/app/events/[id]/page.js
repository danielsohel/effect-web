'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Users,
  Edit2,
  Trash2,
  FileText,
  Plus,
  X,
  UserPlus,
} from 'lucide-react';
import { eventsApi, eventTablesApi, workersApi, eventWorkersApi } from '@/lib/api';
import EventModal from '@/components/events/EventModal';
import CustomTableEditor from '@/components/events/CustomTableEditor';
import GenerateDocumentModal from '@/components/events/GenerateDocumentModal';
import Modal from '@/components/ui/Modal';

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id;

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [customTableData, setCustomTableData] = useState(null);

  // Workers state
  const [allWorkers, setAllWorkers] = useState([]);
  const [assignedWorkers, setAssignedWorkers] = useState([]);
  const [workerDropdownOpen, setWorkerDropdownOpen] = useState(false);

  const fetchData = async () => {
    try {
      const [eventData, tableData, workersData, assignedWorkersData] = await Promise.all([
        eventsApi.getById(eventId),
        eventTablesApi.get(eventId),
        workersApi.getAll(),
        eventWorkersApi.getByEvent(eventId),
      ]);
      setEvent(eventData);
      setCustomTableData(tableData);
      setAllWorkers(workersData);
      setAssignedWorkers(assignedWorkersData);
    } catch (error) {
      console.error('Failed to fetch event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignWorker = async (workerId) => {
    try {
      await eventWorkersApi.assign(eventId, workerId);
      const updatedAssigned = await eventWorkersApi.getByEvent(eventId);
      setAssignedWorkers(updatedAssigned);
      setWorkerDropdownOpen(false);
    } catch (error) {
      console.error('Failed to assign worker:', error);
    }
  };

  const handleRemoveWorker = async (workerId) => {
    try {
      await eventWorkersApi.remove(eventId, workerId);
      setAssignedWorkers(assignedWorkers.filter(w => w.id !== workerId));
    } catch (error) {
      console.error('Failed to remove worker:', error);
    }
  };

  // Get available workers (not yet assigned)
  const availableWorkers = allWorkers.filter(
    w => !assignedWorkers.some(aw => aw.id === w.id)
  );

  useEffect(() => {
    fetchData();
  }, [eventId]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('he-IL', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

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

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await eventsApi.delete(eventId);
      router.push('/events');
    } catch (error) {
      console.error('Failed to delete event:', error);
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg skeleton" />
          <div className="h-8 w-64 rounded skeleton" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-48 rounded-xl skeleton" />
            <div className="h-96 rounded-xl skeleton" />
          </div>
          <div className="h-64 rounded-xl skeleton" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <p className="text-white/40 mb-4">האירוע לא נמצא</p>
        <Link
          href="/events"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#8B5CF6] text-white text-sm font-medium rounded-lg hover:bg-[#A78BFA] transition-all"
        >
          <ArrowRight className="w-4 h-4" />
          <span>חזרה לאירועים</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/events"
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50 hover:text-white hover:bg-white/[0.06] transition-all"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">{event.name}</h1>
            <p className="text-sm text-white/40 mt-0.5">{formatDate(event.date)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setEditModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white/[0.04] border border-white/[0.08] text-white text-sm font-medium rounded-lg hover:bg-white/[0.06] transition-all"
          >
            <Edit2 className="w-4 h-4" />
            <span>עריכה</span>
          </button>
          <button
            onClick={() => setDeleteModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium rounded-lg hover:bg-red-500/20 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>מחיקה</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Event Info & Equipment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Event Info Card */}
          <div className="bg-[#111] border border-white/[0.06] rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">פרטי האירוע</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-[#8B5CF6]" />
                </div>
                <div>
                  <p className="text-xs text-white/40">תאריך</p>
                  <p className="text-sm text-white font-medium">
                    {event.date ? new Date(event.date).toLocaleDateString('he-IL') : '-'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-[#8B5CF6]" />
                </div>
                <div>
                  <p className="text-xs text-white/40">שעה</p>
                  <p className="text-sm text-white font-medium">{event.time || '-'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/10 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-[#8B5CF6]" />
                </div>
                <div>
                  <p className="text-xs text-white/40">מיקום</p>
                  <p className="text-sm text-white font-medium">{event.location || '-'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-[#8B5CF6]" />
                </div>
                <div>
                  <p className="text-xs text-white/40">אורחים</p>
                  <p className="text-sm text-white font-medium">{event.guests || 0}</p>
                </div>
              </div>
            </div>

            {/* Status & Notes */}
            <div className="mt-6 pt-4 border-t border-white/[0.06]">
              <div className="flex items-center gap-4">
                <span className="text-sm text-white/40">סטטוס:</span>
                <span className={`text-xs px-3 py-1 rounded-full ${getStatusStyle(event.status)}`}>
                  {event.status}
                </span>
              </div>
              {event.notes && (
                <div className="mt-3">
                  <span className="text-sm text-white/40">הערות:</span>
                  <p className="text-sm text-white/70 mt-1">{event.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Custom Table Editor */}
          <CustomTableEditor
            eventId={eventId}
            onTableChange={(data) => setCustomTableData(data)}
          />
        </div>

        {/* Right Column - Summary */}
        <div className="space-y-4">
          {/* Budget Summary */}
          <div className="bg-[#111] border border-white/[0.06] rounded-xl p-5">
            <h3 className="text-base font-semibold text-white mb-4">סיכום תקציב</h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/50">תקציב כולל</span>
                <span className="text-lg font-bold text-white">{formatCurrency(event.budget)}</span>
              </div>
            </div>
          </div>

          {/* Assigned Workers */}
          <div className="bg-[#111] border border-white/[0.06] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">עובדים מוקצים</h3>
              <div className="relative">
                <button
                  onClick={() => setWorkerDropdownOpen(!workerDropdownOpen)}
                  disabled={availableWorkers.length === 0}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#8B5CF6]/20 text-[#8B5CF6] hover:bg-[#8B5CF6]/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  title={availableWorkers.length === 0 ? 'אין עובדים זמינים להקצאה' : 'הוסף עובד'}
                >
                  <UserPlus className="w-4 h-4" />
                </button>

                {/* Worker Dropdown */}
                {workerDropdownOpen && availableWorkers.length > 0 && (
                  <div className="absolute top-full left-0 mt-2 w-56 bg-[#1a1a1a] border border-white/[0.08] rounded-lg shadow-xl z-20 overflow-hidden">
                    <div className="max-h-48 overflow-y-auto">
                      {availableWorkers.map((worker) => (
                        <button
                          key={worker.id}
                          onClick={() => handleAssignWorker(worker.id)}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.04] transition-all text-right"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center flex-shrink-0">
                            <Users className="w-4 h-4 text-[#8B5CF6]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white truncate">{worker.name}</p>
                            {worker.role && (
                              <p className="text-xs text-white/40 truncate">{worker.role}</p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {assignedWorkers.length === 0 ? (
              <p className="text-sm text-white/40 text-center py-4">
                לא הוקצו עובדים לאירוע זה
              </p>
            ) : (
              <div className="space-y-2">
                {assignedWorkers.map((worker) => (
                  <div
                    key={worker.id}
                    className="flex items-center gap-3 p-3 bg-white/[0.02] border border-white/[0.04] rounded-lg group"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center flex-shrink-0">
                      <Users className="w-4 h-4 text-[#8B5CF6]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{worker.name}</p>
                      {worker.role && (
                        <p className="text-xs text-white/40 truncate">{worker.role}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveWorker(worker.id)}
                      className="w-6 h-6 flex items-center justify-center rounded text-white/30 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                      title="הסר מהאירוע"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {allWorkers.length === 0 && (
              <Link
                href="/workers"
                className="mt-3 flex items-center justify-center gap-2 px-4 py-2 text-sm text-[#8B5CF6] hover:bg-[#8B5CF6]/10 rounded-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>הוסף עובדים ראשונים</span>
              </Link>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-[#111] border border-white/[0.06] rounded-xl p-5">
            <h3 className="text-base font-semibold text-white mb-4">פעולות מהירות</h3>
            <div className="space-y-2">
              <button
                onClick={() => setGenerateModalOpen(true)}
                className="w-full flex items-center gap-3 px-4 py-3 bg-[#8B5CF6] border border-[#8B5CF6] rounded-lg text-white hover:bg-[#A78BFA] transition-all text-sm font-medium"
              >
                <FileText className="w-4 h-4" />
                <span>צור הצעת מחיר</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <EventModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        event={event}
        onSave={fetchData}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="מחיקת אירוע"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-white/70">
            האם אתה בטוח שברצונך למחוק את האירוע "{event.name}"?
          </p>
          <p className="text-sm text-white/40">
            פעולה זו תמחק גם את כל הנתונים הקשורים לאירוע זה.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleDelete}
              disabled={deleteLoading}
              className="flex-1 h-10 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition-all disabled:opacity-50"
            >
              {deleteLoading ? 'מוחק...' : 'מחק אירוע'}
            </button>
            <button
              onClick={() => setDeleteModalOpen(false)}
              className="h-10 px-6 bg-white/[0.04] border border-white/[0.08] text-white/70 rounded-lg hover:bg-white/[0.06] transition-all"
            >
              ביטול
            </button>
          </div>
        </div>
      </Modal>

      {/* Generate Document Modal */}
      <GenerateDocumentModal
        isOpen={generateModalOpen}
        onClose={() => setGenerateModalOpen(false)}
        eventId={eventId}
        eventName={event.name}
        tableData={customTableData}
      />
    </div>
  );
}
