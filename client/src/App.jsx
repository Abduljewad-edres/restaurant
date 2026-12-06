import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SocketProvider } from './context/SocketContext';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import DashboardLayout from './components/layout/DashboardLayout';

// Public pages
import Home          from './pages/public/Home';
import Menu          from './pages/public/Menu';
import Cart          from './pages/public/Cart';
import Checkout      from './pages/public/Checkout';
import Reservation   from './pages/public/Reservation';
import Login         from './pages/public/Login';
import Register      from './pages/public/Register';
import Contact       from './pages/public/Contact';
import OrderTracking from './pages/public/OrderTracking';
import TrackOrder    from './pages/public/TrackOrder';
import MyOrders      from './pages/public/customer/MyOrders';
import MyReservations from './pages/public/customer/MyReservations';

// Dashboard pages
import Overview       from './pages/dashboard/Overview';
import Orders         from './pages/dashboard/Orders';
import Kitchen        from './pages/dashboard/Kitchen';
import MenuManagement from './pages/dashboard/MenuManagement';
import Tables         from './pages/dashboard/Tables';
import Reservations   from './pages/dashboard/Reservations';
import Inventory      from './pages/dashboard/Inventory';
import Employees      from './pages/dashboard/Employees';
import Payments       from './pages/dashboard/Payments';
import Expenses       from './pages/dashboard/Expenses';
import Reports        from './pages/dashboard/Reports';
import Reviews        from './pages/dashboard/Reviews';
import Settings       from './pages/dashboard/Settings';
import Notifications  from './pages/dashboard/Notifications';
import Messages       from './pages/dashboard/Messages';

// ─── Route Guards ──────────────────────────────────────────────

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-gray-200 border-t-amber-600 rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" state={{ from: window.location.pathname }} replace />;
  return children;
}

function StaffRoute({ children, roles = [] }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-gray-200 border-t-amber-600 rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'customer') return <Navigate to="/" replace />;
  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

// ─── Public layout wrapper ─────────────────────────────────────

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// ─── Dashboard wrapper with socket ─────────────────────────────

function DashboardWrapper() {
  return (
    <SocketProvider>
      <DashboardLayout>
        <Outlet />
      </DashboardLayout>
    </SocketProvider>
  );
}

// ─── App Routes ─────────────────────────────────────────────────

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ── Public website ── */}
        <Route element={<PublicLayout />}>
          <Route path="/"             element={<Home />} />
          <Route path="/menu"         element={<Menu />} />
          <Route path="/cart"         element={<Cart />} />
          <Route path="/contact"      element={<Contact />} />
          <Route path="/track-order"  element={<TrackOrder />} />
          <Route path="/login"        element={<Login />} />
          <Route path="/register"     element={<Register />} />
          <Route path="/checkout"     element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/reservations" element={<ProtectedRoute><Reservation /></ProtectedRoute>} />
          <Route path="/order-tracking/:id" element={<ProtectedRoute><OrderTracking /></ProtectedRoute>} />
          <Route path="/my-orders"    element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
          <Route path="/my-reservations" element={<ProtectedRoute><MyReservations /></ProtectedRoute>} />
        </Route>

        {/* ── Staff dashboard ── */}
        <Route path="/dashboard" element={<StaffRoute><DashboardWrapper /></StaffRoute>}>
          <Route index                element={<StaffRoute roles={['admin','manager']}><Overview /></StaffRoute>} />
          <Route path="orders"        element={<Orders />} />
          <Route path="kitchen"       element={<StaffRoute roles={['admin','manager','chef']}><Kitchen /></StaffRoute>} />
          <Route path="menu"          element={<StaffRoute roles={['admin','manager']}><MenuManagement /></StaffRoute>} />
          <Route path="tables"        element={<Tables />} />
          <Route path="reservations"  element={<Reservations />} />
          <Route path="inventory"     element={<StaffRoute roles={['admin','manager','inventory_manager']}><Inventory /></StaffRoute>} />
          <Route path="employees"     element={<StaffRoute roles={['admin','manager']}><Employees /></StaffRoute>} />
          <Route path="payments"      element={<StaffRoute roles={['admin','manager','cashier']}><Payments /></StaffRoute>} />
          <Route path="expenses"      element={<StaffRoute roles={['admin','manager']}><Expenses /></StaffRoute>} />
          <Route path="reports"       element={<StaffRoute roles={['admin','manager']}><Reports /></StaffRoute>} />
          <Route path="reviews"       element={<StaffRoute roles={['admin','manager']}><Reviews /></StaffRoute>} />
          <Route path="settings"      element={<StaffRoute roles={['admin']}><Settings /></StaffRoute>} />
          <Route path="messages"      element={<StaffRoute roles={['admin','manager']}><Messages /></StaffRoute>} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        {/* ── Catch-all ── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

// ─── Root App ───────────────────────────────────────────────────

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          gutter={8}
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            },
            success: {
              iconTheme: { primary: '#d97706', secondary: '#fff' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#fff' },
            },
          }}
        />
      </CartProvider>
    </AuthProvider>
  );
}
