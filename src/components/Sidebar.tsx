import React from 'react';
import { 
  LayoutDashboard, 
  Printer, 
  Wallet, 
  Package, 
  Server, 
  TrendingUp, 
  X,
  CreditCard,
  Phone,
  HardDrive
} from 'lucide-react';
import { ModuleType, BusinessInfo } from '../types';

interface SidebarProps {
  currentModule: ModuleType;
  onSelectModule: (module: ModuleType) => void;
  isOpen: boolean;
  onClose: () => void;
  businessInfo: BusinessInfo;
  orderCount: number;
  assetCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentModule,
  onSelectModule,
  isOpen,
  onClose,
  businessInfo,
  orderCount,
  assetCount,
}) => {
  const navItems = [
    {
      id: 'dashboard' as ModuleType,
      label: 'Dashboard',
      description: 'Ringkasan & Grafik Keuangan',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'orders' as ModuleType,
      label: 'Order Digital',
      description: '18 Kolom Transaksi & Nota',
      icon: Printer,
      badge: orderCount > 0 ? `${orderCount} Order` : null,
      badgeColor: 'bg-indigo-100 text-indigo-700',
    },
    {
      id: 'cashflow' as ModuleType,
      label: 'Kas Harian',
      description: 'Cash/Debit Digital & FC',
      icon: Wallet,
      badge: null,
    },
    {
      id: 'hpp' as ModuleType,
      label: 'HPP Bahan & ATK',
      description: 'Belanja Tinta, Media & Kertas',
      icon: Package,
      badge: null,
    },
    {
      id: 'assets' as ModuleType,
      label: 'Aset Mesin',
      description: 'Daftar 25 Unit & Depresiasi',
      icon: Server,
      badge: `${assetCount} Unit`,
      badgeColor: 'bg-emerald-100 text-emerald-700',
    },
    {
      id: 'profit_loss' as ModuleType,
      label: 'Laba Rugi',
      description: 'Laporan 9 Pos Beban & Laba',
      icon: TrendingUp,
      badge: 'Lengkap',
      badgeColor: 'bg-amber-100 text-amber-800',
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-20 left-0 h-full lg:h-[calc(100vh-5rem)] w-72 bg-white/95 backdrop-blur-md border-r border-slate-200/80 z-50 lg:z-10 flex flex-col justify-between transition-transform duration-200 ease-in-out no-print ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 sm:p-5 overflow-y-auto custom-scrollbar flex-1">
          {/* Header on Mobile */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 lg:hidden">
            <div className="flex items-center gap-2.5">
              <div className="keep-light w-8 h-8 rounded-lg bg-white p-0.5 border border-slate-200 shadow-2xs flex items-center justify-center overflow-hidden shrink-0">
                <img 
                  src="/assets/aistudio/logo_danish_printcopy_3e230949.png" 
                  alt="Logo Danish Printcopy" 
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-bold text-slate-800 text-base">Menu Navigasi</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mb-3 px-2">
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Modul Utama Terintegrasi
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentModule === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectModule(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left text-sm font-medium transition-all group ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                      : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'
                      }`}
                    />
                    <div className="truncate">
                      <div className="font-semibold leading-tight">{item.label}</div>
                      <div
                        className={`text-[11px] truncate mt-0.5 ${
                          isActive ? 'text-indigo-100' : 'text-slate-400'
                        }`}
                      >
                        {item.description}
                      </div>
                    </div>
                  </div>

                  {item.badge && (
                    <span
                      className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : item.badgeColor || 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Card in Sidebar: Info Usaha & Rekening */}
        <div className="p-4 border-t border-slate-200/80 bg-slate-50/60">
          <div className="rounded-xl bg-white p-3 border border-slate-200 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Penyimpanan Data
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
                <HardDrive className="w-3 h-3" />
                localStorage Aktif
              </span>
            </div>

            <div className="text-xs text-slate-600 space-y-1 pt-1 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-slate-700 font-medium truncate">
                <CreditCard className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate">{businessInfo.bankName} - {businessInfo.bankAccount}</span>
              </div>
              <p className="text-[11px] text-slate-500 pl-5">a.n. {businessInfo.bankHolder}</p>
              
              <div className="flex items-center gap-1.5 text-slate-700 font-medium truncate pt-1">
                <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <a 
                  href={`https://wa.me/62${businessInfo.phone1.replace(/^0/, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline text-emerald-700 font-medium truncate"
                >
                  WA: {businessInfo.phone1}
                </a>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
