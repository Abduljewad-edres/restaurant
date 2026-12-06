import { useState, useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, ChefHat, UtensilsCrossed,
  CalendarDays, Table2, Package, Users, CreditCard,
  TrendingUp, Settings, Bell, LogOut, Menu, Wallet, Star, Home,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { contactAPI } from '../../services/api';
import { useSocket } from '../../context/SocketContext';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard',              label: 'Dashboard',    icon: LayoutDashboard, roles: ['admin','manager'] },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/dashboard/orders',       label: 'Orders',       icon: ShoppingBag,     roles: ['admin','manager','cashier','waiter'] },
      { to: '/dashboard/kitchen',      label: 'Kitchen',      icon: ChefHat,         roles: ['admin','manager','chef'] },
      { to: '/dashboard/tables',       label: 'Tables',       icon: Table2,          roles: ['admin','manager','waiter'] },
      { to: '/dashboard/reservations', label: 'Reservations', icon: CalendarDays,    roles: ['admin','manager','waiter'] },
    ],
  },
  {
    label: 'Menu & Stock',
    items: [
      { to: '/dashboard/menu',         label: 'Menu',         icon: UtensilsCrossed, roles: ['admin','manager'] },
      { to: '/dashboard/inventory',    label: 'Inventory',    icon: Package,         roles: ['admin','manager','inventory_manager'] },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/dashboard/payments',     label: 'Payments',     icon: CreditCard,      roles: ['admin','manager','cashier'] },
      { to: '/dashboard/expenses',     label: 'Expenses',     icon: Wallet,          roles: ['admin','manager'] },
      { to: '/dashboard/reports',      label: 'Reports',      icon: TrendingUp,      roles: ['admin','manager'] },
    ],
  },
  {
    label: 'Team & More',
    items: [
      { to: '/dashboard/employees',    label: 'Employees',    icon: Users,           roles: ['admin','manager'] },
      { to: '/dashboard/reviews',      label: 'Reviews',      icon: Star,            roles: ['admin','manager'] },
      { to: '/dashboard/messages',     label: 'Messages',     icon: MessageSquare,   roles: ['admin','manager'] },
      { to: '/dashboard/settings',     label: 'Settings',     icon: Settings,        roles: ['admin'] },
    ],
  },
];

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const { socket } = useSocket();

  const handleLogout = async () => { await logout(); navigate('/login'); };

  // Fetch unread message count on mount
  useEffect(() => {
    if (!user || !['admin', 'manager'].includes(user.role)) return;
    contactAPI.getAll({ isRead: 'false', limit: 1 })
      .then((r) => setUnreadMessages(r.data.unreadCount || 0))
      .catch(() => {});
  }, [user]);

  // Listen for new messages via socket
  useEffect(() => {
    if (!socket) return;
    socket.on('newContactMessage', () => {
      setUnreadMessages((c) => c + 1);
    });
    return () => socket.off('newContactMessage');
  }, [socket]);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-white/5 flex-shrink-0">
        <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-amber-700 rounded-lg flex items-center justify-center flex-shrink-0">
          <span className="text-white font-black text-sm">R</span>
        </div>
        <span className="font-black text-white tracking-tight text-sm">
          Restaurant<span className="text-amber-500">Pro</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {navGroups.map((group) => {
          const visible = group.items.filter((i) => i.roles.includes(user?.role));
          if (!visible.length) return null;
          return (
            <div key={group.label}>
              <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1.5 px-3">
                {group.label}
              </p>
              {visible.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.to === '/dashboard'}
                  onClick={() => { setSidebarOpen(false); if (item.to === '/dashboard/messages') setUnreadMessages(0); }}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold mb-0.5 transition-all ${
                      isActive
                        ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isActive ? 'bg-white/20' : 'bg-white/5'
                      }`}>
                        <item.icon size={14} />
                      </div>
                      <span className="flex-1">{item.label}</span>
                      {item.to === '/dashboard/messages' && unreadMessages > 0 && (
                        <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                          {unreadMessages > 99 ? '99+' : unreadMessages}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 mb-3">
          <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-black">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white truncate">{user?.name}</p>
            <p className="text-[10px] text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all">
            <Home size={12} /> Website
          </Link>
          <button onClick={handleLogout}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-all">
            <LogOut size={12} /> Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-56 flex flex-col shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-100 h-16 px-4 sm:px-6 flex items-center justify-between flex-shrink-0">
          <button className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
            onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <NavLink to="/dashboard/notifications"
              className="relative p-2.5 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors">
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-amber-500 rounded-full" />
            </NavLink>
            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-gray-100">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-black">{user?.name?.[0]?.toUpperCase()}</span>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">{user?.name?.split(' ')[0]}</p>
                <p className="text-[10px] text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
