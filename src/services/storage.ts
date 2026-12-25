import {
  AppDataBackup,
  BusinessInfo,
  FixedCostItem,
  HPPItem,
  MachineAsset,
  OrderItem,
  CashTransaction,
} from '../types';
import {
  DEFAULT_ASSETS,
  DEFAULT_BUSINESS_INFO,
  DEFAULT_CASHFLOW,
  DEFAULT_FIXED_COSTS,
  DEFAULT_HPP,
  DEFAULT_ORDERS,
} from '../data/defaultData';

const KEYS = {
  ORDERS: 'dp_orders',
  CASHFLOW: 'dp_cashflow',
  HPP: 'dp_hpp',
  ASSETS: 'dp_assets',
  FIXED_COSTS: 'dp_fixed_costs',
  BUSINESS_INFO: 'dp_business_info',
  INITIALIZED: 'dp_initialized_v1',
};

// Format Rupiah
export function formatRupiah(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return 'Rp 0';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format number without Rp prefix
export function formatNumber(val: number): string {
  if (isNaN(val) || val === null || val === undefined) return '0';
  return new Intl.NumberFormat('id-ID').format(val);
}

// Initializer: check if localStorage has data; if not, seed with defaults
export function initStorage(): void {
  try {
    const isInitialized = localStorage.getItem(KEYS.INITIALIZED);
    if (!isInitialized) {
      localStorage.setItem(KEYS.BUSINESS_INFO, JSON.stringify(DEFAULT_BUSINESS_INFO));
      localStorage.setItem(KEYS.ASSETS, JSON.stringify(DEFAULT_ASSETS));
      localStorage.setItem(KEYS.FIXED_COSTS, JSON.stringify(DEFAULT_FIXED_COSTS));
      localStorage.setItem(KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
      localStorage.setItem(KEYS.CASHFLOW, JSON.stringify(DEFAULT_CASHFLOW));
      localStorage.setItem(KEYS.HPP, JSON.stringify(DEFAULT_HPP));
      localStorage.setItem(KEYS.INITIALIZED, 'true');
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
}

// Safe getter with fallback
function getItem<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item) as T;
  } catch (e) {
    console.error(`Error reading ${key} from localStorage:`, e);
    return fallback;
  }
}

// Safe setter
function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key} to localStorage:`, e);
  }
}

// Business Info
export function getBusinessInfo(): BusinessInfo {
  return getItem<BusinessInfo>(KEYS.BUSINESS_INFO, DEFAULT_BUSINESS_INFO);
}
export function saveBusinessInfo(info: BusinessInfo): void {
  setItem(KEYS.BUSINESS_INFO, info);
}

// Orders
export function getOrders(): OrderItem[] {
  return getItem<OrderItem[]>(KEYS.ORDERS, DEFAULT_ORDERS);
}
export function saveOrders(orders: OrderItem[]): void {
  setItem(KEYS.ORDERS, orders);
}

// Cashflow
export function getCashflow(): CashTransaction[] {
  return getItem<CashTransaction[]>(KEYS.CASHFLOW, DEFAULT_CASHFLOW);
}
export function saveCashflow(cashflow: CashTransaction[]): void {
  setItem(KEYS.CASHFLOW, cashflow);
}

// HPP
export function getHPP(): HPPItem[] {
  return getItem<HPPItem[]>(KEYS.HPP, DEFAULT_HPP);
}
export function saveHPP(hpp: HPPItem[]): void {
  setItem(KEYS.HPP, hpp);
}

// Assets
export function getAssets(): MachineAsset[] {
  return getItem<MachineAsset[]>(KEYS.ASSETS, DEFAULT_ASSETS);
}
export function saveAssets(assets: MachineAsset[]): void {
  setItem(KEYS.ASSETS, assets);
}

// Fixed Costs
export function getFixedCosts(): FixedCostItem[] {
  return getItem<FixedCostItem[]>(KEYS.FIXED_COSTS, DEFAULT_FIXED_COSTS);
}
export function saveFixedCosts(fixedCosts: FixedCostItem[]): void {
  setItem(KEYS.FIXED_COSTS, fixedCosts);
}

// Export backup to JSON file download
export function exportBackupData(): void {
  const data: AppDataBackup = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    businessInfo: getBusinessInfo(),
    orders: getOrders(),
    cashflow: getCashflow(),
    hpp: getHPP(),
    assets: getAssets(),
    fixedCosts: getFixedCosts(),
  };

  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
  const downloadAnchor = document.createElement('a');
  const timestamp = new Date().toISOString().slice(0, 10);
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', `danish_printcopy_backup_${timestamp}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// Import backup from JSON
export function importBackupData(jsonString: string): { success: boolean; message: string } {
  try {
    const data = JSON.parse(jsonString) as Partial<AppDataBackup>;
    
    if (data.businessInfo) saveBusinessInfo(data.businessInfo);
    if (Array.isArray(data.orders)) saveOrders(data.orders);
    if (Array.isArray(data.cashflow)) saveCashflow(data.cashflow);
    if (Array.isArray(data.hpp)) saveHPP(data.hpp);
    if (Array.isArray(data.assets)) saveAssets(data.assets);
    if (Array.isArray(data.fixedCosts)) saveFixedCosts(data.fixedCosts);

    return {
      success: true,
      message: 'Data backup berhasil dipulihkan secara lengkap!',
    };
  } catch (error) {
    return {
      success: false,
      message: 'Format file JSON tidak valid atau rusak.',
    };
  }
}

