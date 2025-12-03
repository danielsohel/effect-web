export default function Card({ children, className = '', hover = true, padding = true }) {
  return (
    <div
      className={`
        rounded-2xl
        bg-[#0d0d0d]/80
        backdrop-blur-sm
        border border-white/[0.06]
        ${padding ? 'p-6' : ''}
        ${hover ? 'hover:border-white/[0.1] hover:bg-[#111]/80 hover:shadow-xl hover:shadow-black/20 transition-all duration-300' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
