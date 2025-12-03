import { Sparkles, Wifi } from 'lucide-react';

export default function StatusBar() {
  return (
    <footer className="h-8 bg-black/80 backdrop-blur-xl border-t border-white/[0.06] flex items-center justify-between px-4">
      {/* Left side - Status indicators */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
          <span className="text-[11px] text-white/30">מחובר</span>
        </div>
      </div>

      {/* Right side - App info */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-white/30">אפקט</span>
        <div className="w-4 h-4 rounded bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] flex items-center justify-center">
          <Sparkles className="w-2.5 h-2.5 text-white" />
        </div>
      </div>
    </footer>
  );
}
