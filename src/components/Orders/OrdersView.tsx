import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Printer, 
  Edit, 
  Trash2, 
  Phone, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  FileText,
  Calculator,
  ArrowUpDown,
  RefreshCw,
  MessageSquare,
  Sparkles,
  Send,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Rows3
} from 'lucide-react';
import { 
  OrderItem, 
  PaymentMethod, 
  PaymentStatus, 
  ProductionStatus, 
  BusinessInfo 
} from '../../types';
import { formatRupiah, formatNumber, DANISH_PRODUCT_PRESETS } from '../../services/storage';

interface OrdersViewProps {
  orders: OrderItem[];
  onAddOrder: (order: OrderItem, syncToCashflow: boolean) => void;
  onUpdateOrder: (order: OrderItem) => void;
  onDeleteOrder: (id: string) => void;
  onPrintOrder: (order: OrderItem) => void;
  businessInfo: BusinessInfo;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onAddOrder,
  onUpdateOrder,
  onDeleteOrder,
  onPrintOrder,
  businessInfo,
}) => {
  // Search & Filters
  const [orderTab, setOrderTab] = useState<'all' | 'unpaid'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPayment, setFilterPayment] = useState<string>('all');
  const [filterProduction, setFilterProduction] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'total-desc'>('date-desc');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 1,000-row table & pagination state (virtual empty slots keep localStorage & KPIs clean)
  const MAX_SHEET_ROWS = 1000;
  const [sheetMode, setSheetMode] = useState<'sheet1000' | 'filled'>('sheet1000');
  const [rowsPerPage, setRowsPerPage] = useState<number>(50);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [jumpRowInput, setJumpRowInput] = useState<string>('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderItem | null>(null);
  const [syncToCashflow, setSyncToCashflow] = useState(true);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');

  // Handle Debt Reminder via WhatsApp
  const handleSendDebtReminder = (order: OrderItem) => {
    const cleanPhone = order.customerPhone.replace(/\D/g, '').replace(/^0/, '62');
    const message = `Halo Yth. *${order.customerName}*,
Salam hangat dari *${businessInfo.name}*.

Kami menginformasikan terkait rincian tagihan pesanan Anda:
• No. Nota: *${order.invoiceNumber}*
• Pekerjaan: ${order.jobType} (${order.quantity} unit)
• Total Biaya: ${formatRupiah(order.totalPrice)}
• Sudah Dibayarkan (DP): ${formatRupiah(order.downPayment)}
• *Sisa Tagihan Belum Lunas: ${formatRupiah(order.remainingBalance)}*

Pembayaran dapat ditransfer via:
Bank *${businessInfo.bankName}*: *${businessInfo.bankAccount}*
a.n. *${businessInfo.bankHolder}*

Alamat Workshop: ${businessInfo.address}
Mohon konfirmasi bukti transfer jika sudah melakukan pembayaran. Terima kasih banyak atas kepercayaan Anda di ${businessInfo.name}!`;

    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleCopyDebtMessage = (order: OrderItem) => {
    const message = `Pemberitahuan Tagihan Danish Printcopy - No. Nota ${order.invoiceNumber} (${order.customerName}): Sisa Tagihan ${formatRupiah(order.remainingBalance)} dapat ditransfer ke ${businessInfo.bankName} ${businessInfo.bankAccount} a.n. ${businessInfo.bankHolder}.`;
    navigator.clipboard.writeText(message);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Preset Selection
  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = DANISH_PRODUCT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setFormJobType(preset.name);
    setFormLength(preset.defaultLength);
    setFormWidth(preset.defaultWidth);
    setFormUnitPrice(preset.defaultUnitPrice);
    setFormNotes(preset.defaultNotes);
  };

  // Form State
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formInvoice, setFormInvoice] = useState('');
  const [formCustomerName, setFormCustomerName] = useState('');
  const [formCustomerPhone, setFormCustomerPhone] = useState('');
  const [formJobType, setFormJobType] = useState('Spanduk Banner Flexi 280g');
  const [formLength, setFormLength] = useState<number>(1);
  const [formWidth, setFormWidth] = useState<number>(1);
  const [formQuantity, setFormQuantity] = useState<number>(1);
  const [formUnitPrice, setFormUnitPrice] = useState<number>(20000);
  const [formDownPayment, setFormDownPayment] = useState<number>(0);
  const [formPaymentMethod, setFormPaymentMethod] = useState<PaymentMethod>('Cash');
  const [formProductionStatus, setFormProductionStatus] = useState<ProductionStatus>('Antrian');
  const [formNotes, setFormNotes] = useState('');

  // Auto calculate area (m²)
  const calculatedArea = useMemo(() => {
    const l = Number(formLength) || 0;
    const w = Number(formWidth) || 0;
    const a = l * w;
    return a > 0 ? parseFloat(a.toFixed(3)) : 1;
  }, [formLength, formWidth]);

  // Auto calculate total price
  const calculatedTotalPrice = useMemo(() => {
    const qty = Number(formQuantity) || 0;
    const price = Number(formUnitPrice) || 0;
    // If length & width are both standard 1m or specified
    const area = calculatedArea > 0 ? calculatedArea : 1;
    return Math.round(area * qty * price);
  }, [calculatedArea, formQuantity, formUnitPrice]);

  // Auto calculate remaining balance
  const calculatedRemaining = useMemo(() => {
    const dp = Number(formDownPayment) || 0;
    const rem = calculatedTotalPrice - dp;
    return rem > 0 ? rem : 0;
  }, [calculatedTotalPrice, formDownPayment]);

  // Auto determine payment status
  const calculatedPaymentStatus: PaymentStatus = useMemo(() => {
    const dp = Number(formDownPayment) || 0;
    if (dp <= 0) return 'Belum Bayar';
    if (dp >= calculatedTotalPrice && calculatedTotalPrice > 0) return 'Lunas';
    return 'DP / Belum Lunas';
  }, [calculatedTotalPrice, formDownPayment]);

  // Generate unique invoice number
  const generateInvoiceNumber = () => {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(100 + Math.random() * 900);
    return `NOTA-${dateStr}-${rand}`;
  };

  const handleOpenAddModal = () => {
    setEditingOrder(null);
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormInvoice(generateInvoiceNumber());
    setFormCustomerName('');
    setFormCustomerPhone('');
    setFormJobType('Spanduk Banner Flexi 280g');
    setFormLength(3);
    setFormWidth(1);
    setFormQuantity(1);
    setFormUnitPrice(20000);
    setFormDownPayment(60000);
    setFormPaymentMethod('Cash');
    setFormProductionStatus('Antrian');
    setFormNotes('');
    setSyncToCashflow(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (order: OrderItem) => {
    setEditingOrder(order);
    setFormDate(order.date);
    setFormInvoice(order.invoiceNumber);
    setFormCustomerName(order.customerName);
    setFormCustomerPhone(order.customerPhone);
    setFormJobType(order.jobType);
    setFormLength(order.length);
    setFormWidth(order.width);
    setFormQuantity(order.quantity);
    setFormUnitPrice(order.unitPrice);
    setFormDownPayment(order.downPayment);
    setFormPaymentMethod(order.paymentMethod);
    setFormProductionStatus(order.productionStatus);
    setFormNotes(order.notes);
    setSyncToCashflow(false);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const orderData: OrderItem = {
      id: editingOrder ? editingOrder.id : `ord-${Date.now()}`,
      date: formDate,
      invoiceNumber: formInvoice || generateInvoiceNumber(),
      customerName: formCustomerName.trim() || 'Pelanggan Umum',
      customerPhone: formCustomerPhone.trim(),
      jobType: formJobType,
      length: Number(formLength) || 1,
      width: Number(formWidth) || 1,
      area: calculatedArea,
      quantity: Number(formQuantity) || 1,
      unitPrice: Number(formUnitPrice) || 0,
      totalPrice: calculatedTotalPrice,
      downPayment: Number(formDownPayment) || 0,
      remainingBalance: calculatedRemaining,
      paymentMethod: formPaymentMethod,
      productionStatus: formProductionStatus,
      paymentStatus: calculatedPaymentStatus,
      notes: formNotes,
      createdAt: editingOrder ? editingOrder.createdAt : new Date().toISOString(),
    };

    if (editingOrder) {
      onUpdateOrder(orderData);
    } else {
      onAddOrder(orderData, syncToCashflow);
    }

    setIsModalOpen(false);
  };

  // Filtered & Sorted Orders
  const filteredOrders = useMemo(() => {
    return orders
      .filter((o) => {
        if (orderTab === 'unpaid' && o.remainingBalance <= 0) return false;

        const matchesSearch =
          o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.jobType.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.customerPhone.includes(searchTerm);

        const matchesPayment =
          filterPayment === 'all' || o.paymentStatus === filterPayment;

        const matchesProduction =
          filterProduction === 'all' || o.productionStatus === filterProduction;

        return matchesSearch && matchesPayment && matchesProduction;
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
        if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
        if (sortBy === 'total-desc') return b.totalPrice - a.totalPrice;
        return 0;
      });
  }, [orders, orderTab, searchTerm, filterPayment, filterProduction, sortBy]);

  // Pagination & 1,000-row virtual slot calculations
  const hasActiveFilter =
    orderTab === 'unpaid' ||
    searchTerm.trim() !== '' ||
    filterPayment !== 'all' ||
    filterProduction !== 'all';

  const isSheet1000Active = sheetMode === 'sheet1000' && !hasActiveFilter;
  const totalDisplayRows = isSheet1000Active
    ? Math.max(MAX_SHEET_ROWS, filteredOrders.length)
    : filteredOrders.length;
  const totalPages = Math.max(1, Math.ceil(totalDisplayRows / rowsPerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startRowIndex = (safeCurrentPage - 1) * rowsPerPage;
  const endRowIndex = Math.min(totalDisplayRows, startRowIndex + rowsPerPage);

  const visibleSlots = useMemo(() => {
    const slots: Array<{ rowNumber: number; order: OrderItem | null }> = [];
    for (let i = startRowIndex; i < endRowIndex; i++) {
      slots.push({
        rowNumber: i + 1,
        order: filteredOrders[i] ?? null,
      });
    }
    return slots;
  }, [filteredOrders, startRowIndex, endRowIndex]);

  const handleJumpToRow = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(jumpRowInput, 10);
    if (isNaN(target) || target < 1) return;
    const clamped = Math.min(target, totalDisplayRows || 1);
    const targetPage = Math.ceil(clamped / rowsPerPage);
    setCurrentPage(targetPage);
  };

  // Summary Metrics
  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((acc, o) => acc + o.totalPrice, 0);
    const totalCollected = orders.reduce((acc, o) => acc + o.downPayment, 0);
    const totalUnpaid = orders.reduce((acc, o) => acc + o.remainingBalance, 0);
    const unpaidOrders = orders.filter((o) => o.remainingBalance > 0);
    return {
      totalOrders: orders.length,
      totalRevenue,
      totalCollected,
      totalUnpaid,
      unpaidCount: unpaidOrders.length,
    };
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Top Banner / Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Nilai Transaksi
          </p>
          <p className="text-xl font-bold text-slate-900 mt-1 font-mono">
            {formatRupiah(metrics.totalRevenue)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">{metrics.totalOrders} total order tercatat</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-2xs">
          <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
            Uang Masuk / Pembayaran
          </p>
          <p className="text-xl font-bold text-emerald-700 mt-1 font-mono">
            {formatRupiah(metrics.totalCollected)}
          </p>
          <p className="text-[11px] text-emerald-600 mt-1">Cash, Transfer BRI, QRIS</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-rose-100 shadow-2xs">
          <p className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
            Sisa Piutang / Belum Lunas
          </p>
          <p className="text-xl font-bold text-rose-700 mt-1 font-mono">
            {formatRupiah(metrics.totalUnpaid)}
          </p>
          <p className="text-[11px] text-rose-500 mt-1">Tagihan pelanggan berjalan</p>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-4 rounded-xl text-white shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-indigo-200 uppercase tracking-wider">
              Aksi Cepat
            </p>
            <p className="text-base font-bold mt-0.5">Input Order Baru</p>
          </div>
          <button
            onClick={handleOpenAddModal}
            className="keep-light mt-3 w-full py-2 px-3 bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
          >
            <Plus className="w-4 h-4" />
            Tambah Transaksi Order
          </button>
        </div>
      </div>

      {/* Tab Switcher: Semua Order vs Pelacakan Piutang Pelanggan */}
      <div className="flex border-b border-slate-200/90 gap-2 sm:gap-4 overflow-x-auto">
        <button
          onClick={() => {
            setOrderTab('all');
            setCurrentPage(1);
          }}
          className={`pb-3 px-2 sm:px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            orderTab === 'all'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Semua Transaksi Order</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] sm:text-xs bg-slate-100 text-slate-700 font-semibold">
            {metrics.totalOrders}
          </span>
        </button>

        <button
          onClick={() => {
            setOrderTab('unpaid');
            setCurrentPage(1);
          }}
          className={`pb-3 px-2 sm:px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            orderTab === 'unpaid'
              ? 'border-rose-600 text-rose-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>Daftar Piutang &amp; Tagihan WA</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] sm:text-xs bg-rose-100 text-rose-700 font-bold">
            {metrics.unpaidCount} Order ({formatRupiah(metrics.totalUnpaid)})
          </span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama pemesan, no. nota, no. WA, atau jenis produk..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterPayment}
              onChange={(e) => {
                setFilterPayment(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 text-slate-700 font-medium focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Semua Status Bayar</option>
              <option value="Lunas">Lunas</option>
              <option value="DP / Belum Lunas">DP / Belum Lunas</option>
              <option value="Belum Bayar">Belum Bayar</option>
            </select>

            <select
              value={filterProduction}
              onChange={(e) => {
                setFilterProduction(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 text-slate-700 font-medium focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Semua Status Produksi</option>
              <option value="Antrian">Antrian</option>
              <option value="Desain">Desain</option>
              <option value="Proses Cetak">Proses Cetak</option>
              <option value="Finishing">Finishing</option>
              <option value="Selesai">Selesai</option>
              <option value="Diambil">Diambil</option>
            </select>

            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>Order Baru</span>
            </button>
          </div>
        </div>
      </div>

      {/* 18-Column Responsive Table (up to 1,000 rows) */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-slate-800 text-sm">
              Tabel Order Digital (18 Kolom × {isSheet1000Active ? `${formatNumber(totalDisplayRows)} Baris` : `${filteredOrders.length} Terisi`})
            </h3>
            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-semibold">
              {filteredOrders.length} Terisi
            </span>
            {isSheet1000Active && (
              <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                Kapasitas {formatNumber(MAX_SHEET_ROWS)} Baris
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Toggle: Full 1,000-row sheet vs Filled only */}
            <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => {
                  setSheetMode('sheet1000');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                  sheetMode === 'sheet1000'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Rows3 className="w-3.5 h-3.5" />
                <span>1–1.000 Baris</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSheetMode('filled');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  sheetMode === 'filled'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hanya Terisi
              </button>
            </div>

            {/* Jump to Row Form */}
            {totalDisplayRows > 0 && (
              <form onSubmit={handleJumpToRow} className="inline-flex items-center gap-1 text-[11px]">
                <input
                  type="number"
                  min={1}
                  max={totalDisplayRows}
                  value={jumpRowInput}
                  onChange={(e) => setJumpRowInput(e.target.value)}
                  placeholder={`No. 1-${totalDisplayRows}`}
                  aria-label="Lompat ke nomor baris"
                  className="w-24 px-2 py-1 text-[11px] font-mono border border-slate-300 rounded-md bg-white text-slate-700 focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-2 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded-md font-semibold cursor-pointer"
                >
                  Ke Baris
                </button>
              </form>
            )}

            {/* Rows per page */}
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Jumlah baris per halaman"
              className="px-2 py-1 text-[11px] font-semibold border border-slate-300 rounded-md bg-white text-slate-700"
            >
              <option value={25}>25 / hal</option>
              <option value={50}>50 / hal</option>
              <option value={100}>100 / hal</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-xs text-left border-collapse min-w-[1300px]">
            <thead>
              <tr className="bg-slate-100/80 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">No</th>
                <th className="py-3 px-3">1. Tanggal</th>
                <th className="py-3 px-3">2. No. Nota</th>
                <th className="py-3 px-3">3. Nama Pelanggan</th>
                <th className="py-3 px-3">4. No. WA</th>
                <th className="py-3 px-3">5. Produk / Pekerjaan</th>
                <th className="py-3 px-2 text-center">6. P (m)</th>
                <th className="py-3 px-2 text-center">7. L (m)</th>
                <th className="py-3 px-2 text-center">8. Luas (m²)</th>
                <th className="py-3 px-2 text-center">9. Qty</th>
                <th className="py-3 px-3 text-right">10. Harga Satuan</th>
                <th className="py-3 px-3 text-right">11. Total Harga</th>
                <th className="py-3 px-3 text-right">12. DP / Bayar</th>
                <th className="py-3 px-3 text-right">13. Sisa Tagihan</th>
                <th className="py-3 px-3">14. Metode</th>
                <th className="py-3 px-3">15. Produksi</th>
                <th className="py-3 px-3">16. Pembayaran</th>
                <th className="py-3 px-3">17. Catatan</th>
                <th className="py-3 px-3 text-center sticky right-0 bg-slate-100 shadow-l">
                  18. Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visibleSlots.length === 0 ? (
                <tr>
                  <td colSpan={19} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi order yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                visibleSlots.map(({ rowNumber, order }) => {
                  if (!order) {
                    return (
                      <tr
                        key={`empty-slot-${rowNumber}`}
                        onClick={handleOpenAddModal}
                        className="hover:bg-indigo-50/60 transition-colors group cursor-pointer"
                        title={`Klik untuk mengisi transaksi pada baris #${rowNumber}`}
                      >
                        <td className="py-2 px-3 text-slate-400 font-mono text-[11px] font-semibold whitespace-nowrap">
                          {rowNumber}
                        </td>
                        <td colSpan={17} className="py-2 px-3 text-[11px] text-slate-400 italic">
                          <span className="group-hover:text-indigo-600 transition-colors">
                            Slot baris #{rowNumber} kosong — klik untuk input order baru
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center whitespace-nowrap sticky right-0 bg-white group-hover:bg-slate-50 shadow-l">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenAddModal();
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded transition-colors cursor-pointer"
                            title={`Tambah order pada baris #${rowNumber}`}
                          >
                            <Plus className="w-3 h-3" />
                            <span>Isi</span>
                          </button>
                        </td>
                      </tr>
                    );
                  }

                  const cleanPhone = order.customerPhone.replace(/\D/g, '');
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                        {rowNumber}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-medium text-slate-700">
                        {order.date}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-mono font-bold text-indigo-700">
                        {order.invoiceNumber}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800 whitespace-nowrap">
                        {order.customerName}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {order.customerPhone ? (
                          <a
                            href={`https://wa.me/62${cleanPhone.replace(/^0/, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-800 hover:underline font-medium"
                            title="Chat WhatsApp"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{order.customerPhone}</span>
                          </a>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-3 max-w-[180px] truncate font-medium text-slate-800" title={order.jobType}>
                        {order.jobType}
                      </td>
                      <td className="py-3 px-2 text-center text-slate-600 font-mono">
                        {order.length}
                      </td>
                      <td className="py-3 px-2 text-center text-slate-600 font-mono">
                        {order.width}
                      </td>
                      <td className="py-3 px-2 text-center font-bold text-indigo-600 font-mono bg-indigo-50/50 rounded">
                        {order.area.toFixed(2)}
                      </td>
                      <td className="py-3 px-2 text-center font-semibold text-slate-700">
                        {order.quantity}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap text-slate-600 font-mono">
                        {formatRupiah(order.unitPrice)}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap font-bold text-slate-900 font-mono">
                        {formatRupiah(order.totalPrice)}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap text-emerald-700 font-mono font-medium">
                        {formatRupiah(order.downPayment)}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap font-bold font-mono">
                        <span
                          className={
                            order.remainingBalance > 0
                              ? 'text-rose-600'
                              : 'text-emerald-600'
                          }
                        >
                          {order.remainingBalance > 0
                            ? formatRupiah(order.remainingBalance)
                            : 'Lunas'}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                        <span className="px-2 py-0.5 rounded bg-slate-100 font-medium text-[10px]">
                          {order.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.productionStatus === 'Selesai' || order.productionStatus === 'Diambil'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.productionStatus === 'Proses Cetak' || order.productionStatus === 'Finishing'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.productionStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.paymentStatus === 'Lunas'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.paymentStatus === 'DP / Belum Lunas'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 max-w-[150px] truncate text-slate-500 italic text-[11px]" title={order.notes}>
                        {order.notes || '-'}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap sticky right-0 bg-white group-hover:bg-slate-50 shadow-l">
                        <div className="flex items-center justify-center gap-1">
                          {order.remainingBalance > 0 && order.customerPhone && (
                            <button
                              onClick={() => handleSendDebtReminder(order)}
                              className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded transition-colors"
                              title="Kirim Reminder Tagihan ke WhatsApp Pelanggan"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => onPrintOrder(order)}
                            className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded transition-colors"
                            title="Cetak Nota / Struk"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(order)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                            title="Edit Order"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Hapus order ${order.invoiceNumber} (${order.customerName})?`)) {
                                onDeleteOrder(order.id);
                              }
                            }}
                            className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition-colors"
                            title="Hapus Order"
                          >
                            <Trash2 className="w-4 h-4" />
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

        {/* Pagination Footer */}
        {totalDisplayRows > 0 && (
          <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <span className="text-slate-600">
              Menampilkan baris{' '}
              <strong className="font-mono text-slate-900">{startRowIndex + 1}</strong>–
              <strong className="font-mono text-slate-900">{endRowIndex}</strong> dari{' '}
              <strong className="font-mono text-slate-900">{formatNumber(totalDisplayRows)}</strong>{' '}
              baris ({filteredOrders.length} transaksi terisi)
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                disabled={safeCurrentPage <= 1}
                aria-label="Halaman pertama"
                className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safeCurrentPage <= 1}
                aria-label="Halaman sebelumnya"
                className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 font-mono font-semibold text-slate-800 bg-white border border-slate-200 rounded-md">
                {safeCurrentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safeCurrentPage >= totalPages}
                aria-label="Halaman berikutnya"
                className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(totalPages)}
                disabled={safeCurrentPage >= totalPages}
                aria-label="Halaman terakhir"
                className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Input / Edit Order with Auto-Calculation */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-100 rounded-lg text-indigo-700">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">
                    {editingOrder ? 'Edit Data Transaksi Order' : 'Input Transaksi Order Digital Baru'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Kalkulasi otomatis Luas (m²), Total Harga, dan Sisa Tagihan
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-4">
              {/* Preset Cepat Produk Danish */}
              <div className="p-3 bg-gradient-to-r from-indigo-50/90 via-slate-50 to-blue-50/90 border border-indigo-200/80 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    Pilih Cepat Preset Produk Danish (Isi Otomatis):
                  </span>
                  <span className="text-[10px] text-indigo-600 font-medium hidden sm:inline">
                    12 Produk Standar Percetakan
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto custom-scrollbar">
                  {DANISH_PRODUCT_PRESETS.map((preset) => {
                    const isSelected = formJobType === preset.name;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300'
                        }`}
                      >
                        <span>{preset.name}</span>
                        <span className={`text-[10px] font-mono ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                          ({formatRupiah(preset.defaultUnitPrice)})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    1. Tanggal Order
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    2. No. Nota
                  </label>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={formInvoice}
                      onChange={(e) => setFormInvoice(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono font-bold text-indigo-700 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setFormInvoice(generateInvoiceNumber())}
                      className="p-2 text-slate-500 hover:text-indigo-600 border border-slate-300 rounded-lg hover:bg-slate-100"
                      title="Generate No. Nota Baru"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    3. Nama Pelanggan
                  </label>
                  <input
                    type="text"
                    value={formCustomerName}
                    onChange={(e) => setFormCustomerName(e.target.value)}
                    placeholder="Contoh: Bpk. Bambang"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    4. No. WhatsApp Pelanggan
                  </label>
                  <input
                    type="text"
                    value={formCustomerPhone}
                    onChange={(e) => setFormCustomerPhone(e.target.value)}
                    placeholder="081234567890"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    5. Jenis Pekerjaan / Produk
                  </label>
                  <input
                    type="text"
                    value={formJobType}
                    onChange={(e) => setFormJobType(e.target.value)}
                    placeholder="Spanduk Flexi 280g, Stiker Vinyl, DTF, dll."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              {/* Perhitungan Dimensi & Luas */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-indigo-600" />
                  Kalkulasi Dimensi &amp; Luas (m²)
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      6. Panjang (m)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      value={formLength}
                      onChange={(e) => setFormLength(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      7. Lebar (m)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      value={formWidth}
                      onChange={(e) => setFormWidth(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      8. Luas Otomatis (m²)
                    </label>
                    <div className="w-full px-3 py-2 text-xs font-mono font-bold text-indigo-700 bg-indigo-50/70 border border-indigo-200 rounded-lg">
                      {calculatedArea.toFixed(2)} m²
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      9. Qty (Jumlah)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formQuantity}
                      onChange={(e) => setFormQuantity(parseInt(e.target.value) || 1)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      10. Harga Satuan (per m² / pcs)
                    </label>
                    <input
                      type="number"
                      step="500"
                      value={formUnitPrice}
                      onChange={(e) => setFormUnitPrice(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white font-mono"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      11. Total Harga Otomatis:
                    </label>
                    <div className="w-full px-3 py-2 text-sm font-mono font-black text-slate-900 bg-slate-200/80 rounded-lg border border-slate-300">
                      {formatRupiah(calculatedTotalPrice)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Pembayaran & DP */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    12. DP / Bayar (Nominal)
                  </label>
                  <input
                    type="number"
                    step="1000"
                    value={formDownPayment}
                    onChange={(e) => setFormDownPayment(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex gap-1 mt-1">
                    <button
                      type="button"
                      onClick={() => setFormDownPayment(calculatedTotalPrice)}
                      className="text-[10px] text-indigo-600 hover:underline font-semibold"
                    >
                      Bayar Lunas
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => setFormDownPayment(Math.round(calculatedTotalPrice / 2))}
                      className="text-[10px] text-indigo-600 hover:underline font-semibold"
                    >
                      DP 50%
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    13. Sisa Tagihan Otomatis
                  </label>
                  <div className={`w-full px-3 py-2 text-xs font-mono font-bold rounded-lg border ${
                    calculatedRemaining > 0 
                      ? 'bg-rose-50 border-rose-200 text-rose-700' 
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  }`}>
                    {calculatedRemaining > 0 ? formatRupiah(calculatedRemaining) : 'LUNAS (Rp 0)'}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    14. Metode Pembayaran
                  </label>
                  <select
                    value={formPaymentMethod}
                    onChange={(e) => setFormPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Cash">Cash (Tunai)</option>
                    <option value="Transfer BRI">Transfer BRI</option>
                    <option value="QRIS">QRIS</option>
                    <option value="Debit">Debit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    15. Status Produksi
                  </label>
                  <select
                    value={formProductionStatus}
                    onChange={(e) => setFormProductionStatus(e.target.value as ProductionStatus)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Antrian">Antrian</option>
                    <option value="Desain">Desain</option>
                    <option value="Proses Cetak">Proses Cetak</option>
                    <option value="Finishing">Finishing</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Diambil">Diambil</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    16. Status Pembayaran (Otomatis)
                  </label>
                  <div className="w-full px-3 py-2 text-xs font-bold rounded-lg border bg-slate-100 border-slate-300 text-slate-800">
                    {calculatedPaymentStatus}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  17. Catatan (Finishing / Keling / Laminasi / Potong Pas)
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Contoh: Keling pojok 4 biji, selongsong atas bawah, laminasi glossy..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              {!editingOrder && formDownPayment > 0 && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                  <div className="text-xs text-emerald-800">
                    <span className="font-bold">Sinkronisasi Kas Harian:</span> Catat otomatis uang muka/pembayaran sebesar{' '}
                    <strong>{formatRupiah(formDownPayment)}</strong> ke Kas Harian ({formPaymentMethod === 'Cash' ? 'Cash Digital' : 'Debit Digital'}).
                  </div>
                  <input
                    type="checkbox"
                    checked={syncToCashflow}
                    onChange={(e) => setSyncToCashflow(e.target.checked)}
                    className="h-4 w-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
                  />
                </div>
              )}

              {/* Submit Buttons */}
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
                  {editingOrder ? 'Simpan Perubahan' : 'Simpan & Buat Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
