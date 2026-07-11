import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { Heart, MapPin, Phone, Clock, ShieldAlert, ArrowLeft, Check, X, ShieldCheck } from 'lucide-react';
import { api } from '../utils/api';
import { connectSocket } from '../utils/socket';

// Helper to create beautiful custom SVG markers to bypass Vite leaflet asset-path issues
const createDonorIcon = (status, bloodGroup) => {
  let color = '#EAB308'; // Default Pending: Yellow
  if (status === 'ACCEPTED') color = '#22C55E'; // Green
  if (status === 'DECLINED') color = '#EF4444'; // Red

  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center">
        <div class="${status === 'PENDING' ? 'marker-pulse' : ''}">
          <svg class="w-8 h-10 drop-shadow-lg" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C8.13401 2 5 5.13401 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13401 15.866 2 12 2Z" fill="${color}" stroke="white" stroke-width="1.5"/>
            <circle cx="12" cy="9" r="4.5" fill="white"/>
          </svg>
        </div>
        <span class="absolute top-[5px] text-[8px] font-black text-gray-900 select-none">${bloodGroup}</span>
      </div>
    `,
    className: 'custom-leaflet-donor-icon',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -36]
  });
};

const createHospitalIcon = () => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center">
        <svg class="w-10 h-12 drop-shadow-xl" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C8.13401 2 5 5.13401 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13401 15.866 2 12 2Z" fill="#1E293B" stroke="white" stroke-width="2"/>
          <rect x="10" y="6" width="4" height="7" fill="white" rx="0.5"/>
          <rect x="8.5" y="7.5" width="7" height="4" fill="white" rx="0.5"/>
        </svg>
      </div>
    `,
    className: 'custom-leaflet-hospital-icon',
    iconSize: [40, 48],
    iconAnchor: [20, 48],
    popupAnchor: [0, -44]
  });
};

