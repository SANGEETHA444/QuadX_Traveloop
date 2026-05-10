import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Hotel, MapPin, Star, DollarSign, Search, Heart, Calendar, CheckCircle, Wifi, ArrowLeft, Users, Phone, Mail, CreditCard, ChevronLeft, ChevronRight, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Hotels() {
  const { user } = useAuth();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('hotelWishlist') || '[]'));
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [bookingStep, setBookingStep] = useState(null); // null | 'details' | 'payment'
  const [bookingForm, setBookingForm] = useState({ checkIn: '', checkOut: '', guests: 1, roomType: 'Standard Room', guestName: '', guestEmail: '', guestPhone: '', specialRequests: '' });
  const [paymentForm, setPaymentForm] = useState({ method: 'card', cardNumber: '', expiry: '', cvv: '', upiId: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('city', search);
    if (maxPrice) params.set('maxPrice', maxPrice);
    api.get(`/hotels?${params}`).then(r => setHotels(r.data)).finally(() => setLoading(false));
  }, [search, maxPrice]);

  // Pre-fill guest details from user profile
  useEffect(() => {
    if (user) setBookingForm(f => ({ ...f, guestName: user.name || '', guestEmail: user.email || '', guestPhone: user.phone || '' }));
  }, [user]);

  const toggleWishlist = (id, e) => {
    e?.stopPropagation();
    const updated = wishlist.includes(id) ? wishlist.filter(w => w !== id) : [...wishlist, id];
    setWishlist(updated);
    localStorage.setItem('hotelWishlist', JSON.stringify(updated));
    toast.success(wishlist.includes(id) ? 'Removed from wishlist' : 'Added to wishlist!');
  };

  const nights = bookingForm.checkIn && bookingForm.checkOut
    ? Math.max(0, Math.ceil((new Date(bookingForm.checkOut) - new Date(bookingForm.checkIn)) / 86400000))
    : 0;

  const totalAmount = selectedHotel ? selectedHotel.pricePerNight * nights : 0;

  const openHotel = (hotel) => { setSelectedHotel(hotel); setImgIdx(0); setBookingStep(null); };

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    if (!bookingForm.checkIn || !bookingForm.checkOut) return toast.error('Select check-in and check-out dates');
    if (nights <= 0) return toast.error('Check-out must be after check-in');
    if (!bookingForm.guestName || !bookingForm.guestEmail || !bookingForm.guestPhone) return toast.error('Fill all guest details');
    setBookingStep('payment');
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (paymentForm.method === 'card' && (!paymentForm.cardNumber || !paymentForm.expiry || !paymentForm.cvv))
      return toast.error('Fill all card details');
    if (paymentForm.method === 'upi' && !paymentForm.upiId)
      return toast.error('Enter UPI ID');
    setSubmitting(true);
    try {
      await api.post('/bookings', {
        hotel: selectedHotel._id,
        guestName: bookingForm.guestName,
        guestEmail: bookingForm.guestEmail,
        guestPhone: bookingForm.guestPhone,
        checkIn: bookingForm.checkIn,
        checkOut: bookingForm.checkOut,
        guests: Number(bookingForm.guests),
        roomType: bookingForm.roomType,
        specialRequests: bookingForm.specialRequests,
        amount: totalAmount,
        nights,
        paymentMethod: paymentForm.method,
        paymentStatus: 'paid',
      });
      toast.success('🎉 Booking confirmed! Check your email for details.');
      setSelectedHotel(null);
      setBookingStep(null);
      setBookingForm({ checkIn: '', checkOut: '', guests: 1, roomType: 'Standard Room', guestName: user?.name || '', guestEmail: user?.email || '', guestPhone: user?.phone || '', specialRequests: '' });
      setPaymentForm({ method: 'card', cardNumber: '', expiry: '', cvv: '', upiId: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setSubmitting(false); }
  };

  const images = selectedHotel?.images?.length > 0 ? selectedHotel.images : [];

  // ── Hotel Detail View ──
  if (selectedHotel && !bookingStep) return (
    <div className="space-y-6">
      <button onClick={() => setSelectedHotel(null)} className="flex items-center gap-2 text-green-700 font-medium hover:gap-3 transition-all">
        <ArrowLeft className="w-4 h-4" /> Back to Hotels
      </button>

      {/* Image Gallery */}
      <div className="card overflow-hidden">
        <div className="relative h-72 bg-gradient-to-br from-green-400 to-teal-600">
          {images.length > 0 ? (
            <img src={images[imgIdx]} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center"><Hotel className="w-16 h-16 text-white/40" /></div>
          )}
          {images.length > 1 && (
            <>
              <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => setImgIdx(i => (i + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70">
                <ChevronRight className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`w-2 h-2 rounded-full transition-all ${i === imgIdx ? 'bg-white w-4' : 'bg-white/50'}`} />
                ))}
              </div>
            </>
          )}
          <button onClick={(e) => toggleWishlist(selectedHotel._id, e)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg">
            <Heart className={`w-5 h-5 ${wishlist.includes(selectedHotel._id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
          </button>
        </div>

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div className="flex gap-2 p-3 overflow-x-auto">
            {images.map((img, i) => (
              <button key={i} onClick={() => setImgIdx(i)}
                className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-green-500' : 'border-transparent'}`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-5">
            <div className="flex items-start justify-between mb-2">
              <h1 className="text-2xl font-bold text-gray-800">{selectedHotel.name}</h1>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="font-semibold text-gray-700">{selectedHotel.rating || 'New'}</span>
              </div>
            </div>
            <p className="text-gray-500 flex items-center gap-1 mb-3">
              <MapPin className="w-4 h-4 text-green-500" />{selectedHotel.location}, {selectedHotel.city}
            </p>
            {selectedHotel.description && (
              <p className="text-gray-600 leading-relaxed">{selectedHotel.description}</p>
            )}
          </div>

          {/* Amenities */}
          {selectedHotel.amenities?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-bold text-gray-800 mb-3">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {selectedHotel.amenities.map(a => (
                  <span key={a} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-xl text-sm font-medium">
                    <CheckCircle className="w-3.5 h-3.5" />{a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Booking Card */}
        <div className="card p-5 h-fit sticky top-4">
          <div className="mb-4">
            <span className="text-3xl font-bold text-green-700">₹{selectedHotel.pricePerNight?.toLocaleString()}</span>
            <span className="text-gray-400 text-sm">/night</span>
          </div>
          {!selectedHotel.isAvailable ? (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-center text-red-600 font-medium text-sm mb-4">
              Currently Unavailable
            </div>
          ) : (
            <button onClick={() => setBookingStep('details')} className="btn-primary w-full justify-center py-3 text-base">
              <Calendar className="w-5 h-5" /> Book Now
            </button>
          )}
          <p className="text-xs text-gray-400 text-center mt-3">Free cancellation • Instant confirmation</p>
        </div>
      </div>
    </div>
  );

  // ── Booking Details Step ──
  if (selectedHotel && bookingStep === 'details') return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button onClick={() => setBookingStep(null)} className="flex items-center gap-2 text-green-700 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Hotel
      </button>
      <div className="card p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-1">Booking Details</h2>
        <p className="text-sm text-gray-500 mb-5 flex items-center gap-1"><Hotel className="w-4 h-4 text-green-500" />{selectedHotel.name}, {selectedHotel.city}</p>
        <form onSubmit={handleDetailsSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Check-in *</label>
              <input className="input-field" type="date" min={new Date().toISOString().split('T')[0]}
                value={bookingForm.checkIn} onChange={e => setBookingForm({ ...bookingForm, checkIn: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Check-out *</label>
              <input className="input-field" type="date" min={bookingForm.checkIn || new Date().toISOString().split('T')[0]}
                value={bookingForm.checkOut} onChange={e => setBookingForm({ ...bookingForm, checkOut: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Guests</label>
              <input className="input-field" type="number" min="1" max="10" value={bookingForm.guests}
                onChange={e => setBookingForm({ ...bookingForm, guests: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Room Type</label>
              <select className="input-field" value={bookingForm.roomType} onChange={e => setBookingForm({ ...bookingForm, roomType: e.target.value })}>
                {['Standard Room', 'Deluxe Room', 'Suite', 'Family Room', 'Premium Suite'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1"><Users className="inline w-4 h-4 text-green-500 mr-1" />Guest Name *</label>
            <input className="input-field" placeholder="Full name" value={bookingForm.guestName}
              onChange={e => setBookingForm({ ...bookingForm, guestName: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1"><Mail className="inline w-4 h-4 text-green-500 mr-1" />Email *</label>
              <input className="input-field" type="email" placeholder="your@email.com" value={bookingForm.guestEmail}
                onChange={e => setBookingForm({ ...bookingForm, guestEmail: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1"><Phone className="inline w-4 h-4 text-green-500 mr-1" />Phone *</label>
              <input className="input-field" placeholder="+91 XXXXX XXXXX" value={bookingForm.guestPhone}
                onChange={e => setBookingForm({ ...bookingForm, guestPhone: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Special Requests</label>
            <textarea className="input-field resize-none" rows={2} placeholder="Any special requirements..."
              value={bookingForm.specialRequests} onChange={e => setBookingForm({ ...bookingForm, specialRequests: e.target.value })} />
          </div>
          {nights > 0 && (
            <div className="p-4 bg-green-50 rounded-xl border border-green-200">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">₹{selectedHotel.pricePerNight?.toLocaleString()} × {nights} nights</span>
                <span className="font-bold text-green-700">₹{totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Taxes & fees</span>
                <span className="text-gray-500">Included</span>
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <button type="button" onClick={() => setBookingStep(null)} className="btn-secondary flex-1 justify-center">Back</button>
            <button type="submit" className="btn-primary flex-1 justify-center">Continue to Payment</button>
          </div>
        </form>
      </div>
    </div>
  );

  // ── Payment Step ──
  if (selectedHotel && bookingStep === 'payment') return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button onClick={() => setBookingStep('details')} className="flex items-center gap-2 text-green-700 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Details
      </button>
      <div className="card p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-1 flex items-center gap-2"><CreditCard className="w-5 h-5 text-green-600" />Payment</h2>
        <p className="text-sm text-gray-500 mb-5">{selectedHotel.name} • {nights} nights • ₹{totalAmount.toLocaleString()}</p>

        {/* Order Summary */}
        <div className="p-4 bg-green-50 rounded-xl border border-green-200 mb-5 space-y-1.5 text-sm">
          <div className="flex justify-between"><span className="text-gray-600">Guest</span><span className="font-medium">{bookingForm.guestName}</span></div>
          <div className="flex justify-between"><span className="text-gray-600">Check-in</span><span className="font-medium">{bookingForm.checkIn}</span></div>
          <div className="flex justify-between"><span className="text-gray-600">Check-out</span><span className="font-medium">{bookingForm.checkOut}</span></div>
          <div className="flex justify-between"><span className="text-gray-600">Room</span><span className="font-medium">{bookingForm.roomType}</span></div>
          <div className="flex justify-between border-t border-green-200 pt-1.5 mt-1.5">
            <span className="font-bold text-gray-800">Total</span>
            <span className="font-bold text-green-700 text-base">₹{totalAmount.toLocaleString()}</span>
          </div>
        </div>

        <form onSubmit={handlePayment} className="space-y-4">
          {/* Payment Method */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Payment Method</label>
            <div className="flex gap-3">
              {[['card', '💳 Credit/Debit Card'], ['upi', '📱 UPI'], ['cash', '💵 Pay at Hotel']].map(([val, label]) => (
                <button key={val} type="button" onClick={() => setPaymentForm({ ...paymentForm, method: val })}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${paymentForm.method === val ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {paymentForm.method === 'card' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Card Number</label>
                <input className="input-field" placeholder="1234 5678 9012 3456" maxLength={19}
                  value={paymentForm.cardNumber}
                  onChange={e => setPaymentForm({ ...paymentForm, cardNumber: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim() })} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Expiry (MM/YY)</label>
                  <input className="input-field" placeholder="MM/YY" maxLength={5}
                    value={paymentForm.expiry} onChange={e => setPaymentForm({ ...paymentForm, expiry: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">CVV</label>
                  <input className="input-field" placeholder="123" maxLength={4} type="password"
                    value={paymentForm.cvv} onChange={e => setPaymentForm({ ...paymentForm, cvv: e.target.value })} required />
                </div>
              </div>
            </>
          )}

          {paymentForm.method === 'upi' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">UPI ID</label>
              <input className="input-field" placeholder="yourname@upi" value={paymentForm.upiId}
                onChange={e => setPaymentForm({ ...paymentForm, upiId: e.target.value })} required />
            </div>
          )}

          {paymentForm.method === 'cash' && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-700">
              💡 You'll pay at the hotel during check-in. Booking will be held for 24 hours.
            </div>
          )}

          <div className="flex gap-3">
            <button type="button" onClick={() => setBookingStep('details')} className="btn-secondary flex-1 justify-center">Back</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center py-3">
              {submitting ? 'Processing...' : `Pay ₹${totalAmount.toLocaleString()}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // ── Hotel List View ──
  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="text-2xl font-bold">Hotels & Stays</h1>
        <p className="text-white/70 mt-1">Find and book perfect accommodations for your trip</p>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
          <input className="input-field pl-10" placeholder="Search by city..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="relative sm:w-48">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
          <input className="input-field pl-10" type="number" placeholder="Max price/night (₹)" value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)} />
        </div>
      </div>

      {wishlist.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-green-700 font-medium">
          <Heart className="w-4 h-4 fill-red-400 text-red-400" />
          {wishlist.length} hotel{wishlist.length > 1 ? 's' : ''} in your wishlist
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="card h-72 animate-pulse bg-green-50" />)}
        </div>
      ) : hotels.length === 0 ? (
        <div className="card p-12 text-center">
          <Hotel className="w-16 h-16 text-green-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-700 mb-2">No hotels found</h3>
          <p className="text-gray-500">Try a different city or adjust your price filter</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {hotels.map(hotel => (
            <div key={hotel._id} className="card overflow-hidden group cursor-pointer" onClick={() => openHotel(hotel)}>
              <div className="h-44 bg-gradient-to-br from-green-400 to-teal-600 relative overflow-hidden">
                {hotel.images?.[0]
                  ? <img src={hotel.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  : <div className="w-full h-full flex items-center justify-center"><Hotel className="w-12 h-12 text-white/50" /></div>}
                <button onClick={(e) => toggleWishlist(hotel._id, e)}
                  className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow hover:scale-110 transition-transform">
                  <Heart className={`w-4 h-4 ${wishlist.includes(hotel._id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                </button>
                {!hotel.isAvailable && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="badge badge-red text-sm">Unavailable</span>
                  </div>
                )}
                {hotel.images?.length > 1 && (
                  <div className="absolute bottom-2 left-2 bg-black/60 rounded-lg px-2 py-0.5 text-white text-xs">
                    +{hotel.images.length - 1} photos
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="font-bold text-gray-800">{hotel.name}</h3>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    <span className="text-xs text-gray-600 font-medium">{hotel.rating || 'New'}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 flex items-center gap-1 mb-2">
                  <MapPin className="w-3 h-3 text-green-500" />{hotel.city} • {hotel.location}
                </p>
                <p className="text-sm text-gray-600 line-clamp-2 mb-3">{hotel.description}</p>
                {hotel.amenities?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {hotel.amenities.slice(0, 3).map(a => <span key={a} className="badge badge-green text-xs">{a}</span>)}
                    {hotel.amenities.length > 3 && <span className="badge badge-green text-xs">+{hotel.amenities.length - 3}</span>}
                  </div>
                )}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-green-100">
                  <div>
                    <span className="font-bold text-green-700 text-lg">₹{hotel.pricePerNight?.toLocaleString()}</span>
                    <span className="text-gray-400 text-xs">/night</span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); hotel.isAvailable && openHotel(hotel); }}
                    disabled={!hotel.isAvailable}
                    className={`btn-primary text-sm py-2 px-4 ${!hotel.isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <Calendar className="w-4 h-4" /> View & Book
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
