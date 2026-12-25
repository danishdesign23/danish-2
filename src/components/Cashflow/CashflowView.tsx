import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Wallet, 
  CreditCard, 
  Printer, 
  Copy, 
  Trash2, 
  Calendar,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Receipt
} from 'lucide-react';
import { CashTransaction, CashCategory, CashType, OrderItem } from '../../types';
import { formatRupiah } from '../../services/storage';

interface CashflowViewProps {
  cashflow: CashTransaction[];
  orders: OrderItem[];
  onAddTransaction: (trx: CashTransaction) => void;
  onDeleteTransaction: (id: string) => void;
}

export const CashflowView: React.FC<CashflowViewProps> = ({
  cashflow,
  orders,
  onAddTransaction,
  onDeleteTransaction,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formCategory, setFormCategory] = useState<CashCategory>('Cash Digital');
  const [formDescription, setFormDescription] = useState('');
  const [formAmount, setFormAmount] = useState<number>(100000);
  const [formNotes, setFormNotes] = useState('');
  const [formInvoice, setFormInvoice] = useState('');

  // Determine Type based on category
  const formType: CashType = formCategory === 'Pengeluaran (OUT)' ? 'OUT' : 'IN';

  const handleOpenAddModal = (defaultCategory?: CashCategory) => {
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormCategory(defaultCategory || 'Cash Digital');
    setFormDescription('');
    setFormAmount(50000);
    setFormNotes('');
    setFormInvoice('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAmount || formAmount <= 0) return;

    const newTrx: CashTransaction = {
      id: `csh-${Date.now()}`,
      date: formDate,
      category: formCategory,
      type: formType,
      description: formDescription.trim() || `${formCategory} - ${formDate}`,
      amount: Number(formAmount),
      invoiceNumber: formInvoice.trim() || undefined,
      notes: formNotes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    onAddTransaction(newTrx);
    setIsModalOpen(false);
  };

  // Filtered Cashflow
  const filteredCashflow = useMemo(() => {
    return cashflow
      .filter((trx) => {
        const matchesSearch =
          trx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (trx.invoiceNumber && trx.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (trx.notes && trx.notes.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCat =
          selectedCategory === 'all' || trx.category === selectedCategory;

        const matchesDate =
          !filterDate || trx.date === filterDate;

        return matchesSearch && matchesCat && matchesDate;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [cashflow, searchTerm, selectedCategory, filterDate]);

  // Calculations for summary
  const summary = useMemo(() => {
    let cashDigitalIn = 0;
    let debitDigitalIn = 0;
    let cashFCIn = 0;
    let debitFCIn = 0;
    let totalOut = 0;

    cashflow.forEach((t) => {
      if (t.type === 'OUT') {
        totalOut += t.amount;
      } else {
        if (t.category === 'Cash Digital') cashDigitalIn += t.amount;
        if (t.category === 'Debit Digital') debitDigitalIn += t.amount;
        if (t.category === 'Cash FC') cashFCIn += t.amount;
        if (t.category === 'Debit FC') debitFCIn += t.amount;
      }
    });

    const totalCashIn = cashDigitalIn + cashFCIn;
    const totalDebitIn = debitDigitalIn + debitFCIn;
    const totalIncome = totalCashIn + totalDebitIn;
    const netBalance = totalIncome - totalOut;

    // Saldo fisik tunai di laci = Cash IN - OUT (asumsikan OUT dibayar tunai)
    const physicalCashDrawer = totalCashIn - totalOut;

    return {
      cashDigitalIn,
      debitDigitalIn,
      cashFCIn,
      debitFCIn,
      totalCashIn,
      totalDebitIn,
      totalIncome,
      totalOut,
      netBalance,
      physicalCashDrawer,
    };
  }, [cashflow]);

  return (
    <div className="space-y-6">
      {/* 5 Main Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Cash Digital */}
        <div className="bg-white p-4 rounded-xl border border-blue-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-xs font-bold uppercase tracking-wider">Cash Digital</span>
            <Printer className="w-4 h-4" />
          </div>
          <p className="text-lg font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(summary.cashDigitalIn)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Penerimaan Tunai Digital</p>
        </div>

        {/* Debit Digital */}
        <div className="bg-white p-4 rounded-xl border border-indigo-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-indigo-600">
            <span className="text-xs font-bold uppercase tracking-wider">Debit Digital</span>
            <CreditCard className="w-4 h-4" />
          </div>
          <p className="text-lg font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(summary.debitDigitalIn)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Transfer BRI &amp; QRIS</p>
        </div>

        {/* Cash FC */}
        <div className="bg-white p-4 rounded-xl border border-emerald-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-bold uppercase tracking-wider">Cash FC (Fotocopy)</span>
            <Copy className="w-4 h-4" />
          </div>
          <p className="text-lg font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(summary.cashFCIn)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Kasir Tunai Fotocopy &amp; Jilid</p>
        </div>

        {/* Debit FC */}
        <div className="bg-white p-4 rounded-xl border border-cyan-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-cyan-600">
            <span className="text-xs font-bold uppercase tracking-wider">Debit FC</span>
            <CreditCard className="w-4 h-4" />
          </div>
          <p className="text-lg font-bold text-slate-900 mt-2 font-mono">
            {formatRupiah(summary.debitFCIn)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Non-tunai Fotocopy</p>
        </div>

        {/* Pengeluaran OUT */}
        <div className="bg-white p-4 rounded-xl border border-rose-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-rose-600">
            <span className="text-xs font-bold uppercase tracking-wider">Pengeluaran (OUT)</span>
            <TrendingDown className="w-4 h-4" />
          </div>
          <p className="text-lg font-bold text-rose-700 mt-2 font-mono">
            {formatRupiah(summary.totalOut)}
          </p>
          <p className="text-[11px] text-rose-500 mt-0.5">Bensin, Konsumsi &amp; Harian</p>
        </div>
      </div>

      {/* Saldo Akhir Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 rounded-xl text-white shadow-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
              Ringkasan Saldo Akhir Kas Terintegrasi
            </p>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-2xl sm:text-3xl font-black font-mono">
                {formatRupiah(summary.netBalance)}
              </span>
              <span className="text-xs text-indigo-200 font-medium">
                (Total Masuk {formatRupiah(summary.totalIncome)} - Keluar {formatRupiah(summary.totalOut)})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3 py-2 rounded-lg bg-white/10 backdrop-blur-xs border border-white/10 text-xs">
              <span className="text-slate-300 block text-[10px]">Perkiraan Fisik Tunai (Laci):</span>
              <span className="font-bold text-emerald-400 font-mono text-sm">
                {formatRupiah(summary.physicalCashDrawer)}
              </span>
            </div>

            <div className="px-3 py-2 rounded-lg bg-white/10 backdrop-blur-xs border border-white/10 text-xs">
              <span className="text-slate-300 block text-[10px]">Penerimaan Rekening / Debit:</span>
              <span className="font-bold text-cyan-300 font-mono text-sm">
                {formatRupiah(summary.totalDebitIn)}
              </span>
            </div>

            <button
              onClick={() => handleOpenAddModal('Pengeluaran (OUT)')}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors shadow-2xs flex items-center gap-1.5"
            >
              <TrendingDown className="w-3.5 h-3.5" />
              + Pengeluaran OUT
            </button>

            <button
              onClick={() => handleOpenAddModal('Cash Digital')}
              className="px-3.5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-xs font-bold transition-colors shadow-2xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              + Catat Kas Masuk
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari deskripsi transaksi, no nota, atau catatan kas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 text-slate-700 font-medium"
            >
              <option value="all">Semua Kategori</option>
              <option value="Cash Digital">Cash Digital</option>
              <option value="Debit Digital">Debit Digital</option>
              <option value="Cash FC">Cash FC</option>
              <option value="Debit FC">Debit FC</option>
              <option value="Pengeluaran (OUT)">Pengeluaran (OUT)</option>
            </select>

            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 text-slate-700 font-medium"
              title="Filter Tanggal Tertentu"
            />

            {filterDate && (
              <button
                onClick={() => setFilterDate('')}
                className="text-xs text-indigo-600 font-semibold hover:underline"
              >
                Reset Tanggal
              </button>
            )}

            <button
              onClick={() => handleOpenAddModal()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Transaksi Kas</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cashflow Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-800 text-sm">
              Buku Kas Harian Terintegrasi
            </h3>
            <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-semibold">
              {filteredCashflow.length} Transaksi
            </span>
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">No</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Kategori</th>
                <th className="py-3 px-4">Deskripsi / Keterangan</th>
                <th className="py-3 px-3">No. Nota</th>
                <th className="py-3 px-3 text-right">Kas Masuk (IN)</th>
                <th className="py-3 px-3 text-right">Kas Keluar (OUT)</th>
                <th className="py-3 px-3">Catatan</th>
                <th className="py-3 px-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredCashflow.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi kas yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredCashflow.map((t, idx) => {
                  const isOut = t.type === 'OUT';
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700 whitespace-nowrap">
                        {t.date}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            t.category === 'Cash Digital'
                              ? 'bg-blue-100 text-blue-800'
                              : t.category === 'Debit Digital'
                              ? 'bg-indigo-100 text-indigo-800'
                              : t.category === 'Cash FC'
                              ? 'bg-emerald-100 text-emerald-800'
                              : t.category === 'Debit FC'
                              ? 'bg-cyan-100 text-cyan-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {t.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {t.description}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-mono text-indigo-700 font-medium">
                        {t.invoiceNumber || '-'}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap font-mono font-bold text-emerald-700">
                        {!isOut ? formatRupiah(t.amount) : '-'}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap font-mono font-bold text-rose-600">
                        {isOut ? formatRupiah(t.amount) : '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-500 italic max-w-xs truncate">
                        {t.notes || '-'}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => {
                            if (confirm(`Hapus transaksi "${t.description}" senilai ${formatRupiah(t.amount)}?`)) {
                              onDeleteTransaction(t.id);
                            }
                          }}
                          className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition-colors"
                          title="Hapus Transaksi Kas"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Input Kas */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-800 text-base">
                  Input Transaksi Kas Harian
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tanggal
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
                  Kategori Kas
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as CashCategory)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Cash Digital">Cash Digital (Penerimaan Tunai Digital)</option>
                  <option value="Debit Digital">Debit Digital (Transfer BRI / QRIS Digital)</option>
                  <option value="Cash FC">Cash FC (Penerimaan Tunai Fotocopy &amp; Jilid)</option>
                  <option value="Debit FC">Debit FC (Penerimaan Transfer/QRIS FC)</option>
                  <option value="Pengeluaran (OUT)">Pengeluaran (OUT) Operasional Harian</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi / Keterangan Transaksi
                </label>
                <input
                  type="text"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Contoh: Pendapatan kasir shift pagi, beli bensin pickup..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    step="500"
                    min="1"
                    value={formAmount}
                    onChange={(e) => setFormAmount(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-300 rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. Nota Terkait (Opsional)
                  </label>
                  <input
                    type="text"
                    value={formInvoice}
                    onChange={(e) => setFormInvoice(e.target.value)}
                    placeholder="NOTA-..."
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Tambahan
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Keterangan laci kasir, struk bensin..."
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
                  Simpan Transaksi Kas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