// Reset to default
export function resetToDefault(): void {
  localStorage.setItem(KEYS.BUSINESS_INFO, JSON.stringify(DEFAULT_BUSINESS_INFO));
  localStorage.setItem(KEYS.ASSETS, JSON.stringify(DEFAULT_ASSETS));
  localStorage.setItem(KEYS.FIXED_COSTS, JSON.stringify(DEFAULT_FIXED_COSTS));
  localStorage.setItem(KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
  localStorage.setItem(KEYS.CASHFLOW, JSON.stringify(DEFAULT_CASHFLOW));
  localStorage.setItem(KEYS.HPP, JSON.stringify(DEFAULT_HPP));
  localStorage.setItem(KEYS.INITIALIZED, 'true');
}

// UI Preferences (Tema Terang/Gelap & Latar Belakang)
const UI_PREFS_KEY = 'dp_ui_preferences';
export const DEFAULT_UI_PREFS = {
  theme: 'light' as 'light' | 'dark',
  bgEnabled: true,
  bgOpacity: 0.5,
  highContrast: false,
};

export function getUIPreferences() {
  const saved = getItem(UI_PREFS_KEY, DEFAULT_UI_PREFS);
  return {
    ...DEFAULT_UI_PREFS,
    ...saved,
    theme: saved.theme === 'dark' ? ('dark' as const) : ('light' as const),
  };
}

export function saveUIPreferences(prefs: {
  theme: 'light' | 'dark';
  bgEnabled: boolean;
  bgOpacity: number;
  highContrast: boolean;
}) {
  setItem(UI_PREFS_KEY, prefs);
}

// Sales Target (Target Penjualan Bulanan)
const SALES_TARGET_KEY = 'dp_sales_target';
export const DEFAULT_SALES_TARGET = {
  monthlyTargetRevenue: 25000000, // Rp25 Juta / bulan
  monthlyTargetOrders: 100,
};

export function getSalesTarget() {
  return getItem(SALES_TARGET_KEY, DEFAULT_SALES_TARGET);
}

export function saveSalesTarget(target: { monthlyTargetRevenue: number; monthlyTargetOrders: number }) {
  setItem(SALES_TARGET_KEY, target);
}

// Preset Produk Populer Danish Printcopy
export const DANISH_PRODUCT_PRESETS = [
  {
    id: 'pr-01',
    name: 'Spanduk Flexi Standar 280g',
    category: 'Spanduk / Banner',
    defaultLength: 3,
    defaultWidth: 1,
    defaultUnitPrice: 20000,
    unitLabel: 'm²',
    isAreaBased: true,
    defaultNotes: 'Finishing keling mata ayam 4 pojok, potong pas tepi',
  },
  {
    id: 'pr-02',
    name: 'Spanduk Flexi Tebal 340g',
    category: 'Spanduk / Banner',
    defaultLength: 4,
    defaultWidth: 1,
    defaultUnitPrice: 25000,
    unitLabel: 'm²',
    isAreaBased: true,
    defaultNotes: 'Finishing lipat lem keliling + keling per 1 meter',
  },
  {
    id: 'pr-03',
    name: 'Spanduk Korchin 440g High-Res',
    category: 'Spanduk / Banner',
    defaultLength: 3,
    defaultWidth: 1,
    defaultUnitPrice: 35000,
    unitLabel: 'm²',
    isAreaBased: true,
    defaultNotes: 'Bahan tebal halus tahan cuaca outdoor lebih dari 1 tahun',
  },
  {
    id: 'pr-04',
    name: 'Stiker Vinyl Ritrama + Cetak Indoor',
    category: 'Stiker & Label',
    defaultLength: 1,
    defaultWidth: 1,
    defaultUnitPrice: 75000,
    unitLabel: 'm²',
    isAreaBased: true,
    defaultNotes: 'Resolusi foto tajam tahan air, potong pas lembaran',
  },
  {
    id: 'pr-05',
    name: 'Stiker Cromo Glossy Label Kemasan',
    category: 'Stiker & Label',
    defaultLength: 1,
    defaultWidth: 1,
    defaultUnitPrice: 55000,
    unitLabel: 'm²',
    isAreaBased: true,
    defaultNotes: 'Stiker kemasan makanan / produk UMKM botol / toples',
  },
  {
    id: 'pr-06',
    name: 'X-Banner 60x160cm Albatros + Kaki',
    category: 'Display & Standing',
    defaultLength: 1.6,
    defaultWidth: 0.6,
    defaultUnitPrice: 65000,
    unitLabel: 'set',
    isAreaBased: false,
    defaultNotes: 'Media albatros anti lengkung + laminasi doff + standing fiber',
  },
  {
    id: 'pr-07',
    name: 'Roll Up Banner 60x160cm Aluminium',
    category: 'Display & Standing',
    defaultLength: 1.6,
    defaultWidth: 0.6,
    defaultUnitPrice: 145000,
    unitLabel: 'set',
    isAreaBased: false,
    defaultNotes: 'Rangka roll up aluminium mewah kokoh + sarung tas hitam',
  },
  {
    id: 'pr-08',
    name: 'Kaos Sablon DTF Custom Cotton 30s',
    category: 'Textile & Kaos',
    defaultLength: 1,
    defaultWidth: 1,
    defaultUnitPrice: 55000,
    unitLabel: 'pcs',
    isAreaBased: false,
    defaultNotes: 'Sablon DTF full color presisi kaos combed 30s dingin',
  },
  {
    id: 'pr-09',
    name: 'Brosur A4 Full Color Art Paper 150g',
    category: 'Digital Press A3+',
    defaultLength: 1,
    defaultWidth: 1,
    defaultUnitPrice: 950,
    unitLabel: 'lbr',
    isAreaBased: false,
    defaultNotes: 'Cetak 2 sisi full color, lipat 3 (trifold) rapi',
  },
  {
    id: 'pr-10',
    name: 'Kartu Nama 2 Sisi Laminasi (1 Box)',
    category: 'Digital Press A3+',
    defaultLength: 1,
    defaultWidth: 1,
    defaultUnitPrice: 35000,
    unitLabel: 'box',
    isAreaBased: false,
    defaultNotes: 'Isi 100 lembar art carton 260g + laminasi doff/glossy + box mika',
  },
  {
    id: 'pr-11',
    name: 'Print Dokumen HVS Skripsi (per lembar)',
    category: 'Fotocopy & Print',
    defaultLength: 1,
    defaultWidth: 1,
    defaultUnitPrice: 500,
    unitLabel: 'lbr',
    isAreaBased: false,
    defaultNotes: 'Print hitam putih HVS PaperOne 70g A4/F4',
  },
  {
    id: 'pr-12',
    name: 'Jilid Hardcover Skripsi Tinta Emas',
    category: 'Penjilidan Dokumen',
    defaultLength: 1,
    defaultWidth: 1,
    defaultUnitPrice: 35000,
    unitLabel: 'buku',
    isAreaBased: false,
    defaultNotes: 'Cover tebal embos tulisan foil emas + pita pembatas',
  },
];
