import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Shield, Clock, Home as HomeIcon } from 'lucide-react';
import { propertyService } from '../services/propertyService';
import PropertyCard from '../components/PropertyCard';
import Loader from '../components/Loader';

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [city, setCity] = useState('');
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await propertyService.getAllProperties();
        const content = data.content || data || [];
        setFeaturedProperties(Array.isArray(content) ? content.slice(0, 3) : []);
      } catch (error) {
        console.error('Failed to fetch featured properties:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('q', searchQuery);
    if (city) params.append('city', city);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative pt-24 pb-32 flex items-center justify-center min-h-[600px] overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
            alt="Modern home exterior" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 to-gray-900/40"></div>
        </div>
        
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-10">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-6 animate-fade-in-up">
            Find Your Next <span className="text-indigo-400">Perfect Home</span>
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-200 mb-10">
            Discover thousands of rental properties that match your lifestyle. Renting made easy, transparent, and hassle-free.
          </p>
          
          <div className="max-w-4xl mx-auto bg-white rounded-2xl p-4 shadow-2xl">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search by area, property name..."
                  className="block w-full pl-10 pr-3 py-4 text-base rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors border outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="md:w-64 relative">
                <select
                  className="block w-full px-4 py-4 text-base rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors border outline-none appearance-none"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                >
                  <option value="">All Cities</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Pune">Pune</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg flex items-center justify-center whitespace-nowrap"
              >
                Search <ArrowRight className="ml-2 h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose RentEasy?</h2>
            <p className="text-lg text-gray-600">We provide a seamless experience for both tenants and property owners.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 text-center hover:shadow-lg transition-shadow">
              <div className="mx-auto bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mb-6 text-indigo-600">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Verified Listings</h3>
              <p className="text-gray-600 leading-relaxed">Every property on our platform is verified to ensure you get exactly what you see.</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 text-center hover:shadow-lg transition-shadow">
              <div className="mx-auto bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mb-6 text-indigo-600">
                <HomeIcon className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">No Brokerage</h3>
              <p className="text-gray-600 leading-relaxed">Connect directly with owners and save thousands on brokerage fees.</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 text-center hover:shadow-lg transition-shadow">
              <div className="mx-auto bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mb-6 text-indigo-600">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Quick Process</h3>
              <p className="text-gray-600 leading-relaxed">From viewing to agreement, everything is streamlined to save your valuable time.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Properties</h2>
              <p className="text-lg text-gray-600">Handpicked premium properties for you.</p>
            </div>
            <Link to="/properties" className="text-indigo-600 font-medium hover:text-indigo-800 flex items-center">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          
          {loading ? (
            <Loader />
          ) : featuredProperties.length > 0 ? (
            <div className="flex flex-col gap-6">
              {featuredProperties.map(property => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
              <p className="text-gray-500 text-lg">No properties available at the moment.</p>
              <p className="text-gray-400 mt-2">Please check back later or start a search.</p>
            </div>
          )}
        </div>
      </section>
      
      <section className="bg-indigo-600 py-20 text-center px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Are you a property owner?</h2>
        <p className="text-indigo-100 text-xl max-w-2xl mx-auto mb-10">List your property with us and connect with thousands of verified tenants instantly.</p>
        <Link 
          to="/register" 
          state={{ defaultRole: 'OWNER' }}
          className="bg-white text-indigo-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-50 transition-colors shadow-lg inline-flex items-center"
        >
          List Your Property For Free
        </Link>
      </section>
    </div>
  );
};

export default Home;
