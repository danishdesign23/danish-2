import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Printer, 
  Wallet, 
  Package, 
  Server, 
  Calendar, 
  Filter, 
  ArrowUpRight, 
  ArrowDownRight,
  PieChart,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  ChevronRight,
  Target,
  Award,
  Edit2
} from 'lucide-react';
import Chart from 'chart.js/auto';
import { 
  OrderItem, 
  CashTransaction, 
  HPPItem, 
  MachineAsset, 
  FixedCostItem, 
  ModuleType,
  SalesTargetConfig
} from '../../types';
import { 
  formatRupiah, 
  formatNumber, 
  getSalesTarget, 
  saveSalesTarget 
} from '../../services/storage';

interface DashboardViewProps {
  orders: OrderItem[];
  cashflow: CashTransaction[];
  hppList: HPPItem[];
  assets: MachineAsset[];
  fixedCosts: FixedCostItem[];
  onNavigate: (module: ModuleType) => void;
  onOpenNewOrder: () => void;
  onOpenReceipt: (order: OrderItem) => void;
  theme?: 'light' | 'dark';
}

type PeriodFilter = 'today' | 'week' | 'month' | 'custom' | 'all';

export const DashboardView: React.FC<DashboardViewProps> = ({
  orders,
  cashflow,
  hppList,
  assets,
  fixedCosts,
  onNavigate,
  onOpenNewOrder,
  onOpenReceipt,
  theme = 'light',
}) => {
  // Period filter
  const [period, setPeriod] = useState<PeriodFilter>('month');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [chartMode, setChartMode] = useState<'daily' | 'monthly'>('daily');

  // Sales Target State
  const [salesTarget, setSalesTarget] = useState<SalesTargetConfig>(() => getSalesTarget());
  const [isEditTargetOpen, setIsEditTargetOpen] = useState(false);
  const [targetRevInput, setTargetRevInput] = useState(salesTarget.monthlyTargetRevenue);
  const [targetOrdersInput, setTargetOrdersInput] = useState(salesTarget.monthlyTargetOrders);

  // Canvas refs for charts
  const barChartRef = useRef<HTMLCanvasElement | null>(null);
  const pieChartRef = useRef<HTMLCanvasElement | null>(null);
  const barChartInstance = useRef<Chart | null>(null);
  const pieChartInstance = useRef<Chart | null>(null);

  // Date Filtering Logic
  const dateFilter = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);

    if (period === 'today') {
      return { start: todayStr, end: todayStr };
    }
    if (period === 'week') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(now.getDate() - 7);
      return { start: oneWeekAgo.toISOString().slice(0, 10), end: todayStr };
    }
    if (period === 'month') {
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      return { start: `${year}-${month}-01`, end: todayStr };
    }
    if (period === 'custom') {
      return { start: startDate || '2020-01-01', end: endDate || todayStr };
    }
    return { start: '2020-01-01', end: '2099-12-31' };
  }, [period, startDate, endDate]);

  // Filtered Datasets
  const filteredOrders = useMemo(() => {
    return orders.filter(
      (o) => o.date >= dateFilter.start && o.date <= dateFilter.end
    );
  }, [orders, dateFilter]);

  const filteredCashflow = useMemo(() => {
    return cashflow.filter(
      (c) => c.date >= dateFilter.start && c.date <= dateFilter.end
    );
  }, [cashflow, dateFilter]);

  const filteredHPP = useMemo(() => {
    return hppList.filter(
      (h) => h.date >= dateFilter.start && h.date <= dateFilter.end
    );
  }, [hppList, dateFilter]);

  // Total Assets (Pre-loaded: Rp538.640.000)
  const totalAssetValue = useMemo(() => {
    return assets.reduce((sum, a) => sum + (a.purchasePrice || 0), 0);
  }, [assets]);

  // Monthly statistics for MoM growth comparison
  const monthlyStats = useMemo(() => {
    const map: { [month: string]: { revenue: number; expense: number; orders: number } } = {};

    orders.forEach((o) => {
      const m = o.date.slice(0, 7);
      if (!map[m]) map[m] = { revenue: 0, expense: 0, orders: 0 };
      map[m].revenue += o.totalPrice;
      map[m].orders += 1;
    });

    cashflow.forEach((c) => {
      const m = c.date.slice(0, 7);
      if (!map[m]) map[m] = { revenue: 0, expense: 0, orders: 0 };
      if (c.category === 'Cash FC' || c.category === 'Debit FC') {
        map[m].revenue += c.amount;
      }
      if (c.type === 'OUT') {
        map[m].expense += c.amount;
      }
    });

    hppList.forEach((h) => {
      const m = h.date.slice(0, 7);
      if (!map[m]) map[m] = { revenue: 0, expense: 0, orders: 0 };
      map[m].expense += h.totalCost;
    });

    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const currentRevenue = map[currentMonthKey]?.revenue || 0;
    const currentOrders = map[currentMonthKey]?.orders || 0;
    const currentExpense = map[currentMonthKey]?.expense || 0;

    const prevRevenue = map[prevMonthKey]?.revenue || 0;
    const prevOrders = map[prevMonthKey]?.orders || 0;

    const revenueGrowthPercent = prevRevenue > 0
      ? ((currentRevenue - prevRevenue) / prevRevenue) * 100
      : (currentRevenue > 0 ? 100 : 0);

    const sortedMonths = Object.keys(map).sort();

    return {
      map,
      sortedMonths,
      currentMonthKey,
      currentRevenue,
      currentOrders,
      currentExpense,
      prevMonthKey,
      prevRevenue,
      prevOrders,
      revenueGrowthPercent: parseFloat(revenueGrowthPercent.toFixed(1)),
    };
  }, [orders, cashflow, hppList]);

  // Target Progress Calculation
  const targetProgress = useMemo(() => {
    const revPercent = Math.min(100, Math.round((monthlyStats.currentRevenue / salesTarget.monthlyTargetRevenue) * 100));
    const ordersPercent = Math.min(100, Math.round((monthlyStats.currentOrders / salesTarget.monthlyTargetOrders) * 100));
    const remainingRevenue = Math.max(0, salesTarget.monthlyTargetRevenue - monthlyStats.currentRevenue);
    return {
      revPercent,
      ordersPercent,
      remainingRevenue,
    };
  }, [monthlyStats, salesTarget]);

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = {
      monthlyTargetRevenue: Number(targetRevInput) || 25000000,
      monthlyTargetOrders: Number(targetOrdersInput) || 100,
    };
    setSalesTarget(updated);
    saveSalesTarget(updated);
    setIsEditTargetOpen(false);
  };

  // KPI Calculations
  const metrics = useMemo(() => {
    // Total Pendapatan = Order Total + Kas Masuk FC
    const orderTotal = filteredOrders.reduce((sum, o) => sum + o.totalPrice, 0);
    const fcIncome = filteredCashflow
      .filter((c) => c.category === 'Cash FC' || c.category === 'Debit FC')
      .reduce((sum, c) => sum + c.amount, 0);

    const totalIncome = orderTotal + fcIncome;

    // Total Pengeluaran = Belanja HPP + Beban Operasional Kas Keluar
    const totalHPP = filteredHPP.reduce((sum, h) => sum + h.totalCost, 0);
    const operationalOut = filteredCashflow
      .filter((c) => c.type === 'OUT')
      .reduce((sum, c) => sum + c.amount, 0);

    const totalExpense = totalHPP + operationalOut;

    // Laba Bersih
    const netProfit = totalIncome - totalExpense;

    // Piutang
    const totalUnpaid = filteredOrders.reduce((sum, o) => sum + o.remainingBalance, 0);

    // Kas Terkumpul (Uang Tunai & Rekening)
    const collectedRevenue = filteredOrders.reduce((sum, o) => sum + o.downPayment, 0) + fcIncome;

    return {
      orderTotal,
      fcIncome,
      totalIncome,
      totalHPP,
      operationalOut,
      totalExpense,
      netProfit,
      totalOrders: filteredOrders.length,
      totalUnpaid,
      collectedRevenue,
    };
  }, [filteredOrders, filteredCashflow, filteredHPP]);

  // Setup & Render Interactive Charts
  useEffect(() => {
    if (!barChartRef.current) return;

    if (barChartInstance.current) {
      barChartInstance.current.destroy();
    }

    let labels: string[] = [];
    let incomeData: number[] = [];
    let expenseData: number[] = [];

    if (chartMode === 'daily') {
      const dateMap: { [date: string]: { income: number; expense: number } } = {};

      filteredOrders.forEach((o) => {
        if (!dateMap[o.date]) dateMap[o.date] = { income: 0, expense: 0 };
        dateMap[o.date].income += o.totalPrice;
      });

      filteredCashflow.forEach((c) => {
        if (!dateMap[c.date]) dateMap[c.date] = { income: 0, expense: 0 };
        if (c.category === 'Cash FC' || c.category === 'Debit FC') {
          dateMap[c.date].income += c.amount;
        }
        if (c.type === 'OUT') {
          dateMap[c.date].expense += c.amount;
        }
      });

      filteredHPP.forEach((h) => {
        if (!dateMap[h.date]) dateMap[h.date] = { income: 0, expense: 0 };
        dateMap[h.date].expense += h.totalCost;
      });

      const sortedDates = Object.keys(dateMap).sort();
      const displayDates = sortedDates.length > 0 ? sortedDates : ['2026-12-24', '2026-12-25'];
      labels = displayDates.map((d) => {
        const parts = d.split('-');
        return `${parts[2]}/${parts[1]}`;
      });
      incomeData = displayDates.map((d) => (dateMap[d] ? dateMap[d].income : 0));
      expenseData = displayDates.map((d) => (dateMap[d] ? dateMap[d].expense : 0));
    } else {
      // Monthly MoM Comparison Mode
      const displayMonths = monthlyStats.sortedMonths.length > 0 ? monthlyStats.sortedMonths : ['2026-11', '2026-12'];
      labels = displayMonths.map((m) => {
        const parts = m.split('-');
        const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        return `${monthNames[parseInt(parts[1])]} ${parts[0]}`;
      });
      incomeData = displayMonths.map((m) => monthlyStats.map[m]?.revenue || 0);
      expenseData = displayMonths.map((m) => monthlyStats.map[m]?.expense || 0);
    }

    const isDark = theme === 'dark';
    const textColor = isDark ? '#cbd5e1' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.16)' : '#f1f5f9';

    const ctx = barChartRef.current.getContext('2d');
    if (ctx) {
      barChartInstance.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: chartMode === 'daily' ? 'Pendapatan Harian (Rp)' : 'Omset Bulanan (Rp)',
              data: incomeData,
              backgroundColor: 'rgba(79, 70, 229, 0.85)',
              borderColor: isDark ? '#818cf8' : '#4338ca',
              borderWidth: 1,
              borderRadius: 6,
            },
            {
              label: chartMode === 'daily' ? 'Pengeluaran/HPP (Rp)' : 'Beban & HPP Bulanan (Rp)',
              data: expenseData,
              backgroundColor: 'rgba(239, 68, 68, 0.8)',
              borderColor: isDark ? '#f87171' : '#b91c1c',
              borderWidth: 1,
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: {
                color: textColor,
                boxWidth: 12,
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
              },
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const val = Number(context.raw) || 0;
                  return `${context.dataset.label}: ${formatRupiah(val)}`;
                },
              },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                color: textColor,
                callback: (val) => `${Number(val) / 1000}k`,
                font: { size: 10 },
              },
              grid: { color: gridColor },
            },
            x: {
              grid: { display: false },
              ticks: { color: textColor, font: { size: 10 } },
            },
          },
        },
      });
    }

    return () => {
      if (barChartInstance.current) {
        barChartInstance.current.destroy();
      }
    };
  }, [filteredOrders, filteredCashflow, filteredHPP, chartMode, monthlyStats, theme]);

  // Doughnut Chart for Income Breakdown
  useEffect(() => {
    if (!pieChartRef.current) return;

    if (pieChartInstance.current) {
      pieChartInstance.current.destroy();
    }

    const digitalRev = filteredOrders.reduce((sum, o) => sum + o.totalPrice, 0);
    const fcRev = filteredCashflow
      .filter((c) => c.category === 'Cash FC' || c.category === 'Debit FC')
      .reduce((sum, c) => sum + c.amount, 0);

    const isDark = theme === 'dark';
    const legendColor = isDark ? '#cbd5e1' : '#475569';

    const ctx = pieChartRef.current.getContext('2d');
    if (ctx) {
      pieChartInstance.current = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Digital Printing', 'Fotocopy & Jilid'],
          datasets: [
            {
              data: [digitalRev > 0 ? digitalRev : 1, fcRev > 0 ? fcRev : 0],
              backgroundColor: ['#4f46e5', '#10b981'],
              hoverOffset: 4,
              borderWidth: 2,
              borderColor: isDark ? '#1e293b' : '#ffffff',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: legendColor,
                boxWidth: 12,
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
              },
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const val = Number(context.raw) || 0;
                  return `${context.label}: ${formatRupiah(val)}`;
                },
              },
            },
          },
        },
      });
    }

    return () => {
      if (pieChartInstance.current) {
        pieChartInstance.current.destroy();
      }
    };
  }, [filteredOrders, filteredCashflow, theme]);

  return (
    <div className="space-y-6">
      {/* Top Period Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-600" />
          <span className="text-xs sm:text-sm font-bold text-slate-800">
            Filter Periode Pembukuan:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setPeriod('today')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === 'today'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Hari Ini
          </button>
          <button
            onClick={() => setPeriod('week')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === 'week'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            7 Hari Terakhir
          </button>
          <button
            onClick={() => setPeriod('month')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === 'month'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Bulan Ini
          </button>
          <button
            onClick={() => setPeriod('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Semua
          </button>

          {/* Custom Date Inputs */}
          <div className="flex items-center gap-1 text-xs">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPeriod('custom');
              }}
              className="px-2 py-1 border border-slate-300 rounded text-slate-700 text-xs"
            />
            <span className="text-slate-400">s/d</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPeriod('custom');
              }}
              className="px-2 py-1 border border-slate-300 rounded text-slate-700 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Target Penjualan Bulanan & MoM Growth Tracker */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-5 text-white shadow-md border border-indigo-900/40">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-indigo-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
              <Target className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Target Penjualan &amp; Omset Bulanan</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/30 text-indigo-300 border border-indigo-400/30">
                  {monthlyStats.currentMonthKey}
                </span>
              </div>
              <p className="text-xs text-indigo-200/80">
                Pencapaian omset bulan berjalan terhadap target yang ditetapkan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* MoM Growth Badge */}
            <div className="px-3.5 py-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10 flex items-center gap-2">
              <div className="text-right">
                <span className="text-[10px] text-slate-300 block">Pertumbuhan MoM</span>
                <span className={`text-xs font-black font-mono flex items-center justify-end gap-1 ${
                  monthlyStats.revenueGrowthPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {monthlyStats.revenueGrowthPercent >= 0 ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  {monthlyStats.revenueGrowthPercent > 0 ? '+' : ''}{monthlyStats.revenueGrowthPercent}%
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setTargetRevInput(salesTarget.monthlyTargetRevenue);
                setTargetOrdersInput(salesTarget.monthlyTargetOrders);
                setIsEditTargetOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors shadow-2xs"
              title="Sesuaikan Target Penjualan"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Atur Target</span>
            </button>
          </div>
        </div>

        {/* Progress Bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          {/* Revenue Target Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-medium">
                Pencapaian Omset: <strong className="text-white font-mono">{formatRupiah(monthlyStats.currentRevenue)}</strong>
              </span>
              <span className="font-mono font-black text-indigo-300">
                {targetProgress.revPercent}% dari {formatRupiah(salesTarget.monthlyTargetRevenue)}
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700/80 p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  targetProgress.revPercent >= 100
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    : 'bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400'
                }`}
                style={{ width: `${targetProgress.revPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {targetProgress.remainingRevenue > 0
                ? `Kekurangan omset: ${formatRupiah(targetProgress.remainingRevenue)} untuk mencapai target bulan ini.`
                : 'Selamat! Target omset bulan ini telah berhasil terlampaui.'}
            </p>
          </div>

          {/* Orders Target Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-medium">
                Pencapaian Volume Order: <strong className="text-white font-mono">{monthlyStats.currentOrders} Order</strong>
              </span>
              <span className="font-mono font-black text-cyan-300">
                {targetProgress.ordersPercent}% dari {salesTarget.monthlyTargetOrders} Order
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700/80 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 transition-all duration-500"
                style={{ width: `${targetProgress.ordersPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Omset bulan lalu ({monthlyStats.prevMonthKey}): <strong className="text-slate-200 font-mono">{formatRupiah(monthlyStats.prevRevenue)}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* 4 Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Pendapatan */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-indigo-600">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Pendapatan
            </span>
            <div className="p-2 bg-indigo-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-3 font-mono">
            {formatRupiah(metrics.totalIncome)}
          </p>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>Digital: {formatRupiah(metrics.orderTotal)}</span>
            <span className="text-emerald-600 font-medium">FC: {formatRupiah(metrics.fcIncome)}</span>
          </div>
        </div>

        {/* Total Pengeluaran / HPP */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-rose-600">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Pengeluaran / HPP
            </span>
            <div className="p-2 bg-rose-50 rounded-lg">
              <TrendingDown className="w-5 h-5 text-rose-600" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-700 mt-3 font-mono">
            {formatRupiah(metrics.totalExpense)}
          </p>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>HPP: {formatRupiah(metrics.totalHPP)}</span>
            <span>Kas Out: {formatRupiah(metrics.operationalOut)}</span>
          </div>
        </div>

        {/* Laba Bersih */}
        <div className={`p-5 rounded-xl border shadow-2xs hover:shadow-xs transition-shadow ${
          metrics.netProfit >= 0
            ? 'bg-gradient-to-br from-emerald-50 to-teal-50/40 border-emerald-200'
            : 'bg-gradient-to-br from-rose-50 to-orange-50/40 border-rose-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Laba Bersih Operasional
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              metrics.netProfit >= 0 ? 'bg-emerald-200/80 text-emerald-800' : 'bg-rose-200 text-rose-800'
            }`}>
              {metrics.totalIncome > 0
                ? `${Math.round((metrics.netProfit / metrics.totalIncome) * 100)}%`
                : '0%'}
            </span>
          </div>
          <p className={`text-2xl font-black mt-3 font-mono ${
            metrics.netProfit >= 0 ? 'text-emerald-800' : 'text-rose-800'
          }`}>
            {formatRupiah(metrics.netProfit)}
          </p>
          <div className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-emerald-100">
            Uang Masuk Terkumpul: <strong className="text-slate-800 font-mono">{formatRupiah(metrics.collectedRevenue)}</strong>
          </div>
        </div>

        {/* Total Order & Nilai Aset */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Order &amp; Aset Mesin
            </span>
            <div className="p-2 bg-blue-50 rounded-lg">
              <Server className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-3">
            <div>
              <p className="text-2xl font-black text-slate-900 font-mono">
                {metrics.totalOrders}
              </p>
              <p className="text-[10px] text-slate-400">Order Terproses</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-indigo-700 font-mono">
                {formatRupiah(totalAssetValue)}
              </p>
              <p className="text-[10px] text-slate-400">25 Unit Mesin Aset</p>
            </div>
          </div>
          <div className="text-[11px] text-rose-600 font-semibold mt-2 pt-2 border-t border-slate-100 flex justify-between">
            <span>Sisa Piutang:</span>
            <span className="font-mono">{formatRupiah(metrics.totalUnpaid)}</span>
          </div>
        </div>
      </div>

      {/* Interactive Charts Section (Chart.js) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart: Tren Pendapatan vs Pengeluaran */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">
                Grafik Arus Keuangan: Pendapatan vs Pengeluaran
              </h3>
              <p className="text-xs text-slate-400">
                {chartMode === 'daily'
                  ? 'Visualisasi harian dalam rentang filter tanggal'
                  : 'Perbandingan pertumbuhan omset dan beban bulanan (MoM)'}
              </p>
            </div>

            {/* Toggle Chart Mode: Daily vs Monthly MoM */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setChartMode('daily')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  chartMode === 'daily'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Harian Berjalan
              </button>
              <button
                onClick={() => setChartMode('monthly')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  chartMode === 'monthly'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pertumbuhan Bulanan (MoM)
              </button>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full relative">
            <canvas ref={barChartRef} />
          </div>
        </div>

        {/* Doughnut Chart: Komposisi Sumber Pendapatan */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">
              Komposisi Pendapatan
            </h3>
            <p className="text-xs text-slate-400">
              Digital Printing vs Fotocopy
            </p>
          </div>

          <div className="h-52 w-full my-auto relative">
            <canvas ref={pieChartRef} />
          </div>

          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
            <div className="text-center p-2 rounded bg-indigo-50/60">
              <span className="text-[10px] text-slate-500 block">Digital</span>
              <span className="font-bold text-indigo-700 font-mono text-xs">
                {formatRupiah(metrics.orderTotal)}
              </span>
            </div>
            <div className="text-center p-2 rounded bg-emerald-50/60">
              <span className="text-[10px] text-slate-500 block">Fotocopy</span>
              <span className="font-bold text-emerald-700 font-mono text-xs">
                {formatRupiah(metrics.fcIncome)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action & Recent Orders Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders (2 Columns) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Printer className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-slate-800 text-sm">
                Transaksi Order Digital Terbaru
              </h3>
            </div>
            <button
              onClick={() => onNavigate('orders')}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
            >
              Lihat Semua Order (18 Kolom)
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-100/60 text-slate-500 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-3">No. Nota</th>
                  <th className="py-2.5 px-3">Pelanggan</th>
                  <th className="py-2.5 px-3">Produk</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-center">Nota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-indigo-700 whitespace-nowrap">
                      {order.invoiceNumber}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">
                      {order.customerName}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-[140px] truncate" title={order.jobType}>
                      {order.jobType}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(order.totalPrice)}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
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
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => onOpenReceipt(order)}
                        className="px-2 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded text-[10px] font-semibold"
                        title="Cetak Nota"
                      >
                        Cetak
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Nav & Shortcuts */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">
              Navigasi Cepat Danish Printcopy
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Pintasan cepat untuk modul pembukuan
            </p>
          </div>

          <div className="space-y-2">
            <button
              onClick={onOpenNewOrder}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-indigo-50 text-indigo-900 hover:bg-indigo-100 text-xs font-semibold transition-colors"
            >
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                <span>+ Buat Order Transaksi Baru</span>
              </div>
              <ChevronRight className="w-4 h-4 text-indigo-400" />
            </button>

            <button
              onClick={() => onNavigate('cashflow')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-50 text-slate-800 hover:bg-slate-100 text-xs font-semibold transition-colors"
            >
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-600" />
                <span>Buku Kas Harian (Digital &amp; FC)</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('hpp')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-50 text-slate-800 hover:bg-slate-100 text-xs font-semibold transition-colors"
            >
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-600" />
                <span>HPP Bahan (Tinta, Media &amp; Kertas)</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('assets')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-50 text-slate-800 hover:bg-slate-100 text-xs font-semibold transition-colors"
            >
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-purple-600" />
                <span>Aset 25 Mesin (Rp538.640.000)</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('profit_loss')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-50 text-slate-800 hover:bg-slate-100 text-xs font-semibold transition-colors"
            >
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <span>Laba Rugi &amp; 9 Beban Tetap</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Edit Target Penjualan Bulanan */}
      {isEditTargetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-800 text-base">
                  Atur Target Penjualan Bulanan
                </h3>
              </div>
              <button
                onClick={() => setIsEditTargetOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTarget} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Omset Bulanan (Rp)
                </label>
                <input
                  type="number"
                  step="500000"
                  min="1000000"
                  value={targetRevInput}
                  onChange={(e) => setTargetRevInput(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Format: {formatRupiah(targetRevInput)}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Jumlah Order Bulanan (Unit/Transaksi)
                </label>
                <input
                  type="number"
                  min="1"
                  value={targetOrdersInput}
                  onChange={(e) => setTargetOrdersInput(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Target volume order masuk per bulan
                </p>
              </div>

              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-900 text-[11px] leading-relaxed">
                Target ini akan digunakan sebagai tolok ukur progress bar pencapaian omset bulanan di Dashboard dan disimpan secara persisten di localStorage.
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditTargetOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-2xs"
                >
                  Simpan Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
