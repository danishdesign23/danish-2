import React, { useState, useEffect } from 'react';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  Sun,
  Moon,
  LogIn,
  UserPlus,
  MapPin,
  Phone,
} from 'lucide-react';
import { BusinessInfo, UIPreferences } from '../types';
import {
  hasAdminAccount,
  getLockoutRemainingSeconds,
  setupAdminAccount,
  verifyAdminLogin,
} from '../services/auth';

interface AdminLoginViewProps {
  businessInfo: BusinessInfo;
  uiPrefs: UIPreferences;
  onUpdateUIPrefs: (prefs: UIPreferences) => void;
  onAuthenticated: (username: string) => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  businessInfo,
  uiPrefs,
  onUpdateUIPrefs,
  onAuthenticated,
}) => {
  const [isSetupMode, setIsSetupMode] = useState<boolean>(() => !hasAdminAccount());
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(() => getLockoutRemainingSeconds());

  const isDark = uiPrefs.theme === 'dark';

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      const next = getLockoutRemainingSeconds();
      setLockoutSeconds(next);
      if (next <= 0) {
        setErrorMsg('');
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  const handleToggleTheme = () => {
    onUpdateUIPrefs({
      ...uiPrefs,
      theme: isDark ? 'light' : 'dark',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (isSetupMode) {
      if (password !== confirmPassword) {
        setErrorMsg('Konfirmasi password tidak cocok.');
        return;
      }
      setIsSubmitting(true);
      try {
        const result = await setupAdminAccount(username, password);
        if (result.success && result.username) {
          onAuthenticated(result.username);
        } else {
          setErrorMsg(result.message);
          if (hasAdminAccount()) {
            setIsSetupMode(false);
          }
        }
      } catch {
        setErrorMsg('Terjadi kesalahan saat menyimpan akun admin.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await verifyAdminLogin(username, password);
      if (result.success && result.username) {
        onAuthenticated(result.username);
      } else {
        setErrorMsg(result.message);
        if (result.lockoutSeconds) {
          setLockoutSeconds(result.lockoutSeconds);
        }
      }
    } catch {
      setErrorMsg('Terjadi kesalahan saat memverifikasi login.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`min-h-screen relative flex flex-col justify-center items-center p-4 sm:p-6 isolate transition-colors duration-200 ${
        uiPrefs.highContrast ? 'contrast-105 saturate-110' : ''
      }`}
    >
      {/* Background Image matching main app */}
      {uiPrefs.bgEnabled && (
        <>
          <div
            className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat bg-fixed pointer-events-none transition-opacity duration-300"
            style={{
              backgroundImage: "url('/assets/aistudio/astrobotdirector_4274003b_31553aae.jpg')",
              opacity: isDark ? Math.min(uiPrefs.bgOpacity, 0.35) : uiPrefs.bgOpacity,
            }}
          />
          <div
            className={`fixed inset-0 -z-10 pointer-events-none transition-colors duration-300 ${
              isDark ? 'bg-slate-950/70' : 'bg-slate-900/10'
            }`}
          />
        </>
      )}
      {!uiPrefs.bgEnabled && (
        <div
          className={`fixed inset-0 -z-10 pointer-events-none transition-colors duration-300 ${
            isDark ? 'bg-slate-950' : 'bg-slate-50'
          }`}
        />
      )}

      {/* Top-right Theme Toggle */}
      <button
        type="button"
        onClick={handleToggleTheme}
        aria-label={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
        aria-pressed={isDark}
        title={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
        className={`fixed top-4 right-4 z-20 inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors shadow-sm backdrop-blur-md cursor-pointer ${
          isDark
            ? 'bg-slate-900/85 border-slate-700 text-amber-300 hover:bg-slate-800'
            : 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white'
        }`}
      >
        {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        <span className="hidden sm:inline">{isDark ? 'Terang' : 'Gelap'}</span>
      </button>

      {/* Main Login Card */}
      <div className="w-full max-w-md bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden">
        {/* Brand Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-7 text-white text-center relative">
          <div className="keep-light w-16 h-16 mx-auto rounded-2xl bg-white p-1.5 shadow-lg border border-white/20 flex items-center justify-center overflow-hidden mb-3.5">
            <img
              src="/assets/aistudio/logo_danish_printcopy_3e230949.png"
              alt="Logo Danish Printcopy"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">{businessInfo.name}</h1>
          <p className="text-xs text-indigo-200/90 mt-1">{businessInfo.subtitle}</p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-7">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-200/70 text-indigo-600 shrink-0">
              {isSetupMode ? <UserPlus className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isSetupMode ? 'Buat Akun Admin' : 'Login Admin'}
              </h2>
              <p className="text-xs text-slate-500">
                {isSetupMode
                  ? 'Atur username & password pertama untuk mengunci pembukuan'
                  : 'Masukkan kredensial admin untuk membuka pembukuan'}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Username Admin
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={isSetupMode ? 'Minimal 3 karakter (mis. owner)' : 'Masukkan username admin'}
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  required
                  minLength={isSetupMode ? 3 : 1}
                  disabled={isSubmitting || lockoutSeconds > 0}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSetupMode ? 'Minimal 6 karakter' : 'Masukkan password'}
                  className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  required
                  minLength={isSetupMode ? 6 : 1}
                  disabled={isSubmitting || lockoutSeconds > 0}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isSetupMode && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Ulangi Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ketik ulang password"
                    className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    required
                    minLength={6}
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || lockoutSeconds > 0}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl shadow-md shadow-indigo-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSetupMode ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{isSubmitting ? 'Menyimpan...' : 'Simpan & Masuk Dashboard'}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>
                    {lockoutSeconds > 0
                      ? `Tunggu ${lockoutSeconds} detik`
                      : isSubmitting
                      ? 'Memverifikasi...'
                      : 'Masuk sebagai Admin'}
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Local Storage Protection Note */}
          <div className="mt-5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Password disimpan terenkripsi (hash acak) secara lokal di browser ini dan sesi login akan otomatis terkunci saat halaman ditutup atau di-refresh.
            </span>
          </div>

          {/* Store Footer Info */}
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-1 text-[11px] text-slate-500 text-center">
            <div className="flex items-center justify-center gap-1.5">
              <MapPin className="w-3 h-3 text-indigo-500 shrink-0" />
              <span className="truncate">{businessInfo.address}</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <Phone className="w-3 h-3 text-emerald-500 shrink-0" />
              <span>{businessInfo.phone1}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
