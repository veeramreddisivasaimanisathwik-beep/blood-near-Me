import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, Heart, Activity, Users, PlusCircle, MapPin, CheckCircle, Clock } from 'lucide-react';
import { api } from '../utils/api';

export default function HospitalDashboard() {
  const navigate = useNavigate();
  const currentUser = api.getCurrentUser();

  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'HOSPITAL') {
      navigate('/login');
      return;
    }

    fetchHospitalPortalData();
  }, [currentUser, navigate]);

  const fetchHospitalPortalData = async () => {
    setLoading(true);
    try {
      const statsData = await api.getStats();
      setStats(statsData);

      const requestList = await api.getRequests();
      setRequests(requestList);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch hospital metrics');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (requestId, newStatus) => {
    try {
      await api.updateRequestStatus(requestId, newStatus);
      fetchHospitalPortalData(); // Refresh list & stats
    } catch (err) {
      console.error(err);
      setError('Failed to update request state');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-gray-50">
        <Heart className="h-12 w-12 text-red-600 animate-pulse mb-4" />
        <p className="text-gray-500 font-medium">Booting Hospital Portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
              <ShieldAlert className="h-6 w-6 text-red-600 shrink-0" />
              <span>Hospital Coordination Portal</span>
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Logged in as: <span className="font-semibold text-gray-800">{currentUser.name}</span>
            </p>
          </div>
          <Link
            to="/request/new"
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-full text-sm font-semibold transition flex items-center space-x-1.5 shadow-sm"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Create Emergency Alert</span>
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-100 flex items-center justify-between shadow-sm">
            <span>{error}</span>
            <button onClick={() => setError('')} className="text-red-500 font-bold">×</button>
          </div>
        )}

        {/* Analytics Section */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
              <div className="p-3.5 bg-red-50 text-red-600 rounded-xl">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs text-gray-400 block font-semibold uppercase">Total Donors</span>
                <span className="text-2xl font-bold text-gray-950">{stats.totalDonors}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
              <div className="p-3.5 bg-green-50 text-green-600 rounded-xl">
                <Activity className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs text-gray-400 block font-semibold uppercase">Available Donors</span>
                <span className="text-2xl font-bold text-gray-950">{stats.availableDonors}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
              <div className="p-3.5 bg-yellow-50 text-yellow-600 rounded-xl">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs text-gray-400 block font-semibold uppercase">Active Requests</span>
                <span className="text-2xl font-bold text-gray-950">{stats.requests.open}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
              <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs text-gray-400 block font-semibold uppercase">Fulfilled Requests</span>
                <span className="text-2xl font-bold text-gray-950">{stats.requests.fulfilled}</span>
              </div>
            </div>
          </div>
        )}

        {/* Breakdown & Requests Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Blood group inventory stats table */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Donor Group Distribution</h3>
              <p className="text-xs text-gray-500 mb-6">Total verified donors by blood type</p>
            </div>

            {stats?.bloodGroups && (
              <div className="space-y-4">
                {Object.entries(stats.bloodGroups).map(([group, count]) => {
                  const percent = stats.totalDonors > 0 ? (count / stats.totalDonors) * 100 : 0;
                  return (
                    <div key={group} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-gray-700">{group}</span>
                        <span className="text-gray-900">{count} Donor(s)</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-red-600 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Requests Coordination Deck */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-6">Active Emergency Requests Desk</h3>

            {requests.length === 0 ? (
              <div className="text-center py-16 border-2 border-dashed border-gray-100 rounded-xl space-y-4">
                <Clock className="h-10 w-10 text-gray-300 mx-auto" />
                <p className="text-sm font-semibold text-gray-600">No requests filed on the portal</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left text-gray-500">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50 font-bold">
                    <tr>
                      <th className="px-4 py-3">Patient</th>
                      <th className="px-4 py-3">Blood Group</th>
                      <th className="px-4 py-3">Urgency</th>
                      <th className="px-4 py-3">Hospital</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map(req => (
                      <tr key={req.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                        <td className="px-4 py-4 font-bold text-gray-900">{req.patientName}</td>
                        <td className="px-4 py-4">
                          <span className="bg-red-100 text-red-800 text-xs font-black px-2 py-0.5 rounded">
                            {req.bloodGroup}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                            req.urgency === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {req.urgency}
                          </span>
                        </td>
                        <td className="px-4 py-4 font-medium">{req.hospitalName}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                            req.status === 'OPEN'
                              ? 'bg-green-50 text-green-700'
                              : req.status === 'FULFILLED'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 space-x-2 whitespace-nowrap">
                          <Link
                            to={`/request/${req.id}/matches`}
                            className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold px-3 py-1.5 rounded-lg transition"
                          >
                            Track Map
                          </Link>
                          
                          {req.status === 'OPEN' && (
                            <button
                              onClick={() => handleUpdateStatus(req.id, 'FULFILLED')}
                              className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-lg transition"
                            >
                              Fulfill
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
