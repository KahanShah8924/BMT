import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DashboardHome from './pages/DashboardHome';
import ProtectedRoute from './components/ProtectedRoute';
import InvoiceList from './pages/invoices/InvoiceList';
import InvoiceCreate from './pages/invoices/InvoiceCreate';
import InvoiceView from './pages/invoices/InvoiceView';
import LedgerPage from './pages/ledger/LedgerPage';
import Landing from './pages/Landing';
import BusinessSelect from './pages/BusinessSelect';
import CreateBusiness from './pages/CreateBusiness';
import BusinessRoute from './components/BusinessRoute';
import Placeholder from './components/Placeholder';

// New Maint Accounting Modules
import PurchaseOrderList from './pages/purchase-orders/PurchaseOrderList';
import PurchaseOrderCreate from './pages/purchase-orders/PurchaseOrderCreate';
import PurchaseOrderDetails from './pages/purchase-orders/PurchaseOrderDetails';
import PurchaseBillList from './pages/purchase-bills/PurchaseBillList';
import PurchaseBillCreate from './pages/purchase-bills/PurchaseBillCreate';
import BankReceiptCreate from './pages/bank-transactions/BankReceiptCreate';
import BankPaymentCreate from './pages/bank-transactions/BankPaymentCreate';
import ExpenseList from './pages/expenses/ExpenseList';
import ExpenseCreate from './pages/expenses/ExpenseCreate';
import InventoryList from './pages/inventory/InventoryList';
import AddInventory from './pages/inventory/AddInventory';
import InventoryDetails from './pages/inventory/InventoryDetails';
import StockHistory from './pages/inventory/StockHistory';

const RootRedirect = () => {
  const token = localStorage.getItem('token');
  const activeBusiness = localStorage.getItem('activeBusiness');

  if (!token) return <Navigate to="/login" replace />;
  if (token && !activeBusiness) return <Navigate to="/business-select" replace />;
  if (token && activeBusiness) return <Navigate to="/dashboard" replace />;
  
  return null;
};

function App() {
  // Global bfcache detection to prevent back-button bypass
  React.useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted) {
        // Page was loaded from bfcache (back/forward cache)
        // Force a reload to re-run auth checks
        window.location.reload();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/landing" element={<Landing />} />
          <Route path="/business-select" element={<BusinessSelect />} />
          <Route path="/create-business" element={<CreateBusiness />} />
          
          <Route element={<BusinessRoute />}>
            <Route path="/dashboard" element={<Dashboard />}>
              <Route index element={<DashboardHome />} />
              <Route path="invoices" element={<InvoiceList />} />
              <Route path="invoices/new" element={<InvoiceCreate />} />
              <Route path="invoices/:id" element={<InvoiceView />} />
              <Route path="ledger" element={<LedgerPage />} />
              
              {/* New Scalable Business Core Modules */}
              <Route path="purchase-orders" element={<PurchaseOrderList />} />
              <Route path="purchase-orders/new" element={<PurchaseOrderCreate />} />
              <Route path="purchase-orders/:id" element={<PurchaseOrderDetails />} />
              <Route path="purchase-bills" element={<PurchaseBillList />} />
              <Route path="purchase-bills/new" element={<PurchaseBillCreate />} />
              <Route path="sales-invoices" element={<Navigate to="/dashboard/invoices" replace />} /> {/* Using existing invoicing */}
              <Route path="bank-receipts" element={<BankReceiptCreate />} />
              <Route path="bank-payments" element={<BankPaymentCreate />} />
              <Route path="expenses" element={<ExpenseList />} />
              <Route path="expenses/new" element={<ExpenseCreate />} />
              <Route path="inventory" element={<InventoryList />} />
              <Route path="inventory/new" element={<AddInventory />} />
              <Route path="inventory/:id" element={<InventoryDetails />} />
              <Route path="inventory/:id/edit" element={<AddInventory />} />
              <Route path="inventory/stock-history" element={<StockHistory />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Router>
  );
  
}

export default App;
