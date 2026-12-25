import React, { useState, useMemo } from 'react';
import { 
  Server, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  ShieldCheck, 
  Clock, 
  TrendingDown, 
  Calendar,
  Layers,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { MachineAsset } from '../../types';
import { formatRupiah, formatNumber } from '../../services/storage';

interface AssetsViewProps {
  assets: MachineAsset[];
  onAddAsset: (asset: MachineAsset) => void;
  onUpdateAsset: (asset: MachineAsset) => void;
  onDeleteAsset: (id: string) => void;
  onResetAssetsToDefault: () => void;
}

export const AssetsView: React.FC<AssetsViewProps> = ({
  assets,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  onResetAssetsToDefault,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<MachineAsset | null>(null);

  // Form State
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Large Format Printing');
  const [formQuantity, setFormQuantity] = useState<number>(1);
  const [formPurchaseDate, setFormPurchaseDate] = useState('2023-01-01');
  const [formPurchasePrice, setFormPurchasePrice] = useState<number>(10000000);
  const [formUsefulLifeYears, setFormUsefulLifeYears] = useState<number>(5);
  const [formSalvageValue, setFormSalvageValue] = useState<number>(1000000);
  const [formCondition, setFormCondition] = useState<'Sangat Baik' | 'Baik' | 'Perlu Servis' | 'Rusak Ringan'>('Sangat Baik');
  const [formLocation, setFormLocation] = useState('Workshop Utama');
  const [formNotes, setFormNotes] = useState('');

  // Helper calculations for depreciation
  const calculateDepreciation = (asset: MachineAsset) => {
    const cost = asset.purchasePrice || 0;
    const salvage = asset.salvageValue || 0;
    const lifeYears = asset.usefulLifeYears || 5;
    const annualDepreciation = (cost - salvage) / lifeYears;
    const monthlyDepreciation = annualDepreciation / 12;

    // Months passed since purchase date
    const purchaseDate = new Date(asset.purchaseDate || '2023-01-01');
    const now = new Date();
    const monthsPassed = Math.max(
      0,
      (now.getFullYear() - purchaseDate.getFullYear()) * 12 +
        (now.getMonth() - purchaseDate.getMonth())
    );

    const maxMonths = lifeYears * 12;
    const activeMonths = Math.min(monthsPassed, maxMonths);
    const accumulatedDepreciation = Math.min(cost - salvage, activeMonths * monthlyDepreciation);
    const currentBookValue = Math.max(salvage, cost - accumulatedDepreciation);

    return {
      monthlyDepreciation: Math.round(monthlyDepreciation),
      annualDepreciation: Math.round(annualDepreciation),
      accumulatedDepreciation: Math.round(accumulatedDepreciation),
      currentBookValue: Math.round(currentBookValue),
      monthsPassed: activeMonths,
      totalMonths: maxMonths,
      progressPercent: Math.min(100, Math.round((activeMonths / maxMonths) * 100)),
    };
  };

  const handleOpenAddModal = () => {
    setEditingAsset(null);
    setFormCode(`MSN-${String(assets.length + 1).padStart(2, '0')}`);
    setFormName('');
    setFormCategory('Large Format Printing');
    setFormQuantity(1);
    setFormPurchaseDate(new Date().toISOString().slice(0, 10));
    setFormPurchasePrice(15000000);
    setFormUsefulLifeYears(5);
    setFormSalvageValue(1500000);
    setFormCondition('Sangat Baik');
    setFormLocation('Workshop Utama');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (asset: MachineAsset) => {
    setEditingAsset(asset);
    setFormCode(asset.code);
    setFormName(asset.name);
    setFormCategory(asset.category);
    setFormQuantity(asset.quantity);
    setFormPurchaseDate(asset.purchaseDate);
    setFormPurchasePrice(asset.purchasePrice);
    setFormUsefulLifeYears(asset.usefulLifeYears);
    setFormSalvageValue(asset.salvageValue);
    setFormCondition(asset.condition);
    setFormLocation(asset.location);
    setFormNotes(asset.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const assetData: MachineAsset = {
      id: editingAsset ? editingAsset.id : `ast-${Date.now()}`,
      code: formCode.trim() || `MSN-${String(assets.length + 1).padStart(2, '0')}`,
      name: formName.trim(),
      category: formCategory,
      quantity: Number(formQuantity) || 1,
      purchaseDate: formPurchaseDate,
      purchasePrice: Number(formPurchasePrice) || 0,
      usefulLifeYears: Number(formUsefulLifeYears) || 5,
      salvageValue: Number(formSalvageValue) || 0,
      condition: formCondition,
      location: formLocation.trim() || 'Workshop',
      notes: formNotes.trim() || undefined,
    };

    if (editingAsset) {
      onUpdateAsset(assetData);
    } else {
      onAddAsset(assetData);
    }

    setIsModalOpen(false);
  };

  // Filtered Assets
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesSearch =
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (asset.notes && asset.notes.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCat =
        filterCategory === 'all' || asset.category === filterCategory;

      return matchesSearch && matchesCat;
    });
  }, [assets, searchTerm, filterCategory]);

  // Aggregate Stats
  const totals = useMemo(() => {
    let totalAcquisitionCost = 0;
    let totalMonthlyDepreciation = 0;
    let totalAccumulatedDepreciation = 0;
    let totalBookValue = 0;

    assets.forEach((asset) => {
      totalAcquisitionCost += asset.purchasePrice;
      const dep = calculateDepreciation(asset);
      totalMonthlyDepreciation += dep.monthlyDepreciation;
      totalAccumulatedDepreciation += dep.accumulatedDepreciation;
      totalBookValue += dep.currentBookValue;
    });

    return {
      totalCount: assets.length,
      totalAcquisitionCost,
      totalMonthlyDepreciation,
      totalAccumulatedDepreciation,
      totalBookValue,
    };
  }, [assets]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Nilai Perolehan */}
        <div className="bg-white p-4 rounded-xl border border-indigo-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-indigo-600">
            <span className="text-xs font-bold uppercase tracking-wider">Total Nilai Aset Mesin</span>
            <Server className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(totals.totalAcquisitionCost)}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 mt-1 font-semibold">
            <span className="px-1.5 py-0.2 rounded bg-emerald-50 border border-emerald-200">
              {totals.totalCount} Unit Mesin
            </span>
            <span className="text-slate-400 font-normal">Pre-loaded terverifikasi</span>
          </div>
        </div>

        {/* Nilai Buku Saat Ini */}
        <div className="bg-white p-4 rounded-xl border border-emerald-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-bold uppercase tracking-wider">Nilai Buku Saat Ini</span>
            <ShieldCheck className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold text-emerald-700 mt-2 font-mono">
            {formatRupiah(totals.totalBookValue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Nilai setelah dikurangi penyusutan
          </p>
        </div>

        {/* Akumulasi Penyusutan */}
        <div className="bg-white p-4 rounded-xl border border-amber-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-xs font-bold uppercase tracking-wider">Akumulasi Penyusutan</span>
            <TrendingDown className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold text-amber-700 mt-2 font-mono">
            {formatRupiah(totals.totalAccumulatedDepreciation)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Total depresiasi terpakai
          </p>
        </div>

        {/* Penyusutan Bulanan (ke Laba Rugi Pos 9) */}
        <div className="bg-white p-4 rounded-xl border border-purple-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-purple-600">
            <span className="text-xs font-bold uppercase tracking-wider">Penyusutan / Bulan</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold text-purple-700 mt-2 font-mono">
            {formatRupiah(totals.totalMonthlyDepreciation)}
          </p>
          <p className="text-[11px] text-purple-600 mt-1 font-semibold">
            → Masuk otomatis ke Laba Rugi Pos 9
          </p>
        </div>
      </div>

      {/* Target Notice Banner */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-indigo-900">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
            25
          </div>
          <div>
            <span className="font-bold">Database Aset Mesin Danish Printcopy:</span> 25 unit mesin cetak outdoor, indoor, digital press, fotocopy Canon/Fuji Xerox, finishing, dan kelistrikan terdaftar dengan total nilai perolehan tepat <strong>Rp538.640.000</strong>.
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shrink-0 shadow-2xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          + Tambah Unit Mesin
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari kode mesin, nama mesin, lokasi, atau spesifikasi..."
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
              <option value="all">Semua Kategori Mesin</option>
              <option value="Large Format Printing">Large Format Printing</option>
              <option value="Indoor Printing">Indoor Printing</option>
              <option value="Digital Press A3+">Digital Press A3+</option>
              <option value="Textile & Apparel">Textile &amp; Apparel (DTF)</option>
              <option value="Fotocopy">Fotocopy &amp; Jilid</option>
              <option value="Finishing & Cutting">Finishing &amp; Cutting</option>
              <option value="Komputer & IT">Komputer &amp; IT</option>
              <option value="Infrastruktur Listrik">Infrastruktur Listrik (Genset/UPS)</option>
            </select>

            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>Aset Baru</span>
            </button>
          </div>
        </div>
      </div>

      {/* Assets Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">
            Tabel Rincian 25 Unit Aset Mesin &amp; Perhitungan Depresiasi
          </h3>
          <span className="text-xs bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full font-bold">
            {filteredAssets.length} Unit
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-xs text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-slate-100/80 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">Kode</th>
                <th className="py-3 px-4">Nama Mesin &amp; Spesifikasi</th>
                <th className="py-3 px-3">Kategori</th>
                <th className="py-3 px-2 text-center">Qty</th>
                <th className="py-3 px-3">Tgl Beli</th>
                <th className="py-3 px-3 text-right">Nilai Perolehan</th>
                <th className="py-3 px-3 text-right">Penyusutan / Bln</th>
                <th className="py-3 px-3 text-right">Nilai Buku Saat Ini</th>
                <th className="py-3 px-3 text-center">Kondisi</th>
                <th className="py-3 px-3">Lokasi</th>
                <th className="py-3 px-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-400">
                    Tidak ada mesin yang ditemukan.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const dep = calculateDepreciation(asset);
                  return (
                    <tr key={asset.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-indigo-700 whitespace-nowrap">
                        {asset.code}
                      </td>
                      <td className="py-3 px-4 max-w-sm">
                        <p className="font-bold text-slate-900">{asset.name}</p>
                        {asset.notes && (
                          <p className="text-[11px] text-slate-500 italic mt-0.5">
                            {asset.notes}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-medium">
                          {asset.category}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-center font-bold text-slate-800">
                        {asset.quantity}
                      </td>
                      <td className="py-3 px-3 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                        {asset.purchaseDate}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(asset.purchasePrice)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-purple-700 whitespace-nowrap">
                        {formatRupiah(dep.monthlyDepreciation)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                        {formatRupiah(dep.currentBookValue)}
                        <span className="block text-[9px] text-slate-400 font-sans font-normal">
                          {dep.progressPercent}% tersusut
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            asset.condition === 'Sangat Baik'
                              ? 'bg-emerald-100 text-emerald-800'
                              : asset.condition === 'Baik'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {asset.condition}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                        {asset.location}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(asset)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                            title="Edit Aset Mesin"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Hapus unit mesin "${asset.name}"?`)) {
                                onDeleteAsset(asset.id);
                              }
                            }}
                            className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded"
                            title="Hapus Aset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit Asset */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Server className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-800 text-base">
                  {editingAsset ? 'Edit Data Aset Mesin' : 'Tambah Unit Aset Mesin Baru'}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode Aset
                  </label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="MSN-01"
                    className="w-full px-3 py-2 text-xs font-mono font-bold text-indigo-700 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori Mesin
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Large Format Printing">Large Format Printing</option>
                    <option value="Indoor Printing">Indoor Printing</option>
                    <option value="Digital Press A3+">Digital Press A3+</option>
                    <option value="Textile & Apparel">Textile &amp; Apparel (DTF)</option>
                    <option value="Fotocopy">Fotocopy</option>
                    <option value="Fotocopy Color">Fotocopy Color</option>
                    <option value="Finishing & Cutting">Finishing &amp; Cutting</option>
                    <option value="Finishing Banner">Finishing Banner</option>
                    <option value="Finishing Buku">Finishing Buku</option>
                    <option value="Komputer & IT">Komputer &amp; IT</option>
                    <option value="Infrastruktur Listrik">Infrastruktur Listrik</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Mesin &amp; Merk
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Mesin Outdoor Konica 512i 3.2m..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nilai Perolehan (Harga Beli)
                  </label>
                  <input
                    type="number"
                    step="100000"
                    min="100000"
                    value={formPurchasePrice}
                    onChange={(e) => setFormPurchasePrice(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tgl Pembelian
                  </label>
                  <input
                    type="date"
                    value={formPurchaseDate}
                    onChange={(e) => setFormPurchaseDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Masa Manfaat (Tahun)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={formUsefulLifeYears}
                    onChange={(e) => setFormUsefulLifeYears(parseInt(e.target.value) || 5)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nilai Residu (Sisa)
                  </label>
                  <input
                    type="number"
                    step="100000"
                    value={formSalvageValue}
                    onChange={(e) => setFormSalvageValue(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kondisi Mesin
                  </label>
                  <select
                    value={formCondition}
                    onChange={(e) => setFormCondition(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Sangat Baik">Sangat Baik (Prima)</option>
                    <option value="Baik">Baik (Beroperasi Normal)</option>
                    <option value="Perlu Servis">Perlu Servis / Tune-up</option>
                    <option value="Rusak Ringan">Rusak Ringan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Lokasi Penempatan
                  </label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="Workshop Outdoor, Kasir, dll"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Teknis / Spesifikasi
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Jumlah head, printhead model, kapasitas listrik..."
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
                  {editingAsset ? 'Simpan Perubahan' : 'Simpan Aset Mesin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
