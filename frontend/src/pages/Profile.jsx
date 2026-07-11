import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Phone, MapPin, Lock, Camera, CheckCircle, ShieldAlert } from 'lucide-react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

export default function Profile() {
  const { user, loginUser } = useApp();
  
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [location, setLocation] = useState(user.location || '');
  const [profilePicture, setProfilePicture] = useState(user.profilePicture || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const avatarOptions = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (password && password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        name,
        phone,
        location,
        profilePicture
      };

      if (password) {
        payload.password = password;
      }

      const result = await api.updateProfile(payload);
      loginUser(result.user);
      setSuccess('Profile updated successfully.');
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Profile Configuration</h2>
        <p className="text-xs text-slate-500 mt-1">Manage contact credentials and diagnostic parameters.</p>
      </div>

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-450 p-4 rounded-xl text-xs flex items-center gap-2 font-semibold"
          >
            <CheckCircle className="h-5 w-5 flex-shrink-0" />
            <span>{success}</span>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-xs flex items-center gap-2 font-semibold"
          >
            <ShieldAlert className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
        
        {/* Profile Picture Selector */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Select Profile Avatar</label>
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              {profilePicture ? (
                <img src={profilePicture} alt="Current Profile" className="h-16 w-16 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
              ) : (
                <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center text-white text-base font-bold shadow-md">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              {avatarOptions.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setProfilePicture(url)}
                  className={`h-11 w-11 rounded-full overflow-hidden border-2 transition ${
                    profilePicture === url ? 'border-blue-600 scale-105' : 'border-transparent'
                  }`}
                >
                  <img src={url} alt={`Avatar option ${idx}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Text Fields */}
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Full Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <User className="h-4.5 w-4.5" />
              </div>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 pl-10 pr-3 py-3 rounded-xl text-sm focus:outline-none dark:text-white"
              />
            </div>
          </div>

          {/* Email (Readonly) */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Email Address (Read-only)</label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full bg-slate-100 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm text-slate-450 dark:text-slate-500"
            />
          </div>

          {/* Mobile Number */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Mobile Number</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Phone className="h-4.5 w-4.5" />
              </div>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 pl-10 pr-3 py-3 rounded-xl text-sm focus:outline-none dark:text-white"
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Patient Location</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <MapPin className="h-4.5 w-4.5" />
              </div>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 pl-10 pr-3 py-3 rounded-xl text-sm focus:outline-none dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Password Reset Section */}
        <div className="border-t border-slate-100 dark:border-slate-700/60 pt-4 space-y-4">
          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="h-4.5 w-4.5 text-blue-600" />
            <span>Update Password (Optional)</span>
          </h4>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">New Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm focus:outline-none dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm focus:outline-none dark:text-white"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition disabled:opacity-50 text-sm shadow-md"
        >
          {loading ? 'Saving Changes...' : 'Save Settings'}
        </button>

      </form>
    </div>
  );
}
