import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await axios.post(
        'http://localhost:5001/api/auth/login',
        { email, password }
      );

      // --- LOGIN LOGIC UPDATED ---
      // 1. Save the auth token
      localStorage.setItem('authToken', response.data.token);
      // 2. Save the user's role
      localStorage.setItem('userRole', response.data.role);
      // -----------------------------

      // Redirect to the dashboard
      navigate('/admin/dashboard');
    } catch (err) {
      setError('Invalid email or password. Please try again.');
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="flex items-center justify-center min-h-screen p-4 bg-cover bg-center"
      style={{ backgroundImage: "url('/background.jpg')" }}
    >
      <div className="w-full max-w-md bg-background/90 backdrop-blur-sm p-8 rounded-lg shadow-xl border border-accent-border">
        
        <div className="text-center mb-8">
          <img 
            src="/logo.png"
            alt="Horseed Academy Logo" 
            className="w-24 h-24 mx-auto mb-4"
          />
          <h1 className="text-3xl font-bold text-text mb-2">
            HORSEED ACADEMY
          </h1>
          <p className="text-xl font-medium text-text-secondary">
            Admin Portal Login
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="p-3 rounded-md my-4 bg-accent-danger/20 text-accent-danger text-sm">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label 
              htmlFor="email" 
              className="block text-sm font-medium text-text-secondary"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full px-4 py-3 border border-accent-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="mb-6">
            <label 
              htmlFor="password" 
              className="block text-sm font-medium text-text-secondary"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-4 py-3 border border-accent-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-6 py-3 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Logging In...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;