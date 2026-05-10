import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import {
  Users, Map, Hotel, UserCheck, Shield, TrendingUp,
  CheckCircle, XCircle, ToggleLeft, ToggleRight, Star,
  MapPin, DollarSign, Flag, Trash2, Eye, Search, AlertTriangle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'overview', label: 'Overview', path: '/admin' },
  { id: 'users',    label: 'Users',    path: '/admin/users' },
  { id: 'guides',   label: 'Guides',   path: '/admin/guides' },
  { id: 'hotels',   label: 'Hotels',   path: '/admin/hotels' },
  { id: 'reports',  label: 'Reports',  path: '/admin/reports' },
];

// Static mock reports — replace with a Report model in production
const MOCK_REPORTS = [];

export default function Admin() {
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab = TABS.find(t => t.path === location.pathname)?.id || 'overview';

  const [stats, setStats]               = useState(null);
  const [users, setUsers]               = useState([]);
  const [guides, setGuides]             = useState([]);
  const [hotels, setHotels]             = useState([]);
  const [reports, setReports]           = useState(MOCK_REPORTS);
  const [loading, setLoading]           = useState(true);
  const [userSearch, setUserSearch]     = useState('');
  const [guideSearch, setGuideSearch]   = useState('');
  const [hotelSearch, setHotelSearch]   = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/admin/guides/all'),
      api.get('/admin/hotels'),
      api.get('/admin/reports'),
    ]).then(([s, u, g, h, r]) => {
      setStats(s.data);
      setUsers(u.data);
      setGuides(g.data);
      setHotels(h.data);
      setReports(r.data);
    }).catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const toggleUser = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle`);
      setUsers(users.map(u => u._id === id ? data : u));
      toast.success(`User ${data.isActive ? 'activated' : 'deactivated'}`);
    } catch { toast.error('Failed to update user'); }
  };

  const approveGuide = async (id) => {
    try {
      const { data } = await api.put(`/admin/guides/${id}/approve`);
      setGuides(guides.map(g => g._id === id ? { ...g, isApproved: true, status: 'approved' } : g));
      toast.success('Guide approved!');
    } catch { toast.error('Failed to approve guide'); }
  };

  const rejectGuide = async (id) => {
    try {
      const { data } = await api.put(`/admin/guides/${id}/reject`);
      setGuides(guides.map(g => g._id === id ? { ...g, isApproved: false, status: 'rejected' } : g));
      toast.success('Guide rejected');
    } catch { toast.error('Failed to reject guide'); }
  };

  const toggleHotel = async (id) => {
    try {
      const { data } = await api.put(`/admin/hotels/${id}/toggle`);
      setHotels(hotels.map(h => h._id === id ? data : h));
      toast.success(`Hotel marked as ${data.isAvailable ? 'available' : 'unavailable'}`);
    } catch { toast.error('Failed to update hotel'); }
  };

  const deleteHotel = async (id) => {
    if (!confirm('Delete this hotel permanently?')) return;
    try {
      await api.delete(`/admin/hotels/${id}`);
      setHotels(hotels.filter(h => h._id !== id));
      toast.success('Hotel deleted');
    } catch { toast.error('Failed to delete hotel'); }
  };

  const clearSeededHotels = async () => {
    try {
      const { data } = await api.delete('/admin/hotels-clear-seeded');
      // Remove seeded hotels from local state
      const seededNames = ['Green Valley Resort', 'Beachside Haven', 'Heritage Palace Hotel'];
      setHotels(h => h.filter(hotel => !seededNames.includes(hotel.name)));
      if (data.deletedCount > 0) toast.success(`Removed ${data.deletedCount} demo hotel(s)`);
    } catch { /* silently ignore if already cleared */ }
  };

  // Auto-clear seeded hotels on first load
  useEffect(() => { clearSeededHotels(); }, []);

  const resolveReport = async (id) => {
    try {
      const { data } = await api.put(`/admin/reports/${id}/resolve`);
      setReports(reports.map(r => r._id === id ? data : r));
      toast.success('Report marked as resolved');
    } catch { toast.error('Failed to resolve report'); }
  };

  const dismissReport = async (id) => {
    try {
      const { data } = await api.put(`/admin/reports/${id}/dismiss`);
      setReports(reports.map(r => r._id === id ? data : r));
      toast.success('Report dismissed');
    } catch { toast.error('Failed to dismiss report'); }
  };

  const filteredUsers  = users.filter(u => u.name?.toLowerCase().includes(userSearch.toLowerCase()) || u.email?.toLowerCase().includes(userSearch.toLowerCase()));
  const filteredGuides = guides.filter(g => g.user?.name?.toLowerCase().includes(guideSearch.toLowerCase()) || g.location?.toLowerCase().includes(guideSearch.toLowerCase()));
  const filteredHotels = hotels.filter(h => h.name?.toLowerCase().includes(hotelSearch.toLowerCase()) || h.city?.toLowerCase().includes(hotelSearch.toLowerCase()));

  const roleChartData = stats?.roleStats?.map(r => ({ name: r._id, count: r.count })) || [];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="text-2xl font-bold flex items-center gap-3"><Shield className="w-7 h-7" />Admin Dashboard</h1>
        <p className="text-white/70 mt-1">Platform monitoring & management</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users',  value: stats?.users,  icon: Users,     color: 'bg-green-500' },
          { label: 'Total Trips',  value: stats?.trips,  icon: Map,       color: 'bg-emerald-500' },
          { label: 'Guides',       value: stats?.guides, icon: UserCheck, color: 'bg-teal-500' },
          { label: 'Hotels',       value: stats?.hotels, icon: Hotel,     color: 'bg-cyan-500' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card flex items-center gap-4">
            <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{value || 0}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => navigate(tab.path)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-green-600 text-white shadow-md' : 'bg-white text-gray-600 border border-green-200 hover:border-green-400'}`}>
            {tab.label}
            {tab.id === 'guides' && guides.filter(g => !g.isApproved).length > 0 && (
              <span className="ml-1.5 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                {guides.filter(g => !g.isApproved).length}
              </span>
            )}
            {tab.id === 'reports' && reports.filter(r => r.status === 'pending').length > 0 && (
              <span className="ml-1.5 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                {reports.filter(r => r.status === 'pending').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />User Distribution by Role
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={roleChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Pending Guide Approvals', value: guides.filter(g => !g.isApproved).length, color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200', action: () => navigate('/admin/guides') },
              { label: 'Pending Reports', value: reports.filter(r => r.status === 'pending').length, color: 'text-red-600', bg: 'bg-red-50 border-red-200', action: () => navigate('/admin/reports') },
              { label: 'Total Hotels Listed', value: hotels.length, color: 'text-green-600', bg: 'bg-green-50 border-green-200', action: () => navigate('/admin/hotels') },
              { label: 'Total Registered Users', value: users.length, color: 'text-teal-600', bg: 'bg-teal-50 border-teal-200', action: () => navigate('/admin/users') },
            ].map(({ label, value, color, bg, action }) => (
              <button key={label} onClick={action} className={`w-full card p-4 flex items-center justify-between border ${bg} hover:shadow-md transition-shadow`}>
                <span className="text-sm font-medium text-gray-700">{label}</span>
                <span className={`text-2xl font-bold ${color}`}>{value}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── USERS ── */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
            <input className="input-field pl-10" placeholder="Search users by name or email..."
              value={userSearch} onChange={e => setUserSearch(e.target.value)} />
          </div>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-green-50 border-b border-green-200">
                  <tr>
                    {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400">No users found</td></tr>
                  ) : filteredUsers.map(u => (
                    <tr key={u._id} className="hover:bg-green-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm flex-shrink-0">
                            {u.name?.[0]?.toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-800 text-sm">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs capitalize ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : u.role === 'guide' ? 'bg-teal-100 text-teal-700' : u.role === 'hotel_owner' ? 'bg-blue-100 text-blue-700' : 'badge-green'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleUser(u._id)}
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                          className={`p-1.5 rounded-lg transition-colors ${u.isActive ? 'text-red-500 hover:bg-red-50' : 'text-green-500 hover:bg-green-50'}`}>
                          {u.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── GUIDES ── */}
      {activeTab === 'guides' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
            <input className="input-field pl-10" placeholder="Search guides by name or location..."
              value={guideSearch} onChange={e => setGuideSearch(e.target.value)} />
          </div>
          {filteredGuides.length === 0 ? (
            <div className="card p-12 text-center">
              <UserCheck className="w-16 h-16 text-green-200 mx-auto mb-4" />
              <p className="text-gray-500">No guides registered yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredGuides.map(guide => (
                <div key={guide._id} className="card p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                        {guide.user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-bold text-gray-800">{guide.user?.name}</p>
                          <span className={`badge text-xs ${
                            guide.status === 'approved' || guide.isApproved
                              ? 'badge-green'
                              : guide.status === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {guide.status === 'approved' || guide.isApproved ? '✓ Approved' : guide.status === 'rejected' ? '✗ Rejected' : 'Pending'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{guide.user?.email}</p>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-green-500" />{guide.location}</span>
                          <span>{guide.experience} yrs exp</span>
                          <span className="flex items-center gap-1"><DollarSign className="w-3 h-3 text-green-500" />₹{guide.pricePerDay}/day</span>
                          <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />{guide.rating || 'New'}</span>
                        </div>
                        {guide.specialization?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {guide.specialization.map(s => <span key={s} className="badge badge-green text-xs">{s}</span>)}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {(guide.status !== 'approved' && !guide.isApproved) && (
                        <button onClick={() => approveGuide(guide._id)} className="btn-primary text-sm py-2 px-4">
                          <CheckCircle className="w-4 h-4" /> Approve
                        </button>
                      )}
                      {(guide.status === 'approved' || guide.isApproved) && (
                        <button onClick={() => rejectGuide(guide._id)} className="flex items-center gap-1.5 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white text-sm rounded-xl transition-colors">
                          <XCircle className="w-4 h-4" /> Revoke
                        </button>
                      )}
                      {(guide.status === 'pending' || (!guide.status && !guide.isApproved)) && (
                        <button onClick={() => rejectGuide(guide._id)} className="flex items-center gap-1.5 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-xl transition-colors">
                          <XCircle className="w-4 h-4" /> Reject
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── HOTELS ── */}
      {activeTab === 'hotels' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
            <input className="input-field pl-10" placeholder="Search hotels by name or city..."
              value={hotelSearch} onChange={e => setHotelSearch(e.target.value)} />
          </div>
          {filteredHotels.length === 0 ? (
            <div className="card p-12 text-center">
              <Hotel className="w-16 h-16 text-green-200 mx-auto mb-4" />
              <p className="text-gray-500">No hotels listed yet</p>
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-green-50 border-b border-green-200">
                    <tr>
                      {['Hotel', 'Owner', 'City', 'Price/Night', 'Rating', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredHotels.map(hotel => (
                      <tr key={hotel._id} className="hover:bg-green-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-green-100 flex-shrink-0">
                              {hotel.images?.[0]
                                ? <img src={hotel.images[0]} alt="" className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center"><Hotel className="w-5 h-5 text-green-400" /></div>}
                            </div>
                            <span className="font-medium text-gray-800 text-sm">{hotel.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{hotel.owner?.name || '—'}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-green-500" />{hotel.city}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-green-700">₹{hotel.pricePerNight?.toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />{hotel.rating || 'New'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`badge text-xs ${hotel.isAvailable ? 'badge-green' : 'badge-red'}`}>
                            {hotel.isAvailable ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => toggleHotel(hotel._id)} title="Toggle availability"
                              className="p-1.5 rounded-lg border border-green-200 text-green-600 hover:bg-green-50">
                              {hotel.isAvailable ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                            </button>
                            <button onClick={() => deleteHotel(hotel._id)} title="Delete hotel"
                              className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── REPORTS ── */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">
              <span className="font-semibold">{reports.filter(r => r.status === 'pending').length} pending reports</span> require your attention.
            </p>
          </div>
          {reports.length === 0 ? (
            <div className="card p-12 text-center">
              <Flag className="w-16 h-16 text-green-200 mx-auto mb-4" />
              <p className="text-gray-500">No reports filed</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map(report => (
                <div key={report._id} className={`card p-5 border-l-4 ${report.status === 'resolved' ? 'border-green-400' : report.status === 'dismissed' ? 'border-gray-300' : 'border-red-400'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${report.status === 'resolved' ? 'bg-green-100' : report.status === 'dismissed' ? 'bg-gray-100' : 'bg-red-100'}`}>
                        <Flag className={`w-5 h-5 ${report.status === 'resolved' ? 'text-green-600' : report.status === 'dismissed' ? 'text-gray-400' : 'text-red-500'}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-gray-800 text-sm">{report.type}</span>
                          <span className={`badge text-xs ${report.status === 'resolved' ? 'badge-green' : report.status === 'dismissed' ? 'bg-gray-100 text-gray-500' : 'bg-red-100 text-red-700'}`}>
                            {report.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mb-1">Reported by <span className="font-medium">{report.reporterName || report.reportedBy?.name}</span> • {new Date(report.createdAt).toLocaleDateString()}</p>
                        <p className="text-xs text-gray-500 mb-2">Target: <span className="font-medium text-gray-700">{report.target}</span></p>
                        <p className="text-sm text-gray-600">"{report.description}"</p>
                      </div>
                    </div>
                    {report.status === 'pending' && (
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => resolveReport(report._id)}
                          className="btn-primary text-sm py-2 px-3">
                          <CheckCircle className="w-4 h-4" /> Resolve
                        </button>
                        <button onClick={() => dismissReport(report._id)}
                          className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm rounded-xl transition-colors">
                          <XCircle className="w-4 h-4" /> Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
