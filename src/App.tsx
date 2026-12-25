import React, { useState, useEffect } from 'react';
import { 
  ModuleType, 
  OrderItem, 
  CashTransaction, 
  HPPItem, 
  MachineAsset, 
  FixedCostItem, 
  BusinessInfo 
} from './types';
import { 
  initStorage, 
  getOrders, 
  saveOrders, 
  getCashflow, 
  saveCashflow, 
  getHPP, 
  saveHPP, 
  getAssets, 
  saveAssets, 
  getFixedCosts, 
  saveFixedCosts, 
  getBusinessInfo, 
  saveBusinessInfo,
  getUIPreferences,
  saveUIPreferences,
} from './services/storage';
import { UIPreferences } from './types';

// Components
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BackupModal } from './components/BackupModal';
import { ReceiptModal } from './components/ReceiptModal';
import { StoreInfoModal } from './components/StoreInfoModal';
import { AdminLoginView } from './components/AdminLoginView';
import { getAdminUsername } from './services/auth';

// Views
import { DashboardView } from './components/Dashboard/DashboardView';
import { OrdersView } from './components/Orders/OrdersView';
import { CashflowView } from './components/Cashflow/CashflowView';
import { HPPView } from './components/HPP/HPPView';
import { AssetsView } from './components/Assets/AssetsView';
import { ProfitLossView } from './components/ProfitLoss/ProfitLossView';

