'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Home,
  Calendar,
  FileText,
  Upload,
  Download,
  Settings,
  ChevronRight,
  ChevronLeft,
  Users,
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'לוח בקרה', icon: Home },
  { href: '/events', label: 'אירועים', icon: Calendar },
  { href: '/templates', label: 'תבניות', icon: FileText },
  { href: '/workers', label: 'עובדים', icon: Users },
];

const toolItems = [
  { href: '/import', label: 'ייבוא', icon: Download },
  { href: '/export', label: 'ייצוא', icon: Upload },
];

export default function Sidebar({ collapsed, onToggle }) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed top-0 right-0 h-screen bg-[#0a0a0a] border-l border-white/[0.08] flex flex-col z-50 transition-[width] duration-300 ${
        collapsed ? 'w-[72px]' : 'w-[260px]'
      }`}
    >
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute left-0 top-7 -translate-x-1/2 w-6 h-6 bg-[#1a1a1a] rounded-full flex items-center justify-center border border-white/10 hover:bg-[#8B5CF6] hover:border-[#8B5CF6] transition-all z-10"
      >
        {collapsed ? (
          <ChevronRight className="w-3.5 h-3.5 text-white/70" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5 text-white/70" />
        )}
      </button>

      {/* Logo Section */}
      <div className="flex items-center justify-center py-3 border-b border-white/[0.06]">
        <Link href="/">
          <Image
            src="/logos/logo-256x256.png"
            alt="אפקט"
            width={140}
            height={140}
            className="rounded-xl"
          />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 overflow-y-auto">
        {/* Main Nav */}
        {!collapsed && (
          <span className="px-3 text-[11px] text-white/30 uppercase tracking-wider font-medium mb-2 block">
            ניווט
          </span>
        )}
        <div className="space-y-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex items-center gap-3 px-3 py-4 rounded-lg transition-all ${
                  collapsed ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'bg-[#8B5CF6]/15 text-white'
                    : 'text-white/50 hover:bg-white/[0.04] hover:text-white/80'
                }`}
              >
                {/* Active indicator - on LEFT for RTL */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#8B5CF6] rounded-r" />
                )}

                <Icon className={`w-6 h-6 flex-shrink-0 ${isActive ? 'text-[#8B5CF6]' : ''}`} />

                {!collapsed && (
                  <span className="text-lg font-medium">{item.label}</span>
                )}

                {/* Tooltip */}
                {collapsed && (
                  <div className="absolute right-full mr-2 px-2.5 py-1.5 bg-[#1a1a1a] border border-white/10 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap text-sm text-white shadow-xl">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* Divider */}
        <div className="h-px bg-white/[0.06] my-6 mx-2" />

        {/* Tools */}
        {!collapsed && (
          <span className="px-3 text-[11px] text-white/30 uppercase tracking-wider font-medium mb-2 block">
            כלים
          </span>
        )}
        <div className="space-y-3">
          {toolItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex items-center gap-3 px-3 py-4 rounded-lg transition-all ${
                  collapsed ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'bg-[#8B5CF6]/15 text-white'
                    : 'text-white/50 hover:bg-white/[0.04] hover:text-white/80'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#8B5CF6] rounded-r" />
                )}

                <Icon className={`w-6 h-6 flex-shrink-0 ${isActive ? 'text-[#8B5CF6]' : ''}`} />

                {!collapsed && (
                  <span className="text-lg font-medium">{item.label}</span>
                )}

                {collapsed && (
                  <div className="absolute right-full mr-2 px-2.5 py-1.5 bg-[#1a1a1a] border border-white/10 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap text-sm text-white shadow-xl">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/[0.06]">
        <Link
          href="/settings"
          className={`group relative flex items-center gap-3 px-3 py-4 rounded-lg w-full transition-all ${
            collapsed ? 'justify-center' : ''
          } ${
            pathname === '/settings'
              ? 'bg-[#8B5CF6]/15 text-white'
              : 'text-white/40 hover:bg-white/[0.04] hover:text-white/60'
          }`}
        >
          {pathname === '/settings' && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#8B5CF6] rounded-r" />
          )}
          <Settings className={`w-6 h-6 ${pathname === '/settings' ? 'text-[#8B5CF6]' : ''}`} />
          {!collapsed && <span className="text-lg font-medium">הגדרות</span>}

          {collapsed && (
            <div className="absolute right-full mr-2 px-2.5 py-1.5 bg-[#1a1a1a] border border-white/10 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap text-sm text-white shadow-xl">
              הגדרות
            </div>
          )}
        </Link>
      </div>
    </aside>
  );
}
