import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Stethoscope, LogOut, User, Activity, Bell, Sun, Moon, Globe, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, setLang, theme, toggleTheme, user, logoutUser, t } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const navLinks = [
    { name: t('home'), path: '/' },
    { name: t('hospitals'), path: '/hospitals' },
    { name: t('doctors'), path: '/doctors' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-gradient-to-tr from-blue-600 to-teal-500 p-2 rounded-xl text-white shadow-md shadow-blue-500/20">
                <Stethoscope className="h-6 w-6 animate-pulse" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Care<span className="bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">SaaS</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition duration-200 hover:text-blue-600 dark:hover:text-teal-400 ${
                  location.pathname === link.path
                    ? 'text-blue-600 dark:text-teal-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {link.name}
              </Link>
            ))}

            {user && (
              <Link
                to="/dashboard"
                className={`text-sm font-medium transition duration-200 hover:text-blue-600 dark:hover:text-teal-400 ${
                  location.pathname === '/dashboard'
                    ? 'text-blue-600 dark:text-teal-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t('dashboard')}
              </Link>
            )}
          </div>

          {/* Action Tools (Language, Theme, Auth) */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition duration-200 flex items-center space-x-1"
                title="Select Language"
              >
                <Globe className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase">{lang}</span>
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-32 rounded-xl bg-white dark:bg-slate-800 shadow-xl border border-slate-100 dark:border-slate-700 py-1 z-50 animate-in fade-in duration-200">
                  {['en', 'te', 'hi'].map((l) => (
                    <button
                      key={l}
                      onClick={() => {
                        setLang(l);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition ${
                        lang === l ? 'text-blue-600 dark:text-teal-400' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {l === 'en' ? 'English' : l === 'te' ? 'తెలుగు' : 'हिंदी'}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition duration-200"
              title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            {/* User Auth Info */}
            {user ? (
              <div className="flex items-center space-x-3 pl-4 border-l border-slate-200 dark:border-slate-700">
                <Link to="/profile" className="flex items-center space-x-2 hover:opacity-85 transition">
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover border border-blue-500/20"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center text-white text-xs font-bold">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                  <div className="flex flex-col items-start leading-tight">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white max-w-[100px] truncate">
                      {user.name}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                      {user.role.toLowerCase()}
                    </span>
                  </div>
                </Link>

                <button
                  onClick={handleLogout}
                  title={t('logout')}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition duration-200"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3 pl-4 border-l border-slate-200 dark:border-slate-700">
                <Link
                  to="/login"
                  className="text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-teal-400 text-sm font-semibold px-3 py-2 transition"
                >
                  {t('login')}
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-md shadow-blue-500/20 px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition duration-200"
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger menu */}
          <div className="flex items-center md:hidden space-x-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 rounded-xl transition"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-300 rounded-xl transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 px-4 space-y-3 transition-colors duration-300 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block py-2 text-base font-medium hover:text-blue-600 dark:hover:text-teal-400 ${
                location.pathname === link.path
                  ? 'text-blue-600 dark:text-teal-400'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {link.name}
            </Link>
          ))}

          {user && (
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={`block py-2 text-base font-medium hover:text-blue-600 dark:hover:text-teal-400 ${
                location.pathname === '/dashboard'
                  ? 'text-blue-600 dark:text-teal-400'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t('dashboard')}
            </Link>
          )}

          {/* Lang Selector for Mobile */}
          <div className="py-2 border-t border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Language</span>
            <div className="flex space-x-2">
              {['en', 'te', 'hi'].map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                    lang === l
                      ? 'bg-blue-600 border-blue-600 text-white dark:bg-teal-500 dark:border-teal-500'
                      : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* User Section Mobile */}
          {user ? (
            <div className="pt-2">
              <div className="flex items-center space-x-3 mb-4">
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={user.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center text-white font-bold">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </div>
                )}
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{user.email}</div>
                </div>
              </div>

              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 py-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 text-sm font-semibold"
              >
                <User className="h-4 w-4" />
                <span>{t('profile')}</span>
              </Link>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left flex items-center space-x-2 py-2 text-red-500 text-sm font-semibold mt-1"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('logout')}</span>
              </button>
            </div>
          ) : (
            <div className="pt-2 flex flex-col space-y-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 text-sm font-semibold"
              >
                {t('login')}
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 bg-gradient-to-r from-blue-600 to-teal-500 text-white rounded-xl text-sm font-semibold shadow-md"
              >
                {t('register')}
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
