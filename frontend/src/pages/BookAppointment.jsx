import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, UserCheck, Calendar, Clock, HeartHandshake, UploadCloud, 
  CheckCircle, ArrowRight, ShieldAlert, Award, FileText
} from 'lucide-react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

export default function BookAppointment() {
  const navigate = useNavigate();
  const { t } = useApp();
  const [searchParams] = useSearchParams();
  const urlHospitalId = searchParams.get('hospitalId') || '';
  const urlDoctorId = searchParams.get('doctorId') || '';

  // Form State
  const [selectedHospitalId, setSelectedHospitalId] = useState(urlHospitalId);
  const [selectedDoctorId, setSelectedDoctorId] = useState(urlDoctorId);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [consultationType, setConsultationType] = useState('OFFLINE');
  const [reason, setReason] = useState('');
  const [reportFile, setReportFile] = useState(null);

  // Directories state
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);

  // UI state
  const [step, setStep] = useState(1); // 1: Choose Hospital/Doctor, 2: Slot/Details, 3: Success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdAppointment, setCreatedAppointment] = useState(null);

  // QR Canvas Ref
  const qrCanvasRef = useRef(null);

  useEffect(() => {
    // Load all hospitals
    api.getHospitals().then(setHospitals).catch(console.error);
  }, []);

  useEffect(() => {
    // Load doctors when hospital changes
    if (selectedHospitalId) {
      api.getHospitalDetails(selectedHospitalId)
        .then((data) => {
          setDoctors(data.doctors);
          // If we had a preselected doctor not in this hospital, clear it
          if (!data.doctors.some(d => d.id === selectedDoctorId)) {
            setSelectedDoctorId('');
          }
        })
        .catch(console.error);
    } else {
      setDoctors([]);
      setSelectedDoctorId('');
    }
  }, [selectedHospitalId]);

  useEffect(() => {
    // Load slots when doctor changes
    if (selectedDoctorId && doctors.length > 0) {
      const doc = doctors.find(d => d.id === selectedDoctorId);
      if (doc) {
        setAvailableSlots(doc.availableSlots);
      }
    } else {
      setAvailableSlots([]);
    }
  }, [selectedDoctorId, doctors]);

  // Generate QR Code on canvas
  useEffect(() => {
    if (step === 3 && createdAppointment && qrCanvasRef.current) {
      const qrText = `APT:${createdAppointment.appointmentNumber}|PATIENT:${createdAppointment.patientId}|DOCTOR:${createdAppointment.doctorId}`;
      QRCode.toCanvas(qrCanvasRef.current, qrText, { width: 160, margin: 1 }, (error) => {
        if (error) console.error('QR code generation error:', error);
      });
    }
  }, [step, createdAppointment]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setReportFile(e.target.files[0]);
    }
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!selectedHospitalId || !selectedDoctorId) {
        setError('Please select both hospital and doctor.');
        return;
      }
      setError('');
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    if (step === 2) {
      setError('');
      setStep(1);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!date || !timeSlot || !reason) {
      setError('Please fill in all slots, date, and consultation details.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const bookingPayload = {
        hospitalId: selectedHospitalId,
        doctorId: selectedDoctorId,
        date,
        timeSlot,
        consultationType,
        reason,
        reportName: reportFile ? reportFile.name : null
      };

      const result = await api.bookAppointment(bookingPayload);
      setCreatedAppointment(result);
      setStep(3);
    } catch (err) {
      setError(err.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const activeHospital = hospitals.find(h => h.id === selectedHospitalId);
  const activeDoctor = doctors.find(d => d.id === selectedDoctorId);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Schedule Consultation</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Book online telehealth or physical doctor appointments in a few steps.
        </p>
      </div>

      {/* Stepper Indicators */}
      {step < 3 && (
        <div className="flex items-center justify-center gap-4">
          <div className={`flex items-center gap-2 text-xs font-bold ${step === 1 ? 'text-blue-600 dark:text-teal-400' : 'text-slate-400'}`}>
            <span className="h-6 w-6 rounded-full border-2 flex items-center justify-center border-current">1</span>
            <span>Institution Selection</span>
          </div>
          <div className="h-0.5 w-12 bg-slate-200 dark:bg-slate-700"></div>
          <div className={`flex items-center gap-2 text-xs font-bold ${step === 2 ? 'text-blue-600 dark:text-teal-400' : 'text-slate-400'}`}>
            <span className="h-6 w-6 rounded-full border-2 flex items-center justify-center border-current">2</span>
            <span>Date & Details</span>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-xs flex items-center gap-2 font-semibold">
          <ShieldAlert className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: SELECT HOSPITAL & DOCTOR */}
      {step === 1 && (
        <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
          <div className="flex items-center gap-2.5 text-blue-600 dark:text-teal-400">
            <Building2 className="h-5 w-5" />
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Select Hospital & Doctor</h3>
          </div>

          <div className="space-y-4">
            {/* Hospital Dropdown */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Hospital Network</label>
              <select
                value={selectedHospitalId}
                onChange={(e) => setSelectedHospitalId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 rounded-xl text-sm focus:outline-none dark:text-white"
              >
                <option value="">Select a Hospital</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>{h.logo} {h.name}</option>
                ))}
              </select>
            </div>

            {/* Doctor Dropdown */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Consulting Specialist</label>
              <select
                value={selectedDoctorId}
                disabled={!selectedHospitalId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 rounded-xl text-sm focus:outline-none dark:text-white disabled:opacity-50"
              >
                <option value="">Select a Doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Preselected Doctor Information Card */}
          {activeDoctor && (
            <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-750 flex gap-4 text-xs">
              <img src={activeDoctor.photo} alt={activeDoctor.name} className="h-16 w-16 rounded-xl object-cover object-top" />
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-900 dark:text-white">{activeDoctor.name}</h4>
                <p className="font-semibold text-blue-600 dark:text-teal-400">{activeDoctor.specialization}</p>
                <div className="flex gap-4 pt-1 font-semibold text-slate-500 dark:text-slate-400">
                  <span>Fee: ₹{activeDoctor.consultationFee}</span>
                  <span>Rating: ⭐ {activeDoctor.rating}</span>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleNextStep}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-md"
          >
            <span>Proceed to Details</span>
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </div>
      )}

      {/* STEP 2: FILL APPOINTMENT DETAILS */}
      {step === 2 && (
        <form onSubmit={handleBookingSubmit} className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
          <div className="flex items-center gap-2.5 text-blue-600 dark:text-teal-400">
            <UserCheck className="h-5 w-5" />
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Consultation Details</h3>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Consultation Type */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Consultation Mode</label>
              <select
                value={consultationType}
                onChange={(e) => setConsultationType(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 rounded-xl text-sm focus:outline-none dark:text-white"
              >
                <option value="OFFLINE">In-Person Clinic Visit</option>
                <option value="ONLINE">Online Video Consult</option>
              </select>
            </div>

            {/* Date Selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Preferred Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 rounded-xl text-sm focus:outline-none dark:text-white"
              />
            </div>
          </div>

          {/* Time slot grid Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Available Time Slots</label>
            {availableSlots.length === 0 ? (
              <p className="text-xs text-slate-450 italic">Please select a doctor to load active slots.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {availableSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                      timeSlot === slot
                        ? 'bg-blue-600 border-blue-600 text-white dark:bg-teal-500 dark:border-teal-500'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-750 dark:text-slate-300 hover:bg-slate-55'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reason for Visit */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Reason for Consultation</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Briefly explain symptoms e.g., Chest discomfort for 2 days..."
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 rounded-xl text-sm focus:outline-none dark:text-white"
            ></textarea>
          </div>

          {/* Upload Reports Mock */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Upload Previous Medical Reports (Optional)</label>
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-blue-500/40 rounded-2xl p-6 text-center cursor-pointer transition relative">
              <input
                type="file"
                id="report-file"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <UploadCloud className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              {reportFile ? (
                <div className="space-y-1">
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-450 truncate">{reportFile.name}</p>
                  <p className="text-[10px] text-slate-400">{(reportFile.size / 1024).toFixed(1)} KB • Click to swap</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-350">Drag & drop files or click to upload</p>
                  <p className="text-[10px] text-slate-400">Supports PDF, PNG, JPG up to 10MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-2">
            <button
              type="button"
              onClick={handlePrevStep}
              className="flex-1 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-bold py-3 rounded-xl transition flex items-center justify-center disabled:opacity-50 text-xs shadow-md"
            >
              {loading ? 'Processing Appointment...' : 'Confirm Appointment'}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: SUCCESS OVERLAY */}
      {step === 3 && createdAppointment && (
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-xl text-center space-y-6 max-w-md mx-auto"
        >
          <div className="bg-emerald-100 dark:bg-emerald-500/10 p-4 rounded-full text-emerald-600 dark:text-emerald-450 w-fit mx-auto animate-bounce">
            <CheckCircle className="h-10 w-10" />
          </div>

          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Appointment Confirmed!</h3>
            <p className="text-xs text-slate-500 mt-1">
              Your appointment slot has been successfully recorded.
            </p>
          </div>

          {/* QR Code Canvas */}
          <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl w-fit mx-auto border border-slate-100 dark:border-slate-800">
            <canvas ref={qrCanvasRef}></canvas>
            <span className="text-[10px] font-extrabold text-slate-450 block mt-2 uppercase tracking-wider">{createdAppointment.appointmentNumber}</span>
          </div>

          {/* Details list summary */}
          <div className="text-left text-xs bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl space-y-2 border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-450">Physician</span>
              <span className="font-bold text-slate-800 dark:text-white">{activeDoctor?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-450">Facility</span>
              <span className="font-bold text-slate-800 dark:text-white">{activeHospital?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-450">Scheduled Slot</span>
              <span className="font-bold text-slate-800 dark:text-white">{createdAppointment.date} @ {createdAppointment.timeSlot}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-450">Consultation Type</span>
              <span className="font-bold text-slate-800 dark:text-white uppercase">{createdAppointment.consultationType}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Link
              to="/dashboard"
              className="flex-1 text-center py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              Go to Dashboard
            </Link>
            <button
              onClick={() => window.print()}
              className="flex-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold py-3 rounded-xl text-xs hover:opacity-90 transition"
            >
              Print Ticket
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
