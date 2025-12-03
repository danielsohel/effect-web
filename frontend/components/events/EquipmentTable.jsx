'use client';

import { useState } from 'react';
import { Plus, Trash2, Save, X } from 'lucide-react';
import { equipmentApi } from '@/lib/api';

export default function EquipmentTable({ eventId, equipment, onUpdate }) {
  const [items, setItems] = useState(equipment || []);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [newItem, setNewItem] = useState(null);
  const [saving, setSaving] = useState(false);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // Calculate totals
  const totals = items.reduce(
    (acc, item) => ({
      quoted: acc.quoted + (parseFloat(item.quoted_price) || 0),
      actual: acc.actual + (parseFloat(item.actual_price) || 0),
    }),
    { quoted: 0, actual: 0 }
  );
  const totalProfit = totals.quoted - totals.actual;

  // Start editing an item
  const startEdit = (item) => {
    setEditingId(item.id);
    setEditData({
      item_name: item.item_name,
      quoted_price: item.quoted_price,
      actual_price: item.actual_price,
      notes: item.notes || '',
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  // Save edited item
  const saveEdit = async () => {
    if (!editData.item_name?.trim()) return;

    setSaving(true);
    try {
      await equipmentApi.update(editingId, editData);
      setItems(items.map(item =>
        item.id === editingId ? { ...item, ...editData } : item
      ));
      setEditingId(null);
      setEditData({});
      onUpdate?.();
    } catch (error) {
      console.error('Failed to update equipment:', error);
    } finally {
      setSaving(false);
    }
  };

  // Start adding new item
  const startAddNew = () => {
    setNewItem({
      item_name: '',
      quoted_price: 0,
      actual_price: 0,
      notes: '',
    });
  };

  // Cancel adding new item
  const cancelAddNew = () => {
    setNewItem(null);
  };

  // Save new item
  const saveNewItem = async () => {
    if (!newItem.item_name?.trim()) return;

    setSaving(true);
    try {
      const created = await equipmentApi.create(eventId, newItem);
      setItems([...items, created]);
      setNewItem(null);
      onUpdate?.();
    } catch (error) {
      console.error('Failed to create equipment:', error);
    } finally {
      setSaving(false);
    }
  };

  // Delete item
  const deleteItem = async (id) => {
    if (!confirm('האם למחוק פריט זה?')) return;

    try {
      await equipmentApi.delete(id);
      setItems(items.filter(item => item.id !== id));
      onUpdate?.();
    } catch (error) {
      console.error('Failed to delete equipment:', error);
    }
  };

  return (
    <div className="bg-[#111] border border-white/[0.06] rounded-xl overflow-hidden">
      {/* Table Header */}
      <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">ציוד ושירותים</h3>
        <button
          onClick={startAddNew}
          disabled={newItem !== null}
          className="flex items-center gap-2 px-3 py-1.5 bg-[#8B5CF6] text-white text-sm font-medium rounded-lg hover:bg-[#A78BFA] transition-all disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          <span>הוסף פריט</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="text-right text-xs text-white/50 font-medium p-3">פריט</th>
              <th className="text-right text-xs text-white/50 font-medium p-3 w-32">מחיר מצוטט</th>
              <th className="text-right text-xs text-white/50 font-medium p-3 w-32">מחיר בפועל</th>
              <th className="text-right text-xs text-white/50 font-medium p-3 w-28">רווח/הפסד</th>
              <th className="text-right text-xs text-white/50 font-medium p-3">הערות</th>
              <th className="text-center text-xs text-white/50 font-medium p-3 w-20">פעולות</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const profit = (parseFloat(item.quoted_price) || 0) - (parseFloat(item.actual_price) || 0);
              const isEditing = editingId === item.id;

              return (
                <tr key={item.id} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                  {isEditing ? (
                    <>
                      <td className="p-2">
                        <input
                          type="text"
                          value={editData.item_name}
                          onChange={(e) => setEditData({ ...editData, item_name: e.target.value })}
                          className="w-full h-9 px-3 bg-white/[0.06] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={editData.quoted_price}
                          onChange={(e) => setEditData({ ...editData, quoted_price: parseFloat(e.target.value) || 0 })}
                          className="w-full h-9 px-3 bg-white/[0.06] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={editData.actual_price}
                          onChange={(e) => setEditData({ ...editData, actual_price: parseFloat(e.target.value) || 0 })}
                          className="w-full h-9 px-3 bg-white/[0.06] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <span className={`text-sm font-medium ${
                          (editData.quoted_price - editData.actual_price) >= 0 ? 'text-[#10b981]' : 'text-red-400'
                        }`}>
                          {formatCurrency(editData.quoted_price - editData.actual_price)}
                        </span>
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={editData.notes}
                          onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                          className="w-full h-9 px-3 bg-white/[0.06] border border-white/[0.08] rounded-lg text-white text-sm focus:border-[#8B5CF6]/50 outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={saveEdit}
                            disabled={saving}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#10b981] hover:bg-[#10b981]/10 transition-all"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:bg-white/[0.06] transition-all"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-3">
                        <span
                          onClick={() => startEdit(item)}
                          className="text-sm text-white cursor-pointer hover:text-[#8B5CF6] transition-colors"
                        >
                          {item.item_name}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-white/70">{formatCurrency(item.quoted_price)}</td>
                      <td className="p-3 text-sm text-white/70">{formatCurrency(item.actual_price)}</td>
                      <td className="p-3">
                        <span className={`text-sm font-medium ${profit >= 0 ? 'text-[#10b981]' : 'text-red-400'}`}>
                          {formatCurrency(profit)}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-white/40">{item.notes || '-'}</td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => deleteItem(item.id)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}

            {/* New Item Row */}
            {newItem && (
              <tr className="border-b border-white/[0.04] bg-[#8B5CF6]/5">
                <td className="p-2">
                  <input
                    type="text"
                    value={newItem.item_name}
                    onChange={(e) => setNewItem({ ...newItem, item_name: e.target.value })}
                    placeholder="שם הפריט"
                    className="w-full h-9 px-3 bg-white/[0.06] border border-white/[0.08] rounded-lg text-white text-sm placeholder-white/30 focus:border-[#8B5CF6]/50 outline-none"
                    autoFocus
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    value={newItem.quoted_price}
                    onChange={(e) => setNewItem({ ...newItem, quoted_price: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                    className="w-full h-9 px-3 bg-white/[0.06] border border-white/[0.08] rounded-lg text-white text-sm placeholder-white/30 focus:border-[#8B5CF6]/50 outline-none"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    value={newItem.actual_price}
                    onChange={(e) => setNewItem({ ...newItem, actual_price: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                    className="w-full h-9 px-3 bg-white/[0.06] border border-white/[0.08] rounded-lg text-white text-sm placeholder-white/30 focus:border-[#8B5CF6]/50 outline-none"
                  />
                </td>
                <td className="p-2">
                  <span className={`text-sm font-medium ${
                    (newItem.quoted_price - newItem.actual_price) >= 0 ? 'text-[#10b981]' : 'text-red-400'
                  }`}>
                    {formatCurrency(newItem.quoted_price - newItem.actual_price)}
                  </span>
                </td>
                <td className="p-2">
                  <input
                    type="text"
                    value={newItem.notes}
                    onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                    placeholder="הערות"
                    className="w-full h-9 px-3 bg-white/[0.06] border border-white/[0.08] rounded-lg text-white text-sm placeholder-white/30 focus:border-[#8B5CF6]/50 outline-none"
                  />
                </td>
                <td className="p-2">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={saveNewItem}
                      disabled={saving || !newItem.item_name?.trim()}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-[#10b981] hover:bg-[#10b981]/10 transition-all disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                    </button>
                    <button
                      onClick={cancelAddNew}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:bg-white/[0.06] transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            )}

            {/* Empty State */}
            {items.length === 0 && !newItem && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-white/40">
                  אין פריטים להצגה. לחץ על "הוסף פריט" להתחיל.
                </td>
              </tr>
            )}
          </tbody>

          {/* Totals Footer */}
          {items.length > 0 && (
            <tfoot className="bg-white/[0.02]">
              <tr className="border-t border-white/[0.08]">
                <td className="p-3 text-sm font-semibold text-white">סה״כ</td>
                <td className="p-3 text-sm font-semibold text-white">{formatCurrency(totals.quoted)}</td>
                <td className="p-3 text-sm font-semibold text-white">{formatCurrency(totals.actual)}</td>
                <td className="p-3">
                  <span className={`text-sm font-bold ${totalProfit >= 0 ? 'text-[#10b981]' : 'text-red-400'}`}>
                    {formatCurrency(totalProfit)}
                  </span>
                </td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
