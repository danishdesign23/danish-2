/**
 * Danish Printcopy — Types & Data Structures
 */

export type ModuleType = 'dashboard' | 'orders' | 'cashflow' | 'hpp' | 'assets' | 'profit_loss' | 'settings';

export type PaymentMethod = 'Cash' | 'Transfer BRI' | 'QRIS' | 'Debit';
export type PaymentStatus = 'Lunas' | 'DP / Belum Lunas' | 'Belum Bayar';
export type ProductionStatus = 'Antrian' | 'Desain' | 'Proses Cetak' | 'Finishing' | 'Selesai' | 'Diambil';

// Order Digital (18 columns)
export interface OrderItem {
  id: string;
  date: string;               // 1. Tanggal
  invoiceNumber: string;      // 2. No. Nota
  customerName: string;       // 3. Nama Pelanggan
  customerPhone: string;      // 4. No. WA
  jobType: string;            // 5. Jenis Pekerjaan / Produk
  length: number;             // 6. Ukuran Panjang (m)
  width: number;              // 7. Ukuran Lebar (m)
  area: number;               // 8. Rumus otomatis m² (Panjang x Lebar)
  quantity: number;           // 9. Qty
  unitPrice: number;          // 10. Harga Satuan (per m² atau pcs)
  totalPrice: number;         // 11. Total Harga otomatis
  downPayment: number;        // 12. DP / Bayar
  remainingBalance: number;   // 13. Sisa Tagihan
  paymentMethod: PaymentMethod; // 14. Metode Bayar
  productionStatus: ProductionStatus; // 15. Status Produksi
  paymentStatus: PaymentStatus; // 16. Status Pembayaran
  notes: string;              // 17. Catatan (finishing, keling, dll)
  createdAt: string;
}

// Kas Harian
export type CashCategory = 
  | 'Cash Digital' 
  | 'Debit Digital' 
  | 'Cash FC' 
  | 'Debit FC' 
  | 'Pengeluaran (OUT)';

export type CashType = 'IN' | 'OUT';

export interface CashTransaction {
  id: string;
  date: string;
  category: CashCategory;
  type: CashType;
  description: string;
  amount: number;
  orderId?: string;           // Optional link to order
  invoiceNumber?: string;
  notes?: string;
  createdAt: string;
}

// HPP Bahan & ATK
export type HPPCategory = 'Tinta' | 'Media Cetak' | 'Kertas' | 'ATK & Finishing' | 'Lainnya';

export interface HPPItem {
  id: string;
  date: string;
  itemName: string;
  category: HPPCategory;
  supplier: string;
  quantity: number;
  unit: string;               // Roll, Rim, Botol, Box, Pcs, dll
  unitPrice: number;
  totalCost: number;
  invoiceNumber?: string;
  notes?: string;
  createdAt: string;
}

// Aset Mesin
export interface MachineAsset {
  id: string;
  code: string;
  name: string;
  category: string;
  quantity: number;
  purchaseDate: string;
  purchasePrice: number;      // Total nilai perolehan
  usefulLifeYears: number;    // Masa manfaat (misal 5 tahun)
  salvageValue: number;       // Nilai residu (default 0 atau 10%)
  condition: 'Sangat Baik' | 'Baik' | 'Perlu Servis' | 'Rusak Ringan';
  location: string;
  notes?: string;
}

// 9 Pos Beban Tetap (Fixed Costs)
export interface FixedCostItem {
  id: string;
  name: string;               // 1 dari 9 pos beban tetap
  monthlyBudget: number;      // Anggaran bulanan
  actualAmount: number;       // Realisasi periode
  notes?: string;
}

// Identitas Usaha
export interface BusinessInfo {
  name: string;
  subtitle: string;
  address: string;
  phone1: string;
  phone2: string;
  instagram: string;
  tiktok: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
}

// Full Application State for Backup/Restore
export interface AppDataBackup {
  version: string;
  exportedAt: string;
  businessInfo: BusinessInfo;
  orders: OrderItem[];
  cashflow: CashTransaction[];
  hpp: HPPItem[];
  assets: MachineAsset[];
  fixedCosts: FixedCostItem[];
}

// UI Preferences (Theme Terang/Gelap & Latar Belakang)
export interface UIPreferences {
  theme: 'light' | 'dark';
  bgEnabled: boolean;
  bgOpacity: number; // 0.1 to 0.9, default 0.5
  highContrast: boolean;
}

// Product Preset for Quick Order Input
export interface ProductPreset {
  id: string;
  name: string;
  category: string;
  defaultLength: number;
  defaultWidth: number;
  defaultUnitPrice: number;
  unitLabel: string;
  isAreaBased: boolean;
  defaultNotes: string;
}

// Monthly Target Setting
export interface SalesTargetConfig {
  monthlyTargetRevenue: number;
  monthlyTargetOrders: number;
}

// Local Admin Authentication Record (stored as salted PBKDF2 hash, never plaintext)
export interface AdminAuthRecord {
  username: string;
  saltHex: string;
  hashHex: string;
  iterations: number;
  createdAt: string;
  updatedAt: string;
}
