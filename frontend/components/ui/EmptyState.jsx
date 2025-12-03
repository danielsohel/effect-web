import { Calendar, FileText, Search, Package } from 'lucide-react';

const variants = {
  events: {
    icon: Calendar,
    title: 'אין אירועים',
    description: 'צור אירוע חדש כדי להתחיל',
    buttonText: 'אירוע חדש',
  },
  templates: {
    icon: FileText,
    title: 'אין תבניות',
    description: 'הוסף תבניות לייצור מסמכים',
    buttonText: 'הוסף תבנית',
  },
  search: {
    icon: Search,
    title: 'לא נמצאו תוצאות',
    description: 'נסה לחפש משהו אחר',
    buttonText: null,
  },
  equipment: {
    icon: Package,
    title: 'אין ציוד',
    description: 'הוסף ציוד לאירוע זה',
    buttonText: 'הוסף ציוד',
  },
};

export default function EmptyState({ variant = 'events', onAction }) {
  const config = variants[variant] || variants.events;
  const Icon = config.icon;

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-[#1a1a1a] flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-[#6B7280]" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{config.title}</h3>
      <p className="text-[#9ca3af] mb-6 max-w-sm">{config.description}</p>
      {config.buttonText && (
        <button
          onClick={onAction}
          className="px-6 py-3 bg-[#8B5CF6] text-white font-medium rounded-lg hover:bg-[#A78BFA] transition-colors"
        >
          {config.buttonText}
        </button>
      )}
    </div>
  );
}
