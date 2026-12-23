// src/components/Navbar.jsx
import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { FiMenu, FiX, FiUser, FiCalendar, FiShield, FiBriefcase, FiLogOut } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import Brandlogo from '../assets/Brandlogo.svg';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user, isAdmin, isManager, logout } = useAuth();

  // Scroll effect to make navbar glass blur heavier on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Portfolio', path: '/properties' },
    { name: 'Explore Map', path: '/explore' },
    { name: 'Schedule Meetup', path: '/contact' },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 px-4 md:px-8 py-4 transition-all duration-500 ${
          scrolled ? 'translate-y-0' : 'translate-y-1'
        }`}
      >
        {/* Glassmorphism Outer Capsule Container */}
        <div
          className={`max-w-7xl mx-auto rounded-full transition-all duration-500 ${
            scrolled
              ? 'bg-white/85 backdrop-blur-lg border border-white/40 shadow-premium px-6 py-3.5'
              : 'bg-white/60 backdrop-blur-md border border-white/20 shadow-sm px-6 py-4'
          } flex items-center justify-between`}
        >
          {/* Logo with clean typography */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <motion.div
              whileHover={{ rotate: 10, scale: 1.05 }}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm overflow-hidden"
            >
              <img src={Brandlogo} alt="Tabadaya Builders" className="h-full w-full object-cover" />
            </motion.div>
            <div className="flex flex-col text-left">
              <span className="font-display font-bold text-xl sm:text-2xl tracking-tight text-[#0C0B0A] leading-none">
                Tabadaya Builders
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-luxury-gold mt-0.5">
                Architectural Developments
              </span>
            </div>
          </Link>

          {/* Desktop Links with Active Indicators */}
          <div className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) =>
                  `relative py-1 transition-colors duration-300 ${
                    isActive ? 'text-[#0C0B0A] font-semibold' : 'text-gray-500 hover:text-[#0C0B0A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.name}
                    {isActive && (
                      <motion.span
                        layoutId="activeNavDot"
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-luxury-gold rounded-full"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right Action Menu: Auth / Roles / CTA */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="bg-[#0C0B0A] text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-luxury-gold transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <FiShield className="text-luxury-gold" /> Admin Panel
                  </Link>
                )}

                {isManager && (
                  <Link
                    to="/manager"
                    className="bg-[#0C0B0A] text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-luxury-gold transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <FiBriefcase className="text-luxury-gold" /> Manager Desk
                  </Link>
                )}

                <span className="text-xs text-gray-500 font-medium">
                  Hi, {user.fullName.split(' ')[0]}
                </span>

                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-2 rounded-full text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <FiLogOut />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-gray-700 hover:text-[#0C0B0A] px-4 py-2 rounded-full hover:bg-black/5 transition-colors"
                >
                  Sign In
                </Link>

                <Link
                  to="/contact"
                  className="bg-[#0C0B0A] text-white px-5 py-2.5 rounded-full text-xs font-semibold hover:bg-luxury-gold transition-all duration-300 flex items-center gap-1.5 shadow-[0_4px_14px_0_rgba(12,11,10,0.1)] cursor-pointer"
                >
                  <FiCalendar />
                  <span>Book Meetup</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Actions */}
          <div className="flex md:hidden items-center gap-3">
            <Link to="/contact" className="text-luxury-gold text-lg p-2">
              <FiCalendar />
            </Link>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-xl text-[#0C0B0A] bg-white/80 rounded-full border border-gray-100 cursor-pointer"
            >
              {isOpen ? <FiX /> : <FiMenu />}
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm md:hidden"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 z-50 h-full w-[290px] bg-white shadow-2xl border-l border-gray-100 p-6 flex flex-col justify-between md:hidden text-left"
            >
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-2">
                    <img src={Brandlogo} alt="Logo" className="w-8 h-8 rounded-full" />
                    <span className="font-display font-bold text-lg text-[#0C0B0A]">
                      Tabadaya
                    </span>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 text-lg text-[#0C0B0A] bg-gray-50 rounded-full"
                  >
                    <FiX />
                  </button>
                </div>

                <div className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <NavLink
                      key={link.name}
                      to={link.path}
                      className={({ isActive }) =>
                        `text-base font-semibold py-1 transition-all ${
                          isActive
                            ? 'text-luxury-gold font-bold translate-x-1'
                            : 'text-gray-500 hover:text-[#0C0B0A]'
                        }`
                      }
                    >
                      {link.name}
                    </NavLink>
                  ))}

                  {user && isAdmin && (
                    <Link
                      to="/admin"
                      className="text-base font-bold text-[#0C0B0A] flex items-center gap-2 pt-2 border-t border-gray-100"
                    >
                      <FiShield className="text-luxury-gold" /> Admin Panel
                    </Link>
                  )}

                  {user && isManager && (
                    <Link
                      to="/manager"
                      className="text-base font-bold text-[#0C0B0A] flex items-center gap-2 pt-2 border-t border-gray-100"
                    >
                      <FiBriefcase className="text-luxury-gold" /> Manager Desk
                    </Link>
                  )}
                </div>
              </div>

              {/* Drawer actions at bottom */}
              <div className="flex flex-col gap-3 border-t border-gray-100 pt-6">
                {user ? (
                  <button
                    onClick={logout}
                    className="w-full text-center text-xs font-semibold text-rose-600 py-3 rounded-full border border-rose-200 bg-rose-50"
                  >
                    Sign Out ({user.fullName.split(' ')[0]})
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="w-full text-center text-xs font-semibold text-[#0C0B0A] py-3 rounded-full border border-gray-200"
                    >
                      Sign In to Dashboard
                    </Link>
                    <Link
                      to="/contact"
                      className="w-full bg-[#0C0B0A] text-white text-center text-xs font-semibold py-3 rounded-full flex items-center justify-center gap-1.5"
                    >
                      <FiCalendar />
                      <span>Book Offline Meetup</span>
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;