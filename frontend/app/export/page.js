'use client';

import { useState } from 'react';
import { Download, FileSpreadsheet, Check, Settings, Calendar, File } from 'lucide-react';
import Card from '@/components/ui/Card';

const steps = [
  { id: 1, title: 'בחירת אירועים', description: 'בחר אירועים לייצוא' },
  { id: 2, title: 'הגדרות ייצוא', description: 'בחר עמודות ופורמט' },
  { id: 3, title: 'ייצוא', description: 'הורד את הקובץ' },
];

const mockEvents = [
  { id: 1, name: 'חתונה - משפחת כהן', date: '15/12/2024', selected: true },
  { id: 2, name: 'בר מצווה - דוד לוי', date: '20/12/2024', selected: true },
  { id: 3, name: 'אירוע חברה - הייטק בע"מ', date: '25/12/2024', selected: false },
  { id: 4, name: 'יום הולדת - שרה', date: '01/01/2025', selected: false },
];

const columns = ['שם האירוע', 'תאריך', 'מיקום', 'מספר אורחים', 'תקציב', 'סטטוס'];

export default function ExportPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [events, setEvents] = useState(mockEvents);
  const [selectedFormat, setSelectedFormat] = useState('xlsx');
  const [selectedColumns, setSelectedColumns] = useState(columns);

  const toggleEvent = (id) => {
    setEvents(events.map(e => e.id === id ? { ...e, selected: !e.selected } : e));
  };

  const toggleColumn = (col) => {
    if (selectedColumns.includes(col)) {
      setSelectedColumns(selectedColumns.filter(c => c !== col));
    } else {
      setSelectedColumns([...selectedColumns, col]);
    }
  };

  const selectedCount = events.filter(e => e.selected).length;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">ייצוא אירועים</h1>
        <p className="text-white/40 text-sm mt-1">ייצא אירועים לקובץ Excel או CSV</p>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center justify-between px-4">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1">
            <div className="flex items-center gap-4">
              {/* Step Circle */}
              <div
                className={`relative w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-all ${
                  currentStep > step.id
                    ? 'bg-[#10b981]'
                    : currentStep === step.id
                    ? 'bg-[#8B5CF6] shadow-lg shadow-[#8B5CF6]/30'
                    : 'bg-[#1a1a1a] border border-white/10'
                }`}
              >
                {currentStep > step.id ? (
                  <Check className="w-5 h-5 text-white" />
                ) : (
                  <span className={`${currentStep === step.id ? 'text-white' : 'text-white/30'}`}>
                    {step.id}
                  </span>
                )}
                {currentStep === step.id && (
                  <div className="absolute inset-0 bg-[#8B5CF6] rounded-full blur-xl opacity-30" />
                )}
              </div>

              {/* Step Info */}
              <div>
                <p
                  className={`text-sm font-medium ${
                    currentStep >= step.id ? 'text-white' : 'text-white/30'
                  }`}
                >
                  {step.title}
                </p>
                <p className="text-xs text-white/30">{step.description}</p>
              </div>
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className="flex-1 mx-6">
                <div
                  className={`h-[2px] rounded-full transition-colors ${
                    currentStep > step.id ? 'bg-[#10b981]' : 'bg-white/10'
                  }`}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <Card hover={false} className="min-h-[400px]">
        {currentStep === 1 && (
          <div className="py-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-white">בחר אירועים לייצוא</h3>
                <p className="text-sm text-white/40 mt-1">{selectedCount} אירועים נבחרו</p>
              </div>
              <button
                onClick={() => setEvents(events.map(e => ({ ...e, selected: true })))}
                className="text-sm text-[#8B5CF6] hover:text-[#A78BFA] transition-colors"
              >
                בחר הכל
              </button>
            </div>

            <div className="space-y-2">
              {events.map((event) => (
                <label
                  key={event.id}
                  className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all ${
                    event.selected
                      ? 'bg-[#8B5CF6]/10 border border-[#8B5CF6]/30'
                      : 'bg-white/[0.02] border border-white/[0.06] hover:border-white/10'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={event.selected}
                    onChange={() => toggleEvent(event.id)}
                    className="w-5 h-5"
                  />
                  <div className="w-12 h-12 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-[#8B5CF6]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium">{event.name}</p>
                    <p className="text-sm text-white/40">{event.date}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="py-4">
            <h3 className="text-lg font-semibold text-white mb-6">הגדרות ייצוא</h3>

            <div className="space-y-8">
              {/* Format Selection */}
              <div>
                <label className="block text-sm text-white/50 mb-3">פורמט קובץ</label>
                <div className="flex gap-4">
                  <label
                    className={`flex items-center gap-3 px-5 py-4 rounded-xl cursor-pointer transition-all ${
                      selectedFormat === 'xlsx'
                        ? 'bg-[#8B5CF6]/15 border-2 border-[#8B5CF6]'
                        : 'bg-white/[0.02] border-2 border-white/[0.06] hover:border-white/10'
                    }`}
                  >
                    <input
                      type="radio"
                      name="format"
                      checked={selectedFormat === 'xlsx'}
                      onChange={() => setSelectedFormat('xlsx')}
                    />
                    <FileSpreadsheet className={`w-5 h-5 ${selectedFormat === 'xlsx' ? 'text-[#8B5CF6]' : 'text-white/40'}`} />
                    <span className={selectedFormat === 'xlsx' ? 'text-white' : 'text-white/60'}>Excel (.xlsx)</span>
                  </label>

                  <label
                    className={`flex items-center gap-3 px-5 py-4 rounded-xl cursor-pointer transition-all ${
                      selectedFormat === 'csv'
                        ? 'bg-[#8B5CF6]/15 border-2 border-[#8B5CF6]'
                        : 'bg-white/[0.02] border-2 border-white/[0.06] hover:border-white/10'
                    }`}
                  >
                    <input
                      type="radio"
                      name="format"
                      checked={selectedFormat === 'csv'}
                      onChange={() => setSelectedFormat('csv')}
                    />
                    <File className={`w-5 h-5 ${selectedFormat === 'csv' ? 'text-[#8B5CF6]' : 'text-white/40'}`} />
                    <span className={selectedFormat === 'csv' ? 'text-white' : 'text-white/60'}>CSV</span>
                  </label>
                </div>
              </div>

              {/* Column Selection */}
              <div>
                <label className="block text-sm text-white/50 mb-3">עמודות לייצוא</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {columns.map((col) => (
                    <label
                      key={col}
                      className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all ${
                        selectedColumns.includes(col)
                          ? 'bg-white/[0.04] border border-white/10'
                          : 'bg-transparent border border-white/[0.06] hover:border-white/10'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedColumns.includes(col)}
                        onChange={() => toggleColumn(col)}
                        className="w-4 h-4"
                      />
                      <span className={selectedColumns.includes(col) ? 'text-white' : 'text-white/40'}>
                        {col}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="py-8 text-center">
            <div className="relative inline-block mb-8">
              <div className="absolute inset-0 bg-[#8B5CF6] blur-2xl opacity-20" />
              <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-[#8B5CF6]/20 to-[#8B5CF6]/5 border border-[#8B5CF6]/20 flex items-center justify-center">
                <Download className="w-12 h-12 text-[#8B5CF6]" />
              </div>
            </div>

            <h3 className="text-xl font-semibold text-white mb-2">הקובץ מוכן להורדה</h3>
            <p className="text-white/40 mb-2">{selectedCount} אירועים ייוצאו לקובץ {selectedFormat === 'xlsx' ? 'Excel' : 'CSV'}</p>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.04] border border-white/[0.06] mb-8">
              <FileSpreadsheet className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/60">events_export_2024.{selectedFormat}</span>
            </div>

            <div>
              <button className="flex items-center gap-3 px-8 py-4 bg-[#10b981] text-white font-semibold rounded-xl hover:bg-[#0d9668] transition-all hover:shadow-lg hover:shadow-[#10b981]/30 mx-auto">
                <Download className="w-5 h-5" />
                <span>הורד קובץ</span>
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
          disabled={currentStep === 1}
          className="px-6 py-3 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl hover:bg-white/[0.08] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          הקודם
        </button>
        <button
          onClick={() => setCurrentStep(Math.min(3, currentStep + 1))}
          disabled={currentStep === 3}
          className="px-6 py-3 bg-[#8B5CF6] text-white font-semibold rounded-xl hover:bg-[#A78BFA] transition-all hover:shadow-lg hover:shadow-[#8B5CF6]/30 disabled:opacity-50"
        >
          הבא
        </button>
      </div>
    </div>
  );
}
