import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { Activity, Map, Hotel, Users, Flag } from 'lucide-react';
import toast from 'react-hot-toast';

const ICON_MAP = { trip: Map, hotel_booking: Hotel, guide_booking: Users, report: Flag, hotel: Hotel };
const ICON_COLOR = { trip: 'bg-blue-100 text-blue-600', hotel_booking: 'bg-emerald-100 text-emerald-600', guide_booking: 'bg-teal-100 text-teal-600', report: 'bg-red-100 text-red-500', hotel: 'bg-emerald-100 text-emerald-600' };
const STATUS_STYLE = { upcoming: 'bg-blue-100 text-blue-700', ongoing: 'bg-green-100 text-green-700', completed: 'bg-gray-100 text-gray-600', confirmed: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700', cancelled: 'bg-red-100 text-red-700', resolved: 'bg-green-100 text-green-700', dismissed: 'bg-gray-100 text-gray-500', active: 'bg-green-100 text-green-700' };

export default function MyActivity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/activity')
      .then(r => setActivities(r.data))
      .catch(() => toast.error('Failed to load activity'))
      .finally(() => setLoading(false));
  }, []);

  const filters = ['all', 'trip', 'hotel_booking', 'guide_booking', 'report'];
  const filtered = filter === 'all' ? activities : activities.filter(a => a.type === filter);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="text-2xl font-bold flex items-center gap-3"><Activity className="w-7 h-7" />My Activity</h1>
        <p className="text-white/70 mt-1">Everything you've done on Tripzy</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { type: 'trip', label: 'Trips', color: 'bg-blue-500', icon: Map },
          { type: 'hotel_booking', label: 'Hotel Bookings', color: 'bg-emerald-500', icon: Hotel },
          { type: 'guide_booking', label: 'Guide Bookings', color: 'bg-teal-500', icon: Users },
          { type: 'report', label: 'Reports Filed', color: 'bg-red-500', icon: Flag },
        ].map(({ type, label, color, icon: Icon }) => (
          <button key={type} onClick={() => setFilter(type)}
            className={`stat-card flex items-center gap-3 transition-all ${filter === type ? 'ring-2 ring-green-500' : ''}`}>
            <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-800">{activities.filter(a => a.type === type).length}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${filter === f ? 'bg-green-600 text-white shadow-md' : 'bg-white text-gray-600 border border-green-200 hover:border-green-400'}`}>
            {f === 'all' ? 'All Activity' : f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="card h-16 animate-pulse bg-green-50" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Activity className="w-16 h-16 text-green-200 mx-auto mb-4" />
          <p className="text-gray-500">No activity yet</p>
          <p className="text-sm text-gray-400 mt-1">Your actions will appear here as you use Tripzy</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((act, i) => {
            const Icon = ICON_MAP[act.type] || Activity;
            return (
              <div key={i} className="card p-4 flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${ICON_COLOR[act.type] || 'bg-gray-100 text-gray-500'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 text-sm truncate">{act.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{new Date(act.date).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {act.amount && <span className="text-sm font-semibold text-green-700">₹{act.amount?.toLocaleString()}</span>}
                  {act.status && (
                    <span className={`badge text-xs capitalize ${STATUS_STYLE[act.status] || 'bg-gray-100 text-gray-500'}`}>{act.status}</span>
                  )}
                  {act.link && <Link to={act.link} className="text-xs text-green-600 hover:underline font-medium">View</Link>}
                  {act.type === 'guide_booking' && act.bookingId && !act.link && (
                    <Link to="/my-bookings" className="text-xs text-green-600 hover:underline font-medium">View</Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
