import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Package, 
  Droplet, 
  Layers, 
  FileSpreadsheet, 
  Paperclip, 
  Trash2, 
  Edit,
  DollarSign,
  TrendingDown
} from 'lucide-react';
import { HPPItem, HPPCategory } from '../../types';
import { formatRupiah, formatNumber } from '../../services/storage';

interface HPPViewProps {
  hppList: HPPItem[];
  onAddHPP: (item: HPPItem) => void;
  onUpdateHPP: (item: HPPItem) => void;
  onDeleteHPP: (id: string) => void;
}

export const HPPView: React.FC<HPPViewProps> = ({
  hppList,
  onAddHPP,
  onUpdateHPP,
  onDeleteHPP,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<HPPItem | null>(null);

  // Form State
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<HPPCategory>('Media Cetak');
  const [formSupplier, setFormSupplier] = useState('');
  const [formQuantity, setFormQuantity] = useState<number>(1);
  const [formUnit, setFormUnit] = useState('Roll');
  const [formUnitPrice, setFormUnitPrice] = useState<number>(500000);
  const [formInvoice, setFormInvoice] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Total Cost calculated
  const formTotalCost = useMemo(() => {
    const q = Number(formQuantity) || 0;
    const p = Number(formUnitPrice) || 0;
    return Math.round(q * p);
  }, [formQuantity, formUnitPrice]);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormName('');
    setFormCategory('Media Cetak');
    setFormSupplier('');
    setFormQuantity(1);
    setFormUnit('Roll');
    setFormUnitPrice(1000000);
    setFormInvoice('');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: HPPItem) => {
    setEditingItem(item);
    setFormDate(item.date);
    setFormName(item.itemName);
    setFormCategory(item.category);
    setFormSupplier(item.supplier);
    setFormQuantity(item.quantity);
    setFormUnit(item.unit);
    setFormUnitPrice(item.unitPrice);
    setFormInvoice(item.invoiceNumber || '');
    setFormNotes(item.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const hppData: HPPItem = {
      id: editingItem ? editingItem.id : `hpp-${Date.now()}`,
      date: formDate,
      itemName: formName.trim(),
      category: formCategory,
      supplier: formSupplier.trim() || 'Supplier Umum',
      quantity: Number(formQuantity) || 1,
      unit: formUnit.trim() || 'Pcs',
      unitPrice: Number(formUnitPrice) || 0,
      totalCost: formTotalCost,
      invoiceNumber: formInvoice.trim() || undefined,
      notes: formNotes.trim() || undefined,
      createdAt: editingItem ? editingItem.createdAt : new Date().toISOString(),
    };

    if (editingItem) {
      onUpdateHPP(hppData);
    } else {
      onAddHPP(hppData);
    }

    setIsModalOpen(false);
  };

  // Filtered List
  const filteredList = useMemo(() => {
    return hppList
      .filter((item) => {
        const matchesSearch =
          item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.invoiceNumber && item.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCat =
          filterCategory === 'all' || item.category === filterCategory;

        return matchesSearch && matchesCat;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [hppList, searchTerm, filterCategory]);

  // Breakdown by Category
  const categoryTotals = useMemo(() => {
    let totalAll = 0;
    let tinta = 0;
    let media = 0;
    let kertas = 0;
    let atk = 0;

    hppList.forEach((item) => {
      totalAll += item.totalCost;
      if (item.category === 'Tinta') tinta += item.totalCost;
      if (item.category === 'Media Cetak') media += item.totalCost;
      if (item.category === 'Kertas') kertas += item.totalCost;
      if (item.category === 'ATK & Finishing') atk += item.totalCost;
    });

    return { totalAll, tinta, media, kertas, atk };
  }, [hppList]);

  return (
    <div className="space-y-6">
      {/* 4 Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tinta */}
        <div className="bg-white p-4 rounded-xl border border-purple-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-purple-600">
            <span className="text-xs font-bold uppercase tracking-wider">HPP Tinta</span>
            <Droplet className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(categoryTotals.tinta)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Solvent, DTF, Toner Fotocopy</p>
        </div>

        {/* Media Cetak */}
        <div className="bg-white p-4 rounded-xl border border-blue-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-xs font-bold uppercase tracking-wider">HPP Media Cetak</span>
            <Layers className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(categoryTotals.media)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Flexi Banner, Vinyl, Albatros</p>
        </div>

        {/* Kertas */}
        <div className="bg-white p-4 rounded-xl border border-amber-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-xs font-bold uppercase tracking-wider">HPP Kertas</span>
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(categoryTotals.kertas)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">HVS 70g/80g, Art Paper, Karton</p>
        </div>

        {/* ATK & Finishing */}
        <div className="bg-white p-4 rounded-xl border border-emerald-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-bold uppercase tracking-wider">ATK &amp; Finishing</span>
            <Paperclip className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(categoryTotals.atk)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Mata Ayam, Lem, Lakban, Spiral</p>
        </div>
      </div>

      {/* Integration Banner to Laba Rugi */}
      <div className="bg-slate-900 p-4 rounded-xl text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div>
          <p className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">
            Total Belanja HPP Terintegrasi
          </p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-2xl font-bold font-mono">
              {formatRupiah(categoryTotals.totalAll)}
            </span>
            <span className="text-xs text-slate-400">
              (Langsung mengurangi Pendapatan Kotor di Modul Laba Rugi)
            </span>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs"
        >
          <Plus className="w-4 h-4" />
          + Catat Belanja Bahan
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama bahan, supplier, atau no faktur pembelian..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 text-slate-700 font-medium"
            >
              <option value="all">Semua Kategori Bahan</option>
              <option value="Tinta">Tinta</option>
              <option value="Media Cetak">Media Cetak</option>
              <option value="Kertas">Kertas</option>
              <option value="ATK & Finishing">ATK &amp; Finishing</option>
              <option value="Lainnya">Lainnya</option>
            </select>

            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Belanja HPP</span>
            </button>
          </div>
        </div>
      </div>

      {/* HPP Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">
            Daftar Pembelian Bahan Baku &amp; ATK
          </h3>
          <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-semibold">
            {filteredList.length} Item
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">No</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Kategori</th>
                <th className="py-3 px-4">Nama Bahan / Barang</th>
                <th className="py-3 px-3">Supplier</th>
                <th className="py-3 px-3 text-center">Qty</th>
                <th className="py-3 px-3 text-right">Harga Satuan</th>
                <th className="py-3 px-3 text-right">Total Belanja</th>
                <th className="py-3 px-3">No. Faktur</th>
                <th className="py-3 px-3">Catatan</th>
                <th className="py-3 px-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-400">
                    Tidak ada catatan belanja bahan yang ditemukan.
                  </td>
                </tr>
              ) : (
                filteredList.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-700 whitespace-nowrap">
                      {item.date}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.category === 'Tinta'
                            ? 'bg-purple-100 text-purple-800'
                            : item.category === 'Media Cetak'
                            ? 'bg-blue-100 text-blue-800'
                            : item.category === 'Kertas'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {item.itemName}
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {item.supplier}
                    </td>
                    <td className="py-3 px-3 text-center font-medium text-slate-700 whitespace-nowrap">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-600 whitespace-nowrap">
                      {formatRupiah(item.unitPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(item.totalCost)}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-indigo-700 whitespace-nowrap">
                      {item.invoiceNumber || '-'}
                    </td>
                    <td className="py-3 px-3 text-slate-500 italic max-w-xs truncate">
                      {item.notes || '-'}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleOpenEditModal(item)}
                          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                          title="Edit Belanja"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus catatan belanja "${item.itemName}"?`)) {
                              onDeleteHPP(item.id);
                            }
                          }}
                          className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Input HPP */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-800 text-base">
                  {editingItem ? 'Edit Belanja HPP Bahan' : 'Input Catatan Belanja Bahan & ATK'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Pembelian
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori Bahan
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as HPPCategory)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Media Cetak">Media Cetak (Banner, Vinyl, Stiker)</option>
                    <option value="Tinta">Tinta &amp; Toner (Solvent, Eco, DTF, FC)</option>
                    <option value="Kertas">Kertas (HVS, Art Paper, Karton)</option>
                    <option value="ATK & Finishing">ATK &amp; Finishing (Lem, Keling, Spiral)</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Bahan / Barang
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Flexi Frontlite 280g 3.2m x 50m..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Supplier / Toko Pembelian
                  </label>
                  <input
                    type="text"
                    value={formSupplier}
                    onChange={(e) => setFormSupplier(e.target.value)}
                    placeholder="Contoh: PT. Multi Display..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. Faktur / Nota Pembelian
                  </label>
                  <input
                    type="text"
                    value={formInvoice}
                    onChange={(e) => setFormInvoice(e.target.value)}
                    placeholder="INV-..."
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Qty (Jumlah)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formQuantity}
                    onChange={(e) => setFormQuantity(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Satuan
                  </label>
                  <input
                    type="text"
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder="Roll / Rim / Botol"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Harga Satuan
                  </label>
                  <input
                    type="number"
                    step="1000"
                    value={formUnitPrice}
                    onChange={(e) => setFormUnitPrice(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Belanja (Otomatis Qty x Harga Satuan)
                </label>
                <div className="w-full px-3 py-2 text-sm font-mono font-black text-slate-900 bg-slate-100 border border-slate-300 rounded-lg">
                  {formatRupiah(formTotalCost)}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Tambahan
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Keterangan peruntukan pesanan..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-xs"
                >
                  {editingItem ? 'Simpan Perubahan' : 'Simpan Belanja HPP'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
