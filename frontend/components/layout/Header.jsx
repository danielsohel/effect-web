'use client';

import Link from 'next/link';
import { Bell, User } from 'lucide-react';
import { useProfile } from '@/contexts/ProfileContext';

export default function Header({ onNewEvent }) {
  const { profile, displayName } = useProfile();

  return (
    <header className="h-14 bg-[#0a0a0a] border-b border-white/[0.06] flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Right side - Profile */}
      <div className="flex items-center gap-3 mr-4">
        <Link
          href="/settings"
          className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/[0.04] transition-all"
        >
          <div className="w-8 h-8 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 flex items-center justify-center overflow-hidden">
            {profile.imageUrl ? (
              <img src={profile.imageUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-4 h-4 text-[#8B5CF6]" />
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-white/70 font-medium">{displayName}</span>
            {profile.role && (
              <span className="text-[10px] text-white/40 leading-tight">{profile.role}</span>
            )}
          </div>
        </Link>
      </div>

      {/* Left side - New Event button and Notifications */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative w-9 h-9 flex items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50 hover:text-white hover:bg-white/[0.06] transition-all">
          <Bell className="w-4 h-4" />
          <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#8B5CF6] rounded-full" />
        </button>

        {onNewEvent && (
          <button
            onClick={onNewEvent}
            className="flex items-center gap-2 px-4 py-2 bg-[#8B5CF6] text-white text-sm font-medium rounded-lg hover:bg-[#A78BFA] transition-all"
          >
            <span>+ אירוע חדש</span>
          </button>
        )}
      </div>
    </header>
  );
}
