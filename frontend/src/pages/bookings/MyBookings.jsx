import { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { Calendar, CheckCircle, Clock, XCircle, MessageSquare, Send, X, MapPin, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatBooking, setChatBooking] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgText, setMsgText] = useState('');
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState('all');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    api.get('/guide/my-guide-bookings')
      .then(r => setBookings(r.data))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  }, []);

  const openChat = async (booking) => {
    setChatBooking(booking);
    try {
      const { data } = await api.get(`/guide/bookings/${booking._id}/messages`);
      setMessages(data);
    } catch { setMessages([]); }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Poll for new messages every 5s when chat is open
  useEffect(() => {
    if (!chatBooking) return;
    const interval = setInterval(async () => {
      try {
        const { data } = await api.get(`/guide/bookings/${chatBooking._id}/messages`);
        setMessages(data);
      } catch {}
    }, 5000);
    return () => clearInterval(interval);
  }, [chatBooking]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    setSending(true);
    try {
      const { data } = await api.post(`/guide/bookings/${chatBooking._id}/messages`, { message: msgText });
      setMessages(prev => [...prev, data]);
      setMsgText('');
    } catch { toast.error('Failed to send message'); }
    finally { setSending(false); }
  };

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  const statusIcon = (s) => s === 'confirmed' ? <CheckCircle className="w-4 h-4 text-green-500" /> : s === 'pending' ? <Clock className="w-4 h-4 text-yellow-500" /> : <XCircle className="w-4 h-4 text-red-500" />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="text-2xl font-bold flex items-center gap-3"><Calendar className="w-7 h-7" />My Guide Bookings</h1>
        <p className="text-white/70 mt-1">Track your guide bookings and chat with confirmed guides</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, color: 'bg-yellow-500', icon: Clock },
          { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, color: 'bg-green-500', icon: CheckCircle },
          { label: 'Cancelled', value: bookings.filter(b => b.status === 'cancelled').length, color: 'bg-red-500', icon: XCircle },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="stat-card flex items-center gap-3">
            <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-800">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['all', 'pending', 'confirmed', 'cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${filter === f ? 'bg-green-600 text-white shadow-md' : 'bg-white text-gray-600 border border-green-200 hover:border-green-400'}`}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="card h-28 animate-pulse bg-green-50" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar className="w-16 h-16 text-green-200 mx-auto mb-4" />
          <p className="text-gray-500">{bookings.length === 0 ? 'No guide bookings yet. Browse guides to book one!' : 'No bookings match this filter.'}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(booking => (
            <div key={booking._id} className={`card p-5 border-l-4 ${booking.status === 'confirmed' ? 'border-green-400' : booking.status === 'pending' ? 'border-yellow-400' : 'border-red-400'}`}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {booking.guide?.user?.name?.[0] || 'G'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-800">{booking.guide?.user?.name || 'Guide'}</h3>
                      <span className={`badge text-xs flex items-center gap-1 ${booking.status === 'confirmed' ? 'badge-green' : booking.status === 'pending' ? 'badge-yellow' : 'badge-red'}`}>
                        {statusIcon(booking.status)} {booking.status}
                      </span>
                    </div>
                    <div className="space-y-0.5 text-sm text-gray-500">
                      <p className="flex items-center gap-1"><MapPin className="w-3 h-3 text-green-500" />{booking.guide?.location}</p>
                      <p className="flex items-center gap-1"><Calendar className="w-3 h-3 text-green-500" />{new Date(booking.date).toLocaleDateString()} • {booking.duration} day{booking.duration > 1 ? 's' : ''}</p>
                      {booking.notes && <p className="italic text-gray-400">"{booking.notes}"</p>}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-xl font-bold text-green-700">₹{booking.amount?.toLocaleString()}</span>
                  {booking.status === 'confirmed' && (
                    <button onClick={() => openChat(booking)}
                      className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" /> Chat with Guide
                    </button>
                  )}
                  {booking.status === 'pending' && (
                    <p className="text-xs text-yellow-600 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Awaiting guide confirmation
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chat Modal */}
      {chatBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md sm:rounded-2xl shadow-2xl flex flex-col h-[85vh] sm:h-[600px]">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-green-600 to-emerald-600 sm:rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
                  {chatBooking.guide?.user?.name?.[0] || 'G'}
                </div>
                <div>
                  <p className="font-bold text-white text-sm">{chatBooking.guide?.user?.name}</p>
                  <p className="text-white/70 text-xs">{chatBooking.guide?.location} • Confirmed Guide</p>
                </div>
              </div>
              <button onClick={() => { setChatBooking(null); setMessages([]); }} className="text-white/70 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.length === 0 && (
                <div className="text-center py-8 text-gray-400 text-sm">
                  <MessageSquare className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                  Start the conversation with your guide!
                </div>
              )}
              {messages.map((msg, i) => {
                const isMe = msg.senderName === user?.name;
                return (
                  <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-green-600 text-white rounded-br-sm' : 'bg-white text-gray-800 shadow-sm rounded-bl-sm'}`}>
                      {!isMe && <p className="text-xs font-semibold text-green-600 mb-1">{msg.senderName}</p>}
                      <p>{msg.message}</p>
                      <p className={`text-xs mt-1 ${isMe ? 'text-white/60' : 'text-gray-400'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-3 border-t border-gray-100 flex gap-2 bg-white sm:rounded-b-2xl">
              <input
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-green-400 text-sm"
                placeholder="Type a message..."
                value={msgText}
                onChange={e => setMsgText(e.target.value)}
              />
              <button type="submit" disabled={sending || !msgText.trim()}
                className="w-10 h-10 bg-green-600 hover:bg-green-700 disabled:opacity-50 rounded-xl flex items-center justify-center text-white transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
