import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import useApi from '../../hooks/useApi';

const ProfilePage = () => {
  const { user, fetchUser } = useAuth(); // Get user and the fetchUser function
  const api = useApi();

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [message, setMessage] = useState({ type: '', content: '' });
  const [isLoading, setIsLoading] = useState(false);

  // When component loads, fill the email field with the user's current email
  useEffect(() => {
    if (user) {
      setEmail(user.email);
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', content: '' });

    // Check if passwords match (if a new password was entered)
    if (password && password !== confirmPassword) {
      setMessage({ type: 'error', content: 'Passwords do not match.' });
      return;
    }

    setIsLoading(true);

    try {
      const payload = { email };
      if (password) {
        payload.password = password; // Only include password if it's being changed
      }

      // Call the new /api/users/me endpoint
      await api.put('/users/me', payload);

      // IMPORTANT: Call fetchUser() to update the global context
      await fetchUser(); 

      setMessage({ type: 'success', content: 'Profile updated successfully!' });
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setMessage({ type: 'error', content: err.response?.data?.message || 'Failed to update profile.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <p>Loading profile...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-text mb-6">My Profile</h1>
      
      <div className="max-w-lg bg-background p-6 rounded-lg shadow-md border border-accent-border">
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {message.content && (
            <div className={`p-3 rounded-md text-sm ${
              message.type === 'error' ? 'bg-accent-danger/10 text-accent-danger' : 'bg-green-100 text-green-700'
            }`}>
              {message.content}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-text-secondary">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" 
            />
          </div>
          
          <hr className="my-2 border-accent-border" />
          
          <p className="text-text-secondary">Leave passwords blank to keep your current password.</p>
          
          <div>
            <label className="block text-sm font-medium text-text-secondary">New Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              minLength={6}
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary">Confirm New Password</label>
            <input 
              type="password" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.g.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" 
            />
          </div>
          
          <div className="pt-2">
            <button 
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;