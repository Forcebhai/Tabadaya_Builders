// src/pages/Properties.jsx
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiSliders, FiDollarSign, FiChevronDown, FiAlertCircle, FiVideo, FiLayers } from 'react-icons/fi';
import { api } from '../utils/api';
import { properties as fallbackProperties } from '../utils/propertiesData';
import PropertyCard from '../components/PropertyCard';

const Properties = () => {
  const [propertiesList, setPropertiesList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [bedrooms, setBedrooms] = useState('Any');

  const categories = ['All', 'Villa', 'Apartment', 'Penthouse', 'Commercial', 'Residential'];
  const statuses = ['All', 'Under Construction', 'Ready to Move', 'Upcoming', 'Completed'];

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const liveProps = await api.getProperties();
        if (liveProps && liveProps.length > 0) {
          setPropertiesList(liveProps);
        } else {
          setPropertiesList(fallbackProperties);
        }
      } catch (err) {
        console.warn('Backend fetch failed, using fallback properties:', err.message);
        setPropertiesList(fallbackProperties);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  // Filter properties logic
  const filteredProperties = useMemo(() => {
    return propertiesList.filter((property) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        property.name?.toLowerCase().includes(query) ||
        property.address?.toLowerCase().includes(query) ||
        property.category?.toLowerCase().includes(query) ||
        property.city?.toLowerCase().includes(query);

      const matchesCategory = selectedCategory === 'All' || property.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || property.status === selectedStatus;
      const matchesBedrooms = bedrooms === 'Any' || property.beds === parseInt(bedrooms);

      return matchesSearch && matchesCategory && matchesStatus && matchesBedrooms;
    });
  }, [propertiesList, searchQuery, selectedCategory, selectedStatus, bedrooms]);

  return (
    <div className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Page Title & Intro */}
      <section className="text-left py-6 mb-8 border-b border-gray-100 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-luxury-gold bg-luxury-gold/10 px-3 py-1 rounded-full border border-luxury-gold/20">
            Tabadaya Builders Portfolio
          </span>
          <h1 className="font-display font-bold text-4xl text-[#0C0B0A] leading-tight mt-2">
            Curated Architectural Masterpieces
          </h1>
          <p className="text-sm text-gray-400 mt-1 font-light">
            Explore company-developed villas, penthouses, and commercial hubs with live photo and video tours.
          </p>
        </div>
        <div className="text-xs text-gray-500 font-medium">
          Showing <span className="text-[#0C0B0A] font-bold">{filteredProperties.length}</span> of {propertiesList.length} projects
        </div>
      </section>

      {/* SEARCH AND FILTERS BAR PANEL */}
      <section className="flex flex-col gap-6 mb-12 text-left">
        {/* Search bar */}
        <div className="flex items-center bg-white rounded-2xl border border-gray-100 px-4 py-3 shadow-sm focus-within:border-luxury-gold focus-within:shadow-md transition-all">
          <FiSearch className="text-gray-400 text-lg mr-3" />
          <input
            type="text"
            placeholder="Search by project name, boulevard, location, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none text-sm outline-none w-full text-[#0C0B0A] font-medium placeholder:text-gray-400"
          />
        </div>

        {/* Filter controls row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Categories Tab selector */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0C0B0A] text-white shadow-sm'
                      : 'bg-white text-gray-600 hover:text-[#0C0B0A] border border-gray-200'
                  }`}
                >
                  {cat === 'All' ? 'All Collections' : `${cat}s`}
                </button>
              );
            })}
          </div>

          {/* Status and Bedrooms dropdowns */}
          <div className="flex items-center gap-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-700 outline-none focus:border-luxury-gold cursor-pointer"
            >
              <option value="All">All Construction Statuses</option>
              {statuses.filter((s) => s !== 'All').map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-700 outline-none focus:border-luxury-gold cursor-pointer"
            >
              <option value="Any">Any Bedrooms</option>
              <option value="2">2 Bedrooms</option>
              <option value="3">3 Bedrooms</option>
              <option value="4">4 Bedrooms</option>
              <option value="5">5+ Bedrooms</option>
            </select>
          </div>
        </div>
      </section>

      {/* PROPERTY CARDS GRID */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="animate-spin w-10 h-10 border-4 border-luxury-gold border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Loading live projects portfolio...</p>
        </div>
      ) : filteredProperties.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-gray-100 p-8 max-w-md mx-auto">
          <FiAlertCircle className="text-4xl text-luxury-gold mx-auto mb-3" />
          <h3 className="font-display font-bold text-xl text-[#0C0B0A]">No Projects Match Filters</h3>
          <p className="text-xs text-gray-400 mt-1 mb-4">
            Try adjusting your search criteria or resetting filters to browse all developments.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSelectedStatus('All');
              setBedrooms('Any');
            }}
            className="px-5 py-2 rounded-full bg-[#0C0B0A] text-white text-xs font-semibold hover:bg-luxury-gold transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProperties.map((property) => (
            <PropertyCard key={property._id || property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Properties;
