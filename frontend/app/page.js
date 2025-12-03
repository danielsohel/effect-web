'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, TrendingUp, DollarSign, MapPin, Users, ArrowUpLeft, Plus } from 'lucide-react';
import Link from 'next/link';
import { eventsApi, statsApi } from '@/lib/api';
import EventModal from '@/components/events/EventModal';

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      const [eventsData, statsData] = await Promise.all([
        eventsApi.getAll(),
        statsApi.get(),
      ]);
      // Filter only upcoming events (date >= today)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const upcomingEvents = eventsData
        .filter(event => {
          if (!event.date) return false;
          const eventDate = new Date(event.date);
          eventDate.setHours(0, 0, 0, 0);
          return eventDate >= today;
        })
        .sort((a, b) => new Date(a.date) - new Date(b.date)) // Sort by closest first
        .slice(0, 5);
      setEvents(upcomingEvents);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return { day: '--', monthYear: '--' };
    const date = new Date(dateStr);
    return {
      day: date.toLocaleDateString('he-IL', { day: '2-digit' }),
      monthYear: date.toLocaleDateString('he-IL', { month: 'short' }),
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

  // Summary cards data
  const summaryCards = [
    {
      icon: Calendar,
      label: 'סה״כ אירועים',
      value: loading ? '-' : stats?.totalEvents || 0,
      subLabel: 'השנה',
    },
    {
      icon: Clock,
      label: 'אירועים קרובים',
      value: loading ? '-' : stats?.upcomingEvents || 0,
      subLabel: 'ב-30 יום',
    },
    {
      icon: TrendingUp,
      label: 'החודש',
      value: loading ? '-' : stats?.thisMonthEvents || 0,
      subLabel: 'אירועים',
    },
    {
      icon: DollarSign,
      label: 'הכנסות',
      value: loading ? '-' : formatBudget(stats?.monthlyRevenue),
      subLabel: 'החודש',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">לוח בקרה</h1>
          <p className="text-sm text-white/40 mt-1">סקירה כללית של האירועים שלך</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#8B5CF6] text-white text-sm font-medium rounded-lg hover:bg-[#A78BFA] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>אירוע חדש</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="p-5 bg-[#111] border border-white/[0.06] rounded-xl hover:border-white/[0.12] transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-white/50">{card.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
                  <p className="text-xs text-white/30 mt-1">{card.subLabel}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#8B5CF6]" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upcoming Events */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">אירועים קרובים</h2>
          <Link
            href="/events"
            className="text-sm text-[#8B5CF6] hover:text-[#A78BFA] transition-colors"
          >
            הצג הכל
          </Link>
        </div>

        <div className="bg-[#111] border border-white/[0.06] rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-lg skeleton" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-48 rounded skeleton" />
                    <div className="h-3 w-32 rounded skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-white/40 mb-4">אין אירועים להצגה</p>
              <button
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#8B5CF6] text-white text-sm font-medium rounded-lg hover:bg-[#A78BFA] transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>צור אירוע ראשון</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {events.map((event) => {
                const { day, monthYear } = formatDate(event.date);
                const eventStatus = getEventStatus(event.date);
                return (
                  <Link
                    key={event.id}
                    href={`/events/${event.id}`}
                    className="flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors group"
                    style={{ borderRightWidth: '4px', borderRightColor: eventStatus.color }}
                  >
                    <div className="flex items-center gap-4">
                      {/* Date */}
                      <div
                        className="w-14 h-14 rounded-lg flex flex-col items-center justify-center"
                        style={{ backgroundColor: `${eventStatus.color}15`, border: `1px solid ${eventStatus.color}30` }}
                      >
                        <span className="text-lg font-bold" style={{ color: eventStatus.color }}>{day}</span>
                        <span className="text-[10px] text-white/40">{monthYear}</span>
                      </div>

                      {/* Info */}
                      <div>
                        <p className="font-medium text-white group-hover:text-[#8B5CF6] transition-colors">
                          {event.name}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="flex items-center gap-1 text-xs text-white/40">
                            <MapPin className="w-3 h-3" />
                            {event.location || 'לא צוין'}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-white/40">
                            <Users className="w-3 h-3" />
                            {event.guests || 0}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      {/* Progress Bar */}
                      <div className="w-28">
                        <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${eventStatus.progress * 100}%`,
                              backgroundColor: eventStatus.color
                            }}
                          />
                        </div>
                        <p className="text-[10px] mt-1 font-medium" style={{ color: eventStatus.color }}>
                          {eventStatus.text}
                        </p>
                      </div>

                      <span className="text-sm font-medium text-white/60">
                        {formatBudget(event.budget)}
                      </span>
                      <span className={`text-xs px-2.5 py-1 rounded-full ${getStatusStyle(event.status)}`}>
                        {event.status}
                      </span>
                      <ArrowUpLeft className="w-4 h-4 text-white/20 group-hover:text-[#8B5CF6] transition-colors" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Event Modal */}
      <EventModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={() => {
          fetchData();
        }}
      />
    </div>
  );
}
