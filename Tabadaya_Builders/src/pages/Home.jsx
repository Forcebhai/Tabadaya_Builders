// src/pages/Home.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiMapPin,
  FiHome,
  FiDollarSign,
  FiSearch,
  FiArrowRight,
  FiArrowLeft,
  FiStar,
  FiAward,
  FiUsers,
  FiTrendingUp,
  FiVideo,
  FiCalendar,
  FiShield
} from 'react-icons/fi';
import { api } from '../utils/api';
import { properties as fallbackProperties } from '../utils/propertiesData';
import PropertyCard from '../components/PropertyCard';
import Hero_section_video from '../assets/Herosection_Video.mp4';

const Home = () => {
  const navigate = useNavigate();
  const [propertiesList, setPropertiesList] = useState([]);
  const [activeTab, setActiveTab] = useState('Buy');
  const [searchLocation, setSearchLocation] = useState('Bhubaneswar, Odisha');
  const [searchType, setSearchType] = useState('Villa');
  const [searchPrice, setSearchPrice] = useState('Any');
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  useEffect(() => {
    const fetchProps = async () => {
      try {
        const live = await api.getProperties();
        if (live && live.length > 0) {
          setPropertiesList(live);
        } else {
          setPropertiesList(fallbackProperties);
        }
      } catch (err) {
        setPropertiesList(fallbackProperties);
      }
    };
    fetchProps();
  }, []);

  const popularProperties = propertiesList.slice(0, 6);

  const trustLogos = [
    { name: 'CREDAI Certified', icon: '✦' },
    { name: 'RERA Approved', icon: '🏛️' },
    { name: 'ISO 9001:2015', icon: '★' },
    { name: 'Green Building Council', icon: '🌿' },
    { name: 'Seismic Grade IV Specs', icon: '🛡️' }
  ];

  const testimonials = [
    {
      quote:
        'Tabadaya Builders built our bespoke waterfront villa with impeccable engineering. Their regular site updates with live videos and photos kept us assured across every construction milestone.',
      author: 'Er. Debashish Mishra',
      role: 'Industrialist & Villa Owner',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80'
    },
    {
      quote:
        'The offline boardroom session and private site walkthrough gave us total clarity on the structural foundation and concrete quality. Tabadaya is setting global benchmarks.',
      author: 'Dr. Priyadarshini Mohanty',
      role: 'Chief Medical Consultant',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80'
    }
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/properties');
  };

  return (
    <div className="pt-28 overflow-hidden">
      {/* 1. HERO SECTION WITH ROUNDED CONTAINER BANNER */}
      <section className="px-3 md:px-8 max-w-7xl mx-auto">
        <div className="relative w-full min-h-[580px] lg:min-h-[640px] rounded-[2rem] md:rounded-5xl overflow-hidden isolate p-5 md:p-12 lg:p-16 flex flex-col justify-between">
          {/* Villa Background Video with Soft Contrast Overlay */}
          <div className="absolute inset-0 z-0">
            <video
              autoPlay
              loop
              muted
              playsInline
              src={Hero_section_video}
              className="w-full h-full object-cover brightness-[0.78] saturate-[0.95]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-transparent" />
          </div>

          {/* Hero Header Links */}
          <div className="relative z-10 hidden sm:flex items-center justify-between text-white/95">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/15 text-xs font-semibold">
              <span className="w-2 h-2 bg-luxury-gold rounded-full animate-ping"></span>
              <span>Tabadaya Builders Signature Flagship Projects</span>
            </div>
            <Link
              to="/contact"
              className="flex items-center gap-1.5 bg-luxury-gold/90 hover:bg-luxury-gold text-[#0C0B0A] backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold transition-all shadow-md"
            >
              <FiCalendar /> Schedule Offline Site Inspection
            </Link>
          </div>

          {/* Hero Bottom Column */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end w-full mt-auto">
            {/* Massive Editorial Headline */}
            <div className="lg:col-span-6 text-white flex flex-col gap-5 text-left">
              <span className="text-xs uppercase tracking-widest text-luxury-gold font-bold">
                Next-Gen Architectural Innovation
              </span>
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="font-editorial text-4xl sm:text-6xl lg:text-[4.5rem] font-semibold leading-[1.08] tracking-tight"
              >
                Signature Villas, <br />
                Sky Residences & Plazas
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="flex flex-wrap items-center gap-3 mt-2"
              >
                <Link
                  to="/properties"
                  className="inline-flex items-center gap-2 bg-white text-[#0C0B0A] hover:bg-luxury-gold hover:text-white px-7 py-3.5 rounded-full text-sm font-semibold transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.15)] group cursor-pointer"
                >
                  <span>Explore Portfolio</span>
                  <FiArrowRight className="text-base transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-6 py-3.5 rounded-full text-sm font-semibold transition-all border border-white/20"
                >
                  <FiCalendar />
                  <span>Book Meetup</span>
                </Link>
              </motion.div>
            </div>

            {/* Floating Luxury Property Info Search Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-6 w-full max-w-lg bg-white rounded-3xl p-5 md:p-6 shadow-premium border border-gray-100 flex flex-col gap-4 text-left mx-auto lg:ml-auto lg:mr-0 mt-6 lg:mt-0"
            >
              <div>
                <h3 className="font-display font-bold text-xl text-[#0C0B0A] leading-tight">
                  Discover Your Next Landmark Asset
                </h3>
                <p className="text-xs text-gray-400 mt-1 font-light">
                  Direct developer pricing with comprehensive milestone tracking
                </p>
              </div>

              {/* Advanced Search Tabs */}
              <div className="flex bg-[#FAF9F5] p-1.5 rounded-full border border-gray-100">
                {['Buy', 'Villas', 'Commercial'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2 text-center text-xs font-semibold rounded-full transition-all cursor-pointer ${
                      activeTab === tab
                        ? 'bg-[#0C0B0A] text-white shadow-sm'
                        : 'text-gray-400 hover:text-[#0C0B0A]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Inputs Form */}
              <form onSubmit={handleSearch} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 ml-1">
                    Location Corridor
                  </label>
                  <div className="flex items-center gap-2 bg-[#FAF9F5] border border-gray-100 p-2.5 rounded-xl">
                    <FiMapPin className="text-luxury-gold text-base" />
                    <input
                      type="text"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      className="bg-transparent border-none text-xs text-[#0C0B0A] w-full font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 ml-1">
                      Category
                    </label>
                    <div className="flex items-center gap-2 bg-[#FAF9F5] border border-gray-100 p-2.5 rounded-xl">
                      <FiHome className="text-luxury-gold text-sm" />
                      <select
                        value={searchType}
                        onChange={(e) => setSearchType(e.target.value)}
                        className="bg-transparent border-none text-xs text-[#0C0B0A] w-full font-medium outline-none cursor-pointer"
                      >
                        <option value="Villa">Luxury Villa</option>
                        <option value="Penthouse">Sky Penthouse</option>
                        <option value="Commercial">Corporate Plaza</option>
                        <option value="Residential">Gated Community</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 ml-1">
                      Inspection
                    </label>
                    <div className="flex items-center gap-2 bg-[#FAF9F5] border border-gray-100 p-2.5 rounded-xl">
                      <FiCalendar className="text-luxury-gold text-sm" />
                      <span className="text-xs text-[#0C0B0A] font-medium">Offline Tour</span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#0C0B0A] hover:bg-luxury-gold text-white font-semibold py-3 rounded-full text-xs transition-colors shadow-md mt-1 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FiSearch className="text-sm" />
                  <span>Browse Matching Developments</span>
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. CREDIBILITY & STATS */}
      <section className="max-w-7xl mx-auto py-16 px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 text-left flex flex-col gap-4">
          <span className="text-xs uppercase font-bold tracking-widest text-luxury-gold">
            Proven Developer Heritage
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#0C0B0A] leading-tight tracking-tight">
            Over 2.5 Million Sq.Ft.<br />Delivered & Under Construction
          </h2>

          <div className="flex items-center gap-4 pt-2">
            <div className="flex -space-x-3">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&h=80&q=80"
                alt="avatar"
                className="w-10 h-10 rounded-full border-2 border-white object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80"
                alt="avatar"
                className="w-10 h-10 rounded-full border-2 border-white object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80"
                alt="avatar"
                className="w-10 h-10 rounded-full border-2 border-white object-cover"
              />
            </div>
            <div className="text-xs">
              <div className="flex items-center text-luxury-gold gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <FiStar key={i} className="fill-current text-[11px]" />
                ))}
              </div>
              <p className="text-gray-400 mt-0.5 font-medium">
                4.9/5 Rating across <span className="text-[#0C0B0A] font-bold">850+ Homeowners</span>
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 text-left flex flex-col gap-4">
          <p className="text-gray-500 font-light text-base leading-relaxed">
            Tabadaya Builders is an integrated infrastructure and luxury real estate developer. Every development is engineered with seismic-grade superstructures, German joinery, and private landscaped courtyards, backed by live video and photo construction milestone verification.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/properties"
              className="bg-[#0C0B0A] text-white hover:bg-luxury-gold px-6 py-2.5 rounded-full text-xs font-semibold transition-colors"
            >
              Browse All Projects
            </Link>
            <Link
              to="/contact"
              className="text-xs font-semibold text-[#0C0B0A] hover:text-luxury-gold transition-colors flex items-center gap-1.5"
            >
              <FiCalendar /> Schedule Offline Walkthrough <FiArrowRight />
            </Link>
          </div>
        </div>

        {/* Credentials Bar */}
        <div className="col-span-1 lg:col-span-12 w-full mt-4 border-t border-b border-gray-100 py-6 flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
          {trustLogos.map((logo) => (
            <div key={logo.name} className="flex items-center gap-2">
              <span className="text-luxury-gold text-base">{logo.icon}</span>
              <span>{logo.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SHOWCASE VIDEO & MEDIA TOUR SECTION (User core requirement) */}
      <section className="max-w-7xl mx-auto py-12 px-6 md:px-12 text-left">
        <div className="bg-[#0C0B0A] text-white p-8 sm:p-14 rounded-5xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-luxury-gold/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 text-luxury-gold text-xs font-bold uppercase tracking-wider border border-white/15">
                <FiVideo /> Company Video Showcase
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white leading-tight">
                Inspect Real Construction Walkthroughs & Drone Tours
              </h2>
              <p className="text-gray-400 text-sm font-light leading-relaxed">
                We believe in total transparency. Our engineering managers publish high-definition video walkthroughs and photo galleries for every ongoing and completed Tabadaya project.
              </p>

              <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold">
                <Link
                  to="/properties"
                  className="px-6 py-3 rounded-full bg-luxury-gold text-[#0C0B0A] hover:bg-white transition-colors flex items-center gap-2"
                >
                  <FiVideo /> Watch All Project Video Tours
                </Link>
                <Link
                  to="/contact"
                  className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center gap-2 border border-white/20"
                >
                  <FiCalendar /> Book In-Person Site Inspection
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="w-full h-64 sm:h-80 rounded-3xl overflow-hidden shadow-2xl border border-white/20 relative group">
                <iframe
                  src="https://www.youtube.com/embed/ScMzIvxBSi4"
                  title="Tabadaya Builders Architectural Showcase"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. POPULAR PROPERTIES GRID */}
      <section id="properties" className="max-w-7xl mx-auto py-16 px-6 md:px-12 text-left">
        <div className="flex flex-col sm:flex-row items-baseline justify-between gap-4 border-b border-gray-100 pb-6 mb-12">
          <div>
            <span className="text-xs uppercase font-bold tracking-widest text-luxury-gold">
              Featured Portfolio
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#0C0B0A] mt-1">
              Active Developments & Completed Masterpieces
            </h2>
            <p className="text-sm text-gray-400 mt-1 font-light">
              Explore ongoing construction updates, photo galleries, and video walkthroughs
            </p>
          </div>
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 border border-gray-200 hover:border-[#0C0B0A] text-[#0C0B0A] bg-white px-5 py-2.5 rounded-full text-xs font-semibold transition-all duration-300 hover:shadow-sm cursor-pointer"
          >
            <span>Explore All Projects</span>
            <FiArrowRight />
          </Link>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {popularProperties.map((property) => (
            <PropertyCard key={property._id || property.id} property={property} />
          ))}
        </div>
      </section>

      {/* 5. TESTIMONIALS */}
      <section className="max-w-4xl mx-auto py-16 px-6 text-center">
        <div className="w-12 h-12 bg-luxury-gold/10 text-luxury-gold rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-6">
          “
        </div>

        <div className="min-h-[140px] flex items-center justify-center">
          <p className="font-editorial text-lg md:text-2xl italic text-[#0C0B0A] leading-relaxed font-medium">
            {testimonials[testimonialIndex].quote}
          </p>
        </div>

        <div className="flex flex-col items-center gap-4 mt-8">
          <div className="flex items-center gap-3">
            <img
              src={testimonials[testimonialIndex].avatar}
              alt={testimonials[testimonialIndex].author}
              className="w-10 h-10 rounded-full object-cover border border-gray-100"
            />
            <div className="text-left">
              <h4 className="font-display font-bold text-sm text-[#0C0B0A]">
                {testimonials[testimonialIndex].author}
              </h4>
              <p className="text-[10px] text-gray-400 font-medium">
                {testimonials[testimonialIndex].role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={() =>
                setTestimonialIndex((prev) =>
                  prev === 0 ? testimonials.length - 1 : prev - 1
                )
              }
              className="p-2.5 bg-white border border-gray-100 hover:border-[#0C0B0A] transition-colors rounded-full text-xs cursor-pointer"
            >
              <FiArrowLeft />
            </button>
            <button
              onClick={() =>
                setTestimonialIndex((prev) =>
                  prev === testimonials.length - 1 ? 0 : prev + 1
                )
              }
              className="p-2.5 bg-white border border-gray-100 hover:border-[#0C0B0A] transition-colors rounded-full text-xs cursor-pointer"
            >
              <FiArrowRight />
            </button>
          </div>
        </div>
      </section>

      {/* 6. OFFLINE MEETUP CTA BANNER */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto py-16">
        <div className="w-full bg-[#0C0B0A] text-white rounded-5xl py-16 px-8 md:px-16 text-center flex flex-col items-center gap-6 relative overflow-hidden isolate shadow-premium">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-luxury-gold/5 blur-[120px] rounded-full z-0 pointer-events-none" />

          <span className="text-xs uppercase font-bold tracking-widest text-luxury-gold bg-luxury-gold/10 px-4 py-1.5 rounded-full border border-luxury-gold/20">
            Offline Engagement
          </span>

          <h2 className="font-editorial text-3xl md:text-5xl font-semibold leading-tight max-w-2xl relative z-10">
            Experience Tabadaya Quality First-Hand
          </h2>
          <p className="text-gray-400 max-w-lg text-sm font-light leading-relaxed relative z-10">
            Book an offline site visit or private corporate consultation. Walk through foundation pours, inspect European fittings, and meet the senior architectural team.
          </p>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="mt-2 relative z-10">
            <Link
              to="/contact"
              className="bg-luxury-gold text-[#0C0B0A] hover:bg-white px-8 py-4 rounded-full text-sm font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <FiCalendar /> Schedule Offline Meetup & Walkthrough
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
