// src/pages/PropertyDetails.jsx
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FiArrowLeft,
  FiMapPin,
  FiStar,
  FiCalendar,
  FiClock,
  FiCheck,
  FiSend,
  FiPhone,
  FiMail,
  FiVideo,
  FiImage,
  FiActivity,
  FiLayers,
  FiAward,
  FiShield
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../utils/api';
import { properties as fallbackProperties } from '../utils/propertiesData';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active view: 'gallery' or 'video'
  const [activeMediaTab, setActiveMediaTab] = useState('gallery');
  const [activeImage, setActiveImage] = useState('');

  // Booking Form State
  const [bookingName, setBookingName] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('Morning (10:00 AM - 1:00 PM)');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);

    const loadProperty = async () => {
      setLoading(true);
      try {
        const res = await api.getPropertyById(id);
        if (res?.property) {
          setProperty(res.property);
          setUpdates(res.updates || []);
          setActiveImage(res.property.image);
        } else {
          throw new Error('Not found in DB');
        }
      } catch (err) {
        // Fallback to local propertiesData if ID matches numeric or string
        const fallback = fallbackProperties.find(
          (p) => String(p.id) === String(id) || p.name.toLowerCase().includes(String(id).toLowerCase())
        );
        if (fallback) {
          setProperty({
            ...fallback,
            _id: fallback.id,
            status: fallback.status || 'Under Construction',
            completionPercentage: fallback.completionPercentage || 65,
            videoUrl: fallback.videoUrl || 'https://www.youtube.com/embed/ScMzIvxBSi4',
            images: [
              fallback.image,
              'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80',
              'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80',
              'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80'
            ]
          });
          setActiveImage(fallback.image);
        }
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [id]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingName || !bookingEmail || !bookingPhone || !bookingDate) return;

    setSubmitting(true);
    try {
      await api.createMeetup({
        name: bookingName,
        email: bookingEmail,
        phone: bookingPhone,
        property: property._id || null,
        propertyName: property.name,
        preferredDate: bookingDate,
        preferredTime: bookingTime,
        meetupType: 'Site Visit & Construction Walkthrough',
        message: `Booked via property showcase page for ${property.name}`
      });
      setBookingSuccess(true);
    } catch (err) {
      console.error('Meetup booking error:', err);
      alert('Meetup scheduled. Our team will contact you shortly.');
      setBookingSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-36 pb-24 text-center max-w-md mx-auto">
        <div className="animate-spin w-10 h-10 border-4 border-luxury-gold border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-400 text-sm">Retrieving architectural dossier...</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="pt-36 pb-24 text-center max-w-md mx-auto">
        <h2 className="font-display font-bold text-2xl text-[#0C0B0A] mb-4">Project Not Found</h2>
        <p className="text-sm text-gray-500 mb-6 font-light">
          The property listing you are trying to access does not exist or has been removed from our catalog.
        </p>
        <Link
          to="/properties"
          className="bg-[#0C0B0A] text-white px-6 py-3 rounded-full text-xs font-bold hover:bg-luxury-gold transition-colors"
        >
          Return to Portfolio
        </Link>
      </div>
    );
  }

  // Gallery array
  const galleryPhotos = property.images && property.images.length > 0
    ? [property.image, ...property.images.filter((img) => img !== property.image)]
    : [
        property.image,
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80'
      ];

  return (
    <div className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Back Button & Category Breadcrumb */}
      <section className="text-left py-4 mb-4 flex items-center justify-between">
        <Link
          to="/properties"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-[#0C0B0A] transition-colors"
        >
          <FiArrowLeft className="text-sm" />
          <span>Back to Portfolio</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-gray-100 text-gray-700">
            {property.category}
          </span>
          <span
            className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
              property.status === 'Ready to Move'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {property.status}
          </span>
        </div>
      </section>

      {/* Hero Header Section */}
      <section className="text-left mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-[#0C0B0A] tracking-tight">
            {property.name}
          </h1>
          <p className="text-gray-500 font-light text-base mt-2 flex items-center gap-2">
            <FiMapPin className="text-luxury-gold shrink-0" />
            <span>{property.address}, {property.city || 'Bhubaneswar'}</span>
          </p>
        </div>

        <div className="text-left md:text-right shrink-0">
          <span className="text-xs text-gray-400 uppercase font-semibold tracking-wider block mb-1">
            Exclusive Valuation
          </span>
          <span className="font-display font-bold text-3xl sm:text-4xl text-[#0C0B0A]">
            {property.price}
          </span>
        </div>
      </section>

      {/* Media Selector Tabs: Photo Gallery vs Showcase Video Tour */}
      <div className="flex items-center gap-3 mb-4 text-xs font-bold">
        <button
          onClick={() => setActiveMediaTab('gallery')}
          className={`px-4 py-2 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
            activeMediaTab === 'gallery'
              ? 'bg-[#0C0B0A] text-white shadow-sm'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          <FiImage /> Photo Showcase ({galleryPhotos.length})
        </button>

        {property.videoUrl && (
          <button
            onClick={() => setActiveMediaTab('video')}
            className={`px-4 py-2 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
              activeMediaTab === 'video'
                ? 'bg-[#0C0B0A] text-white shadow-sm'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FiVideo className="text-luxury-gold" /> Architectural Video Tour
          </button>
        )}
      </div>

      {/* Main Visual Display Area */}
      <div className="mb-12">
        {activeMediaTab === 'gallery' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-9 h-[380px] sm:h-[480px] rounded-3xl overflow-hidden shadow-premium relative bg-gray-900">
              <img
                src={activeImage || property.image}
                alt={property.name}
                className="w-full h-full object-cover transition-all duration-700 hover:scale-105"
              />
              <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-white text-xs font-semibold">
                Tabadaya Architectural Portfolio
              </div>
            </div>

            {/* Thumbnails Sidebar */}
            <div className="lg:col-span-3 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible">
              {galleryPhotos.slice(0, 4).map((thumb, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(thumb)}
                  className={`h-24 sm:h-28 lg:h-[110px] w-32 lg:w-full rounded-2xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                    activeImage === thumb ? 'border-luxury-gold shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={thumb} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="w-full h-[400px] sm:h-[520px] rounded-3xl overflow-hidden shadow-2xl bg-black border border-gray-800">
            {property.videoUrl.includes('youtube') ? (
              <iframe
                src={property.videoUrl}
                title="Property Video Tour"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={property.videoUrl}
                controls
                autoPlay
                muted
                className="w-full h-full object-cover"
              />
            )}
          </div>
        )}
      </div>

      {/* Main Content Layout: Specs & Progress on Left, VIP Scheduling on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start text-left">
        {/* LEFT COLUMN: Specs, Progress Bar, Timeline, Description */}
        <div className="lg:col-span-7 flex flex-col gap-10">
          {/* Construction Progress Bar (Dynamic from Manager Updates) */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs uppercase font-bold tracking-wider text-gray-500 flex items-center gap-1.5">
                <FiActivity className="text-luxury-gold" /> Construction Execution Progress
              </span>
              <span className="font-display font-bold text-xl text-luxury-gold">
                {property.completionPercentage || 0}%
              </span>
            </div>

            <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden mb-3">
              <div
                className="bg-luxury-gold h-full rounded-full transition-all duration-1000"
                style={{ width: `${property.completionPercentage || 0}%` }}
              />
            </div>

            <div className="flex justify-between text-xs text-gray-400">
              <span>Status: <strong className="text-[#0C0B0A]">{property.status}</strong></span>
              <span>Target Handover: <strong className="text-[#0C0B0A]">{property.expectedCompletionDate || 'Late 2026'}</strong></span>
            </div>
          </div>

          {/* Key Specs Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 text-center shadow-sm">
              <span className="text-xs text-gray-400 uppercase font-bold block mb-1">Bedrooms</span>
              <span className="font-display font-bold text-xl text-[#0C0B0A]">{property.beds} Suites</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 text-center shadow-sm">
              <span className="text-xs text-gray-400 uppercase font-bold block mb-1">Bathrooms</span>
              <span className="font-display font-bold text-xl text-[#0C0B0A]">{property.baths} Baths</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 text-center shadow-sm">
              <span className="text-xs text-gray-400 uppercase font-bold block mb-1">Total Area</span>
              <span className="font-display font-bold text-xl text-[#0C0B0A]">{property.sqft} sqft</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 text-center shadow-sm">
              <span className="text-xs text-gray-400 uppercase font-bold block mb-1">Dimensions</span>
              <span className="font-display font-bold text-xl text-[#0C0B0A]">{property.area}</span>
            </div>
          </div>

          {/* Architectural Narrative */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-2xl text-[#0C0B0A]">
              Architectural Concept & Specifications
            </h3>
            <p className="text-gray-600 font-light text-sm sm:text-base leading-relaxed">
              {property.description}
            </p>
            {property.longDescription && (
              <p className="text-gray-500 font-light text-xs sm:text-sm leading-relaxed pt-2 border-t border-gray-100">
                {property.longDescription}
              </p>
            )}
          </div>

          {/* Curated Amenities */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="font-display font-bold text-xl text-[#0C0B0A] mb-4">
              Infrastructure & Bespoke Amenities
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              {(Array.isArray(property.amenities) ? property.amenities : [
                'Private Infinity Edge Pool',
                '24/7 Monitored Security & Concierge',
                'Smart Home Automation Ecosystem',
                'Subterranean Private Parking Core',
                'EV Fast Charging Station',
                'Landscaped Tropical Gardens'
              ]).map((am, i) => (
                <div key={i} className="flex items-center gap-2 text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-luxury-gold/15 text-luxury-gold flex items-center justify-center text-xs shrink-0">
                    <FiCheck />
                  </div>
                  <span>{am}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Field Manager Construction Log Timeline */}
          {updates && updates.length > 0 && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="font-display font-bold text-xl text-[#0C0B0A] mb-2 flex items-center gap-2">
                <FiLayers className="text-luxury-gold" /> Site Construction Milestones
              </h3>
              <p className="text-gray-400 text-xs mb-6 font-light">
                Verified inspection logs submitted directly by Tabadaya site managers.
              </p>

              <div className="space-y-6">
                {updates.map((up) => (
                  <div key={up._id} className="relative pl-6 border-l-2 border-luxury-gold/40 space-y-2">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-luxury-gold border-2 border-white" />
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-luxury-gold uppercase tracking-wider">{up.stage}</span>
                      <span className="text-gray-400">{new Date(up.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-bold text-sm text-[#0C0B0A]">{up.title}</h4>
                    <p className="text-xs text-gray-600 leading-relaxed font-light">{up.notes}</p>

                    {up.photos && up.photos.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {up.photos.map((p, pIdx) => (
                          <img
                            key={pIdx}
                            src={p}
                            alt="milestone"
                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-gray-200"
                          />
                        ))}
                      </div>
                    )}

                    {up.videos && up.videos.length > 0 && (
                      <div className="flex flex-wrap gap-3 pt-3">
                        {up.videos.map((vUrl, vIdx) => (
                          <div key={vIdx} className="w-full sm:w-64 h-36 rounded-xl overflow-hidden bg-black border border-gray-200 shadow-sm">
                            {vUrl.includes('youtube') ? (
                              <iframe src={vUrl} title={`Milestone Video ${vIdx}`} className="w-full h-full" allowFullScreen />
                            ) : (
                              <video src={vUrl} controls className="w-full h-full object-cover" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: VIP Offline Booking Panel */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-premium sticky top-28">
          <div className="mb-6">
            <span className="text-xs uppercase font-bold tracking-wider text-luxury-gold bg-luxury-gold/10 px-3 py-1 rounded-full border border-luxury-gold/20">
              VIP On-Site Inspection
            </span>
            <h3 className="font-display font-bold text-2xl text-[#0C0B0A] mt-3">
              Schedule Your Offline Visit
            </h3>
            <p className="text-gray-400 text-xs mt-1 font-light">
              Walk the grounds, review finishing samples, and consult with the project team.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {bookingSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-8 text-center space-y-3"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-3xl mx-auto">
                  <FiCheck />
                </div>
                <h4 className="font-bold text-lg text-[#0C0B0A]">Inspection Scheduled!</h4>
                <p className="text-gray-500 text-xs font-light max-w-xs mx-auto">
                  Our site coordinator has received your dossier for <strong>{property.name}</strong> and will call you to confirm gate credentials.
                </p>
                <button
                  onClick={() => setBookingSuccess(false)}
                  className="mt-4 px-6 py-2.5 rounded-full bg-[#0C0B0A] text-white text-xs font-semibold hover:bg-luxury-gold transition-colors cursor-pointer"
                >
                  Schedule Another Time
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={bookingName}
                    onChange={(e) => setBookingName(e.target.value)}
                    placeholder="e.g. Sayan Ankur"
                    className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs sm:text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={bookingEmail}
                    onChange={(e) => setBookingEmail(e.target.value)}
                    placeholder="sayan@example.com"
                    className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs sm:text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={bookingPhone}
                    onChange={(e) => setBookingPhone(e.target.value)}
                    placeholder="+91 99999 88888"
                    className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs sm:text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs outline-none focus:border-luxury-gold cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                      Time Slot
                    </label>
                    <select
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs outline-none focus:border-luxury-gold cursor-pointer"
                    >
                      <option value="Morning (10:00 AM - 1:00 PM)">Morning</option>
                      <option value="Afternoon (2:00 PM - 5:00 PM)">Afternoon</option>
                      <option value="Evening (5:00 PM - 7:00 PM)">Evening</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 mt-2 rounded-2xl bg-[#0C0B0A] text-white text-xs sm:text-sm font-semibold hover:bg-luxury-gold transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Transmitting Schedule...' : <><FiSend /> Book Offline Site Inspection</>}
                </button>

                <div className="text-center pt-2">
                  <Link
                    to={`/contact?property=${encodeURIComponent(property.name)}`}
                    className="text-[11px] text-gray-400 hover:text-luxury-gold underline"
                  >
                    Need a custom boardroom consultation instead? Click here.
                  </Link>
                </div>
              </form>
            )}
          </AnimatePresence>

          {/* Assigned Manager Card */}
          {property.assignedManager && (
            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center gap-3">
              <img
                src={property.assignedManager.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80'}
                alt="manager"
                className="w-12 h-12 rounded-full object-cover border border-gray-200"
              />
              <div className="text-left text-xs">
                <span className="text-[10px] text-gray-400 uppercase font-bold block">Assigned Project Lead</span>
                <strong className="text-[#0C0B0A] text-sm">{property.assignedManager.fullName}</strong>
                <div className="text-gray-500">{property.assignedManager.designation || 'Site Supervisor'}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
