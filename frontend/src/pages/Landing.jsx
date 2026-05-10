import { Link } from 'react-router-dom';
import { MapPin, Users, Bot, Shield, Star, ArrowRight, Globe, Compass, Gem } from 'lucide-react';

const FEATURES = [
  { icon: Compass, title: 'Smart Itinerary Builder', desc: 'Plan day-wise multi-city trips with drag & drop ease.' },
  { icon: Bot, title: 'AI Trip Assistant', desc: 'Get personalized itineraries powered by Google Gemini AI.' },
  { icon: Users, title: 'Verified Local Guides', desc: 'Connect with trusted local experts for authentic experiences.' },
  { icon: Gem, title: 'Hidden Gems Explorer', desc: 'Discover secret spots locals love, away from tourist crowds.' },
  { icon: Shield, title: 'Safe Travel Features', desc: 'SOS emergency alerts, trusted badges, and report system.' },
  { icon: Globe, title: 'Offline Access', desc: 'Access your itineraries and notes even without internet.' },
];

const STATS = [
  { value: '10K+', label: 'Happy Travelers' },
  { value: '500+', label: 'Verified Guides' },
  { value: '200+', label: 'Destinations' },
  { value: '4.9★', label: 'Average Rating' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-x-hidden">

      {/* ── HERO with video background ── */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Video background */}
        <video
          autoPlay muted loop playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-40"
          poster="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920"
        >
          <source src="https://www.w3schools.com/howto/rain.mp4" type="video/mp4" />
        </video>
        {/* Fallback image if video fails */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920')" }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/80" />

        {/* Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-sm mb-6">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span>Trusted by 10,000+ travelers worldwide</span>
          </div>
          <h1 className="text-6xl lg:text-8xl font-black tracking-tight mb-4">
            <span className="text-white">Trip</span><span className="text-green-400">zy</span>
          </h1>
          <p className="text-xl lg:text-2xl text-white/80 font-light mb-4">
            Your Smart Travel Companion
          </p>
          <p className="text-base lg:text-lg text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Plan personalized multi-city itineraries, discover hidden gems, book verified local guides,
            and travel smarter — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register"
              className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-400 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all hover:scale-105 shadow-lg shadow-green-500/30">
              Start Planning Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white font-semibold px-8 py-4 rounded-2xl text-lg transition-all">
              Sign In
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40 text-xs animate-bounce">
          <span>Scroll to explore</span>
          <div className="w-0.5 h-8 bg-white/20 rounded-full" />
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="bg-green-600 py-12">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <p className="text-4xl font-black text-white">{value}</p>
              <p className="text-green-100 text-sm mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section className="py-20 px-4 max-w-5xl mx-auto text-center">
        <h2 className="text-4xl font-bold mb-4">Travel Planning, <span className="text-green-400">Reimagined</span></h2>
        <p className="text-white/60 text-lg max-w-3xl mx-auto leading-relaxed">
          Tripzy transforms the way you explore the world. From AI-powered itinerary generation to
          community-driven hidden gems, we bring everything a modern traveler needs into one seamless platform.
          No more juggling between apps — plan, book, and experience all in one place.
        </p>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-16 px-4 bg-gray-900">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Everything You Need to Travel Better</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-green-500/50 rounded-2xl p-6 transition-all group">
                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition-colors">
                  <Icon className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="font-bold text-white mb-2">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DESTINATION SHOWCASE ── */}
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Popular Destinations</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'Goa', tag: 'Beach', img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400' },
            { name: 'Manali', tag: 'Adventure', img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400' },
            { name: 'Jaipur', tag: 'Cultural', img: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=400' },
            { name: 'Kerala', tag: 'Nature', img: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400' },
          ].map(d => (
            <div key={d.name} className="relative rounded-2xl overflow-hidden group aspect-[3/4]">
              <img src={d.img} alt={d.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-3 left-3">
                <p className="font-bold text-white">{d.name}</p>
                <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">{d.tag}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-24 px-4 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-green-900/80 to-teal-900/80" />
        <div className="relative z-10 text-center max-w-2xl mx-auto">
          <h2 className="text-4xl font-black mb-4">Ready to Explore the World?</h2>
          <p className="text-white/70 text-lg mb-8">Join thousands of travelers who plan smarter with Tripzy.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register"
              className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-400 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all hover:scale-105">
              Create Free Account <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login"
              className="inline-flex items-center justify-center gap-2 border border-white/30 hover:bg-white/10 text-white font-semibold px-8 py-4 rounded-2xl text-lg transition-all">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-gray-950 border-t border-gray-800 py-8 px-4 text-center text-gray-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Globe className="w-5 h-5 text-green-400" />
          <span className="text-white font-bold text-lg">Trip<span className="text-green-400">zy</span></span>
        </div>
        <p>© 2025 Tripzy. Your smart travel companion.</p>
      </footer>
    </div>
  );
}
