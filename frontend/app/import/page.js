'use client';

import { useState } from 'react';
import { Upload, FileSpreadsheet, Check, ChevronLeft, AlertCircle } from 'lucide-react';
import Card from '@/components/ui/Card';

const steps = [
  { id: 1, title: 'בחירת קובץ', description: 'העלה קובץ Excel' },
  { id: 2, title: 'מיפוי עמודות', description: 'התאם את העמודות' },
  { id: 3, title: 'אישור וייבוא', description: 'בדוק ואשר' },
];

export default function ImportPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [dragOver, setDragOver] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">ייבוא אירועים</h1>
        <p className="text-white/40 text-sm mt-1">ייבא אירועים מקובץ Excel</p>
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
                {/* Glow effect for active step */}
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
          <div
            className={`flex flex-col items-center justify-center h-full py-16 border-2 border-dashed rounded-xl transition-all ${
              dragOver
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/5'
                : 'border-white/10 hover:border-white/20'
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              // Handle file drop
            }}
          >
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-[#8B5CF6] blur-2xl opacity-20" />
              <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-[#8B5CF6]/20 to-[#8B5CF6]/5 border border-[#8B5CF6]/20 flex items-center justify-center">
                <Upload className="w-10 h-10 text-[#8B5CF6]" />
              </div>
            </div>

            <h3 className="text-xl font-semibold text-white mb-2">העלה קובץ Excel</h3>
            <p className="text-white/40 mb-6 text-center max-w-md">
              גרור ושחרר קובץ Excel כאן, או לחץ לבחירה מהמחשב
            </p>

            <button className="flex items-center gap-2 px-6 py-3 bg-[#8B5CF6] text-white font-semibold rounded-xl hover:bg-[#A78BFA] transition-all hover:shadow-lg hover:shadow-[#8B5CF6]/30">
              <FileSpreadsheet className="w-5 h-5" />
              <span>בחר קובץ</span>
            </button>

            <p className="text-xs text-white/30 mt-4">
              פורמטים נתמכים: .xlsx, .xls
            </p>
          </div>
        )}

        {currentStep === 2 && (
          <div className="py-6">
            <h3 className="text-lg font-semibold text-white mb-6">מיפוי עמודות</h3>
            <p className="text-white/40 text-sm mb-8">התאם את העמודות מהקובץ לשדות במערכת</p>

            <div className="space-y-4">
              {['שם האירוע', 'תאריך', 'מיקום', 'מספר אורחים', 'תקציב'].map((field) => (
                <div key={field} className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <span className="w-32 text-white/60 text-sm">{field}</span>
                  <ChevronLeft className="w-5 h-5 text-white/20" />
                  <select className="flex-1 h-10 px-4 bg-[#1a1a1a] border border-white/10 rounded-xl text-white text-sm focus:border-[#8B5CF6]/50 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.15)] transition-all outline-none appearance-none cursor-pointer">
                    <option value="">בחר עמודה...</option>
                    <option value="a">עמודה A</option>
                    <option value="b">עמודה B</option>
                    <option value="c">עמודה C</option>
                    <option value="d">עמודה D</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="py-8 text-center">
            <div className="relative inline-block mb-8">
              <div className="absolute inset-0 bg-[#10b981] blur-2xl opacity-20" />
              <div className="relative w-24 h-24 rounded-full bg-[#10b981]/20 border border-[#10b981]/30 flex items-center justify-center">
                <Check className="w-12 h-12 text-[#10b981]" />
              </div>
            </div>

            <h3 className="text-xl font-semibold text-white mb-2">מוכן לייבוא</h3>
            <p className="text-white/40 mb-3">נמצאו 15 אירועים לייבוא</p>

            {/* Preview summary */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.04] border border-white/[0.06] mb-6">
              <AlertCircle className="w-4 h-4 text-[#F59E0B]" />
              <span className="text-sm text-white/60">3 שורות עם שגיאות לא ייובאו</span>
            </div>

            <p className="text-sm text-white/30">לחץ על &quot;ייבוא&quot; להתחלת התהליך</p>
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
          className="px-6 py-3 bg-[#8B5CF6] text-white font-semibold rounded-xl hover:bg-[#A78BFA] transition-all hover:shadow-lg hover:shadow-[#8B5CF6]/30"
        >
          {currentStep === 3 ? 'ייבוא' : 'הבא'}
        </button>
      </div>
    </div>
  );
}
