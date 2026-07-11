import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Calendar, Clipboard, FileText, Heart, MapPin, Bell, User, LogOut, Star, 
  Trash2, FileDown, CheckCircle, Clock, XCircle, RefreshCw, Phone, ShieldAlert, Check
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';

// Fix Leaflet marker icons issue in Vite React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logoutUser, t } = useApp();
  const [activeTab, setActiveTab] = useState('overview');

  // Backend state data
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [favoriteDoctors, setFavoriteDoctors] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [hospitals, setHospitals] = useState([]);

  // UI state controllers
  const [receiptData, setReceiptData] = useState(null);
  const [rescheduleAppt, setRescheduleAppt] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', timeSlot: '' });
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  
  // Hyderabad coordinates (default)
  const mapCenter = [17.4300, 78.4100];

  const fetchDashboardData = async () => {
    try {
      const [apptsData, rxData, histData, favData, notifData, hospData] = await Promise.all([
        api.getAppointments(),
        api.getPrescriptions(),
        api.getMedicalHistory(),
        api.getFavoriteDoctors(),
        api.getNotifications(),
        api.getHospitals()
      ]);
      setAppointments(apptsData);
      setPrescriptions(rxData);
      setMedicalHistory(histData);
      setFavoriteDoctors(favData);
      setNotifications(notifData);
      setHospitals(hospData);
    } catch (error) {
      console.error('Failed to load dashboard statistics:', error);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, [user]);

  const showToast = (msg) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(''), 4000);
  };

  const handleCancelAppointment = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await api.cancelAppointment(id);
      showToast('Appointment cancelled successfully.');
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Cancellation failed');
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleAppt || !rescheduleForm.date || !rescheduleForm.timeSlot) return;
    try {
      await api.rescheduleAppointment(rescheduleAppt.id, rescheduleForm.date, rescheduleForm.timeSlot);
      showToast('Appointment rescheduled successfully.');
      setRescheduleAppt(null);
      setRescheduleForm({ date: '', timeSlot: '' });
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Rescheduling failed');
    }
  };

  const handleDownloadReceipt = async (id) => {
    try {
      const receipt = await api.getReceipt(id);
      setReceiptData(receipt);
    } catch (err) {
      alert(err.message || 'Could not fetch receipt');
    }
  };

  const handleMarkNotification = async (id) => {
    try {
      await api.markNotificationRead(id);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      await api.deleteNotification(id);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllNotifications = async () => {
    try {
      await api.markAllNotificationsRead();
      showToast('All notifications marked as read.');
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const sidebarLinks = [
    { id: 'overview', name: 'Dashboard', icon: Calendar },
    { id: 'appointments', name: 'Appointments', icon: Clipboard },
    { id: 'prescriptions', name: 'Prescriptions', icon: FileText },
    { id: 'history', name: 'Medical History', icon: Clipboard },
    { id: 'favorites', name: 'Favorite Doctors', icon: Heart },
    { id: 'notifications', name: 'Notifications', icon: Bell },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Toast Notification */}
      <AnimatePresence>
        {actionSuccessMsg && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-4 rounded-2xl shadow-2xl border border-slate-800 dark:border-slate-200 flex items-center gap-3"
          >
            <CheckCircle className="h-6 w-6 text-emerald-500" />
            <span className="text-sm font-bold">{actionSuccessMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invoice/Receipt Modal */}
      {receiptData && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-8 shadow-2xl border border-slate-100 dark:border-slate-700 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Payment Receipt</h3>
                <p className="text-xs text-slate-400 mt-1">{receiptData.receiptNumber} • Issued digitally</p>
              </div>
              <button onClick={() => setReceiptData(null)} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-full text-slate-500">✕</button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block mb-0.5">Patient Details</span>
                  <span className="font-bold text-slate-800 dark:text-white">{receiptData.patientName}</span>
                  <span className="text-slate-500 block">{receiptData.patientPhone}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Consultant Details</span>
                  <span className="font-bold text-slate-800 dark:text-white">{receiptData.doctorName}</span>
                  <span className="text-slate-500 block">{receiptData.specialization}</span>
                </div>
              </div>

              <div className="py-3 border-t border-b border-slate-100 dark:border-slate-700 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Hospital</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{receiptData.hospitalName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Schedule</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{receiptData.date} @ {receiptData.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Consultation Type</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 uppercase">{receiptData.consultationType}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-slate-900 dark:text-white text-xs">Fee Structure</h5>
                <div className="flex justify-between">
                  <span className="text-slate-500">Consultation Fee</span>
                  <span className="font-semibold text-slate-800 dark:text-white">₹{receiptData.fee}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-505">Tax & GST (18%)</span>
                  <span className="font-semibold text-slate-800 dark:text-white">₹{receiptData.tax}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-dashed border-slate-200 dark:border-slate-700 text-sm font-extrabold text-slate-900 dark:text-white">
                  <span>Total Amount Paid</span>
                  <span>₹{receiptData.totalAmount}</span>
                </div>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-3 rounded-xl flex items-center justify-between font-bold text-[10px] tracking-wide uppercase">
                <span>Payment Status</span>
                <span>{receiptData.paymentStatus}</span>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3 rounded-xl font-bold text-xs hover:opacity-90 transition"
            >
              Print Receipt
            </button>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleAppt && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-700 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-700">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Reschedule Appointment</h3>
              <button onClick={() => setRescheduleAppt(null)} className="text-slate-500">✕</button>
            </div>
            <form onSubmit={handleRescheduleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Select New Date</label>
                <input
                  type="date"
                  required
                  value={rescheduleForm.date}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm focus:outline-none dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Select Time Slot</label>
                <select
                  required
                  value={rescheduleForm.timeSlot}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, timeSlot: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm focus:outline-none dark:text-white"
                >
                  <option value="">Choose a slot</option>
                  {['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'].map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRescheduleAppt(null)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 text-white font-semibold rounded-xl text-xs hover:bg-blue-700 transition"
                >
                  Confirm Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid lg:grid-cols-4 gap-8">
        
        {/* Left Side Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm text-center space-y-4">
            <div className="relative w-20 h-20 mx-auto">
              {user.profilePicture ? (
                <img src={user.profilePicture} alt={user.name} className="w-20 h-20 rounded-full object-cover border-2 border-blue-500/20" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center text-white text-xl font-bold shadow-md">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </div>
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white truncate">{user.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
            </div>
            <div className="text-xs bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-full inline-block font-semibold border border-slate-100 dark:border-slate-700">
              📍 {user.location || 'Location Not Specified'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-2.5 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-1">
            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-semibold transition ${
                    activeTab === link.id
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-teal-400'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  <span>{link.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side Views Panel */}
        <div className="lg:col-span-3">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="bg-gradient-to-tr from-blue-600 to-teal-500 text-white rounded-3xl p-8 shadow-xl shadow-blue-500/10 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-extrabold">Welcome, {user.name}!</h2>
                <p className="text-xs sm:text-sm text-blue-50 leading-relaxed max-w-xl">
                  Manage your health records, view diagnostics, consult favorite doctors, and find nearby hospital networks on your unified medical dashboard.
                </p>
                <div className="flex gap-4 pt-2">
                  <button onClick={() => navigate('/hospitals')} className="bg-white text-blue-600 font-bold px-4 py-2.5 rounded-xl text-xs shadow hover:bg-blue-50 transition">
                    Find Hospitals
                  </button>
                  <button onClick={() => navigate('/doctors')} className="bg-blue-700/40 text-white border border-blue-400/40 font-bold px-4 py-2.5 rounded-xl text-xs hover:bg-blue-700/50 transition">
                    Search Doctors
                  </button>
                </div>
              </div>

              {/* Stat Cards Grid */}
              <div className="grid sm:grid-cols-3 gap-6">
                {[
                  { title: "Upcoming Bookings", val: appointments.filter(a => a.status === 'UPCOMING' || a.status === 'RESCHEDULED').length, icon: Calendar, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/10" },
                  { title: "Prescriptions", val: prescriptions.length, icon: FileText, color: "text-teal-600 bg-teal-50 dark:bg-teal-900/10" },
                  { title: "Medical Logs", val: medicalHistory.length, icon: Clipboard, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/10" }
                ].map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <div key={idx} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
                      <div className="space-y-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{stat.title}</span>
                        <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{stat.val}</div>
                      </div>
                      <div className={`p-3 rounded-xl ${stat.color}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Nearby Hospitals & Leaflet Map Container */}
              <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{t('nearbyHospitals')}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Interactive layout of clinical centers surrounding you.</p>
                </div>

                <div className="h-80 w-full rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 relative z-10">
                  <MapContainer center={mapCenter} zoom={13} style={{ height: "100%", width: "100%" }}>
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {hospitals.map((h, index) => {
                      // Simulating nearby coordinates slightly spread from mapCenter
                      const offset = index === 0 ? 0.0 : index === 1 ? -0.015 : 0.018;
                      const lat = mapCenter[0] + offset;
                      const lng = mapCenter[1] + (index === 1 ? 0.025 : -0.03);

                      return (
                        <Marker key={h.id} position={[lat, lng]}>
                          <Popup>
                            <div className="space-y-1 text-xs">
                              <div className="font-bold text-slate-800">{h.name}</div>
                              <div className="text-slate-500">{h.address.split(',')[0]}</div>
                              <div className="text-[10px] text-teal-600 font-semibold">📞 {h.phone}</div>
                              <Link to={`/hospitals/${h.id}`} className="text-blue-600 font-bold block hover:underline pt-1">View Details</Link>
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                  </MapContainer>
                </div>
              </div>
            </div>
          )}

          {/* APPOINTMENTS TAB */}
          {activeTab === 'appointments' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">My Consultations</h3>
                <button onClick={() => navigate('/book')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-2 rounded-xl text-xs shadow-md">
                  + New Booking
                </button>
              </div>

              {appointments.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-xs">
                  {t('noAppts')}
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments.map((appt) => {
                    const isUpcoming = appt.status === 'UPCOMING' || appt.status === 'RESCHEDULED';
                    const isCompleted = appt.status === 'COMPLETED';
                    const isCancelled = appt.status === 'CANCELLED';

                    return (
                      <div key={appt.id} className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] bg-slate-200 dark:bg-slate-800 font-extrabold text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full">{appt.appointmentNumber}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isUpcoming ? 'bg-blue-100 text-blue-700' : isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {appt.status}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">{appt.doctor.name}</h4>
                            <p className="text-xs text-blue-600 dark:text-teal-400 font-semibold">{appt.doctor.specialization}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">{appt.hospital.name}</p>
                          </div>
                          <div className="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                            <span>📅 {appt.date}</span>
                            <span>⏰ {appt.timeSlot}</span>
                            <span className="capitalize">🩺 {appt.consultationType.toLowerCase()}</span>
                          </div>
                        </div>

                        <div className="flex flex-row sm:flex-col gap-2 w-full sm:w-auto">
                          {isUpcoming && (
                            <>
                              <button
                                onClick={() => {
                                  setRescheduleAppt(appt);
                                  setRescheduleForm({ date: appt.date, timeSlot: appt.timeSlot });
                                }}
                                className="flex-1 sm:w-32 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold px-3 py-2 rounded-xl text-xs hover:bg-slate-100 transition"
                              >
                                {t('rescheduleBtn')}
                              </button>
                              <button
                                onClick={() => handleCancelAppointment(appt.id)}
                                className="flex-1 sm:w-32 bg-red-50 text-red-600 font-bold px-3 py-2 rounded-xl text-xs hover:bg-red-100 transition"
                              >
                                {t('cancelBtn')}
                              </button>
                            </>
                          )}
                          {!isCancelled && (
                            <button
                              onClick={() => handleDownloadReceipt(appt.id)}
                              className="flex-1 sm:w-32 bg-blue-600 text-white font-bold px-3 py-2 rounded-xl text-xs hover:bg-blue-700 transition flex items-center justify-center gap-1.5"
                            >
                              <FileDown className="h-3.5 w-3.5" />
                              <span>{t('downloadReceipt')}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PRESCRIPTIONS TAB */}
          {activeTab === 'prescriptions' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Active Digital Prescriptions</h3>
              {prescriptions.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-xs">
                  {t('noPrescriptions')}
                </div>
              ) : (
                <div className="space-y-6">
                  {prescriptions.map((rx) => (
                    <div key={rx.id} className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-4">
                      <div className="flex justify-between items-start pb-3 border-b border-slate-200/60 dark:border-slate-700">
                        <div>
                          <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">{rx.doctor.name}</h4>
                          <p className="text-xs text-blue-600 dark:text-teal-400 font-semibold">{rx.doctor.specialization}</p>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500">📅 Prescribed: {rx.date}</span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">Diagnosis</span>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{rx.diagnosis}</p>
                      </div>

                      <div className="space-y-3">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Prescribed Medicines</span>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-700">
                                <th className="pb-2 font-semibold">Medicine Name</th>
                                <th className="pb-2 font-semibold">Dosage (M-A-N)</th>
                                <th className="pb-2 font-semibold">Duration</th>
                              </tr>
                            </thead>
                            <tbody>
                              {rx.medicines.map((m, idx) => (
                                <tr key={idx} className="border-b border-slate-100 dark:border-slate-800 last:border-0 text-slate-700 dark:text-slate-300 font-medium">
                                  <td className="py-2.5">{m.name}</td>
                                  <td className="py-2.5">{m.dosage}</td>
                                  <td className="py-2.5">{m.duration}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {rx.notes && (
                        <div className="bg-blue-50/50 dark:bg-slate-800 p-3.5 rounded-xl border border-blue-100/50 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          💡 <strong>Doctor's Notes:</strong> {rx.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MEDICAL HISTORY TAB */}
          {activeTab === 'history' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{t('medicalHistory')}</h3>
              {medicalHistory.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-xs">
                  {t('noHistory')}
                </div>
              ) : (
                <div className="space-y-4">
                  {medicalHistory.map((hist) => (
                    <div key={hist.id} className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-2">
                      <div className="flex justify-between items-center">
                        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">{hist.condition}</h4>
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 px-2.5 py-0.5 rounded-full">
                          {hist.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <span>Diagnosed: {hist.diagnosedDate}</span>
                        <span>Attending Practitioner: {hist.doctorName}</span>
                      </div>
                      {hist.notes && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/50 dark:border-slate-700/50 pt-2 mt-1">
                          🗒️ {hist.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FAVORITES TAB */}
          {activeTab === 'favorites' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{t('favDoctors')}</h3>
              {favoriteDoctors.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-xs">
                  No favorite doctors saved yet.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-6">
                  {favoriteDoctors.map((doc) => (
                    <div key={doc.id} className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col justify-between space-y-4">
                      <div className="flex gap-4">
                        <img src={doc.photo} alt={doc.name} className="h-16 w-16 rounded-xl object-cover object-top border border-slate-200 dark:border-slate-700" />
                        <div>
                          <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">{doc.name}</h4>
                          <p className="text-xs font-semibold text-blue-600 dark:text-teal-400">{doc.specialization}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{doc.hospitalName}</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-xs font-semibold pt-2 border-t border-slate-200/40 dark:border-slate-700">
                        <span className="text-slate-500">Fee: <strong className="text-slate-800 dark:text-white">₹{doc.consultationFee}</strong></span>
                        <button
                          onClick={() => navigate(`/book?hospitalId=${doc.hospitalId}&doctorId=${doc.id}`)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-[10px] tracking-wide"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-3">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Notifications Feed</h3>
                {notifications.some(n => !n.isRead) && (
                  <button
                    onClick={handleMarkAllNotifications}
                    className="text-xs font-bold text-blue-600 dark:text-teal-400 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-xs">
                  No notifications.
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-4 rounded-2xl border flex justify-between items-start gap-4 transition ${
                        n.isRead
                          ? 'bg-slate-50/50 dark:bg-slate-900/10 border-slate-100 dark:border-slate-800'
                          : 'bg-blue-50/20 dark:bg-blue-900/5 border-blue-100/50 dark:border-blue-900/30'
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className={`mt-0.5 p-2 rounded-xl ${
                          n.isRead ? 'bg-slate-100 dark:bg-slate-800 text-slate-500' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-teal-400'
                        }`}>
                          <Bell className="h-4.5 w-4.5" />
                        </div>
                        <div className="space-y-1">
                          <h5 className="font-bold text-xs text-slate-900 dark:text-white">{n.title}</h5>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{n.message}</p>
                          <span className="text-[9px] text-slate-400 block pt-1">
                            {new Date(n.createdAt).toLocaleDateString()} @ {new Date(n.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-1">
                        {!n.isRead && (
                          <button
                            onClick={() => handleMarkNotification(n.id)}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-emerald-600"
                            title="Mark as Read"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteNotification(n.id)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-red-500"
                          title="Delete Notification"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
