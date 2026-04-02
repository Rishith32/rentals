import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { propertyService } from '../services/propertyService';
import PropertyCard from '../components/PropertyCard';
import Loader from '../components/Loader';
import Button from '../components/Button';
import { useNavigate } from 'react-router-dom';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchFavorites = async () => {
    try {
      const data = await propertyService.getFavorites();
      setFavorites(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch favorites', error);
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleToggleFavorite = async (propertyId) => {
    try {
      await propertyService.toggleFavorite(propertyId);
      setFavorites(favorites.filter(p => p.id !== propertyId));
    } catch (error) {
      console.error('Failed to toggle favorite', error);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <Heart className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-4xl font-extrabold text-gray-900">Your Favorite Properties</h1>
          <p className="mt-3 text-lg text-gray-600">Properties you've saved for later.</p>
        </div>

        {favorites.length > 0 ? (
          <div className="flex flex-col gap-6">
            {favorites.map(property => (
              <PropertyCard 
                key={property.id} 
                property={property} 
                isFavorite={true}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-16 text-center max-w-2xl mx-auto">
            <Heart className="h-20 w-20 text-gray-200 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No favorites yet</h3>
            <p className="text-gray-500 mb-8 text-lg">You haven't saved any properties to your favorites. Start exploring to find your dream home!</p>
            <Button onClick={() => navigate('/properties')} className="px-8 py-3 bg-indigo-600">
              Browse Properties
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
