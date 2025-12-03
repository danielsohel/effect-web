'use client';

import './globals.css';
import { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import AIChatWidget from '@/components/ui/AIChatWidget';
import { ProfileProvider } from '@/contexts/ProfileContext';

export default function RootLayout({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <html lang="he" dir="rtl">
      <head>
        <title>אפקט - ניהול אירועים</title>
        <meta name="description" content="מערכת ניהול אירועים" />
      </head>
      <body>
        <ProfileProvider>
          {/* Sidebar - Fixed on RIGHT side */}
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          />

          {/* Main Content - Adjusts margin based on sidebar */}
          <div
            className="min-h-screen flex flex-col transition-[margin] duration-300"
            style={{ marginRight: sidebarCollapsed ? '72px' : '260px' }}
          >
            {/* Header */}
            <Header />

            {/* Page Content */}
            <main className="flex-1 p-6 lg:p-8">
              <div className="animate-fadeIn">
                {children}
              </div>
            </main>

            {/* Footer */}
            <footer className="h-8 px-4 flex items-center justify-center border-t border-white/[0.06] bg-[#0a0a0a]">
              <span className="text-xs text-white/30">© 2024 אפקט v1.0 - כל הזכויות שמורות</span>
            </footer>
          </div>

          {/* AI Chat Widget */}
          <AIChatWidget />
        </ProfileProvider>
      </body>
    </html>
  );
}
