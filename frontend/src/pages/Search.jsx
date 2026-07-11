import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Circle, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Heart, Search as SearchIcon, MapPin, ShieldAlert, Navigation } from 'lucide-react';
import { api } from '../utils/api';

// Custom SVG Icons for leaflet
const createSearchIcon = () => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center">
        <svg class="w-10 h-12 drop-shadow-xl" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C8.13401 2 5 5.13401 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13401 15.866 2 12 2Z" fill="#1E293B" stroke="white" stroke-width="2"/>
          <circle cx="12" cy="9" r="3" fill="white"/>
        </svg>
      </div>
    `,
    className: 'custom-search-pin',
    iconSize: [40, 48],
    iconAnchor: [20, 48],
    popupAnchor: [0, -44]
  });
};

const createDonorPin = (bloodGroup) => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center">
        <svg class="w-8 h-10 drop-shadow-lg" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C8.13401 2 5 5.13401 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13401 15.866 2 12 2Z" fill="#EF4444" stroke="white" stroke-width="1.5"/>
          <circle cx="12" cy="9" r="4.5" fill="white"/>
        </svg>
        <span class="absolute top-[5px] text-[8px] font-black text-gray-900 select-none">${bloodGroup}</span>
      </div>
    `,
    className: 'custom-donor-search-pin',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -36]
  });
};

export default function Search() {
  const navigate = useNavigate();
  const currentUser = api.getCurrentUser();

  const [bloodGroup, setBloodGroup] = useState('O+');
  const [lat, setLat] = useState('40.7580'); // Times Square NYC default
  const [lng, setLng] = useState('-73.9855');
  const [locStatus, setLocStatus] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    // Run initial search
    handleSearch();
  }, [currentUser]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported by browser.');
      return;
    }

    setLocStatus('fetching');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(4));
        setLng(pos.coords.longitude.toFixed(4));
        setLocStatus('success');
      },
      (err) => {
        console.error(err);
        setLocStatus('error');
        setError('Location access denied. Using Times Square coordinates.');
      }
    );
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setSearching(true);

    try {
      const data = await api.passiveSearch(bloodGroup, parseFloat(lat), parseFloat(lng));
      setResults(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Passive search failed');
    } finally {
      setSearching(false);
    }
  };

  const searchCenter = [parseFloat(lat) || 40.7580, parseFloat(lng) || -73.9855];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 py-6 px-4 sm:px-6 lg:px-8 flex flex-col space-y-6">
      
      {/* Search Bar Config Box */}
      <div className="max-w-7xl mx-auto w-full bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
          <SearchIcon className="h-5 w-5 text-red-600 shrink-0" />
          <span>Passive Donor Locator</span>
        </h2>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4 border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Requested Blood Group</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition"
            >
              {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Search Latitude</label>
            <input
              type="text"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="Latitude"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Search Longitude</label>
            <input
              type="text"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder="Longitude"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={detectLocation}
              title="Get current coordinates"
              className="p-3 border border-gray-200 hover:bg-gray-50 text-gray-500 rounded-xl transition flex items-center justify-center shrink-0"
            >
              <Navigation className="h-5 w-5 text-red-600" />
            </button>
            
            <button
              type="submit"
              disabled={searching}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl text-sm transition shadow-sm hover:shadow disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <span>{searching ? 'Locating...' : 'Search Pools'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Grid: Map & List results */}
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[500px]">
        
        {/* Leaflet map of matches */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[400px] lg:h-auto">
          <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-500">
            <span>Visualized search pool</span>
            <div className="flex space-x-2">
              <span className="flex items-center space-x-1 font-semibold text-gray-600">
                <span className="w-2 h-2 rounded-full bg-slate-900 block"></span>
                <span>Anchor</span>
              </span>
              <span className="flex items-center space-x-1 font-semibold text-gray-600">
                <span className="w-2 h-2 rounded-full bg-red-500 block"></span>
                <span>Donor</span>
              </span>
            </div>
          </div>

          <div className="flex-1 relative z-10">
            <MapContainer center={searchCenter} zoom={11} scrollWheelZoom={true} key={`${lat}-${lng}`}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <Marker position={searchCenter} icon={createSearchIcon()}>
                <Popup>Search Target Center</Popup>
              </Marker>

              {/* Threshold matching rings */}
              <Circle 
                center={searchCenter} 
                radius={10000} 
                pathOptions={{ color: 'red', fillColor: 'transparent', weight: 0.75, dashArray: '5,5' }} 
              />
              <Circle 
                center={searchCenter} 
                radius={25000} 
                pathOptions={{ color: 'orange', fillColor: 'transparent', weight: 0.75, dashArray: '5,5' }} 
              />
              <Circle 
                center={searchCenter} 
                radius={50000} 
                pathOptions={{ color: 'gray', fillColor: 'transparent', weight: 0.5, dashArray: '5,5' }} 
              />

              {results.map(donor => (
                <Marker key={donor.id} position={[donor.lat, donor.lng]} icon={createDonorPin(donor.bloodGroup)}>
                  <Popup>
                    <div className="p-1 font-sans text-xs space-y-1">
                      <p className="font-bold text-gray-900">{donor.name}</p>
                      <p className="text-gray-500">Distance: {donor.distance}km</p>
                      <p className="text-[10px] text-red-500 font-extrabold uppercase">Compatible {donor.bloodGroup}</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* Results List details */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col overflow-hidden max-h-[500px] lg:max-h-none">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900">Ranked Matches</h3>
              <p className="text-xs text-gray-500">Sorted by distance proximity</p>
            </div>
            <span className="bg-red-50 text-red-600 text-xs px-2.5 py-1 rounded-full font-bold">
              {results.length} Donors
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {results.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <MapPin className="h-8 w-8 text-gray-300 mx-auto" />
                <p className="text-xs font-semibold text-gray-600">No compatible donors found nearby</p>
                <p className="text-[10px] text-gray-400">Try changing coordinates or blood types</p>
              </div>
            ) : (
              results.map((d) => (
                <div key={d.id} className="p-4 rounded-xl border border-gray-200 bg-white hover:shadow-md transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-gray-800 text-sm flex items-center space-x-1.5">
                        <span>{d.name}</span>
                        <span className="bg-red-100 text-red-800 text-[10px] font-black px-1.5 py-0.5 rounded">
                          {d.bloodGroup}
                        </span>
                      </h4>
                      <p className="text-[10px] text-gray-400 mt-1 flex items-center">
                        <MapPin className="h-3.5 w-3.5 text-red-500 mr-0.5" />
                        {d.distance} km away
                      </p>
                    </div>

                    <span className="text-[9px] bg-gray-50 border border-gray-200 text-gray-600 font-bold px-2 py-0.5 rounded-full uppercase">
                      Available
                    </span>
                  </div>

                  {/* Private display info card */}
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400">
                    <span>Contact Info:</span>
                    <span className="font-semibold text-gray-500 italic bg-gray-50 px-2 py-1 rounded border border-gray-100">
                      Hidden (Coordinate request needed)
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
