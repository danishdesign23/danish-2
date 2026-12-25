import React from 'react';
import { 
  Database, 
  Menu, 
  Phone, 
  CreditCard,
  MapPin,
  Info,
  Sun,
  Moon,
  LogOut
} from 'lucide-react';
import { BusinessInfo, UIPreferences } from '../types';

interface HeaderProps {
  businessInfo: BusinessInfo;
  onOpenBackup: () => void;
  onOpenInfo: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
  uiPrefs: UIPreferences;
  onUpdateUIPrefs: (prefs: UIPreferences) => void;
  adminUsername?: string;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  businessInfo,
  onOpenBackup,
  onOpenInfo,
  onToggleSidebar,
  sidebarOpen,
  uiPrefs,
  onUpdateUIPrefs,
  adminUsername,
  onLogout,
}) => {
  const isDark = uiPrefs.theme === 'dark';

  const handleToggleTheme = () => {
    onUpdateUIPrefs({
      ...uiPrefs,
      theme: isDark ? 'light' : 'dark',
    });
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Left: Mobile Toggle & Brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Buka Menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-3">
              <div className="keep-light w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white p-1 border border-slate-200/80 shadow-md shadow-slate-200/60 flex items-center justify-center overflow-hidden shrink-0">
                <img 
                  src="/assets/aistudio/logo_danish_printcopy_3e230949.png" 
                  alt="Logo Danish Printcopy" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900">
                    {businessInfo.name}
                  </h1>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                    Pro
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium hidden sm:block">
                  {businessInfo.subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Center Info Pill (Hidden on mobile) */}
          <div className="hidden xl:flex items-center gap-4 text-xs font-medium text-slate-600 bg-slate-100/80 px-4 py-2 rounded-xl border border-slate-200/60">
            <div className="flex items-center gap-1.5 text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              <span>Purwodadi, Purworejo</span>
            </div>
            <span className="w-1 h-1 bg-slate-300 rounded-full" />
            <div className="flex items-center gap-1.5 text-slate-700">
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              <span>{businessInfo.phone1}</span>
            </div>
            <span className="w-1 h-1 bg-slate-300 rounded-full" />
            <div className="flex items-center gap-1.5 text-slate-700">
              <CreditCard className="w-3.5 h-3.5 text-blue-600" />
              <span>BRI: {businessInfo.bankAccount}</span>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Direct Light / Dark Mode Toggle Button */}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
              aria-pressed={isDark}
              title={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors shadow-2xs cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-slate-600 text-amber-300 hover:bg-slate-700'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
              <span className="hidden sm:inline">
                {isDark ? 'Terang' : 'Gelap'}
              </span>
            </button>

            <button
              onClick={onOpenInfo}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors shadow-2xs"
              title="Informasi Usaha & Kontak"
            >
              <Info className="w-4 h-4 text-indigo-600" />
              <span className="hidden md:inline">Profil Usaha</span>
            </button>

            <button
              onClick={onOpenBackup}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-sm shadow-indigo-200 transition-colors cursor-pointer"
              title="Backup, Restore & Reset Data"
            >
              <Database className="w-4 h-4" />
              <span className="hidden sm:inline">Backup &amp; Reset</span>
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                aria-label="Keluar dari sesi admin"
                title={adminUsername ? `Keluar (${adminUsername})` : 'Keluar / Kunci Aplikasi'}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors shadow-2xs cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-rose-600" />
                <span className="hidden md:inline">Keluar</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
