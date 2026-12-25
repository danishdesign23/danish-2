import React, { useState } from 'react';
import { 
  Building2, 
  Database, 
  Menu, 
  Phone, 
  CreditCard,
  MapPin,
  Info,
  SlidersHorizontal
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
}

export const Header: React.FC<HeaderProps> = ({
  businessInfo,
  onOpenBackup,
  onOpenInfo,
  onToggleSidebar,
  sidebarOpen,
  uiPrefs,
  onUpdateUIPrefs,
}) => {
  const [showThemeMenu, setShowThemeMenu] = useState(false);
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
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white p-1 border border-slate-200/80 shadow-md shadow-slate-200/60 flex items-center justify-center overflow-hidden shrink-0">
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
            {/* Theme & Background Toggle Popover */}
            <div className="relative">
              <button
                onClick={() => setShowThemeMenu(!showThemeMenu)}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold rounded-lg border transition-all shadow-2xs ${
                  uiPrefs.bgEnabled
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                }`}
                title="Pengaturan Latar Belakang &amp; Kontras"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Tema &amp; Latar</span>
                {uiPrefs.bgEnabled && (
                  <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse hidden sm:inline-block" />
                )}
              </button>

              {/* Popover Menu */}
              {showThemeMenu && (
                <>
                  <div
                    onClick={() => setShowThemeMenu(false)}
                    className="fixed inset-0 z-40"
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-4 z-50 space-y-3.5 text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-bold text-slate-800">
                      <span>Pengaturan Tampilan</span>
                      <button
                        onClick={() => setShowThemeMenu(false)}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Toggle Latar Belakang */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-slate-800 block">Latar Belakang Gambar</span>
                        <span className="text-[10px] text-slate-400">Tampilkan foto Astro Bot</span>
                      </div>
                      <button
                        onClick={() =>
                          onUpdateUIPrefs({
                            ...uiPrefs,
                            bgEnabled: !uiPrefs.bgEnabled,
                          })
                        }
                        className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${
                          uiPrefs.bgEnabled ? 'bg-indigo-600' : 'bg-slate-300'
                        }`}
                      >
                        <div
                          className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                            uiPrefs.bgEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Opasitas Latar Belakang */}
                    {uiPrefs.bgEnabled && (
                      <div className="space-y-1.5 pt-1 border-t border-slate-100">
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-600">Transparansi Latar:</span>
                          <span className="font-bold text-indigo-600 font-mono">
                            {Math.round(uiPrefs.bgOpacity * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="0.8"
                          step="0.05"
                          value={uiPrefs.bgOpacity}
                          onChange={(e) =>
                            onUpdateUIPrefs({
                              ...uiPrefs,
                              bgOpacity: parseFloat(e.target.value),
                            })
                          }
                          className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                        />
                        <div className="flex justify-between text-[9px] text-slate-400">
                          <button
                            onClick={() => onUpdateUIPrefs({ ...uiPrefs, bgOpacity: 0.25 })}
                            className="hover:text-indigo-600 underline"
                          >
                            25% Halus
                          </button>
                          <button
                            onClick={() => onUpdateUIPrefs({ ...uiPrefs, bgOpacity: 0.5 })}
                            className="hover:text-indigo-600 underline"
                          >
                            50% Standar
                          </button>
                          <button
                            onClick={() => onUpdateUIPrefs({ ...uiPrefs, bgOpacity: 0.75 })}
                            className="hover:text-indigo-600 underline"
                          >
                            75% Jelas
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Toggle Kontras Tinggi */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <div>
                        <span className="font-semibold text-slate-800 block">Mode Kontras Tinggi</span>
                        <span className="text-[10px] text-slate-400">Garis batas &amp; bayangan pekat</span>
                      </div>
                      <button
                        onClick={() =>
                          onUpdateUIPrefs({
                            ...uiPrefs,
                            highContrast: !uiPrefs.highContrast,
                          })
                        }
                        className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${
                          uiPrefs.highContrast ? 'bg-indigo-600' : 'bg-slate-300'
                        }`}
                      >
                        <div
                          className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                            uiPrefs.highContrast ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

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
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-sm shadow-indigo-200 transition-colors"
              title="Backup, Restore & Reset Data"
            >
              <Database className="w-4 h-4" />
              <span className="hidden sm:inline">Backup &amp; Reset</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
