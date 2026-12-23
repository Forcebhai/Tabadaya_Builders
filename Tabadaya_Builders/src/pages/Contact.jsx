// src/pages/Contact.jsx
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { sendMeetupEmails } from '../lib/emailjs';
import {
  FiCalendar,
  FiClock,
  FiUser,
  FiMail,
  FiPhone,
  FiHome,
  FiMapPin,
  FiCheckCircle,
  FiSend,
  FiShield,
  FiAward,
  FiMessageSquare
} from 'react-icons/fi';
import { api } from '../utils/api';

const Contact = () => {
  const [searchParams] = useSearchParams();
  const preselectedProperty = searchParams.get('property') || '';

  const [propertiesList, setPropertiesList] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    propertyId: '',
    propertyName: preselectedProperty || '',
    preferredDate: '',
    preferredTime: 'Morning (10:00 AM - 1:00 PM)',
    meetupType: 'Site Visit & Construction Walkthrough',
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch properties for dropdown
  useEffect(() => {
    const fetchProps = async () => {
      try {
        const data = await api.getProperties();
        setPropertiesList(data);
        if (preselectedProperty && data.length > 0) {
          const matched = data.find((p) => p.name === preselectedProperty || p._id === preselectedProperty);
          if (matched) {
            setFormData((prev) => ({
              ...prev,
              propertyId: matched._id,
              propertyName: matched.name
            }));
          }
        }
      } catch (err) {
        console.warn('Could not load properties for contact dropdown:', err.message);
      }
    };
    fetchProps();
  }, [preselectedProperty]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'propertySelect') {
      const selected = propertiesList.find((p) => p._id === value);
      setFormData((prev) => ({
        ...prev,
        propertyId: value,
        propertyName: selected ? selected.name : 'General Consultation'
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      // 1. Save to MongoDB via our Backend API
      const dbResponse = await api.createMeetup({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        property: formData.propertyId || null,
        propertyName: formData.propertyName || 'General Real Estate Consultation',
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        meetupType: formData.meetupType,
        message: formData.message
      });

      // 2. Send dual notification via EmailJS (Admin Notification + Visitor Auto-Reply)
      const emailParams = {
        to_name: "Tabadaya Builders Management Team",
        from_name: formData.name,
        from_email: formData.email,
        phone: formData.phone,
        property:
          formData.propertyName || "General Real Estate Consultation",
        meetup_type: formData.meetupType,
        preferred_date: formData.preferredDate,
        preferred_time: formData.preferredTime,
        message:
          formData.message ||
          "Client requested an offline inspection/meetup.",
      };

      const emailResults = await sendMeetupEmails(emailParams);

      if (!emailResults.notificationSent) {
        console.warn("The booking was saved, but the admin email failed.");
      }

      if (!emailResults.autoReplySent) {
        console.warn("The booking was saved, but the visitor confirmation failed.");
      }

      setSubmittedData({
        ...formData,
        id: dbResponse?._id || `TB-${Math.floor(100000 + Math.random() * 900000)}`
      });
    } catch (err) {
      console.error('Meetup submission error:', err);
      setErrorMsg(err.message || 'Failed to submit meetup schedule. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 px-4 md:px-8 max-w-7xl mx-auto">
      {/* Header section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-3xl mx-auto mb-16"
      >
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-luxury-gold/10 text-luxury-gold text-xs font-semibold tracking-wider uppercase mb-4 border border-luxury-gold/20">
          <FiCalendar className="text-sm" /> Schedule Offline Meetup & VIP Tour
        </span>
        <h1 className="font-display font-bold text-4xl sm:text-5xl text-[#0C0B0A] tracking-tight mb-4">
          Experience Architectural Excellence In Person
        </h1>
        <p className="text-gray-500 font-light text-base sm:text-lg leading-relaxed">
          Book a private on-site walkthrough with our senior project directors, inspect active structural milestones, or consult in our private boardroom.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* LEFT COLUMN: Corporate Contact Info & Highlights */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="lg:col-span-5 flex flex-col gap-6"
        >
          {/* Main Headquarters Card */}
          <div className="bg-[#0C0B0A] text-white p-8 sm:p-10 rounded-3xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-luxury-gold/10 rounded-full blur-3xl pointer-events-none" />

            <h2 className="font-display font-bold text-2xl text-white mb-2">Tabadaya Builders HQ</h2>
            <p className="text-gray-400 text-sm font-light mb-8">
              Corporate Innovation Center & VIP Showcase Gallery
            </p>

            <div className="space-y-6 text-sm">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-luxury-gold shrink-0 mt-0.5">
                  <FiMapPin className="text-lg" />
                </div>
                <div>
                  <h4 className="text-white font-medium">Headquarters Address</h4>
                  <p className="text-gray-400 text-xs sm:text-sm mt-0.5 leading-relaxed">
                    Tabadaya Towers, Plot 104, Financial Highstreet, Patia, Bhubaneswar, Odisha 751024
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-luxury-gold shrink-0 mt-0.5">
                  <FiPhone className="text-lg" />
                </div>
                <div>
                  <h4 className="text-white font-medium">Direct Advisory Hotlines</h4>
                  <p className="text-gray-400 text-xs sm:text-sm mt-0.5">+91 99370 12345 / +91 98610 54321</p>
                  <p className="text-xs text-luxury-gold mt-0.5">24/7 VIP Concierge Available</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-luxury-gold shrink-0 mt-0.5">
                  <FiMail className="text-lg" />
                </div>
                <div>
                  <h4 className="text-white font-medium">Official Email</h4>
                  <p className="text-gray-400 text-xs sm:text-sm mt-0.5">meetup@tabadaya.com</p>
                  <p className="text-gray-400 text-xs sm:text-sm">projects@tabadaya.com</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-luxury-gold shrink-0 mt-0.5">
                  <FiClock className="text-lg" />
                </div>
                <div>
                  <h4 className="text-white font-medium">Visiting & Site Hours</h4>
                  <p className="text-gray-400 text-xs sm:text-sm mt-0.5">Mon - Sat: 9:00 AM – 7:30 PM</p>
                  <p className="text-gray-400 text-xs sm:text-sm">Sunday VIP Site Tours by Prior Appointment</p>
                </div>
              </div>
            </div>

            {/* Badges */}
            <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <FiAward className="text-luxury-gold text-lg" />
                <span className="text-xs text-gray-300">RERA Registered</span>
              </div>
              <div className="flex items-center gap-2">
                <FiShield className="text-luxury-gold text-lg" />
                <span className="text-xs text-gray-300">ISO 9001 Certified</span>
              </div>
            </div>
          </div>

          {/* Offline Site Visit perks */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="font-display font-bold text-lg text-[#0C0B0A] mb-3">
              What Happens During Your Offline Meetup?
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-luxury-gold" />
                <span>Private chauffeured pickup available on request</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-luxury-gold" />
                <span>Physical inspection of foundation, framing, and finishes</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-luxury-gold" />
                <span>1-on-1 session with Lead Architect & Financial Advisors</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-luxury-gold" />
                <span>Complimentary custom architectural floor plan blueprint</span>
              </li>
            </ul>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: Interactive Meetup Booking Form */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="lg:col-span-7 bg-white p-8 sm:p-12 rounded-3xl border border-gray-100 shadow-premium relative"
        >
          <AnimatePresence mode="wait">
            {submittedData ? (
              <motion.div
                key="success-box"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-10 flex flex-col items-center"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-4xl mb-6 shadow-sm">
                  <FiCheckCircle />
                </div>
                <span className="text-xs uppercase tracking-widest text-emerald-600 font-bold mb-2">
                  Meetup Request Confirmed
                </span>
                <h3 className="font-display font-bold text-3xl text-[#0C0B0A] mb-3">
                  Thank You, {submittedData.name}!
                </h3>
                <p className="text-gray-500 text-sm max-w-md mx-auto mb-8 font-light leading-relaxed">
                  Your offline session for <strong className="text-[#0C0B0A]">{submittedData.propertyName}</strong> has been logged into our executive schedule. An appointment coordinator will call you to finalize your pass.
                </p>

                <div className="bg-[#FAF9F5] border border-gray-200/80 rounded-2xl p-6 text-left w-full max-w-md space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-400">Appointment Ref:</span>
                    <span className="font-mono font-bold text-[#0C0B0A]">{submittedData.id}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-400">Preferred Date:</span>
                    <span className="font-medium text-[#0C0B0A]">{submittedData.preferredDate}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-400">Time Window:</span>
                    <span className="font-medium text-[#0C0B0A]">{submittedData.preferredTime}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-400">Session Type:</span>
                    <span className="font-medium text-[#0C0B0A]">{submittedData.meetupType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Contact Email:</span>
                    <span className="font-medium text-[#0C0B0A]">{submittedData.email}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSubmittedData(null);
                    setFormData({
                      name: '',
                      email: '',
                      phone: '',
                      propertyId: '',
                      propertyName: '',
                      preferredDate: '',
                      preferredTime: 'Morning (10:00 AM - 1:00 PM)',
                      meetupType: 'Site Visit & Construction Walkthrough',
                      message: ''
                    });
                  }}
                  className="mt-8 px-8 py-3 rounded-full bg-[#0C0B0A] text-white text-sm font-semibold hover:bg-luxury-gold transition-colors cursor-pointer"
                >
                  Schedule Another Meetup
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 text-left">
                <div>
                  <h3 className="font-display font-bold text-2xl text-[#0C0B0A]">
                    Reserve Your Offline Appointment
                  </h3>
                  <p className="text-gray-400 text-xs sm:text-sm font-light mt-1">
                    Fill out the consultation dossier below. All inquiries are strictly confidential.
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm">
                    {errorMsg}
                  </div>
                )}

                {/* Personal Information */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                      Full Legal Name *
                    </label>
                    <div className="relative">
                      <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Aditya Ray"
                        className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm text-[#0C0B0A] focus:bg-white focus:border-luxury-gold outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                      Email Address *
                    </label>
                    <div className="relative">
                      <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="aditya@example.com"
                        className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm text-[#0C0B0A] focus:bg-white focus:border-luxury-gold outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                      Direct Phone / WhatsApp *
                    </label>
                    <div className="relative">
                      <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm text-[#0C0B0A] focus:bg-white focus:border-luxury-gold outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                      Property of Interest
                    </label>
                    <div className="relative">
                      <FiHome className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <select
                        name="propertySelect"
                        value={formData.propertyId}
                        onChange={handleChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm text-[#0C0B0A] focus:bg-white focus:border-luxury-gold outline-none transition-all cursor-pointer appearance-none"
                      >
                        <option value="">General Portfolio / Multiple Projects</option>
                        {propertiesList.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name} ({p.category} - {p.price})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Session Type & Date */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                      Meetup Type
                    </label>
                    <select
                      name="meetupType"
                      value={formData.meetupType}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0C0B0A] focus:bg-white focus:border-luxury-gold outline-none transition-all cursor-pointer"
                    >
                      <option value="Site Visit & Construction Walkthrough">Site Visit & Walkthrough</option>
                      <option value="Headquarters Office Consultation">Office Consultation</option>
                      <option value="VIP Lounge Preview">VIP Lounge Preview</option>
                      <option value="General Inquiry">General Investment Discussion</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                      Preferred Date *
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        name="preferredDate"
                        required
                        value={formData.preferredDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0C0B0A] focus:bg-white focus:border-luxury-gold outline-none transition-all cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                      Time Slot
                    </label>
                    <select
                      name="preferredTime"
                      value={formData.preferredTime}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0C0B0A] focus:bg-white focus:border-luxury-gold outline-none transition-all cursor-pointer"
                    >
                      <option value="Morning (10:00 AM - 1:00 PM)">Morning (10:00 AM - 1:00 PM)</option>
                      <option value="Afternoon (2:00 PM - 5:00 PM)">Afternoon (2:00 PM - 5:00 PM)</option>
                      <option value="Evening (5:00 PM - 7:30 PM)">Evening (5:00 PM - 7:30 PM)</option>
                    </select>
                  </div>
                </div>

                {/* Specific notes */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Architectural Requirements / Message (Optional)
                  </label>
                  <div className="relative">
                    <FiMessageSquare className="absolute left-4 top-4 text-gray-400" />
                    <textarea
                      name="message"
                      rows="3"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Specify requirements such as custom floor modifications, financing assistance, or specific construction phase inspections..."
                      className="w-full pl-11 pr-4 py-3 bg-[#FAF9F5] border border-gray-200 rounded-xl text-sm text-[#0C0B0A] focus:bg-white focus:border-luxury-gold outline-none transition-all"
                    ></textarea>
                  </div>
                </div>

                {/* Submit button */}
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-2xl bg-[#0C0B0A] text-white font-semibold text-sm sm:text-base hover:bg-luxury-gold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Transmitting Dossier to Scheduling Desk...
                    </span>
                  ) : (
                    <>
                      <FiSend /> Confirm Offline Meetup Request
                    </>
                  )}
                </motion.button>
              </form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;
