// src/components/PropertyCard.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiVideo } from 'react-icons/fi';
import { FaBed, FaBath, FaVectorSquare } from 'react-icons/fa';
import { motion } from 'framer-motion';

const PropertyCard = (props) => {
  // Support both <PropertyCard property={p} /> and <PropertyCard id={...} />
  const data = props.property || props;
  const propId = data._id || data.id;
  const [liked, setLiked] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 260, damping: 25 }}
      className="group flex flex-col bg-white rounded-3xl border border-gray-100 shadow-[0_10px_30px_rgba(12,11,10,0.02)] overflow-hidden cursor-pointer p-4 transition-shadow duration-300 hover:shadow-premium text-left"
    >
      {/* Image Frame */}
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden mb-4 isolate">
        <Link to={`/properties/${propId}`} className="absolute inset-0 block">
          <img
            src={data.image}
            alt={data.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Link>

        {/* Favorite Floating Toggle Button */}
        <motion.button
          whileTap={{ scale: 0.8 }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setLiked(!liked);
          }}
          className={`absolute top-3 right-3 z-10 p-3 rounded-full backdrop-blur-md shadow-sm transition-all duration-300 cursor-pointer ${
            liked ? 'bg-[#E05E5E] text-white' : 'bg-white/80 hover:bg-white text-[#0C0B0A]'
          }`}
        >
          <FiHeart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
        </motion.button>

        {/* Video Tour Badge if available */}
        {data.videoUrl && (
          <div className="absolute top-3 left-3 bg-[#0C0B0A]/80 backdrop-blur-md text-white px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 shadow-sm">
            <FiVideo className="text-luxury-gold" /> Video Tour
          </div>
        )}

        {/* Construction progress or yield tag */}
        {data.completionPercentage !== undefined && data.completionPercentage < 100 && (
          <div className="absolute bottom-3 left-3 bg-luxury-gold text-[#0C0B0A] px-3 py-1 rounded-full text-[11px] font-bold shadow-md">
            {data.completionPercentage}% Built
          </div>
        )}

        {data.completionPercentage === 100 && (
          <div className="absolute bottom-3 left-3 bg-emerald-600 text-white px-3 py-1 rounded-full text-[11px] font-bold shadow-md">
            Ready to Move
          </div>
        )}
      </div>

      {/* Card Info & Details */}
      <div className="px-1 pb-1">
        <Link to={`/properties/${propId}`}>
          <div className="flex items-baseline justify-between mb-1">
            <h3 className="font-display font-bold text-xl text-[#0C0B0A]">
              {data.price}
            </h3>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              {data.category}
            </span>
          </div>

          <h4 className="text-base font-semibold text-[#0C0B0A] leading-snug group-hover:text-luxury-gold transition-colors duration-300 truncate">
            {data.name}
          </h4>
          <p className="text-xs text-gray-400 mt-1 font-light truncate">{data.address}</p>
        </Link>

        {/* Horizontal separator */}
        <div className="w-full h-[1px] bg-gray-100 my-3.5" />

        {/* Technical Specs Details Row */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5 bg-[#FAF9F5] px-2.5 py-1.5 rounded-full font-medium">
            <FaBed className="text-gray-400 text-xs" />
            <span>{data.beds} Bed{data.beds > 1 ? 's' : ''}</span>
          </span>
          <span className="flex items-center gap-1.5 bg-[#FAF9F5] px-2.5 py-1.5 rounded-full font-medium">
            <FaBath className="text-gray-400 text-xs" />
            <span>{data.baths} Bath{data.baths > 1 ? 's' : ''}</span>
          </span>
          <span className="flex items-center gap-1.5 bg-[#FAF9F5] px-2.5 py-1.5 rounded-full font-medium">
            <FaVectorSquare className="text-gray-400 text-xs" />
            <span>{data.sqft ? `${data.sqft} sqft` : data.area}</span>
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;