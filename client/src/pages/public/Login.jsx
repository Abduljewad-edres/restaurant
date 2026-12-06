import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role !== 'customer' ? '/dashboard' : from);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-gray-950 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-72 h-72 bg-amber-600/20 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-800/10 rounded-full -translate-x-1/2 translate-y-1/2 blur-3xl" />
        </div>

        <Link to="/" className="relative flex items-center gap-2.5">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center">
            <span className="text-white font-black text-lg">R</span>
          </div>
          <span className="font-black text-white text-xl">
            Restaurant<span className="text-amber-500">Pro</span>
          </span>
        </Link>

        <div className="relative">
          <h2 className="text-4xl font-black text-white leading-tight mb-5">
            Welcome back<br />to our table
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            Sign in to manage orders, reservations, and explore our delicious menu.
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: '🍽️', title: 'Order Online',   desc: 'From anywhere, anytime' },
              { icon: '📅', title: 'Reservations',   desc: 'Book your perfect table' },
              { icon: '📦', title: 'Track Orders',   desc: 'Real-time updates' },
              { icon: '⭐', title: 'Leave Reviews',  desc: 'Share your experience' },
            ].map((f) => (
              <div key={f.title} className="bg-white/5 border border-white/10 rounded-xl p-4">
                <span className="text-2xl block mb-2">{f.icon}</span>
                <p className="text-sm font-bold text-white">{f.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-gray-700">© {new Date().getFullYear()} RestaurantPro</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="lg:hidden mb-10 text-center">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-lg">R</span>
              </div>
              <span className="font-black text-gray-900 text-xl">
                Restaurant<span className="text-amber-600">Pro</span>
              </span>
            </Link>
          </div>

          <h1 className="text-3xl font-black text-gray-900 mb-1">Sign In</h1>
          <p className="text-gray-500 mb-8">Enter your credentials to continue</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
              <span className="flex-shrink-0 w-5 h-5 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-bold text-xs">!</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="email" required
                  value={form.email}
                  placeholder="you@example.com"
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full pl-11 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors placeholder-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type={showPw ? 'text' : 'password'} required
                  value={form.password}
                  placeholder="••••••••"
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full pl-11 pr-12 py-3.5 border-2 border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors placeholder-gray-400"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-black py-4 rounded-xl transition-colors shadow-sm"
            >
              {loading
                ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><span>Sign In</span><ArrowRight size={17} /></>
              }
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-amber-600 font-bold hover:text-amber-700 transition-colors">
              Create Account
            </Link>
          </p>

          {/* Demo hint */}
          <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-xs font-bold text-amber-800 mb-1">🔑 Demo credentials</p>
            <p className="text-xs text-amber-700 font-mono">admin@restaurant.com / admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