export default function MatchView() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Custom message passed from request submission redirects
  const [matchingAlert, setMatchingAlert] = useState(location.state?.message || '');

  useEffect(() => {
    fetchMatchesData();

    // Connect socket and join the request coordination room
    const socket = connectSocket();
    socket.emit('join_request', id);

    // Listen for live donor responses
    socket.on('donor_responded', (data) => {
      // Play a positive sound on acceptance if supported
      if (data.status === 'ACCEPTED') {
        try {
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2019/2019-120.wav');
          audio.volume = 0.5;
          audio.play();
        } catch (e) {
          console.log('Audio playback failed');
        }
      }

      setMatches(prev => {
        // Map updates to existing matches or append if new
        const exists = prev.some(m => m.id === data.donorId);
        if (exists) {
          return prev.map(m => {
            if (m.id === data.donorId) {
              return { ...m, status: data.status, phone: data.phone };
            }
            return m;
          }).sort((a, b) => {
            if (a.status === 'ACCEPTED' && b.status !== 'ACCEPTED') return -1;
            if (a.status !== 'ACCEPTED' && b.status === 'ACCEPTED') return 1;
            return a.distance - b.distance;
          });
        } else {
          return [...prev, {
            id: data.donorId,
            name: data.name,
            bloodGroup: data.bloodGroup,
            lat: data.lat,
            lng: data.lng,
            distance: data.distance,
            status: data.status,
            phone: data.phone
          }].sort((a, b) => {
            if (a.status === 'ACCEPTED' && b.status !== 'ACCEPTED') return -1;
            if (a.status !== 'ACCEPTED' && b.status === 'ACCEPTED') return 1;
            return a.distance - b.distance;
          });
        }
      });
    });

    socket.on('request_status_changed', (data) => {
      if (data.requestId === id) {
        setRequest(prev => prev ? { ...prev, status: data.status } : null);
      }
    });

    return () => {
      socket.emit('leave_request', id);
      socket.off('donor_responded');
      socket.off('request_status_changed');
    };
  }, [id]);

  const fetchMatchesData = async () => {
    try {
      const data = await api.getRequestMatches(id);
      setRequest(data.request);
      setMatches(data.matches);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch matched donor statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleFulfill = async () => {
    try {
      await api.updateRequestStatus(id, 'FULFILLED');
      setRequest(prev => ({ ...prev, status: 'FULFILLED' }));
    } catch (err) {
      console.error(err);
      setError('Failed to close request');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-gray-50">
        <Heart className="h-12 w-12 text-red-600 animate-pulse mb-4" />
        <p className="text-gray-500 font-medium">Booting Live Matching Interface...</p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm">
          <ShieldAlert className="h-12 w-12 text-red-600 mx-auto" />
          <h2 className="text-xl font-bold text-gray-900">Request Not Found</h2>
          <p className="text-sm text-gray-500">The request ID may have expired or is invalid.</p>
          <Link to="/donor/dashboard" className="inline-block bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-bold">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Calculate coordinates for map center
  const mapCenter = [request.lat, request.lng];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 py-6 px-4 sm:px-6 lg:px-8 flex flex-col space-y-6">
      
      {/* Top Banner Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 max-w-7xl mx-auto w-full bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center space-x-3">
          <Link to="/donor/dashboard" className="p-2 hover:bg-gray-100 rounded-full transition text-gray-500">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-gray-900">Emergency Match Tracking</h2>
              <span className={`px-2 py-0.5 text-xs font-black rounded-full uppercase ${
                request.status === 'OPEN' ? 'bg-green-50 text-green-700 animate-pulse' : 'bg-blue-50 text-blue-700'
              }`}>
                {request.status}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">Request ID: <code className="font-mono bg-gray-50 px-1 py-0.5 rounded border">{request.id.slice(0,8)}...</code></p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {request.status === 'OPEN' && (
            <button
              onClick={handleFulfill}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-sm transition flex items-center space-x-1 shadow-sm"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Mark Request Fulfilled</span>
            </button>
          )}
        </div>
      </div>

      {/* Matching Success alert toast */}
      {matchingAlert && (
        <div className="max-w-7xl mx-auto w-full bg-green-50 border border-green-200 text-green-800 p-4 rounded-xl text-sm font-semibold flex items-center justify-between shadow-sm">
          <span>{matchingAlert}</span>
          <button onClick={() => setMatchingAlert('')} className="text-green-600 font-bold text-lg leading-none">×</button>
        </div>
      )}

      {/* Main Split Layout */}
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[500px]">
        
        {/* Left 2 Columns: Map View */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[500px] lg:h-auto">
          <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Live Proximity Map</span>
            <div className="flex space-x-3 text-xs">
              <span className="flex items-center space-x-1 font-semibold text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-900 block border border-white"></span>
                <span>Hospital</span>
              </span>
              <span className="flex items-center space-x-1 font-semibold text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 block border border-white"></span>
                <span>Accepted</span>
              </span>
              <span className="flex items-center space-x-1 font-semibold text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 block border border-white"></span>
                <span>Pending</span>
              </span>
            </div>
          </div>

          <div className="flex-1 relative z-10">
            <MapContainer center={mapCenter} zoom={12} scrollWheelZoom={true}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {/* Hospital Location */}
              <Marker position={mapCenter} icon={createHospitalIcon()}>
                <Popup>
                  <div className="p-1 space-y-1 font-sans text-xs">
                    <p className="font-bold text-gray-900">{request.hospitalName}</p>
                    <p className="text-gray-500">Patient: {request.patientName}</p>
                    <p className="text-red-600 font-extrabold">{request.bloodGroup} Needed ({request.unitsNeeded} Units)</p>
                  </div>
                </Popup>
              </Marker>

              {/* Dynamic radius rings (10km default) */}
              <Circle 
                center={mapCenter} 
                radius={10000} 
                pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.05, weight: 1, dashArray: '5,5' }} 
              />
              <Circle 
                center={mapCenter} 
                radius={25000} 
                pathOptions={{ color: 'orange', fillColor: 'transparent', weight: 0.75, dashArray: '5,5' }} 
              />

              {/* Donor Markers */}
              {matches.map(m => (
                <Marker key={m.id} position={[m.lat, m.lng]} icon={createDonorIcon(m.status, m.bloodGroup)}>
                  <Popup>
                    <div className="p-1 space-y-1.5 font-sans text-xs min-w-[150px]">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-gray-900">{m.name}</span>
                        <span className="font-black text-red-600">{m.bloodGroup}</span>
                      </div>
                      <p className="text-gray-500">{m.distance}km away</p>
                      <p className={`font-semibold ${
                        m.status === 'ACCEPTED' ? 'text-green-600' : m.status === 'DECLINED' ? 'text-red-500' : 'text-yellow-600'
                      }`}>
                        Status: {m.status}
                      </p>
                      {m.status === 'ACCEPTED' ? (
                        <div className="flex items-center space-x-1 bg-green-50 text-green-700 px-2 py-1 rounded border border-green-100 font-bold mt-1">
                          <Phone className="h-3 w-3 shrink-0" />
                          <a href={`tel:${m.phone}`}>{m.phone}</a>
                        </div>
                      ) : (
                        <p className="text-[10px] text-gray-400 bg-gray-50 p-1 rounded border border-gray-100 mt-1 italic">
                          Phone hidden until acceptance
                        </p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* Right 1 Column: Responders List */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col overflow-hidden max-h-[500px] lg:max-h-none">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900">Donor Responders</h3>
              <p className="text-xs text-gray-500">Live list sorted by status & proximity</p>
            </div>
            <span className="bg-red-50 text-red-600 text-xs px-2 py-1 rounded-full font-bold">
              {matches.filter(m => m.status === 'ACCEPTED').length} Accepted
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {matches.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <Clock className="h-8 w-8 text-gray-300 mx-auto animate-spin" />
                <p className="text-xs font-semibold text-gray-600">Matching nearby donors...</p>
                <p className="text-[10px] text-gray-400">Expanding search circle up to 50km if needed</p>
              </div>
            ) : (
              matches.map((m) => (
                <div 
                  key={m.id} 
                  className={`p-4 rounded-xl border transition shadow-sm ${
                    m.status === 'ACCEPTED'
                      ? 'border-green-200 bg-green-50/10'
                      : m.status === 'DECLINED'
                      ? 'border-red-100 bg-red-50/10 opacity-60'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm flex items-center space-x-1.5">
                        <span>{m.name}</span>
                        <span className="bg-red-100 text-red-800 text-[10px] font-black px-1.5 py-0.5 rounded">
                          {m.bloodGroup}
                        </span>
                      </h4>
                      <p className="text-[10px] text-gray-400 flex items-center mt-0.5">
                        <MapPin className="h-3 w-3 mr-0.5 text-red-500" />
                        {m.distance} km away
                      </p>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-0.5 uppercase ${
                      m.status === 'ACCEPTED'
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : m.status === 'DECLINED'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-yellow-50 text-yellow-700'
                    }`}>
                      {m.status === 'ACCEPTED' && <Check className="h-3 w-3" />}
                      {m.status === 'DECLINED' && <X className="h-3 w-3" />}
                      <span>{m.status}</span>
                    </span>
                  </div>

                  {m.status === 'ACCEPTED' ? (
                    <div className="mt-3 pt-3 border-t border-green-100 flex items-center justify-between">
                      <span className="text-[10px] text-gray-500 font-medium">Contact Details:</span>
                      <a
                        href={`tel:${m.phone}`}
                        className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1 transition shadow-sm"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>{m.phone}</span>
                      </a>
                    </div>
                  ) : (
                    <div className="mt-2 text-[10px] text-gray-400 italic bg-gray-50 p-2 rounded border border-gray-100">
                      Donor's phone is hidden until request is accepted.
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
