const variants = {
  primary: 'bg-white text-black hover:bg-[#f0f0f0] hover:shadow-lg hover:shadow-[#8B5CF6]/20',
  accent: 'bg-[#8B5CF6] text-white hover:bg-[#A78BFA]',
  outline: 'bg-transparent border border-[#3a3a3a] text-[#9ca3af] hover:border-[#8B5CF6] hover:text-white',
  ghost: 'bg-transparent text-[#9ca3af] hover:bg-[#252525] hover:text-white',
};

const sizes = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-5 h-5" />}
      {children}
    </button>
  );
}
