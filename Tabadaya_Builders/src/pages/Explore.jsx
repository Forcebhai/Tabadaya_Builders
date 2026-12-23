// src/pages/Explore.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMapPin, FiHome, FiTrendingUp, FiSearch, FiSliders, FiCheckCircle, FiDollarSign } from 'react-icons/fi';
import { properties } from '../utils/propertiesData';

const Explore = () => {
  const [selectedProperty, setSelectedProperty] = useState(properties[6]); // Defaults to Luxury Oceanfront Bungalow (ID 7)
  const [filterLocation, setFilterLocation] = useState('All Locations');
  const [filterType, setFilterType] = useState('All');
  const [filterBudget, setFilterBudget] = useState('500k-1m');

  // Filter properties that have map coordinates
  const mapProperties = properties.filter(p => p.coordinates);

  return (
    <div className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">

      {/* 1. HERO TITLE BLOCK */}
      <section className="text-center max-w-3xl mx-auto flex flex-col gap-5 py-6">
        <div className="inline-flex items-center justify-center gap-2 bg-[#FAF9F5] border border-luxury-gold/20 text-luxury-gold text-xs font-semibold px-4 py-1.5 rounded-full mx-auto shadow-xs">
          <span>▶ What is Arrived?</span>
        </div>

        <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.5rem] leading-tight text-[#0C0B0A] tracking-tight max-w-2xl mx-auto">
          Easily Invest in Real Estate<br />
          to Grow <span className="inline-flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-full text-base font-semibold font-sans align-middle"><span className="text-sm">📈</span> Your Future</span>
        </h1>

        <p className="text-gray-400 text-sm font-light leading-relaxed max-w-lg mx-auto">
          Take control of your financial future by diversifying your portfolio with secure and high-yield real estate properties.
        </p>
      </section>

      {/* 2. STICKY / PANEL FILTERS BAR */}
      <section className="max-w-4xl mx-auto mt-6 mb-12 px-4 md:px-0">
        <div className="bg-white rounded-[2rem] md:rounded-full p-6 md:p-3 border border-gray-100 shadow-premium flex flex-col md:flex-row items-center justify-between gap-5 md:gap-4 px-6 md:px-8">
          {/* Location */}
          <div className="flex-1 flex flex-col text-left w-full border-b md:border-b-0 md:border-r border-gray-100 pb-4 md:pb-0 md:pr-4">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Location</span>
            <select
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#0C0B0A] outline-none cursor-pointer mt-1 w-full"
            >
              <option value="All Locations">All Locations</option>
              <option value="Stockholm, Sweden">Stockholm, Sweden</option>
              <option value="Hawaii">Hawaii</option>
              <option value="Maryland">Maryland</option>
            </select>
          </div>

          {/* Property Type */}
          <div className="flex-1 flex flex-col text-left w-full border-b md:border-b-0 md:border-r border-gray-100 pb-4 md:pb-0 md:pr-4">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Property Type</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#0C0B0A] outline-none cursor-pointer mt-1 w-full"
            >
              <option value="All">All Types</option>
              <option value="Villa">Villas</option>
              <option value="Apartment">Apartments</option>
              <option value="Penthouse">Penthouses</option>
            </select>
          </div>

          {/* Budget */}
          <div className="flex-1 flex flex-col text-left w-full pb-4 md:pb-0">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Budget</span>
            <select
              value={filterBudget}
              onChange={(e) => setFilterBudget(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#0C0B0A] outline-none cursor-pointer mt-1 w-full"
            >
              <option value="500k-1m">$500,000 - $1,200,000</option>
              <option value="1m-2m">$1,200,000 - $2,500,000</option>
              <option value="2m+">$2,500,000+</option>
            </select>
          </div>

          {/* Search CTA */}
          <button className="w-full md:w-12 md:h-12 bg-[#0C0B0A] hover:bg-luxury-gold text-white py-3.5 md:py-0 rounded-2xl md:rounded-full transition-all shadow-md flex items-center justify-center gap-2 md:gap-0 cursor-pointer text-xs md:text-base font-bold">
            <FiSearch className="text-sm md:text-base" />
            <span className="md:hidden">Search Properties</span>
          </button>
        </div>
      </section>

      {/* 3. INTERACTIVE MAP SECTION WITH RESPONSIVE MOBILE FIXES */}
      <section className="relative w-full h-[520px] sm:h-auto sm:aspect-[16/8] bg-[#F2F1ED] rounded-5xl overflow-hidden border border-gray-200/60 shadow-premium isolate mb-16">

        {/* LIGHT MAPPED GRID SYSTEM */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.25]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#000" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* STYLIZED ROADWAYS & WATERWAYS WITH COVER ASPECT PRESERVATION */}
        <div className="absolute inset-0 z-0 opacity-[0.5] pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 1000 500" fill="none" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            <path d="M-100,120 Q200,100 450,220 T1100,340 L1100,550 L-100,550 Z" fill="#D3E5E8" />
            <path d="M200,-50 L200,550" stroke="#FFF" strokeWidth="16" />
            <path d="M200,200 L1100,200" stroke="#FFF" strokeWidth="12" />
            <path d="M100,300 L900,100" stroke="#FFF" strokeWidth="8" />
            <path d="M500,-50 L800,550" stroke="#FFF" strokeWidth="10" />
            <text x="750" y="80" fill="#999" fontSize="10" fontWeight="bold" letterSpacing="2">NEW YORK</text>
            <text x="180" y="480" fill="#999" fontSize="9" fontWeight="bold" letterSpacing="1.5">NEWARK</text>
            <text x="650" y="480" fill="#999" fontSize="9" fontWeight="bold" letterSpacing="1.5">JERSEY CITY</text>
          </svg>
        </div>

        {/* GLOWING HOTSPOT MARKER PINS */}
        <div className="absolute inset-0 z-10">

          {/* Static decoration cluster mark */}
          <div className="absolute" style={{ left: '46%', top: '65%' }}>
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="bg-[#0C0B0A] text-white w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shadow-md cursor-pointer border-2 border-white"
            >
              20
            </motion.div>
          </div>

          {/* Actual Properties Pin Markers */}
          {mapProperties.map((property) => {
            const isSelected = selectedProperty && selectedProperty.id === property.id;
            return (
              <button
                key={property.id}
                onClick={() => setSelectedProperty(property)}
                className="absolute transition-transform duration-300 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                style={{ left: `${property.coordinates.x}%`, top: `${property.coordinates.y}%` }}
              >
                <div className="relative flex items-center justify-center">
                  <span className={`absolute inline-flex h-8 w-8 rounded-full opacity-75 ${isSelected ? 'bg-luxury-gold/40 animate-ping' : 'bg-[#0C0B0A]/10'
                    }`} />

                  <motion.div
                    animate={{ scale: isSelected ? 1.25 : 1 }}
                    className={`w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 ${isSelected
                        ? 'bg-luxury-gold border-white text-[#0C0B0A]'
                        : 'bg-white border-[#0C0B0A]/20 text-[#0C0B0A] hover:bg-[#0C0B0A] hover:text-white'
                      } transition-colors duration-300`}
                  >
                    <img
                      src={property.image}
                      alt=""
                      className="w-full h-full rounded-full object-cover"
                    />
                  </motion.div>
                </div>
              </button>
            );
          })}
        </div>

        {/* FLOATING CORRESPONDING CARD (OPTIMIZED TO FIT COMFORTABLY ON MOBILE SCREEN HEIGHTS) */}
        <AnimatePresence mode="wait">
          {selectedProperty && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-full max-w-[250px] sm:max-w-[270px] bg-white rounded-3xl p-3 sm:p-3.5 shadow-premium border border-gray-100 flex flex-col gap-2.5 sm:gap-3 text-left pointer-events-auto"
            >
              <div className="relative aspect-[16/11] sm:aspect-[4/3] w-full rounded-2xl overflow-hidden">
                <img
                  src={selectedProperty.image}
                  alt={selectedProperty.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 bg-[#0C0B0A] text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                  New
                </span>
              </div>

              <div className="px-1 flex flex-col gap-1.5">
                <div>
                  <h4 className="font-display font-bold text-[14px] sm:text-[15px] text-[#0C0B0A] leading-snug">
                    {selectedProperty.name}
                  </h4>
                  <p className="text-[10px] text-gray-400 flex items-center gap-0.5 mt-0.5">
                    <FiMapPin className="text-[9px]" />
                    <span>{selectedProperty.address.split(',').slice(1).join(',').trim()}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 text-[10px] text-gray-500 font-medium my-0.5">
                  <span>📐 {selectedProperty.sqft} sq.ft</span>
                  <span>•</span>
                  <span>{selectedProperty.beds} bed</span>
                  <span>•</span>
                  <span>{selectedProperty.baths} bath</span>
                </div>

                <div className="flex items-center justify-between bg-gray-50 p-2 sm:p-2.5 rounded-xl border border-gray-100 my-0.5">
                  <div>
                    <span className="text-[8px] font-semibold text-gray-400 uppercase tracking-wider block">Investment Value</span>
                    <span className="text-xs font-bold text-[#0C0B0A]">{selectedProperty.price}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[8px] font-semibold text-gray-400 uppercase tracking-wider block">Est. Yield</span>
                    <span className="text-xs font-bold text-luxury-gold">{selectedProperty.yield}</span>
                  </div>
                </div>

                <button className="w-full bg-[#0C0B0A] hover:bg-luxury-gold text-white text-center py-2 sm:py-2.5 rounded-xl text-[10px] font-bold transition-all shadow-sm cursor-pointer">
                  Invest Now
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </section>

      {/* 4. STATISTICS ROW BAR */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 border-t border-b border-gray-100 mb-20 text-left">
        {[
          { number: '$1B+', desc: 'TOTAL INVESTED' },
          { number: '20K+', desc: 'HAPPY CUSTOMERS' },
          { number: '150K+', desc: 'PROPERTY LISTED' },
          { number: '8-12%', desc: 'AVERAGE RETURN VALUE' }
        ].map((stat) => (
          <div key={stat.desc} className="flex flex-col gap-1.5">
            <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#0C0B0A] tracking-tight">{stat.number}</span>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{stat.desc}</span>
          </div>
        ))}
      </section>

      {/* 5. INVESTMENT BENEFITS / REASONS PANEL */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">

        <div className="lg:col-span-5 flex flex-col gap-6">
          <span className="text-[#E05E5E] uppercase tracking-wider text-xs font-semibold">• Reason to choose us</span>
          <h2 className="font-display font-bold text-4xl text-[#0C0B0A] leading-tight tracking-tight">
            Discover the value behind smart property investments.
          </h2>
          <p className="text-gray-500 font-light leading-relaxed text-sm">
            We handle the heavy lifting by conducting in-depth chemical research, analyzing the environmental metrics, and pinpointing high-performing yield spaces for your portfolio.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            className="self-start bg-[#0C0B0A] text-white hover:bg-luxury-gold px-7 py-3 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <span>Find the best for you</span>
            <span>→</span>
          </motion.button>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">

          <div className="bg-white p-7 rounded-4xl border border-gray-100/80 shadow-[0_8px_30px_rgba(12,11,10,0.01)] hover:shadow-premium transition-shadow flex flex-col gap-5">
            <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-[#0C0B0A] border border-gray-100">
              <FiSearch className="text-sm text-gray-400" />
            </div>
            <div>
              <h4 className="font-display font-bold text-[17px] text-[#0C0B0A]">Smart Suggestions</h4>
              <p className="text-gray-400 text-xs mt-2 font-light leading-relaxed">
                AI algorithms crawl the municipal database to filter and display top matching property yield zones instantly.
              </p>
            </div>
          </div>

          <div className="bg-white p-7 rounded-4xl border border-gray-100/80 shadow-[0_8px_30px_rgba(12,11,10,0.01)] hover:shadow-premium transition-shadow flex flex-col gap-5">
            <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-[#0C0B0A] border border-gray-100">
              <FiCheckCircle className="text-sm text-gray-400" />
            </div>
            <div>
              <h4 className="font-display font-bold text-[17px] text-[#0C0B0A]">99% Trusted Investor</h4>
              <p className="text-gray-400 text-xs mt-2 font-light leading-relaxed">
                Investors trust our handpicked properties, generating recurring gains and returns across stable assets.
              </p>
            </div>
          </div>

          <div className="sm:col-span-2 bg-[#FAF9F5] p-6 rounded-4xl border border-gray-200/50 flex flex-col sm:flex-row items-center justify-between gap-6 overflow-hidden">
            <div className="max-w-xs flex flex-col gap-2">
              <span className="text-[10px] bg-red-100 text-[#E05E5E] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider self-start">$147 yield</span>
              <h5 className="font-display font-bold text-[16px] text-[#0C0B0A]">Invest Where it Matters</h5>
              <p className="text-gray-400 text-xs font-light leading-relaxed">
                We pinpoint high-demand, high-grow areas backed by solid structural market studies and projections.
              </p>
            </div>

            <div className="relative w-40 h-20 bg-white border border-gray-100 rounded-2xl flex items-center justify-center shadow-xs overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 160 80">
                <path d="M10,70 Q40,40 70,60 T130,20" fill="none" stroke="#F5A623" strokeWidth="2.5" />
                <circle cx="130" cy="20" r="4" fill="#0C0B0A" />
                <path d="M130,20 L130,70" stroke="#000" strokeWidth="0.5" strokeDasharray="2,2" />
                <text x="110" y="15" fontSize="8" fontWeight="bold" fill="#0C0B0A">$147k</text>
              </svg>
            </div>
          </div>

        </div>

      </section>

    </div>
  );
};

export default Explore;
