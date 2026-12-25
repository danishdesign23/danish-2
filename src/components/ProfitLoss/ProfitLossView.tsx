import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Printer, 
  Edit3, 
  Check, 
  X, 
  Building2, 
  Calendar,
  Layers,
  Percent,
  FileText,
  AlertCircle
} from 'lucide-react';
import { 
  OrderItem, 
  CashTransaction, 
  HPPItem, 
  MachineAsset, 
  FixedCostItem, 
  BusinessInfo 
} from '../../types';
import { formatRupiah, formatNumber } from '../../services/storage';

interface ProfitLossViewProps {
  orders: OrderItem[];
  cashflow: CashTransaction[];
  hppList: HPPItem[];
  assets: MachineAsset[];
  fixedCosts: FixedCostItem[];
  onUpdateFixedCosts: (costs: FixedCostItem[]) => void;
  businessInfo: BusinessInfo;
}

export const ProfitLossView: React.FC<ProfitLossViewProps> = ({
  orders,
  cashflow,
  hppList,
  assets,
  fixedCosts,
  onUpdateFixedCosts,
  businessInfo,
}) => {
  // Editing state for 9 fixed costs
  const [editingCostId, setEditingCostId] = useState<string | null>(null);
  const [editActualAmount, setEditActualAmount] = useState<number>(0);
  const [editBudgetAmount, setEditBudgetAmount] = useState<number>(0);
  const [editNotes, setEditNotes] = useState<string>('');

  // Period state: 'month' (Bulan Ini) or 'all' (Akumulasi Berjalan)
  const [selectedPeriod, setSelectedPeriod] = useState<'month' | 'all'>('month');

  // Automatic monthly depreciation from assets
  const autoMonthlyDepreciation = useMemo(() => {
    let monthlyTotal = 0;
    assets.forEach((asset) => {
      const cost = asset.purchasePrice || 0;
      const salvage = asset.salvageValue || 0;
      const lifeYears = asset.usefulLifeYears || 5;
      const annual = (cost - salvage) / lifeYears;
      monthlyTotal += annual / 12;
    });
    return Math.round(monthlyTotal);
  }, [assets]);

  // Integrated Calculations
  const financialData = useMemo(() => {
    // 1. REVENUE (PENDAPATAN)
    // Pendapatan Digital: total order yang sudah dibayar/lunas ATAU dari kas masuk Digital
    const digitalOrderTotal = orders.reduce((sum, o) => sum + o.totalPrice, 0);
    const digitalCashIn = cashflow
      .filter((c) => c.category === 'Cash Digital' || c.category === 'Debit Digital')
      .reduce((sum, c) => sum + c.amount, 0);

    // Gunakan nilai transaksi order atau kas digital yang lebih representatif
    const digitalRevenue = Math.max(digitalOrderTotal, digitalCashIn);

    // Pendapatan Fotocopy: dari Kas FC
    const fcRevenue = cashflow
      .filter((c) => c.category === 'Cash FC' || c.category === 'Debit FC')
      .reduce((sum, c) => sum + c.amount, 0);

    const totalGrossRevenue = digitalRevenue + fcRevenue;

    // 2. HPP (HARGA POKOK PENJUALAN)
    const tintaHPP = hppList
      .filter((h) => h.category === 'Tinta')
      .reduce((sum, h) => sum + h.totalCost, 0);

    const mediaHPP = hppList
      .filter((h) => h.category === 'Media Cetak')
      .reduce((sum, h) => sum + h.totalCost, 0);

    const kertasHPP = hppList
      .filter((h) => h.category === 'Kertas')
      .reduce((sum, h) => sum + h.totalCost, 0);

    const atkHPP = hppList
      .filter((h) => h.category === 'ATK & Finishing' || h.category === 'Lainnya')
      .reduce((sum, h) => sum + h.totalCost, 0);

    const totalHPP = tintaHPP + mediaHPP + kertasHPP + atkHPP;

    // 3. LABA KOTOR (GROSS PROFIT)
    const grossProfit = totalGrossRevenue - totalHPP;
    const grossMarginPercent =
      totalGrossRevenue > 0
        ? Math.round((grossProfit / totalGrossRevenue) * 100)
        : 0;

    // 4. BEBAN TETAP & OPERASIONAL (9 POS)
    // Ensure item #9 (Penyusutan Mesin) is dynamically synchronized with assets
    const activeCosts = fixedCosts.map((c) => {
      if (c.id === 'fc-09') {
        return {
          ...c,
          actualAmount: autoMonthlyDepreciation,
          monthlyBudget: autoMonthlyDepreciation,
        };
      }
      return c;
    });

    const totalFixedCosts = activeCosts.reduce((sum, c) => sum + c.actualAmount, 0);

    // 5. LABA BERSIH (NET PROFIT)
    const netProfit = grossProfit - totalFixedCosts;
    const netMarginPercent =
      totalGrossRevenue > 0
        ? Math.round((netProfit / totalGrossRevenue) * 100)
        : 0;

    return {
      digitalRevenue,
      fcRevenue,
      totalGrossRevenue,
      tintaHPP,
      mediaHPP,
      kertasHPP,
      atkHPP,
      totalHPP,
      grossProfit,
      grossMarginPercent,
      activeCosts,
      totalFixedCosts,
      netProfit,
      netMarginPercent,
    };
  }, [orders, cashflow, hppList, fixedCosts, autoMonthlyDepreciation]);

  const handleStartEdit = (cost: FixedCostItem) => {
    setEditingCostId(cost.id);
    setEditActualAmount(cost.actualAmount);
    setEditBudgetAmount(cost.monthlyBudget);
    setEditNotes(cost.notes || '');
  };

  const handleSaveEdit = (costId: string) => {
    const updated = fixedCosts.map((c) => {
      if (c.id === costId) {
        return {
          ...c,
          actualAmount: Number(editActualAmount) || 0,
          monthlyBudget: Number(editBudgetAmount) || 0,
          notes: editNotes.trim() || undefined,
        };
      }
      return c;
    });
    onUpdateFixedCosts(updated);
    setEditingCostId(null);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Period Selection */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Laporan Laba Rugi Terintegrasi (Income Statement)
          </h2>
          <p className="text-xs text-slate-500">
            Sinkronisasi otomatis Pendapatan, HPP Bahan, Penyusutan 25 Mesin &amp; 9 Pos Beban Tetap
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs print-include"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Laporan Resmi</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        {/* Pendapatan Kotor */}
        <div className="bg-white p-4 rounded-xl border border-blue-200/80 shadow-2xs">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Total Pendapatan Kotor
          </span>
          <p className="text-xl font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(financialData.totalGrossRevenue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Digital: {formatRupiah(financialData.digitalRevenue)} | FC: {formatRupiah(financialData.fcRevenue)}
          </p>
        </div>

        {/* Total HPP */}
        <div className="bg-white p-4 rounded-xl border border-amber-200/80 shadow-2xs">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
            Total HPP Bahan
          </span>
          <p className="text-xl font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(financialData.totalHPP)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Tinta, Banner, Kertas &amp; ATK
          </p>
        </div>

        {/* Total Beban Tetap */}
        <div className="bg-white p-4 rounded-xl border border-rose-200/80 shadow-2xs">
          <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">
            Total Beban Tetap (9 Pos)
          </span>
          <p className="text-xl font-bold text-rose-700 mt-2 font-mono">
            {formatRupiah(financialData.totalFixedCosts)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Gaji, Listrik, Sewa, Depresiasi Mesin
          </p>
        </div>

        {/* Laba Bersih (Net Profit) */}
        <div className={`p-4 rounded-xl border shadow-2xs ${
          financialData.netProfit >= 0
            ? 'bg-emerald-50 border-emerald-300'
            : 'bg-rose-50 border-rose-300'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-black uppercase tracking-wider ${
              financialData.netProfit >= 0 ? 'text-emerald-800' : 'text-rose-800'
            }`}>
              Laba Bersih (Net Profit)
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              financialData.netProfit >= 0 ? 'bg-emerald-200 text-emerald-800' : 'bg-rose-200 text-rose-800'
            }`}>
              {financialData.netMarginPercent}% Margin
            </span>
          </div>
          <p className={`text-2xl font-black mt-2 font-mono ${
            financialData.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
          }`}>
            {formatRupiah(financialData.netProfit)}
          </p>
          <p className={`text-[11px] mt-0.5 ${
            financialData.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
          }`}>
            Setelah dikurangi seluruh HPP &amp; Beban Tetap
          </p>
        </div>
      </div>

      {/* Official Income Statement Paper (Printable) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-10 max-w-4xl mx-auto print-container">
        {/* Official Header */}
        <div className="text-center pb-6 border-b-2 border-slate-800">
          <div className="flex items-center justify-center gap-3 mb-2">
            <img 
              src="/assets/aistudio/logo_danish_printcopy_3e230949.png" 
              alt="Logo Danish Printcopy" 
              className="w-12 h-12 object-contain shrink-0 print-include"
            />
            <div className="text-left">
              <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase leading-none">
                {businessInfo.name}
              </h1>
              <p className="text-xs font-semibold text-slate-600 tracking-wider uppercase mt-1">
                LAPORAN LABA RUGI OPERASIONAL (INCOME STATEMENT)
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {businessInfo.address} • Telp/WA: {businessInfo.phone1}
          </p>
          <div className="inline-block mt-2 px-3 py-1 bg-slate-100 rounded-md text-[11px] font-mono font-medium text-slate-700">
            Periode Pembukuan: Berjalan Tahun {new Date().getFullYear()}
          </div>
        </div>

        {/* Financial Content */}
        <div className="divide-y divide-slate-200 text-xs sm:text-sm py-4 space-y-6">
          {/* SECTION 1: PENDAPATAN USAHA (REVENUE) */}
          <div className="pt-2">
            <div className="flex justify-between items-center bg-slate-100/90 px-3 py-2 rounded-lg font-bold text-slate-800 mb-2">
              <span className="uppercase tracking-wider">I. PENDAPATAN KOTOR (REVENUE)</span>
              <span className="font-mono text-sm">{formatRupiah(financialData.totalGrossRevenue)}</span>
            </div>

            <div className="space-y-1.5 px-3">
              <div className="flex justify-between items-center text-slate-700">
                <span className="pl-3">1. Pendapatan Cetak Digital (Banner, Stiker, DTF, dsb.)</span>
                <span className="font-mono font-medium">{formatRupiah(financialData.digitalRevenue)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="pl-3">2. Pendapatan Fotocopy &amp; Penjilidan Dokumen</span>
                <span className="font-mono font-medium">{formatRupiah(financialData.fcRevenue)}</span>
              </div>
            </div>
          </div>

          {/* SECTION 2: HARGA POKOK PENJUALAN (HPP) */}
          <div className="pt-4">
            <div className="flex justify-between items-center bg-slate-100/90 px-3 py-2 rounded-lg font-bold text-slate-800 mb-2">
              <span className="uppercase tracking-wider">II. HARGA POKOK PENJUALAN (HPP BAHAN BAKU)</span>
              <span className="font-mono text-sm text-amber-800 font-bold">
                ({formatRupiah(financialData.totalHPP)})
              </span>
            </div>

            <div className="space-y-1.5 px-3">
              <div className="flex justify-between items-center text-slate-700">
                <span className="pl-3">1. Pembelian Tinta &amp; Toner (Solvent, Eco, DTF, Toner FC)</span>
                <span className="font-mono">{formatRupiah(financialData.tintaHPP)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="pl-3">2. Pembelian Media Cetak (Flexi Banner, Vinyl, Albatros)</span>
                <span className="font-mono">{formatRupiah(financialData.mediaHPP)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="pl-3">3. Pembelian Kertas (HVS 70g/80g, Art Paper, Karton)</span>
                <span className="font-mono">{formatRupiah(financialData.kertasHPP)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="pl-3">4. Pembelian ATK &amp; Finishing (Mata Ayam, Lem, Lakban, Spiral)</span>
                <span className="font-mono">{formatRupiah(financialData.atkHPP)}</span>
              </div>
            </div>

            {/* LABA KOTOR (GROSS PROFIT) */}
            <div className="mt-3 mx-2 p-3 bg-indigo-50/70 border border-indigo-200/70 rounded-xl flex justify-between items-center font-bold text-indigo-900">
              <div className="flex items-center gap-2">
                <span className="uppercase tracking-wider text-xs">LABA KOTOR (GROSS PROFIT):</span>
                <span className="text-[11px] font-normal text-indigo-700">
                  (Margin: {financialData.grossMarginPercent}%)
                </span>
              </div>
              <span className="font-mono text-base font-black">
                {formatRupiah(financialData.grossProfit)}
              </span>
            </div>
          </div>

          {/* SECTION 3: 9 POS BEBAN TETAP & OPERASIONAL */}
          <div className="pt-4">
            <div className="flex justify-between items-center bg-slate-100/90 px-3 py-2 rounded-lg font-bold text-slate-800 mb-2">
              <span className="uppercase tracking-wider">III. BEBAN TETAP &amp; OPERASIONAL (9 POS LENGKAP)</span>
              <span className="font-mono text-sm text-rose-700 font-bold">
                ({formatRupiah(financialData.totalFixedCosts)})
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {financialData.activeCosts.map((cost) => (
                <div
                  key={cost.id}
                  className="py-2 px-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800">{cost.name}</span>
                      {cost.id === 'fc-09' && (
                        <span className="px-1.5 py-0.2 bg-purple-100 text-purple-700 rounded text-[9px] font-bold">
                          Otomatis Depresiasi 25 Mesin
                        </span>
                      )}
                    </div>
                    {cost.notes && (
                      <p className="text-[11px] text-slate-400 italic">{cost.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-bold text-slate-900">
                      {formatRupiah(cost.actualAmount)}
                    </span>

                    {/* Edit button in interactive mode (hidden in print) */}
                    {cost.id !== 'fc-09' && (
                      <button
                        onClick={() => handleStartEdit(cost)}
                        className="p-1 text-slate-400 hover:text-indigo-600 rounded no-print"
                        title="Sesuaikan Nilai Beban"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 4: LABA BERSIH (NET PROFIT) */}
          <div className="pt-4">
            <div className={`p-4 rounded-xl border-2 flex justify-between items-center ${
              financialData.netProfit >= 0
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                : 'bg-rose-50 border-rose-400 text-rose-950'
            }`}>
              <div>
                <span className="text-sm font-black uppercase tracking-wider block">
                  IV. LABA BERSIH OPERASIONAL (NET PROFIT)
                </span>
                <span className="text-xs text-slate-600">
                  Laba Kotor ({formatRupiah(financialData.grossProfit)}) dikurangi Total Beban Tetap ({formatRupiah(financialData.totalFixedCosts)})
                </span>
              </div>
              <div className="text-right">
                <span className={`text-2xl font-black font-mono block ${
                  financialData.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}>
                  {formatRupiah(financialData.netProfit)}
                </span>
                <span className="text-xs font-bold text-slate-600">
                  Margin Bersih: {financialData.netMarginPercent}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Signatures for Official Report */}
        <div className="mt-8 pt-6 border-t border-slate-300 grid grid-cols-2 text-center text-xs text-slate-700">
          <div>
            <p>Dibuat &amp; Diverifikasi Oleh:</p>
            <p className="text-[11px] text-slate-400">Bagian Keuangan &amp; Kasir</p>
            <div className="h-16"></div>
            <p className="font-bold text-slate-900 underline">(.......................................)</p>
          </div>
          <div>
            <p>Mengetahui &amp; Menyetujui:</p>
            <p className="text-[11px] text-slate-400">Owner Danish Printcopy</p>
            <div className="h-16"></div>
            <p className="font-bold text-slate-900 underline">(Rinto Kusumo)</p>
          </div>
        </div>
      </div>

      {/* Modal Edit Pos Beban Tetap */}
      {editingCostId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs no-print">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-800 text-base">
              Sesuaikan Nominal Pos Beban Tetap
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Realisasi Biaya Bulan Ini (Rp)
              </label>
              <input
                type="number"
                step="50000"
                value={editActualAmount}
                onChange={(e) => setEditActualAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono font-bold border border-slate-300 rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Anggaran Standar / Budget (Rp)
              </label>
              <input
                type="number"
                step="50000"
                value={editBudgetAmount}
                onChange={(e) => setEditBudgetAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Keterangan / Catatan
              </label>
              <input
                type="text"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Rincian pos beban..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingCostId(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={() => handleSaveEdit(editingCostId)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-2xs"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
