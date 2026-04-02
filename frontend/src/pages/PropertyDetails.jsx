import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Bed, Building, Square, Heart, ArrowLeft, CheckCircle2, Send, Phone, MessageSquare, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { propertyService, inquiryService } from '../services/propertyService';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import Button from '../components/Button';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  
  // Chat / Inquiry State
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [sendingInquiry, setSendingInquiry] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [activeInquiryId, setActiveInquiryId] = useState(null);

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      try {
        const data = await propertyService.getPropertyById(id);
        setProperty(data);
        
        if (isAuthenticated && user?.role === 'TENANT') {
          const favorites = await propertyService.getFavorites();
          setIsFavorite(favorites.some(fav => fav.id === parseInt(id)));
          
          // Check if we already have an inquiry for this property
          const savedInquiryId = localStorage.getItem(`inquiry_${id}_${user.id}`);
          if (savedInquiryId) {
            setActiveInquiryId(savedInquiryId);
            const savedChat = localStorage.getItem(`chat_${savedInquiryId}`);
            if (savedChat) {
              setChatMessages(JSON.parse(savedChat));
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch property details:', error);
        toast.error('Property not found');
        navigate('/properties');
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyDetails();
  }, [id, isAuthenticated, user, navigate]);

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/properties/${id}` } } });
      return;
    }
    
    try {
      await propertyService.toggleFavorite(id);
      setIsFavorite(!isFavorite);
      toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
    } catch (error) {
      toast.error('Failed to update favorites');
    }
  };

  const handleSendInquiry = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/properties/${id}` } } });
      return;
    }

    if (activeInquiryId) {
      setShowChat(true);
      return;
    }

    setShowChat(true);
  };

  const sendMessage = async () => {
    if (!inquiryMessage.trim()) return;

    if (!activeInquiryId) {
      // First time sending - create actual backend Inquiry
      setSendingInquiry(true);
      try {
        const response = await inquiryService.createInquiry(property.id, inquiryMessage);
        setActiveInquiryId(response.id);
        localStorage.setItem(`inquiry_${property.id}_${user.id}`, response.id);
        
        const firstMsg = { id: Date.now(), sender: 'TENANT', text: inquiryMessage, date: new Date().toISOString() };
        const newChat = [firstMsg];
        setChatMessages(newChat);
        localStorage.setItem(`chat_${response.id}`, JSON.stringify(newChat));
        
        setInquiryMessage('');
      } catch(error) {
        toast.error('Failed to send inquiry to owner. Please check if you are allowed to do this.');
      } finally {
        setSendingInquiry(false);
      }
    } else {
      // Already active - simulate chat using local storage
      const newMsg = { id: Date.now(), sender: 'TENANT', text: inquiryMessage, date: new Date().toISOString() };
      const updatedChat = [...chatMessages, newMsg];
      setChatMessages(updatedChat);
      localStorage.setItem(`chat_${activeInquiryId}`, JSON.stringify(updatedChat));
      setInquiryMessage('');
    }
  };

  if (loading) return <Loader fullScreen />;
  if (!property) return null;

  let image = property.imageUrls && property.imageUrls.length > 0 && !property.imageUrls[0].startsWith('blob:')
    ? property.imageUrls[0] 
    : null;
  
  if (image && image.startsWith('localstore://')) {
    image = localStorage.getItem(image) || null;
  }
  
  const isAvailable = property.available ?? true;

  return (
    <div className="bg-gray-50 min-h-screen py-8 relative">
      
      {/* Chat Modal Overlay */}
      {showChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg h-[75vh] flex flex-col overflow-hidden animate-fade-in-up">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-indigo-600 text-white">
              <div className="flex items-center">
                <MessageSquare className="h-5 w-5 mr-3" />
                <h3 className="font-bold text-lg">Chat with Owner</h3>
              </div>
              <button onClick={() => setShowChat(false)} className="hover:bg-indigo-500 p-2 rounded-full transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="flex-1 p-5 bg-gray-50 overflow-y-auto flex flex-col gap-4 relative">
              {chatMessages.length === 0 ? (
                <div className="text-center text-gray-500 my-auto flex flex-col items-center justify-center">
                  <MessageSquare className="h-16 w-16 mb-4 text-indigo-300 opacity-50" />
                  <p className="text-lg font-medium text-gray-700 mb-1">Send a message to the owner</p>
                  <p className="text-sm">Inquire about {property.title} to secure your interest.</p>
                </div>
              ) : (
                chatMessages.map(msg => (
                  <div key={msg.id} className={`flex flex-col max-w-[85%] ${msg.sender === 'TENANT' ? 'self-end items-end' : 'self-start items-start'}`}>
                    <div className={`px-4 py-2.5 shadow-sm ${msg.sender === 'TENANT' ? 'bg-indigo-600 text-white rounded-2xl rounded-br-none' : 'bg-white border border-gray-200 text-gray-900 rounded-2xl rounded-bl-none'}`}>
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 px-1">
                      {new Date(msg.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                ))
              )}
            </div>
            
            <div className="p-4 bg-white border-t border-gray-100 flex items-center gap-3">
              <input
                type="text"
                value={inquiryMessage}
                onChange={(e) => setInquiryMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type your message..."
                className="flex-1 px-5 py-3 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                disabled={sendingInquiry}
              />
              <button 
                onClick={sendMessage} 
                disabled={!inquiryMessage.trim() || sendingInquiry}
                className={`p-3 rounded-full flex-shrink-0 transition-transform ${inquiryMessage.trim() && !sendingInquiry ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 shadow-md' : 'bg-gray-100 text-gray-400'}`}
              >
                <Send className="h-5 w-5 ml-0.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-indigo-600 font-medium mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Listings
        </button>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8 flex flex-col lg:flex-row">
          <div className="lg:w-3/5 relative aspect-video lg:aspect-auto h-[300px] lg:h-[600px] bg-gray-100 flex items-center justify-center">
            {image ? (
              <img 
                src={image} 
                alt={property.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-gray-400 font-medium flex flex-col items-center">
                <Building className="h-16 w-16 mb-4 text-gray-300" />
                No Property Image
              </div>
            )}
            <div className="absolute top-6 left-6 flex gap-2">
              <span className={`px-4 py-1.5 text-sm font-bold rounded-full shadow-md text-white ${isAvailable ? 'bg-emerald-500' : 'bg-red-500'}`}>
                {isAvailable ? 'Available Now' : 'Rented'}
              </span>
            </div>
          </div>

          <div className="lg:w-2/5 p-8 lg:p-10 flex flex-col h-[600px] overflow-y-auto w-full relative">
            <div className="flex justify-between items-start mb-4">
              <h1 className="text-3xl font-extrabold text-gray-900 leading-tight pr-4">
                {property.title}
              </h1>
              {(!user || user.role === 'TENANT') && (
                <button 
                  onClick={handleToggleFavorite}
                  className="p-3 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-red-500 transition-all shadow-sm flex-shrink-0"
                >
                  <Heart className={`h-6 w-6 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                </button>
              )}
            </div>

            <p className="text-gray-500 flex items-center text-lg mb-8">
              <MapPin className="h-5 w-5 mr-2 text-indigo-500 flex-shrink-0" />
              {property.address || 'No Address'}, {property.city}
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-gray-50 p-4 rounded-2xl text-center border border-gray-100">
                <Bed className="h-6 w-6 mx-auto mb-2 text-indigo-600" />
                <span className="block font-bold text-gray-900">{property.bhk} BHK</span>
                <span className="text-sm text-gray-500">Bedrooms</span>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl text-center border border-gray-100">
                <Building className="h-6 w-6 mx-auto mb-2 text-indigo-600" />
                <span className="block font-bold text-gray-900 capitalize">{property.propertyType?.toLowerCase()}</span>
                <span className="text-sm text-gray-500">Type</span>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-3">Description</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                {property.description || 'This beautiful property offers a perfect blend of comfort and convenience. Featuring modern amenities, spacious rooms, and a prime location, it is an ideal choice for families and professionals alike.'}
              </p>
            </div>

            <div className="mb-auto">
              <h3 className="text-xl font-bold text-gray-900 mb-3">Amenities</h3>
              <ul className="grid grid-cols-2 gap-3">
                {['Wifi', 'Air Conditioning', 'Parking', 'Security 24/7', 'Gym', 'Swimming Pool'].map((amenity, i) => (
                  <li key={i} className="flex items-center text-gray-600">
                    <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                    {amenity}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-100 bg-white">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Monthly Rent</p>
                  <span className="text-4xl font-extrabold text-indigo-600">₹{property.rent?.toLocaleString()}</span>
                </div>
              </div>

              {property.owner && (
                <div className="bg-gray-50 p-4 rounded-xl mb-6 border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center">
                    <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xl mr-4 shadow-sm border border-indigo-200">
                      {property.owner.name?.charAt(0).toUpperCase() || 'O'}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-0.5">Listed By Owner</p>
                      <p className="font-bold text-gray-900 text-lg leading-none">{property.owner.name}</p>
                    </div>
                  </div>
                  {property.owner.phone && (
                    <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm flex items-center w-full sm:w-auto">
                      <Phone className="h-4 w-4 text-indigo-500 mr-2" />
                      <p className="font-medium text-gray-900">{property.owner.phone}</p>
                    </div>
                  )}
                </div>
              )}

              {(!user || user.role === 'TENANT') && (
                <Button 
                  className="w-full py-4 text-lg shadow-xl font-bold flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
                  onClick={handleSendInquiry}
                  disabled={!isAvailable && !activeInquiryId}
                >
                  <MessageSquare className="h-5 w-5" /> 
                  {activeInquiryId ? 'Continue Chat with Owner' : 'Send Inquiry to Owner'}
                </Button>
              )}
              {user?.role === 'OWNER' && (
                <div className="bg-indigo-50 text-indigo-700 p-4 rounded-xl text-center border border-indigo-100">
                  <p className="font-medium flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 mr-2" />
                    You are viewing a property as an owner.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
