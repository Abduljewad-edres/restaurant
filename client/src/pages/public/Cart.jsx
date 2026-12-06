import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Eye } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, updateInstructions, clearCart, subtotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={36} className="text-gray-300" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-8">Add some delicious dishes from our menu.</p>
          <Link to="/menu"
            className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold px-7 py-4 rounded-xl transition-colors">
            Browse Menu <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-gray-900">Your Cart</h1>
            <p className="text-gray-500 mt-1">{cart.reduce((s, i) => s + i.quantity, 0)} items</p>
          </div>
          <button onClick={clearCart}
            className="text-sm text-red-500 hover:text-red-700 font-semibold hover:bg-red-50 px-4 py-2 rounded-xl transition-colors">
            Clear All
          </button>
        </div>

        {/* Track existing orders banner */}
        {user && (
          <Link to="/my-orders"
            className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 mb-6 hover:bg-amber-100 transition-colors group">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center">
                <Eye size={17} className="text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-amber-800">Have an existing order?</p>
                <p className="text-xs text-amber-600">Track your previous orders in real-time</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-amber-500 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div key={item._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className="flex gap-4">
                  <div className="w-20 h-20 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                    {item.image
                      ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-2xl">🍽️</div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-amber-600">{item.category?.name}</p>
                        <h3 className="font-bold text-gray-900 mt-0.5">{item.name}</h3>
                        <p className="text-sm font-bold text-amber-600 mt-0.5">{formatCurrency(item.price)}</p>
                      </div>
                      <button onClick={() => removeFromCart(item._id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors flex-shrink-0">
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-1 bg-gray-50 rounded-xl p-1 border border-gray-200">
                        <button onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          className="w-8 h-8 rounded-lg bg-white border border-gray-200 hover:border-amber-400 hover:text-amber-600 flex items-center justify-center transition-colors shadow-sm">
                          <Minus size={13} />
                        </button>
                        <span className="text-sm font-black text-gray-900 w-8 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          className="w-8 h-8 rounded-lg bg-white border border-gray-200 hover:border-amber-400 hover:text-amber-600 flex items-center justify-center transition-colors shadow-sm">
                          <Plus size={13} />
                        </button>
                      </div>
                      <span className="text-lg font-black text-gray-900">{formatCurrency(item.price * item.quantity)}</span>
                    </div>

                    <input
                      type="text" placeholder="Special instructions (optional)..."
                      value={item.specialInstructions}
                      onChange={(e) => updateInstructions(item._id, e.target.value)}
                      className="mt-3 w-full text-xs border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-300 transition-all bg-gray-50 placeholder-gray-400"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
              <div className="p-6 border-b border-gray-50">
                <h2 className="text-lg font-black text-gray-900">Order Summary</h2>
              </div>
              <div className="p-6">
                <div className="space-y-2 mb-4">
                  {cart.map((item) => (
                    <div key={item._id} className="flex justify-between text-sm">
                      <span className="text-gray-500 truncate mr-2">{item.name} ×{item.quantity}</span>
                      <span className="font-semibold text-gray-900 flex-shrink-0">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-dashed border-gray-200 pt-4 mb-5">
                  <div className="flex justify-between text-sm text-gray-500 mb-2">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mb-3">
                    <span>Tax &amp; charges</span>
                    <span>At checkout</span>
                  </div>
                  <div className="flex justify-between font-black text-gray-900">
                    <span>Estimated Total</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                </div>
                <button onClick={() => navigate('/checkout')}
                  className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-black py-4 rounded-xl transition-colors shadow-sm">
                  Checkout <ArrowRight size={18} />
                </button>
                <Link to="/menu"
                  className="block text-center text-sm font-semibold text-amber-600 hover:text-amber-700 transition-colors mt-4">
                  ← Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
