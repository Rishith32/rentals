import api from './api';

export const propertyService = {
  getAllProperties: async () => {
    const response = await api.get('/properties');
    return response.data;
  },
  getPropertyById: async (id) => {
    const response = await api.get(`/properties/${id}`);
    return response.data;
  },
  createProperty: async (propertyData) => {
    const response = await api.post('/properties', propertyData);
    return response.data;
  },
  updateProperty: async (id, propertyData) => {
    const response = await api.put(`/properties/${id}`, propertyData);
    return response.data;
  },
  deleteProperty: async (id) => {
    const response = await api.delete(`/properties/${id}`);
    return response.data;
  },
  searchProperties: async (params) => {
    const response = await api.get('/properties/search', { params });
    return response.data;
  },
  getMine: async () => {
    const response = await api.get('/properties/mine');
    return response.data;
  },
  getFavorites: async () => {
    const response = await api.get('/favorites');
    return response.data;
  },
  toggleFavorite: async (propertyId) => {
    const response = await api.post(`/favorites/${propertyId}`);
    return response.data;
  }
};

export const inquiryService = {
  createInquiry: async (propertyId, message) => {
    const response = await api.post('/inquiries', { propertyId, message });
    return response.data;
  },
  getInquiriesByProperty: async (propertyId) => {
    const response = await api.get(`/inquiries/property/${propertyId}`);
    return response.data;
  }
};
