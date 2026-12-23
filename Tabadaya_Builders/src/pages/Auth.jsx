// src/pages/Auth.jsx
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLock, FiMail, FiUser, FiPhone, FiArrowRight, FiShield, FiBriefcase } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'user'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const loggedUser = await login(formData.email, formData.password);
        if (loggedUser.role === 'manager') {
          navigate('/manager', { replace: true });
        } else if (loggedUser.role === 'admin') {
          navigate(from && from !== '/login' ? from : '/admin', { replace: true });
        } else if (from && from !== '/login') {
          navigate(from, { replace: true });
        } else {
          navigate('/');
        }
      } else {
        const newUser = await register(formData);
        if (newUser.role === 'manager') {
          navigate('/manager', { replace: true });
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill demo credentials
  const fillCredentials = (email, pass) => {
    setFormData((prev) => ({
      ...prev,
      email,
      password: pass
    }));
    setIsLogin(true);
    setError('');
  };

  return (
    <div className="pt-28 pb-20 px-4 min-h-screen flex items-center justify-center bg-[#FAF9F5]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white p-8 sm:p-10 rounded-3xl border border-gray-100 shadow-premium relative overflow-hidden text-left"
      >
        {/* Subtle accent blob */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-luxury-gold/10 rounded-full blur-2xl pointer-events-none" />

        {/* Tab Header */}
        <div className="flex bg-[#FAF9F5] p-1 rounded-2xl mb-8 border border-gray-200/60">
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError(''); }}
            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              isLogin ? 'bg-white text-[#0C0B0A] shadow-sm' : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            Executive Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError(''); }}
            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              !isLogin ? 'bg-white text-[#0C0B0A] shadow-sm' : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="mb-6">
          <h2 className="font-display font-bold text-2xl text-[#0C0B0A]">
            {isLogin ? 'Access Tabadaya Portal' : 'Register with Tabadaya'}
          </h2>
          <p className="text-gray-400 text-xs mt-1 font-light">
            {isLogin
              ? 'Sign in to access portfolio controls, admin panel, or manager desk'
              : 'Join as a client or project stakeholder'}
          </p>
        </div>

        {error && (
          <div className="p-3.5 mb-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="e.g. Vikramaditya Patnaik"
                  className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-luxury-gold outline-none transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="name@tabadaya.com"
                className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-luxury-gold outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-luxury-gold outline-none transition-all"
              />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Direct Phone (Optional)
              </label>
              <div className="relative">
                <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 99370 00000"
                  className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-luxury-gold outline-none transition-all"
                />
              </div>
            </div>
          )}

          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Account Type / Role
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'user' })}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    formData.role === 'user'
                      ? 'border-luxury-gold bg-luxury-gold/10 text-[#0C0B0A]'
                      : 'border-gray-200 bg-[#FAF9F5] text-gray-500'
                  }`}
                >
                  <FiUser className="text-luxury-gold" />
                  <span>Client / Buyer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'manager' })}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    formData.role === 'manager'
                      ? 'border-luxury-gold bg-luxury-gold/10 text-[#0C0B0A]'
                      : 'border-gray-200 bg-[#FAF9F5] text-gray-500'
                  }`}
                >
                  <FiBriefcase className="text-luxury-gold" />
                  <span>Site Manager</span>
                </button>
              </div>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 rounded-2xl bg-[#0C0B0A] text-white font-semibold text-sm hover:bg-luxury-gold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Authenticating...' : isLogin ? 'Sign In Securely' : 'Complete Registration'}
            <FiArrowRight />
          </motion.button>
        </form>

        {/* Demo Fast Login Shortcuts */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3 text-center">
            ⚡ 1-Click Demo Executive Profiles
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => fillCredentials('admin@tabadaya.com', 'Admin@123')}
              className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#FAF9F5] hover:bg-white hover:border-luxury-gold text-xs font-medium text-[#0C0B0A] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <FiShield className="text-luxury-gold" />
              <span>Admin Desk</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('manager@tabadaya.com', 'Manager@123')}
              className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#FAF9F5] hover:bg-white hover:border-luxury-gold text-xs font-medium text-[#0C0B0A] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <FiBriefcase className="text-luxury-gold" />
              <span>Site Manager</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
