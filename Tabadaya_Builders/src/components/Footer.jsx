// src/components/Footer.jsx
import { Link } from 'react-router-dom';
import { FiMail, FiInstagram, FiTwitter, FiLinkedin, FiPhone, FiMapPin, FiCalendar, FiArrowRight } from 'react-icons/fi';
import { motion } from 'framer-motion';
import Brandlogo from '../assets/Brandlogo.svg';

const Footer = () => {
  return (
    <footer className="bg-[#0C0B0A] text-white/90 pt-20 pb-10 px-6 md:px-12 rounded-t-[2.5rem] mt-24">
      <div className="max-w-7xl mx-auto">
        {/* Top Grid Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-white/10 text-left">
          {/* Brand Col */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm overflow-hidden p-1">
                <img src={Brandlogo} alt="Tabadaya Builders" className="h-full w-full object-cover" />
              </div>
              <span className="font-display font-bold text-2xl tracking-tight text-white relative">
                Tabadaya Builders
                <span className="absolute bottom-0 -right-2 w-2 h-2 bg-luxury-gold rounded-full"></span>
              </span>
            </Link>
            <p className="text-gray-400 max-w-sm text-sm font-light leading-relaxed">
              Reshaping Eastern India's architectural horizon with signature ultra-luxury residences, commercial towers, and sustainable townships.
            </p>

            <div className="flex flex-col gap-2 text-xs text-gray-400 font-light mt-2">
              <div className="flex items-center gap-2">
                <FiMapPin className="text-luxury-gold shrink-0" />
                <span>Tabadaya Towers, Financial Highstreet, Patia, Bhubaneswar</span>
              </div>
              <div className="flex items-center gap-2">
                <FiPhone className="text-luxury-gold shrink-0" />
                <span>+91 99370 12345 / +91 98610 54321</span>
              </div>
              <div className="flex items-center gap-2">
                <FiMail className="text-luxury-gold shrink-0" />
                <span>contact@tabadaya.com</span>
              </div>
            </div>

            {/* Social handles */}
            <div className="flex items-center gap-3 mt-2">
              {[
                { icon: <FiTwitter />, name: 'Twitter' },
                { icon: <FiInstagram />, name: 'Instagram' },
                { icon: <FiLinkedin />, name: 'LinkedIn' }
              ].map((social) => (
                <motion.a
                  key={social.name}
                  href="#"
                  whileHover={{ scale: 1.1, backgroundColor: '#F5A623', color: '#FFF' }}
                  whileTap={{ scale: 0.95 }}
                  className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors duration-300 bg-white/5"
                  aria-label={social.name}
                >
                  {social.icon}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Navigation Links Group */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-6 lg:gap-8">
            <div className="flex flex-col gap-3">
              <h4 className="font-display font-semibold text-base text-white">Portfolio</h4>
              <div className="flex flex-col gap-2.5 text-xs text-gray-400 font-light">
                <Link to="/properties" className="hover:text-luxury-gold transition-colors">Villas & Mansions</Link>
                <Link to="/properties" className="hover:text-luxury-gold transition-colors">Penthouse Sky Lofts</Link>
                <Link to="/properties" className="hover:text-luxury-gold transition-colors">Commercial Towers</Link>
                <Link to="/explore" className="hover:text-luxury-gold transition-colors">Interactive Map</Link>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="font-display font-semibold text-base text-white">Portal & Access</h4>
              <div className="flex flex-col gap-2.5 text-xs text-gray-400 font-light">
                <Link to="/contact" className="hover:text-luxury-gold transition-colors">Schedule Meetup</Link>
                <Link to="/login" className="hover:text-luxury-gold transition-colors">Executive Sign In</Link>
                <Link to="/admin" className="hover:text-luxury-gold transition-colors">Admin Desk</Link>
                <Link to="/manager" className="hover:text-luxury-gold transition-colors">Site Supervisor Log</Link>
              </div>
            </div>
          </div>

          {/* Offline Meetup CTA Banner */}
          <div className="lg:col-span-3 flex flex-col justify-between p-6 rounded-2xl bg-white/5 border border-white/10">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-luxury-gold flex items-center gap-1.5 mb-2">
                <FiCalendar /> Offline VIP Tours
              </span>
              <h4 className="font-display font-bold text-base text-white mb-1.5">
                Book An On-Site Walkthrough
              </h4>
              <p className="text-gray-400 text-xs font-light leading-relaxed">
                Inspect physical progress, review floor specifications, and meet lead structural engineers.
              </p>
            </div>

            <Link
              to="/contact"
              className="mt-4 px-4 py-2.5 rounded-full bg-luxury-gold text-[#0C0B0A] font-semibold text-xs text-center bg-white transition-colors flex items-center justify-center gap-1.5 shadow"
            >
              <span>Schedule Meetup</span>
              <FiArrowRight />
            </Link>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 font-light gap-4">
          <p>© {new Date().getFullYear()} Tabadaya Builders Pvt Ltd. All rights reserved. RERA Certified.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Terms of Architectural Service</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Safety Standards</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
