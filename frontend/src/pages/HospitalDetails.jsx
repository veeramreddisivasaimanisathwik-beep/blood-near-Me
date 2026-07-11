import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { motion } from 'framer-motion';
import { Phone, Mail, Clock, Ambulance, CheckCircle, ShieldAlert, Star, Heart, Calendar } from 'lucide-react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

export default function HospitalDetails() {
  const { id } = useParams();
  const { t, user } = useApp();
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState([]);

  const mapCenter = [17.4300, 78.4100]; // Jubilee hills base coordinates

  const fetchHospitalDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getHospitalDetails(id);
      setHospital(data);
      if (user) {
        const favs = await api.getFavoriteDoctors();
        setFavorites(favs.map(f => f.id));
      }
    } catch (err) {
      setError('Failed to load hospital details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitalDetails();
  }, [id]);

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

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center animate-pulse space-y-6">
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl w-full"></div>
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3 mx-auto"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2 mx-auto"></div>
      </div>
    );
  }

  if (error || !hospital) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">{error || 'Hospital Not Found'}</h3>
        <Link to="/hospitals" className="inline-block text-sm font-bold text-blue-600 hover:underline">← Back to Directory</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-lg h-64 sm:h-80 lg:h-96">
        <img src={hospital.image} alt={hospital.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>
        <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
          <div className="space-y-2">
            <span className="text-3xl">{hospital.logo}</span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">{hospital.name}</h1>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-0.5 text-amber-400"><Star className="h-4 w-4 fill-amber-400" /> {hospital.rating}</span>
              <span>•</span>
              <span className="bg-white/20 px-2.5 py-0.5 rounded-full uppercase">{hospital.timings}</span>
            </div>
          </div>
          <Link
            to={`/book?hospitalId=${hospital.id}`}
            className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-6 py-3 rounded-2xl text-sm shadow-lg shadow-blue-500/20 transition self-start sm:self-auto"
          >
            {t('bookBtn')}
          </Link>
        </div>
      </div>

      {/* Grid details */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Side: Details & Info */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Working Details */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Facility Overview</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Experience world-class healthcare structured with patient-first principles. We accept emergency arrivals and coordinates directly with local trauma centers.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl"><Phone className="h-4 w-4 text-blue-600" /></div>
                <div>
                  <span className="text-slate-400 block">General Consultation</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{hospital.phone}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl"><Phone className="h-4 w-4 text-red-600 animate-pulse" /></div>
                <div>
                  <span className="text-slate-400 block font-bold text-red-500">Emergency & Ambulance</span>
                  <span className="font-extrabold text-red-600 dark:text-red-400">{hospital.emergencyContact}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl"><Mail className="h-4 w-4 text-teal-600" /></div>
                <div>
                  <span className="text-slate-400 block">Email Inquiries</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{hospital.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl"><Clock className="h-4 w-4 text-emerald-600" /></div>
                <div>
                  <span className="text-slate-400 block">Working Hours</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{hospital.workingHours}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Departments */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Active Speciality Departments</h3>
            <div className="flex flex-wrap gap-2.5">
              {hospital.departments.map((dept, index) => (
                <span
                  key={index}
                  className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100/50 dark:border-slate-700 text-blue-700 dark:text-teal-400 font-bold px-3 py-1.5 rounded-xl text-xs"
                >
                  {dept}
                </span>
              ))}
            </div>
          </div>

          {/* Facilities */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Advanced Medical Facilities</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {hospital.facilities.map((fac, index) => (
                <div key={index} className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
                  <span>{fac}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Doctors in this hospital */}
          <div className="space-y-6">
            <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">Available Medical Practitioners</h3>
            <div className="grid sm:grid-cols-2 gap-6">
              {hospital.doctors.map((doc) => {
                const isFav = favorites.includes(doc.id);
                return (
                  <motion.div
                    key={doc.id}
                    className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 p-5 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3 relative">
                      <button
                        onClick={() => handleToggleFavorite(doc.id)}
                        className="absolute top-2 right-2 p-2 bg-slate-50 hover:bg-red-50 dark:bg-slate-900 rounded-xl text-slate-400 hover:text-red-500 transition"
                      >
                        <Heart className={`h-4.5 w-4.5 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                      </button>

                      <div className="flex gap-4">
                        <img src={doc.photo} alt={doc.name} className="h-20 w-20 rounded-2xl object-cover object-top border border-slate-200 dark:border-slate-700" />
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">{doc.name}</h4>
                          <p className="text-xs font-semibold text-blue-600 dark:text-teal-400">{doc.specialization}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{doc.qualification}</p>
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-2 text-[10px] text-slate-600 dark:text-slate-400 font-semibold border-t border-slate-100 dark:border-slate-700/60">
                        <div>👨‍⚕️ Experience: {doc.experience}</div>
                        <div>🗣️ Languages: {doc.languages}</div>
                        <div>🕒 Hours: {doc.availableSlots.slice(0, 3).join(', ')}...</div>
                        <div className="flex items-center gap-1.5 pt-1 text-xs">
                          <span className="flex items-center gap-0.5 text-amber-500"><Star className="h-3.5 w-3.5 fill-amber-500" /> {doc.rating}</span>
                          <span className="text-slate-300">|</span>
                          <span className="text-slate-700 dark:text-slate-300">Fee: <strong>₹{doc.consultationFee}</strong></span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/book?hospitalId=${hospital.id}&doctorId=${doc.id}`}
                      className="w-full text-center py-2.5 bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-95 text-white font-bold rounded-xl text-xs transition"
                    >
                      {t('bookBtn')}
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Map, Gallery, Insurance */}
        <div className="space-y-8">
          
          {/* Leaflet Map coordinate box */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Facility Coordinates</h3>
            <p className="text-xs text-slate-500">📍 {hospital.address}</p>
            <div className="h-56 w-full rounded-2xl overflow-hidden z-10 relative">
              <MapContainer center={mapCenter} zoom={14} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={mapCenter}>
                  <Popup>
                    <div className="text-xs font-bold">{hospital.name}</div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>

          {/* Insurance Accepted */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Supported Insurance</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {hospital.insuranceAccepted.map((ins, index) => (
                <div key={index} className="bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700 text-center font-bold text-slate-700 dark:text-slate-300">
                  {ins}
                </div>
              ))}
            </div>
          </div>

          {/* Photo Gallery */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Facility Gallery</h3>
            <div className="grid grid-cols-2 gap-3">
              {hospital.gallery.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Gallery ${index}`}
                  className="rounded-xl h-24 w-full object-cover border border-slate-100 dark:border-slate-700 hover:scale-105 transition duration-200"
                />
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
