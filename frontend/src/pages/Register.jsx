import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Lock, Mail, User, Phone, MapPin, CheckCircle, ShieldAlert } from 'lucide-react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

// Zod validation schema
const registerSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  phone: z.string().regex(/^\d{10}$/, { message: "Mobile number must be exactly 10 digits" }),
  location: z.string().min(2, { message: "Location must be at least 2 characters" }),
  password: z.string()
    .min(6, { message: "Password must be at least 6 characters" })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
    .regex(/[0-9]/, { message: "Password must contain at least one number" }),
  confirmPassword: z.string(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms and conditions" }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function Register() {
  const navigate = useNavigate();
  const { t } = useApp();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      location: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    setApiError('');
    try {
      await api.register({
        name: data.name,
        email: data.email,
        phone: data.phone,
        location: data.location,
        password: data.password,
        role: 'PATIENT'
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50/50 via-white to-teal-50/40 dark:from-slate-950 dark:to-slate-900 transition-colors duration-300">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 relative overflow-hidden">
        {success && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-white/95 dark:bg-slate-800/95 flex flex-col items-center justify-center p-6 z-20 text-center"
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            >
              <CheckCircle className="h-20 w-20 text-emerald-500 mb-4" />
            </motion.div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Registration Successful!</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Welcome to CareSaaS. Redirecting you to login...
            </p>
          </motion.div>
        )}

        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Create Patient Account
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Sign up to access premium health booking directories.
          </p>
        </div>

        {apiError && (
          <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 p-3.5 rounded-xl text-xs flex items-center gap-2 font-semibold">
            <ShieldAlert className="h-4.5 w-4.5 flex-shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Full Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <User className="h-4.5 w-4.5" />
              </div>
              <input
                type="text"
                {...register('name')}
                placeholder="Ravi Kumar"
                className={`w-full bg-slate-50 dark:bg-slate-900/50 border ${errors.name ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700 focus:ring-blue-500'} pl-10 pr-3 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 dark:text-white`}
              />
            </div>
            {errors.name && <p className="text-red-500 text-[10px] font-semibold mt-0.5">{errors.name.message}</p>}
          </div>

          {/* Email Address */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="h-4.5 w-4.5" />
              </div>
              <input
                type="email"
                {...register('email')}
                placeholder="patient@healthcare.com"
                className={`w-full bg-slate-50 dark:bg-slate-900/50 border ${errors.email ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700 focus:ring-blue-500'} pl-10 pr-3 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 dark:text-white`}
              />
            </div>
            {errors.email && <p className="text-red-500 text-[10px] font-semibold mt-0.5">{errors.email.message}</p>}
          </div>

          {/* Mobile Number & Location */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Mobile Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="h-4.5 w-4.5" />
                </div>
                <input
                  type="text"
                  {...register('phone')}
                  placeholder="9876543210"
                  className={`w-full bg-slate-50 dark:bg-slate-900/50 border ${errors.phone ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700 focus:ring-blue-500'} pl-10 pr-3 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 dark:text-white`}
                />
              </div>
              {errors.phone && <p className="text-red-500 text-[10px] font-semibold mt-0.5">{errors.phone.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Patient Location</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <MapPin className="h-4.5 w-4.5" />
                </div>
                <input
                  type="text"
                  {...register('location')}
                  placeholder="Hyderabad"
                  className={`w-full bg-slate-50 dark:bg-slate-900/50 border ${errors.location ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700 focus:ring-blue-500'} pl-10 pr-3 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 dark:text-white`}
                />
              </div>
              {errors.location && <p className="text-red-500 text-[10px] font-semibold mt-0.5">{errors.location.message}</p>}
            </div>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4.5 w-4.5" />
                </div>
                <input
                  type="password"
                  {...register('password')}
                  placeholder="••••••••"
                  className={`w-full bg-slate-50 dark:bg-slate-900/50 border ${errors.password ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700 focus:ring-blue-500'} pl-10 pr-3 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 dark:text-white`}
                />
              </div>
              {errors.password && <p className="text-red-500 text-[10px] font-semibold mt-0.5">{errors.password.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Confirm Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4.5 w-4.5" />
                </div>
                <input
                  type="password"
                  {...register('confirmPassword')}
                  placeholder="••••••••"
                  className={`w-full bg-slate-50 dark:bg-slate-900/50 border ${errors.confirmPassword ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700 focus:ring-blue-500'} pl-10 pr-3 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 dark:text-white`}
                />
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-[10px] font-semibold mt-0.5">{errors.confirmPassword.message}</p>}
            </div>
          </div>

          {/* Accept Terms Checkbox */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <input
                id="acceptTerms"
                type="checkbox"
                {...register('acceptTerms')}
                className="h-4.5 w-4.5 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
              />
              <label htmlFor="acceptTerms" className="text-xs text-slate-600 dark:text-slate-300 select-none">
                I accept the <a href="#" className="text-blue-600 dark:text-teal-400 hover:underline">Terms of Service</a> and <a href="#" className="text-blue-600 dark:text-teal-400 hover:underline">Privacy Policy</a>
              </label>
            </div>
            {errors.acceptTerms && <p className="text-red-500 text-[10px] font-semibold">{errors.acceptTerms.message}</p>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-95 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/10 transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-700">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 dark:text-teal-400 font-bold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
