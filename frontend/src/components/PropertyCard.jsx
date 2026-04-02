import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Bed, Bath, Square, Heart } from 'lucide-react';

const PropertyCard = ({ property, onToggleFavorite, isFavorite = false }) => {
  const {
    id,
    title,
    city,
    rent,
    bhk,
    propertyType,
    address,
    thumbnailUrl,
    imageUrls,
    available
  } = property;
  let image = property.imageUrls && property.imageUrls.length > 0 && !property.imageUrls[0].startsWith('blob:')
    ? property.imageUrls[0] 
    : null;
  
  if (image && image.startsWith('localstore://')) {
    image = localStorage.getItem(image) || null;
  }
  const isAvailable = available ?? true;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col sm:flex-row h-full lg:h-64">
      <div className="relative sm:w-2/5 lg:w-1/3 aspect-[4/3] sm:aspect-auto sm:h-full overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center">
        {image ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="text-gray-400 font-medium">No Image</div>
        )}
        <div className="absolute top-4 left-4 flex gap-2">
          <span className={`px-3 py-1 text-xs font-bold rounded-full shadow-sm text-white ${isAvailable ? 'bg-emerald-500' : 'bg-red-500'}`}>
            {isAvailable ? 'Available' : 'Rented'}
          </span>
        </div>
        <button 
          onClick={(e) => {
            e.preventDefault();
            if (onToggleFavorite) onToggleFavorite(id);
          }}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white text-gray-500 hover:text-red-500 transition-all shadow-sm"
        >
          <Heart className={`h-5 w-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      <div className="p-5 sm:p-6 flex flex-col flex-grow w-full">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 line-clamp-1">{title}</h3>
        </div>
        
        <p className="text-gray-500 flex items-center text-sm sm:text-base mb-4">
          <MapPin className="h-4 w-4 sm:h-5 sm:w-5 mr-1 flex-shrink-0" />
          <span className="line-clamp-1">{address || 'No Address'}, {city}</span>
        </p>

        <div className="flex items-center gap-6 text-gray-600 text-sm sm:text-base mb-6 border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
            <Bed className="h-5 w-5 text-indigo-500" />
            <span className="font-medium text-gray-900">{bhk} BHK</span>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
            <Square className="h-5 w-5 text-indigo-500" />
            <span className="font-medium text-gray-900 capitalize">{propertyType?.toLowerCase()}</span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div>
            <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600">₹{rent?.toLocaleString()}</span>
            <span className="text-gray-500 text-sm ml-1">/month</span>
          </div>
          <Link 
            to={`/properties/${id}`}
            className="bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white px-5 py-2.5 rounded-xl font-bold transition-colors shadow-sm"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
