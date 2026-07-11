import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ToggleLeft, ToggleRight, ShieldAlert, Heart, Calendar, Clock, MapPin, Phone, UserCheck, AlertTriangle } from 'lucide-react';
import { api } from '../utils/api';
import { connectSocket, getSocket } from '../utils/socket';

export default function DonorDashboard() {
  const navigate = useNavigate();
  const currentUser = api.getCurrentUser();
  
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Real-time toast alert state
  const [liveAlert, setLiveAlert] = useState(null);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    // Connect socket
    const socket = connectSocket();

    // Fetch appropriate data
    fetchDashboardData();

    // Setup Socket Listeners for Donors
    if (currentUser.role === 'DONOR') {
      socket.on('emergency_request', (data) => {
        // Play notification sound if supported
        try {
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-120.wav');
          audio.volume = 0.5;
          audio.play();
        } catch (e) {
          console.log('Audio playback failed');
        }

        // Show live match alert toast
        setLiveAlert(data);

        // Prepend to requests list
        setRequests(prev => {
          // Check if already in list
          if (prev.some(r => r.id === data.requestId)) return prev;
          return [{
            id: data.requestId,
            patientName: data.patientName,
            bloodGroup: data.bloodGroup,
            unitsNeeded: data.unitsNeeded,
            urgency: data.urgency,
            hospitalName: data.hospitalName,
            distance: data.distance,
            status: 'OPEN',
            createdAt: data.createdAt
          }, ...prev];
        });
      });
    }

    return () => {
      socket.off('emergency_request');
    };
  }, [currentUser, navigate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      if (currentUser.role === 'DONOR') {
        const profileData = await api.getDonorProfile();
        setProfile(profileData);

        const requestList = await api.getRequests();
        setRequests(requestList);
      } else {
        // Requester requests
        const requestList = await api.getRequests();
        setRequests(requestList);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async () => {
    if (!profile) return;
    try {
      const newStatus = !profile.isAvailable;
      const updated = await api.toggleAvailability(newStatus);
      setProfile(prev => ({ ...prev, isAvailable: newStatus }));
    } catch (err) {
      console.error(err);
      setError('Failed to update availability');
    }
  };

  const handleRespond = async (requestId, status) => {
    try {
      await api.respondToRequest(requestId, status);
      // Remove from list or update
      setRequests(prev => prev.filter(r => r.id !== requestId));
      if (liveAlert && liveAlert.requestId === requestId) {
        setLiveAlert(null);
      }
      // Re-fetch details to update eligibility or history
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      setError('Failed to submit response');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-gray-50">
        <Heart className="h-12 w-12 text-red-600 animate-pulse mb-4" />
        <p className="text-gray-500 font-medium">Loading coordination deck...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Error Banner */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-100 flex items-center justify-between shadow-sm">
            <span>{error}</span>
            <button onClick={() => setError('')} className="text-red-500 font-bold">×</button>
          </div>
        )}

        {/* Real-time Socket Banner Toast */}
        {liveAlert && (
          <div className="bg-red-600 text-white p-6 rounded-2xl shadow-lg border-2 border-red-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pulse">
            <div className="flex items-center space-x-3">
              <ShieldAlert className="h-10 w-10 shrink-0 text-white" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider bg-red-800 text-red-200 px-2 py-0.5 rounded inline-block mb-1">
                  CRITICAL: Emergency Match
                </p>
                <p className="font-bold text-lg">
                  {liveAlert.bloodGroup} Needed at {liveAlert.hospitalName} ({liveAlert.distance}km away)
                </p>
                <p className="text-sm opacity-90">
                  Patient: {liveAlert.patientName} | Units: {liveAlert.unitsNeeded} | Urgency: {liveAlert.urgency}
                </p>
              </div>
            </div>
            <div className="flex space-x-2 shrink-0">
              <button
                onClick={() => handleRespond(liveAlert.requestId, 'ACCEPTED')}
                className="bg-white text-red-600 hover:bg-gray-100 font-bold px-4 py-2 rounded-xl text-sm transition"
              >
                I Can Donate
              </button>
              <button
                onClick={() => handleRespond(liveAlert.requestId, 'DECLINED')}
                className="bg-red-800 hover:bg-red-900 text-white font-bold px-4 py-2 rounded-xl text-sm transition"
              >
                Decline
              </button>
            </div>
          </div>
        )}

        {/* Main Section */}
        {currentUser.role === 'DONOR' ? (
          /* ========================================================
             DONOR DASHBOARD VIEW
             ======================================================== */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Availability Status & Profile Card */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Availability Box */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900">Donor Availability</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Toggle to receive emergency matching requests</p>
                </div>
                <button 
                  onClick={handleToggleAvailability}
                  className="focus:outline-none transition-all transform hover:scale-105"
                >
                  {profile?.isAvailable ? (
                    <ToggleRight className="h-12 w-12 text-red-600" />
                  ) : (
                    <ToggleLeft className="h-12 w-12 text-gray-400" />
                  )}
                </button>
              </div>

              {/* Donor Profile Detail Summary */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-red-100 text-red-600 p-2.5 rounded-xl font-black text-xl w-12 h-12 flex items-center justify-center">
                    {profile?.bloodGroup}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{currentUser.name}</h3>
                    <p className="text-xs text-gray-500">Registered Blood Donor</p>
                  </div>
                </div>

                <hr className="border-gray-100" />

                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Gender</span>
                    <span className="font-semibold text-gray-900 capitalize">{profile?.gender?.toLowerCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Age</span>
                    <span className="font-semibold text-gray-900">{profile?.age} yrs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Last Donation</span>
                    <span className="font-semibold text-gray-900 flex items-center">
                      <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                      {profile?.lastDonationDate 
                        ? new Date(profile.lastDonationDate).toLocaleDateString()
                        : 'Never'
                      }
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Medical Eligibility</span>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                      profile?.isEligible 
                        ? 'bg-green-50 text-green-700' 
                        : 'bg-yellow-50 text-yellow-700'
                    }`}>
                      {profile?.isEligible ? 'Eligible to Donate' : 'Temporary Ineligible'}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Live Requests */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Live Emergency Matches</h3>
                    <p className="text-xs text-gray-500">Requests seeking compatible donors in your radius</p>
                  </div>
                  <span className="bg-red-50 text-red-600 text-xs px-2.5 py-1 rounded-full font-bold">
                    {requests.length} Alerts
                  </span>
                </div>

                {requests.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-xl space-y-3">
                    <Clock className="h-10 w-10 text-gray-300 mx-auto" />
                    <p className="text-sm font-semibold text-gray-600">No active matching requests nearby</p>
                    <p className="text-xs text-gray-400">Make sure your availability toggle is ON</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {requests.map((req) => (
                      <div 
                        key={req.id} 
                        className={`p-5 rounded-xl border transition shadow-sm flex flex-col md:flex-row justify-between gap-4 ${
                          req.urgency === 'CRITICAL' 
                            ? 'border-red-200 bg-red-50/20' 
                            : 'border-gray-200 bg-white'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <span className="bg-red-600 text-white font-black px-2 py-0.5 rounded text-sm">
                              {req.bloodGroup}
                            </span>
                            <span className={`text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded ${
                              req.urgency === 'CRITICAL'
                                ? 'bg-red-100 text-red-800'
                                : req.urgency === 'URGENT'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {req.urgency}
                            </span>
                            <span className="text-xs text-gray-400 flex items-center">
                              <MapPin className="h-3 w-3 mr-0.5 text-red-500" />
                              {req.distance}km away
                            </span>
                          </div>
                          <h4 className="font-bold text-gray-900 text-md">{req.hospitalName}</h4>
                          <p className="text-xs text-gray-500">
                            Patient Name: <span className="font-semibold text-gray-700">{req.patientName}</span> | 
                            Units Needed: <span className="font-semibold text-gray-700">{req.unitsNeeded}</span>
                          </p>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0 self-end md:self-center">
                          <button
                            onClick={() => handleRespond(req.id, 'ACCEPTED')}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-xl text-sm transition"
                          >
                            I Can Donate
                          </button>
                          <button
                            onClick={() => handleRespond(req.id, 'DECLINED')}
                            className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 font-semibold px-4 py-2 rounded-xl text-sm transition"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        ) : (
          /* ========================================================
             REQUESTER DASHBOARD VIEW
             ======================================================== */
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Welcome, {currentUser.name}</h2>
                <p className="text-xs text-gray-500">Monitor and create emergency blood requests</p>
              </div>
              <Link
                to="/request/new"
                className="bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-full text-sm font-semibold transition shadow-sm"
              >
                Create Emergency Request
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Your Emergency Request Deck</h3>

              {requests.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-gray-100 rounded-xl space-y-4">
                  <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-gray-600">No requests submitted yet</p>
                    <p className="text-xs text-gray-400">If you are in need of blood, submit a request instantly</p>
                  </div>
                  <Link
                    to="/request/new"
                    className="inline-block bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-xl text-sm font-bold transition"
                  >
                    Post Request
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {requests.map((req) => (
                    <div 
                      key={req.id} 
                      className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition bg-white flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-2">
                            <span className="bg-red-600 text-white font-black px-2.5 py-0.5 rounded text-sm">
                              {req.bloodGroup}
                            </span>
                            <span className={`text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded ${
                              req.urgency === 'CRITICAL'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {req.urgency}
                            </span>
                          </div>
                          
                          <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                            req.status === 'OPEN'
                              ? 'bg-green-50 text-green-700'
                              : req.status === 'FULFILLED'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}>
                            {req.status}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-bold text-gray-800">{req.hospitalName}</h4>
                          <p className="text-xs text-gray-400 mt-0.5">Created: {new Date(req.createdAt).toLocaleString()}</p>
                        </div>

                        <div className="text-xs text-gray-600">
                          Patient Name: <span className="font-semibold text-gray-900">{req.patientName}</span> <br />
                          Units Requested: <span className="font-semibold text-gray-900">{req.unitsNeeded} Unit(s)</span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                        <Link
                          to={`/request/${req.id}/matches`}
                          className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold px-4 py-2 rounded-xl transition flex items-center space-x-1"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          <span>View Live Matches</span>
                        </Link>
                        
                        {req.status === 'OPEN' && (
                          <button
                            onClick={async () => {
                              try {
                                await api.updateRequestStatus(req.id, 'FULFILLED');
                                fetchDashboardData();
                              } catch(e) {
                                console.error(e);
                                setError('Failed to fulfill request');
                              }
                            }}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold px-4 py-2 rounded-xl transition flex items-center space-x-1"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Mark Fulfilled</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
