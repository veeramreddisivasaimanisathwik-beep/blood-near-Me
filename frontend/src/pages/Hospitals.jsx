import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Star, Phone, Mail, Clock, Ambulance, ShieldAlert } from 'lucide-react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

export default function Hospitals() {
  const { t } = useApp();
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [minRating, setMinRating] = useState('');

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const data = await api.getHospitals({
        search: searchTerm,
        location: locationFilter,
        emergency: emergencyOnly ? 'true' : '',
        rating: minRating
      });
      setHospitals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, [searchTerm, locationFilter, emergencyOnly, minRating]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Search Header */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Hospital Directory</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Search and filter certified medical facilities across Hyderabad.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="grid sm:grid-cols-4 gap-4 pt-2">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by hospital name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 pl-10 pr-3 py-2.5 rounded-xl text-sm focus:outline-none dark:text-white"
            />
          </div>

          {/* Location */}
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by city/area..."
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 pl-10 pr-3 py-2.5 rounded-xl text-sm focus:outline-none dark:text-white"
            />
          </div>

          {/* Rating filter */}
          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
          >
            <option value="">All Ratings</option>
            <option value="4.8">4.8+ Rated</option>
            <option value="4.5">4.5+ Rated</option>
            <option value="4.0">4.0+ Rated</option>
          </select>

          {/* Emergency Availability checkbox */}
          <div className="flex items-center gap-2 pl-2">
            <input
              id="emergencyOnly"
              type="checkbox"
              checked={emergencyOnly}
              onChange={(e) => setEmergencyOnly(e.target.checked)}
              className="h-5 w-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="emergencyOnly" className="text-xs font-bold text-slate-700 dark:text-slate-300 select-none">
              Emergency 24/7 Only
            </label>
          </div>
        </div>
      </div>

      {/* Hospitals Listing Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 p-6 space-y-4 animate-pulse">
              <div className="h-48 bg-slate-200 dark:bg-slate-700 rounded-2xl w-full"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : hospitals.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
          <ShieldAlert className="h-12 w-12 text-slate-400 mx-auto mb-2" />
          <h3 className="font-extrabold text-slate-900 dark:text-white">No Hospitals Found</h3>
          <p className="text-xs text-slate-500 mt-1">Adjust search parameters or location query and try again.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {hospitals.map((h) => (
            <motion.div
              key={h.id}
              className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm flex flex-col justify-between"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="relative">
                <img src={h.image} alt={h.name} className="h-48 w-full object-cover" />
                {h.emergencyAvailability && (
                  <div className="absolute top-4 right-4 bg-emerald-500 text-white font-extrabold text-[10px] tracking-wide px-3 py-1 rounded-full shadow flex items-center gap-1">
                    <Ambulance className="h-3.5 w-3.5" />
                    <span>EMERGENCY 24/7</span>
                  </div>
                )}
              </div>

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{h.logo}</span>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-1 leading-snug">{h.name}</h3>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <span className="flex items-center gap-0.5 text-amber-500"><Star className="h-4 w-4 fill-amber-500" /> {h.rating}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-blue-600 dark:text-teal-400">{h.doctorsCount} Specialists</span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">📍 {h.address}</p>

                  <div className="space-y-1 pt-2 text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                    <div className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" /> {h.phone}</div>
                    <div className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-slate-400" /> {h.email}</div>
                    <div className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-slate-400" /> {h.timings}</div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-slate-100 dark:border-slate-700">
                  <Link
                    to={`/hospitals/${h.id}`}
                    className="flex-1 text-center py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                  >
                    {t('detailsBtn')}
                  </Link>
                  <Link
                    to={`/book?hospitalId=${h.id}`}
                    className="flex-1 text-center py-2.5 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 transition shadow-md shadow-blue-500/10"
                  >
                    {t('bookBtn')}
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
