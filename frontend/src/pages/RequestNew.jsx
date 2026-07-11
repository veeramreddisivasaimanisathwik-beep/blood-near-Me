import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, ArrowRight } from 'lucide-react';
import { api } from '../utils/api';

export default function RequestNew() {
  const navigate = useNavigate();
  const currentUser = api.getCurrentUser();

  const [formData, setFormData] = useState({
    patientName: '',
    bloodGroup: 'O+',
    unitsNeeded: '1',
    urgency: 'URGENT', // CRITICAL, URGENT, PLANNED
    hospitalName: '',
    lat: '40.7580', // Default: Times Square
    lng: '-73.9855',
    contactNumber: currentUser ? currentUser.phone : '',
  });

  const [locStatus, setLocStatus] = useState(''); // 'fetching', 'success', 'error'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('error');
      setError('Geolocation not supported by browser.');
      return;
    }

    setLocStatus('fetching');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData(prev => ({
          ...prev,
          lat: pos.coords.latitude.toFixed(4),
          lng: pos.coords.longitude.toFixed(4),
        }));
        setLocStatus('success');
      },
      (err) => {
        console.error(err);
        setLocStatus('error');
        setError('Location access denied. Using Times Square coordinates.');
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        patientName: formData.patientName,
        bloodGroup: formData.bloodGroup,
        unitsNeeded: parseInt(formData.unitsNeeded),
        urgency: formData.urgency,
        hospitalName: formData.hospitalName,
        lat: parseFloat(formData.lat),
        lng: parseFloat(formData.lng),
        contactNumber: formData.contactNumber,
      };

      const result = await api.createRequest(payload);
      
      // Redirect to the matches view
      navigate(`/request/${result.request.id}/matches`, {
        state: { 
          message: result.message,
          matchedRadius: result.matchedRadius,
          matchesCount: result.matchesCount
        }
      });
    } catch (err) {
      setError(err.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-xl w-full bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
        <div className="text-center mb-6">
          <Heart className="h-10 w-10 text-red-600 mx-auto mb-2 fill-current animate-pulse" />
          <h2 className="text-2xl font-bold text-gray-900">Post Emergency Blood Request</h2>
          <p className="text-sm text-gray-500 mt-1">Our system will instantly alert compatible donors nearby.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm mb-4 border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Patient Name</label>
              <input
                type="text"
                name="patientName"
                required
                value={formData.patientName}
                onChange={handleChange}
                placeholder="Patient Full Name"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Emergency Contact Number</label>
              <input
                type="tel"
                name="contactNumber"
                required
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="Phone for coordination"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-1">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Blood Group</label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition"
              >
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Units Needed</label>
              <input
                type="number"
                name="unitsNeeded"
                min="1"
                required
                value={formData.unitsNeeded}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition"
              />
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Urgency</label>
              <select
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition"
              >
                <option value="CRITICAL">Critical (Immediate)</option>
                <option value="URGENT">Urgent (&lt; 24 Hrs)</option>
                <option value="PLANNED">Planned (Scheduled)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Hospital Name & Branch</label>
            <input
              type="text"
              name="hospitalName"
              required
              value={formData.hospitalName}
              onChange={handleChange}
              placeholder="e.g. St. Jude Hospital, Manhattan"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition"
            />
          </div>

          {/* Location Coordinates block */}
          <div className="pt-2 border-t border-gray-100">
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Hospital Coordinates</label>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <input
                type="text"
                name="lat"
                required
                value={formData.lat}
                onChange={handleChange}
                placeholder="Hospital Latitude"
                className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none"
              />
              <input
                type="text"
                name="lng"
                required
                value={formData.lng}
                onChange={handleChange}
                placeholder="Hospital Longitude"
                className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={detectLocation}
              className={`w-full flex items-center justify-center space-x-1 py-2.5 rounded-xl text-xs font-medium border transition ${
                locStatus === 'success'
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : locStatus === 'fetching'
                  ? 'bg-gray-100 text-gray-500 border-gray-200 animate-pulse'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <MapPin className="h-4 w-4 text-red-600" />
              <span>
                {locStatus === 'fetching' && 'Detecting Hospital Coordinates...'}
                {locStatus === 'success' && 'Coordinates Filled Successfully'}
                {locStatus === 'error' && 'Retry Coordinates Fetch'}
                {!locStatus && 'Detect Current Hospital Location'}
              </span>
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold text-sm transition shadow-sm hover:shadow disabled:opacity-50 mt-6"
          >
            <span>{loading ? 'Submitting & Matching Donors...' : 'Send Live Matching Alert'}</span>
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
