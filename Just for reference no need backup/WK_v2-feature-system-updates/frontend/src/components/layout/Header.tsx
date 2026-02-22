import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Menu, X, User, LogOut, Crown, LayoutDashboard, Key } from 'lucide-react'
import { useAppSelector, useAppDispatch, useModuleLicense } from '../../hooks'
import { logoutAsync } from '../../store/slices/authSlice'

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)

  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const { user, isAuthenticated } = useAppSelector((state) => state.auth)
  const { cart } = useAppSelector((state) => state.cart)
  
  // Check if track order module is licensed
  const { isActive: isTrackOrderLicensed, isLoaded: isLicenseLoaded } = useModuleLicense('track_order')

  const cartItemCount = cart?.items?.reduce((total, item) => total + item.quantity, 0) || 0

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = async () => {
    await dispatch(logoutAsync())
    setIsProfileOpen(false)
    navigate('/')
  }

  // Dynamic nav links based on license status
  const navLinks = useMemo(() => {
    const links = [
      { name: 'Shop', path: '/products' },
      { name: 'About', path: '/about' },
      { name: 'Contact', path: '/contact' },
    ]
    
    // Only show Track Order if licensed
    if (isLicenseLoaded && isTrackOrderLicensed) {
      links.push({ name: 'Track Order', path: '/track-order' })
    }
    
    return links
  }, [isLicenseLoaded, isTrackOrderLicensed])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
        ? 'bg-stone-900/95 backdrop-blur-md shadow-lg py-3'
        : 'bg-stone-900/90 backdrop-blur-sm py-4'
        }`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform duration-300">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-xl text-white">
                WaferKings
              </span>
              <span className="text-[10px] text-amber-400 -mt-1 tracking-wider uppercase">
                Premium Quality
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="font-medium text-gray-200 hover:text-amber-400 transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* Auth */}
            {!isAuthenticated ? (
              <Link
                to="/login"
                className="hidden md:flex items-center gap-2 font-medium text-gray-200 hover:text-amber-400 transition-colors"
              >
                Sign In
              </Link>
            ) : (
              <div className="relative hidden md:block">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 font-medium text-gray-200 hover:text-amber-400 transition-colors"
                >
                  <User className="w-5 h-5" />
                  <span>{user?.name?.split(' ')[0] || 'Account'}</span>
                </button>

                {/* Profile Dropdown */}
                {isProfileOpen && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl py-2 border border-gray-100">
                    <div className="px-4 py-2 border-b border-gray-100 mb-2">
                      <p className="text-sm font-bold text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setIsProfileOpen(false)}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      My Profile
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setIsProfileOpen(false)}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      My Orders
                    </Link>
                    {user?.is_admin && (
                      <Link
                        to="/admin"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-primary-600 hover:bg-primary-50 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Admin Panel
                      </Link>
                    )}
                    {user?.role === 'it' && (
                      <Link
                        to="/it"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Key className="w-4 h-4" />
                        IT Panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Cart Button */}
            <Link
              to="/cart"
              className="relative p-2 rounded-full bg-stone-800 hover:bg-amber-600 transition-colors"
            >
              <ShoppingCart className="w-6 h-6 text-white" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-fadeInUp">
                  {cartItemCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-white" />
              ) : (
                <Menu className="w-6 h-6 text-white" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 border-t border-stone-700 pt-4">
            <div className="flex flex-col gap-4">
              {!isAuthenticated ? (
                <Link
                  to="/login"
                  className="font-medium text-gray-200 hover:text-amber-400 transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
              ) : (
                <>
                  <div className="font-medium text-white bg-stone-800 p-3 rounded-lg">
                    <p className="text-sm font-bold text-white">{user?.name}</p>
                    <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    className="font-medium text-gray-200 hover:text-amber-400 transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    My Profile
                  </Link>
                  {user?.is_admin && (
                    <Link
                      to="/admin"
                      className="font-medium text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-2"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Admin Panel
                    </Link>
                  )}
                  {user?.role === 'it' && (
                    <Link
                      to="/it"
                      className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-2"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Key className="w-4 h-4" />
                      IT Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout()
                      setIsMobileMenuOpen(false)
                    }}
                    className="text-left font-medium text-red-400 hover:text-red-300 transition-colors"
                  >
                    Sign Out
                  </button>
                </>
              )}

              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="font-medium text-gray-200 hover:text-amber-400 transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
