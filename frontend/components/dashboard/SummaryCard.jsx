export default function SummaryCard({ icon: Icon, title, value, subtitle, trend }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-[#0d0d0d]/80 border border-white/[0.06] p-6 hover:border-white/[0.1] hover:bg-[#111]/80 transition-all duration-300 hover:shadow-xl hover:shadow-[#8B5CF6]/5">
      {/* Background gradient on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#8B5CF6]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Content */}
      <div className="relative flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-white/40 font-medium mb-2">{title}</p>
          <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-white/30 mt-2">{subtitle}</p>
          )}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${
              trend > 0 ? 'text-[#10b981]' : 'text-[#EF4444]'
            }`}>
              <span>{trend > 0 ? '+' : ''}{trend}%</span>
              <span className="text-white/20">מהחודש שעבר</span>
            </div>
          )}
        </div>

        {/* Icon container */}
        <div className="relative">
          <div className="absolute inset-0 bg-[#8B5CF6] blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-300" />
          <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-[#8B5CF6]/20 to-[#8B5CF6]/5 border border-[#8B5CF6]/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <Icon className="w-5 h-5 text-[#8B5CF6]" />
          </div>
        </div>
      </div>

      {/* Accent line */}
      <div className="absolute bottom-0 right-0 w-16 h-[2px] bg-gradient-to-l from-[#8B5CF6] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
}
