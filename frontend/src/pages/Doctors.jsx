import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Star, Heart, ShieldAlert, Award, Globe, DollarSign } from 'lucide-react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

export default function Doctors() {
  const { t, user } = useApp();
  const [doctors, setDoctors] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('');
  const [minRating, setMinRating] = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const data = await api.getDoctors({
        search: searchTerm,
        specialization: specializationFilter,
        rating: minRating
      });
      setDoctors(data);

      if (user) {
        const favs = await api.getFavoriteDoctors();
        setFavorites(favs.map(f => f.id));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [searchTerm, specializationFilter, minRating]);

  const handleToggleFavorite = async (doctorId) => {
    if (!user) {
      alert('Please log in to manage favorites.');
      return;
    }
    try {
      const result = await api.toggleFavoriteDoctor(doctorId);
      if (result.favorited) {
        setFavorites([...favorites, doctorId]);
      } else {
        setFavorites(favorites.filter(fid => fid !== doctorId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Search Header */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Medical Specialists</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Book physical consults or digital tele-health calls with certified practitioners.
          </p>
        </div>

        {/* Filters Grid */}
        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          {/* Keyword search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by doctor name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 pl-10 pr-3 py-2.5 rounded-xl text-sm focus:outline-none dark:text-white"
            />
          </div>

          {/* Specialization Filter */}
          <select
            value={specializationFilter}
            onChange={(e) => setSpecializationFilter(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-xs font-semibold focus:outline-none dark:text-white"
          >
            <option value="">All Specializations</option>
            <option value="Cardiologist">Cardiologist</option>
            <option value="Neurologist">Neurologist</option>
            <option value="Pediatrician">Pediatrician</option>
            <option value="Gynaecologist">Gynaecologist</option>
            <option value="General Physician">General Physician</option>
          </select>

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
        </div>
      </div>

      {/* Doctors List */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 p-5 space-y-4 animate-pulse">
              <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded-2xl w-full"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
          <ShieldAlert className="h-12 w-12 text-slate-400 mx-auto mb-2" />
          <h3 className="font-extrabold text-slate-900 dark:text-white">No Doctors Found</h3>
          <p className="text-xs text-slate-500 mt-1">Adjust filters or specialty search and try again.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {doctors.map((doc) => {
            const isFav = favorites.includes(doc.id);
            return (
              <motion.div
                key={doc.id}
                className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 p-5 space-y-4 flex flex-col justify-between relative shadow-sm"
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-3 relative">
                  {/* Favorite button */}
                  <button
                    onClick={() => handleToggleFavorite(doc.id)}
                    className="absolute top-2 right-2 p-2 bg-slate-50 hover:bg-red-50 dark:bg-slate-900 rounded-xl text-slate-400 hover:text-red-500 transition z-10"
                  >
                    <Heart className={`h-4.5 w-4.5 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>

                  <img src={doc.photo} alt={doc.name} className="h-44 w-full object-cover rounded-2xl object-top border border-slate-100 dark:border-slate-700" />
                  
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-1">{doc.name}</h3>
                    <p className="text-xs font-semibold text-blue-600 dark:text-teal-400">{doc.specialization}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{doc.qualification}</p>
                  </div>

                  <div className="space-y-1.5 pt-2 text-[10px] text-slate-600 dark:text-slate-400 font-semibold border-t border-slate-100 dark:border-slate-700/60">
                    <div className="flex items-center gap-1"><Award className="h-3.5 w-3.5 text-slate-450" /> Experience: {doc.experience}</div>
                    <div className="flex items-center gap-1"><Globe className="h-3.5 w-3.5 text-slate-450" /> Languages: {doc.languages}</div>
                    <div className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-slate-450" /> {doc.hospital.name}</div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 font-bold">
                    <span className="text-slate-500">Fee: <strong className="text-slate-800 dark:text-white">₹{doc.consultationFee}</strong></span>
                    <span className="flex items-center gap-0.5 text-amber-500"><Star className="h-3.5 w-3.5 fill-amber-500" /> {doc.rating}</span>
                  </div>
                </div>

                <Link
                  to={`/book?hospitalId=${doc.hospitalId}&doctorId=${doc.id}`}
                  className="w-full text-center py-3 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-bold rounded-xl text-xs hover:opacity-95 transition"
                >
                  {t('bookBtn')}
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
