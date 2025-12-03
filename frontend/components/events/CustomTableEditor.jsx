'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { eventTablesApi } from '@/lib/api';

// Fixed column structure - reordered so notes is last (far left in RTL)
const COLUMNS = [
  { key: 'item_name', label: 'מוצר', type: 'text' },
  { key: 'quoted_price', label: 'מחיר מצוטט', type: 'number' },
  { key: 'actual_price', label: 'מחיר בפועל', type: 'number' },
  { key: 'profit_loss', label: 'רווח/הפסד', type: 'calculated' },
  { key: 'quantity', label: 'כמות', type: 'number' },
  { key: 'notes', label: 'הערות', type: 'text' },
];

export default function CustomTableEditor({ eventId, onTableChange }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Fetch table data on mount
  useEffect(() => {
    const fetchTable = async () => {
      try {
        const data = await eventTablesApi.get(eventId);
        if (data.rows && data.rows.length > 0) {
          setRows(data.rows);
        }
      } catch (error) {
        console.error('Failed to fetch table:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTable();
  }, [eventId]);

  // Calculate profit/loss for a row
  const calculateProfitLoss = (row) => {
    const quoted = parseFloat(row.quoted_price) || 0;
    const actual = parseFloat(row.actual_price) || 0;
    return quoted - actual;
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // Save table
  const saveTable = useCallback(async (newRows) => {
    setSaving(true);
    try {
      const columns = COLUMNS.map(c => c.label);
      await eventTablesApi.save(eventId, { columns, rows: newRows });
      setHasChanges(false);
      onTableChange?.({ columns, rows: newRows });
    } catch (error) {
      console.error('Failed to save table:', error);
    } finally {
      setSaving(false);
    }
  }, [eventId, onTableChange]);

  // Add a new row
  const addRow = () => {
    const newRow = {
      item_name: '',
      quantity: '',
      quoted_price: '',
      actual_price: '',
      notes: '',
    };
    setRows([...rows, newRow]);
    setHasChanges(true);
  };

  // Remove a row
  const removeRow = (index) => {
    const newRows = rows.filter((_, i) => i !== index);
    setRows(newRows);
    setHasChanges(true);
  };

  // Update cell value
  const updateCell = (rowIndex, key, value) => {
    const newRows = [...rows];
    newRows[rowIndex] = { ...newRows[rowIndex], [key]: value };
    setRows(newRows);
    setHasChanges(true);
  };

  // Handle save
  const handleSave = () => {
    saveTable(rows);
  };

  if (loading) {
    return (
      <div className="bg-[#111] border border-white/[0.06] rounded-xl p-6">
        <div className="h-6 w-40 skeleton mb-4 rounded" />
        <div className="h-48 skeleton rounded" />
      </div>
    );
  }

  return (
    <div className="bg-[#111] border border-white/[0.06] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">פריטים</h3>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <span className="text-xs text-[#F59E0B]">יש שינויים שלא נשמרו</span>
          )}
          <button
            onClick={handleSave}
            disabled={saving || !hasChanges}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#8B5CF6] text-white text-sm font-medium rounded-lg hover:bg-[#A78BFA] transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'שומר...' : 'שמור'}</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.06] bg-[#8B5CF6]">
              {COLUMNS.map((col) => (
                <th key={col.key} className="text-right p-3 min-w-[120px]">
                  <span className="text-sm text-white font-semibold">
                    {col.label}
                  </span>
                </th>
              ))}
              <th className="w-16 p-3">
                <span className="text-sm text-white font-semibold">פעולות</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => {
              const profitLoss = calculateProfitLoss(row);

              return (
                <tr key={rowIndex} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                  {/* Item Name (מוצר) */}
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.item_name || ''}
                      onChange={(e) => updateCell(rowIndex, 'item_name', e.target.value)}
                      placeholder="מוצר"
                      className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none placeholder-white/30"
                    />
                  </td>

                  {/* Quoted Price (מחיר מצוטט) */}
                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={row.quoted_price || ''}
                      onChange={(e) => updateCell(rowIndex, 'quoted_price', e.target.value)}
                      placeholder="0"
                      className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none placeholder-white/30 text-center"
                    />
                  </td>

                  {/* Actual Price (מחיר בפועל) */}
                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={row.actual_price || ''}
                      onChange={(e) => updateCell(rowIndex, 'actual_price', e.target.value)}
                      placeholder="0"
                      className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none placeholder-white/30 text-center"
                    />
                  </td>

                  {/* Profit/Loss (רווח/הפסד - calculated) */}
                  <td className="p-2">
                    <div className={`h-9 px-3 flex items-center justify-center rounded-lg text-sm font-medium ${
                      profitLoss >= 0
                        ? 'bg-[#10b981]/10 text-[#10b981]'
                        : 'bg-red-500/10 text-red-400'
                    }`}>
                      {formatCurrency(profitLoss)}
                    </div>
                  </td>

                  {/* Quantity (כמות) */}
                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      value={row.quantity || ''}
                      onChange={(e) => updateCell(rowIndex, 'quantity', e.target.value)}
                      placeholder="0"
                      className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none placeholder-white/30 text-center"
                    />
                  </td>

                  {/* Notes (הערות) - leftmost column in RTL */}
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.notes || ''}
                      onChange={(e) => updateCell(rowIndex, 'notes', e.target.value)}
                      placeholder="הערות"
                      className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none placeholder-white/30"
                    />
                  </td>

                  {/* Actions */}
                  <td className="p-2">
                    <button
                      onClick={() => removeRow(rowIndex)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}

            {/* Empty State */}
            {rows.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length + 1} className="p-8 text-center text-white/40">
                  אין פריטים בטבלה. לחץ על "הוסף פריט" להתחיל.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-white/[0.06]">
        <button
          onClick={addRow}
          className="flex items-center gap-2 px-4 py-2 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white/70 hover:bg-white/[0.06] hover:text-white transition-all text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>הוסף פריט</span>
        </button>
      </div>
    </div>
  );
}
