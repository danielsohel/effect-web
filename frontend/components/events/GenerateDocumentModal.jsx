'use client';

import { useState, useEffect } from 'react';
import { Download, Loader2, Check } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { templatesApi, documentsApi } from '@/lib/api';

export default function GenerateDocumentModal({ isOpen, onClose, eventId, eventName, tableData }) {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  // Selection states for columns and rows
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);

  // Initialize selection states when tableData changes
  useEffect(() => {
    if (tableData?.columns) {
      setSelectedColumns(tableData.columns.map(() => true));
    }
    if (tableData?.rows) {
      setSelectedRows(tableData.rows.map(() => true));
    }
  }, [tableData]);

  // Fetch templates that have file_path (Word templates)
  useEffect(() => {
    if (!isOpen) return;

    const fetchTemplates = async () => {
      setLoading(true);
      try {
        const data = await templatesApi.getAll();
        // Filter only templates with file_path (Word templates)
        const wordTemplates = data.filter(t => t.file_path);
        setTemplates(wordTemplates);
        if (wordTemplates.length > 0) {
          setSelectedTemplate(wordTemplates[0].id);
        }
      } catch (error) {
        console.error('Failed to fetch templates:', error);
        setError('שגיאה בטעינת התבניות');
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [isOpen]);

  // Toggle column selection
  const toggleColumn = (index) => {
    setSelectedColumns(prev => {
      const newState = [...prev];
      newState[index] = !newState[index];
      return newState;
    });
  };

  // Toggle row selection
  const toggleRow = (index) => {
    setSelectedRows(prev => {
      const newState = [...prev];
      newState[index] = !newState[index];
      return newState;
    });
  };

  // Toggle all columns
  const toggleAllColumns = () => {
    const allSelected = selectedColumns.every(Boolean);
    setSelectedColumns(selectedColumns.map(() => !allSelected));
  };

  // Toggle all rows
  const toggleAllRows = () => {
    const allSelected = selectedRows.every(Boolean);
    setSelectedRows(selectedRows.map(() => !allSelected));
  };

  const handleGenerate = async () => {
    if (!selectedTemplate) {
      setError('יש לבחור תבנית');
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const blob = await documentsApi.generate(
        selectedTemplate,
        eventId,
        selectedColumns,
        selectedRows
      );

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${eventName || 'document'}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      onClose();
    } catch (error) {
      console.error('Failed to generate document:', error);
      setError(error.message || 'שגיאה ביצירת המסמך');
    } finally {
      setGenerating(false);
    }
  };

  // Convert row to cells array (matching COLUMNS order in CustomTableEditor)
  const rowToCells = (row) => {
    if (Array.isArray(row)) return row;
    return [
      row.item_name || '',
      row.quoted_price || '',
      row.actual_price || '',
      ((parseFloat(row.quoted_price) || 0) - (parseFloat(row.actual_price) || 0)).toString(),
      row.quantity || '',
      row.notes || '',
    ];
  };

  // Checkbox component
  const Checkbox = ({ checked, onChange, className = '' }) => (
    <button
      type="button"
      onClick={onChange}
      className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
        checked
          ? 'bg-[#8B5CF6] border-[#8B5CF6]'
          : 'bg-white/[0.04] border-white/[0.2] hover:border-[#8B5CF6]/50'
      } ${className}`}
    >
      {checked && <Check className="w-3 h-3 text-white" />}
    </button>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="יצירת הצעת מחיר" size="lg">
      <div className="space-y-6">
        {/* Template Selection */}
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">
            בחר תבנית
          </label>
          {loading ? (
            <div className="h-12 skeleton rounded-lg" />
          ) : templates.length === 0 ? (
            <div className="p-4 bg-[#F59E0B]/10 border border-[#F59E0B]/20 rounded-lg">
              <p className="text-sm text-[#F59E0B]">
                אין תבניות Word זמינות. יש להעלות תבנית בעמוד התבניות.
              </p>
            </div>
          ) : (
            <select
              value={selectedTemplate || ''}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="w-full h-12 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none appearance-none cursor-pointer"
            >
              {templates.map((template) => (
                <option key={template.id} value={template.id} className="bg-[#111]">
                  {template.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Table Preview with Checkboxes */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-white/70">
              בחר עמודות ושורות להכללה במסמך
            </label>
            <div className="flex items-center gap-4 text-xs">
              <button
                onClick={toggleAllColumns}
                className="text-[#8B5CF6] hover:text-[#A78BFA] transition-colors"
              >
                {selectedColumns.every(Boolean) ? 'בטל בחירת כל העמודות' : 'בחר את כל העמודות'}
              </button>
              <button
                onClick={toggleAllRows}
                className="text-[#8B5CF6] hover:text-[#A78BFA] transition-colors"
              >
                {selectedRows.every(Boolean) ? 'בטל בחירת כל השורות' : 'בחר את כל השורות'}
              </button>
            </div>
          </div>

          {tableData && tableData.columns && tableData.columns.length > 0 ? (
            <div className="bg-white/[0.02] border border-white/[0.06] rounded-lg overflow-hidden max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10">
                  <tr className="border-b border-white/[0.06] bg-[#1a1a1a]">
                    {/* Row select header */}
                    <th className="p-2 w-10">
                      <Checkbox
                        checked={selectedRows.length > 0 && selectedRows.every(Boolean)}
                        onChange={toggleAllRows}
                      />
                    </th>
                    {/* Column headers with checkboxes */}
                    {tableData.columns.map((col, i) => (
                      <th key={i} className="p-2 text-right">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            checked={selectedColumns[i] || false}
                            onChange={() => toggleColumn(i)}
                          />
                          <span className={`text-white/50 font-medium ${!selectedColumns[i] ? 'line-through opacity-50' : ''}`}>
                            {col}
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableData.rows && tableData.rows.length > 0 ? (
                    tableData.rows.map((row, rowIndex) => {
                      const cells = rowToCells(row);
                      const isRowSelected = selectedRows[rowIndex];

                      return (
                        <tr
                          key={rowIndex}
                          className={`border-b border-white/[0.04] ${!isRowSelected ? 'opacity-40' : ''}`}
                        >
                          {/* Row checkbox */}
                          <td className="p-2">
                            <Checkbox
                              checked={isRowSelected || false}
                              onChange={() => toggleRow(rowIndex)}
                            />
                          </td>
                          {/* Row cells */}
                          {cells.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className={`p-2 text-white/70 ${
                                !selectedColumns[cellIndex] ? 'line-through opacity-50' : ''
                              }`}
                            >
                              {cell || '-'}
                            </td>
                          ))}
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={tableData.columns.length + 1} className="p-4 text-center text-white/40">
                        אין נתונים בטבלה
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-lg text-center text-white/40">
              אין טבלה מותאמת אישית. נתוני הטבלה יהיו ריקים.
            </div>
          )}

          {/* Selection summary */}
          {tableData?.rows?.length > 0 && (
            <p className="mt-2 text-xs text-white/40">
              נבחרו {selectedRows.filter(Boolean).length} מתוך {selectedRows.length} שורות, {selectedColumns.filter(Boolean).length} מתוך {selectedColumns.length} עמודות
            </p>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={handleGenerate}
            disabled={generating || loading || templates.length === 0}
            className="flex-1 flex items-center justify-center gap-2 h-11 bg-[#8B5CF6] text-white font-medium rounded-lg hover:bg-[#A78BFA] transition-all disabled:opacity-50"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>יוצר מסמך...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>צור והורד מסמך</span>
              </>
            )}
          </button>
          <button
            onClick={onClose}
            disabled={generating}
            className="h-11 px-6 bg-white/[0.04] border border-white/[0.08] text-white/70 rounded-lg hover:bg-white/[0.06] transition-all disabled:opacity-50"
          >
            ביטול
          </button>
        </div>
      </div>
    </Modal>
  );
}
