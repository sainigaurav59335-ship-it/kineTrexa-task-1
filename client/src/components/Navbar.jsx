import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, LogOut, User, LayoutDashboard, ClipboardList, Menu, X } from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartItems, setIsCartOpen } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-primary-500 hover:text-primary-600 transition-colors">
              <ShoppingBag className="h-7 w-7 stroke-[2.5]" />
              <span className="text-xl font-bold tracking-tight text-gray-900">
                Bite<span className="text-primary-500">Dash</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-primary-500 font-medium transition-colors text-sm">
              Home
            </Link>

            {user && user.role === 'customer' && (
              <Link
                to="/my-orders"
                className="text-gray-600 hover:text-primary-500 font-medium transition-colors text-sm flex items-center gap-1.5"
              >
                <ClipboardList className="h-4 w-4" />
                My Orders
              </Link>
            )}

            {user && user.role === 'admin' && (
              <Link
                to="/admin"
                className="text-gray-600 hover:text-primary-500 font-medium transition-colors text-sm flex items-center gap-1.5"
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin Panel
              </Link>
            )}

            <div className="h-5 w-px bg-gray-200"></div>

            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-gray-700 text-sm font-medium flex items-center gap-1.5">
                  <User className="h-4 w-4 text-gray-400" />
                  {user.name}
                </span>

                {user.role === 'customer' && (
                  <button
                    onClick={() => setIsCartOpen(true)}
                    className="relative p-2 text-gray-600 hover:text-primary-500 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="h-6 w-6" />
                    {cartCount > 0 && (
                      <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-primary-500 rounded-full animate-bounce">
                        {cartCount}
                      </span>
                    )}
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-1.5 text-sm cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-primary-500 px-3 py-2 text-sm font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary py-1.5 px-4 text-sm">
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden gap-3">
            {user && user.role === 'customer' && (
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-gray-600 hover:text-primary-500 transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-primary-500 rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg focus:outline-none cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 py-3 px-4 flex flex-col gap-2 shadow-inner">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-gray-700 hover:text-primary-500 font-medium"
          >
            Home
          </Link>

          {user && user.role === 'customer' && (
            <Link
              to="/my-orders"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-gray-700 hover:text-primary-500 font-medium flex items-center gap-2"
            >
              <ClipboardList className="h-5 w-5" />
              My Orders
            </Link>
          )}

          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-gray-700 hover:text-primary-500 font-medium flex items-center gap-2"
            >
              <LayoutDashboard className="h-5 w-5" />
              Admin Panel
            </Link>
          )}

          <div className="h-px bg-gray-100 my-2"></div>

          {user ? (
            <div className="flex flex-col gap-2">
              <span className="text-gray-500 text-sm py-1">Logged in as {user.name}</span>
              <button
                onClick={handleLogout}
                className="w-full text-left py-2 text-red-500 font-medium flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 text-gray-700 font-medium border border-gray-200 rounded-lg"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 bg-primary-500 text-white font-medium rounded-lg"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
