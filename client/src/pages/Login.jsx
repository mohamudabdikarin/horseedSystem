import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiEye, FiEyeOff, FiLock, FiArrowLeft, FiLogIn, FiAlertCircle, FiHome } from 'react-icons/fi';

import logo from '../assets/images/logo.png';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [identifier, setIdentifier] = useState(''); // Can be email or student ID
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login(identifier, password);
      
      if (result.success) {
        // Small delay to ensure AuthContext updates
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Navigate based on role
        if (result.role === 'student') {
          navigate('/student/dashboard', { replace: true });
        } else {
          navigate('/admin/dashboard', { replace: true });
        }
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Modern Grid Background */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-grid-pattern">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-radial-blue-large"></div>
      </div>

      {/* Back Link */}
      <div className="absolute top-4 left-4 md:top-6 md:left-6">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/95 backdrop-blur-sm text-neutral-800 hover:text-primary hover:bg-white border border-neutral-300/80 hover:border-primary/40 rounded-xl font-medium text-sm transition-all duration-300 shadow-md hover:shadow-lg group"
        >
          <FiHome className="text-base group-hover:-translate-x-0.5 transition-transform" />
          <span>Home</span>
        </Link>
      </div>

      {/* Login Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-primary/5 border border-neutral-100 p-7 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
        
        {/* Header */}
        <div className="text-center mb-7">
          <div className="flex items-center justify-center mb-5">
            <div className="w-24 h-24 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <img className="w-24" src={logo} alt="Horseed Academy Logo" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-primary-900 mb-2">Welcome Back</h1>
          <p className="text-base text-neutral-600">Sign in to access your dashboard</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-5">
          
          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 flex items-start gap-3"
              >
                <FiAlertCircle className="text-lg flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">{error}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email/Student ID Input */}
          <div className="space-y-2">
            <label htmlFor="identifier" className="block text-sm font-medium text-neutral-700">
              Email or Student ID
            </label>
            <div className="relative">
              <input
                type="text"
                id="identifier"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter your email or student ID"
                className="w-full px-4 py-3 pl-10 rounded-lg border border-neutral-300 bg-white text-neutral-900 placeholder-neutral-400 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 text-base"
                required
              />
              <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-lg" />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-neutral-700">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 pl-10 pr-10 rounded-lg border border-neutral-300 bg-white text-neutral-900 placeholder-neutral-400 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 text-base"
                required
              />
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-lg" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                {showPassword ? (
                  <FiEyeOff className="text-lg" />
                ) : (
                  <FiEye className="text-lg" />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !identifier || !password}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 bg-primary text-white hover:bg-primary-700 shadow-lg hover:shadow-primary/30 text-base group relative overflow-hidden"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <FiLogIn className="group-hover:translate-x-1 transition-transform text-base" />
                  Sign In
                </>
              )}
            </span>
          </button>
          <p>Test Email: admin@horseedacademy.com</p>
          <p>password: admin123</p>
        </form>
      </motion.div>
    </div>
  );
};

export default LoginPage

