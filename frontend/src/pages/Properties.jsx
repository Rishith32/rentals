import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search } from 'lucide-react';
import { propertyService } from '../services/propertyService';
import PropertyCard from '../components/PropertyCard';
import Loader from '../components/Loader';
import Input from '../components/Input';
import Button from '../components/Button';

const Properties = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    city: searchParams.get('city') || '',
    minRent: searchParams.get('minRent') || '',
    maxRent: searchParams.get('maxRent') || '',
    bedrooms: searchParams.get('bedrooms') || '',
  });

  const [showFilters, setShowFilters] = useState(false);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = {};
      Object.keys(filters).forEach(key => {
        if (filters[key]) params[key] = filters[key];
      });

      const data = Object.keys(params).length > 0 
        ? await propertyService.searchProperties(params) 
        : await propertyService.getAllProperties();
        
      const content = data?.content || data || [];
      setProperties(Array.isArray(content) ? content : []);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) newParams.append(key, filters[key]);
    });
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setFilters({
      q: '',
      city: '',
      minRent: '',
      maxRent: '',
      bedrooms: '',
    });
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Search Properties</h1>
            <p className="text-gray-600 mt-2">Find your perfect home from our verified listings.</p>
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden flex items-center gap-2 bg-white px-4 py-2 border border-gray-300 rounded-lg shadow-sm"
          >
            <Filter className="h-5 w-5" /> Filters
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          <div className={`w-full md:w-80 flex-shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900 flex items-center">
                  <Filter className="h-5 w-5 mr-2 text-indigo-600" /> Filter By
                </h2>
                <button 
                  onClick={clearFilters}
                  className="text-sm text-indigo-600 font-medium hover:text-indigo-800 focus:outline-none"
                >
                  Clear All
                </button>
              </div>

              <form onSubmit={applyFilters} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Search Keyword</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      name="q"
                      value={filters.q}
                      onChange={handleFilterChange}
                      placeholder="Area, project..."
                      className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <select
                    name="city"
                    value={filters.city}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white transition-colors"
                  >
                    <option value="">Any City</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Pune">Pune</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
                  <select
                    name="bedrooms"
                    value={filters.bedrooms}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white transition-colors"
                  >
                    <option value="">Any Range</option>
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4+">4+ BHK</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rent Range (₹)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      name="minRent"
                      value={filters.minRent}
                      onChange={handleFilterChange}
                      placeholder="Min"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm transition-colors"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                      type="number"
                      name="maxRent"
                      value={filters.maxRent}
                      onChange={handleFilterChange}
                      placeholder="Max"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm transition-colors"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full mt-6 py-2.5">
                  Apply Filters
                </Button>
              </form>
            </div>
          </div>

          <div className="flex-1">
            {loading ? (
              <div className="flex justify-center items-center h-64 bg-white rounded-2xl shadow-sm border border-gray-100">
                <Loader />
              </div>
            ) : properties.length > 0 ? (
              <>
                <div className="mb-6 text-gray-600 font-medium">
                  Showing <span className="text-indigo-600 font-bold">{properties.length}</span> propert{properties.length === 1 ? 'y' : 'ies'}
                </div>
                <div className="flex flex-col gap-6">
                  {properties.map(property => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center h-full flex flex-col justify-center items-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <Search className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No properties found</h3>
                <p className="text-gray-500 mb-8 max-w-sm">We couldn't find anything matching your search criteria. Try adjusting your filters.</p>
                <Button variant="secondary" onClick={clearFilters}>
                  Clear all filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Properties;