export default function App() {
  // State Initialization
  const [currentModule, setCurrentModule] = useState<ModuleType>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Admin session held in React memory only (locks automatically on refresh/close)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUsername, setAdminUsername] = useState<string>(() => getAdminUsername() || '');

  // Modals
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [storeInfoModalOpen, setStoreInfoModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<OrderItem | null>(null);

  // Core Data loaded from localStorage
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>(() => {
    initStorage();
    return getBusinessInfo();
  });

  const [orders, setOrders] = useState<OrderItem[]>(() => {
    initStorage();
    return getOrders();
  });

  const [cashflow, setCashflow] = useState<CashTransaction[]>(() => {
    initStorage();
    return getCashflow();
  });

  const [hppList, setHPPList] = useState<HPPItem[]>(() => {
    initStorage();
    return getHPP();
  });

  const [assets, setAssets] = useState<MachineAsset[]>(() => {
    initStorage();
    return getAssets();
  });

  const [fixedCosts, setFixedCosts] = useState<FixedCostItem[]>(() => {
    initStorage();
    return getFixedCosts();
  });

  const [uiPrefs, setUIPrefs] = useState<UIPreferences>(() => {
    return getUIPreferences();
  });

  const handleUpdateUIPrefs = (prefs: UIPreferences) => {
    setUIPrefs(prefs);
    saveUIPreferences(prefs);
  };

  const isDark = uiPrefs.theme === 'dark';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Reload all states from localStorage (e.g., after backup import or reset)
  const reloadAllFromStorage = () => {
    setBusinessInfo(getBusinessInfo());
    setOrders(getOrders());
    setCashflow(getCashflow());
    setHPPList(getHPP());
    setAssets(getAssets());
    setFixedCosts(getFixedCosts());
  };

  // ORDER ACTIONS
  const handleAddOrder = (newOrder: OrderItem, syncToCashflow: boolean) => {
    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    saveOrders(updatedOrders);

    // Auto-sync DP/payment to cashflow if requested
    if (syncToCashflow && newOrder.downPayment > 0) {
      const isCash = newOrder.paymentMethod === 'Cash';
      const cashEntry: CashTransaction = {
        id: `csh-${Date.now()}`,
        date: newOrder.date,
        category: isCash ? 'Cash Digital' : 'Debit Digital',
        type: 'IN',
        description: `Penerimaan ${newOrder.paymentStatus === 'Lunas' ? 'Pelunasan' : 'DP'} Order ${newOrder.invoiceNumber} (${newOrder.customerName})`,
        amount: newOrder.downPayment,
        orderId: newOrder.id,
        invoiceNumber: newOrder.invoiceNumber,
        notes: `Metode: ${newOrder.paymentMethod} - ${newOrder.jobType}`,
        createdAt: new Date().toISOString(),
      };
      const updatedCash = [cashEntry, ...cashflow];
      setCashflow(updatedCash);
      saveCashflow(updatedCash);
    }
  };

  const handleUpdateOrder = (updatedOrder: OrderItem) => {
    const updated = orders.map((o) => (o.id === updatedOrder.id ? updatedOrder : o));
    setOrders(updated);
    saveOrders(updated);
  };

  const handleDeleteOrder = (orderId: string) => {
    const updated = orders.filter((o) => o.id !== orderId);
    setOrders(updated);
    saveOrders(updated);
  };

  const handlePrintOrder = (order: OrderItem) => {
    setSelectedReceiptOrder(order);
    setReceiptModalOpen(true);
  };

  // CASHFLOW ACTIONS
  const handleAddCashTransaction = (trx: CashTransaction) => {
    const updated = [trx, ...cashflow];
    setCashflow(updated);
    saveCashflow(updated);
  };

  const handleDeleteCashTransaction = (trxId: string) => {
    const updated = cashflow.filter((c) => c.id !== trxId);
    setCashflow(updated);
    saveCashflow(updated);
  };

  // HPP ACTIONS
  const handleAddHPP = (item: HPPItem) => {
    const updated = [item, ...hppList];
    setHPPList(updated);
    saveHPP(updated);
  };

  const handleUpdateHPP = (item: HPPItem) => {
    const updated = hppList.map((h) => (h.id === item.id ? item : h));
    setHPPList(updated);
    saveHPP(updated);
  };

  const handleDeleteHPP = (id: string) => {
    const updated = hppList.filter((h) => h.id !== id);
    setHPPList(updated);
    saveHPP(updated);
  };

  // ASSET ACTIONS
  const handleAddAsset = (asset: MachineAsset) => {
    const updated = [...assets, asset];
    setAssets(updated);
    saveAssets(updated);
  };

  const handleUpdateAsset = (asset: MachineAsset) => {
    const updated = assets.map((a) => (a.id === asset.id ? asset : a));
    setAssets(updated);
    saveAssets(updated);
  };

  const handleDeleteAsset = (id: string) => {
    const updated = assets.filter((a) => a.id !== id);
    setAssets(updated);
    saveAssets(updated);
  };

  // FIXED COSTS ACTIONS
  const handleUpdateFixedCosts = (costs: FixedCostItem[]) => {
    setFixedCosts(costs);
    saveFixedCosts(costs);
  };

  // BUSINESS INFO ACTION
  const handleUpdateBusinessInfo = (info: BusinessInfo) => {
    setBusinessInfo(info);
    saveBusinessInfo(info);
  };

  const handleAuthenticated = (username: string) => {
    setAdminUsername(username);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setSidebarOpen(false);
    setBackupModalOpen(false);
    setStoreInfoModalOpen(false);
    setReceiptModalOpen(false);
  };

  if (!isAuthenticated) {
    return (
      <AdminLoginView
        businessInfo={businessInfo}
        uiPrefs={uiPrefs}
        onUpdateUIPrefs={handleUpdateUIPrefs}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div
      className={`min-h-screen relative flex flex-col text-slate-800 dark:text-slate-100 isolate transition-colors duration-200 ${
        uiPrefs.highContrast ? 'contrast-105 saturate-110' : ''
      }`}
    >
      {/* Dynamic Background Image with user-defined opacity and toggle */}
      {uiPrefs.bgEnabled && (
        <>
          <div
            className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat bg-fixed pointer-events-none no-print transition-opacity duration-300"
            style={{
              backgroundImage: "url('/assets/aistudio/astrobotdirector_4274003b_31553aae.jpg')",
              opacity: isDark ? Math.min(uiPrefs.bgOpacity, 0.35) : uiPrefs.bgOpacity,
            }}
          />
          <div
            className={`fixed inset-0 -z-10 pointer-events-none no-print transition-colors duration-300 ${
              isDark ? 'bg-slate-950/70' : 'bg-slate-900/5'
            }`}
          />
        </>
      )}

      {/* Fallback solid background when background is off */}
      {!uiPrefs.bgEnabled && (
        <div
          className={`fixed inset-0 -z-10 pointer-events-none no-print transition-colors duration-300 ${
            isDark ? 'bg-slate-950' : 'bg-slate-50'
          }`}
        />
      )}

      {/* Top Header */}
      <Header
        businessInfo={businessInfo}
        onOpenBackup={() => setBackupModalOpen(true)}
        onOpenInfo={() => setStoreInfoModalOpen(true)}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
        uiPrefs={uiPrefs}
        onUpdateUIPrefs={handleUpdateUIPrefs}
        adminUsername={adminUsername}
        onLogout={handleLogout}
      />

      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Responsive Sidebar */}
        <Sidebar
          currentModule={currentModule}
          onSelectModule={(mod) => setCurrentModule(mod)}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          businessInfo={businessInfo}
          orderCount={orders.length}
          assetCount={assets.length}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
          {currentModule === 'dashboard' && (
            <DashboardView
              orders={orders}
              cashflow={cashflow}
              hppList={hppList}
              assets={assets}
              fixedCosts={fixedCosts}
              onNavigate={(mod) => setCurrentModule(mod)}
              onOpenNewOrder={() => setCurrentModule('orders')}
              onOpenReceipt={handlePrintOrder}
              theme={uiPrefs.theme}
            />
          )}

          {currentModule === 'orders' && (
            <OrdersView
              orders={orders}
              onAddOrder={handleAddOrder}
              onUpdateOrder={handleUpdateOrder}
              onDeleteOrder={handleDeleteOrder}
              onPrintOrder={handlePrintOrder}
              businessInfo={businessInfo}
            />
          )}

          {currentModule === 'cashflow' && (
            <CashflowView
              cashflow={cashflow}
              orders={orders}
              onAddTransaction={handleAddCashTransaction}
              onDeleteTransaction={handleDeleteCashTransaction}
            />
          )}

          {currentModule === 'hpp' && (
            <HPPView
              hppList={hppList}
              onAddHPP={handleAddHPP}
              onUpdateHPP={handleUpdateHPP}
              onDeleteHPP={handleDeleteHPP}
            />
          )}

          {currentModule === 'assets' && (
            <AssetsView
              assets={assets}
              onAddAsset={handleAddAsset}
              onUpdateAsset={handleUpdateAsset}
              onDeleteAsset={handleDeleteAsset}
              onResetAssetsToDefault={reloadAllFromStorage}
            />
          )}

          {currentModule === 'profit_loss' && (
            <ProfitLossView
              orders={orders}
              cashflow={cashflow}
              hppList={hppList}
              assets={assets}
              fixedCosts={fixedCosts}
              onUpdateFixedCosts={handleUpdateFixedCosts}
              businessInfo={businessInfo}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      <BackupModal
        isOpen={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        businessInfo={businessInfo}
        onUpdateBusinessInfo={handleUpdateBusinessInfo}
        onDataResetOrImported={reloadAllFromStorage}
        adminUsername={adminUsername}
        onAdminUsernameChanged={(nextName) => setAdminUsername(nextName)}
      />

      <StoreInfoModal
        isOpen={storeInfoModalOpen}
        onClose={() => setStoreInfoModalOpen(false)}
        businessInfo={businessInfo}
        onOpenEdit={() => {
          setStoreInfoModalOpen(false);
          setBackupModalOpen(true);
        }}
      />

      <ReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        order={selectedReceiptOrder}
        businessInfo={businessInfo}
      />
    </div>
  );
}
