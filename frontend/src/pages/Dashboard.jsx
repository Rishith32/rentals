import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Home, MessageSquare, X, Send, User } from 'lucide-react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { propertyService, inquiryService } from '../services/propertyService';
import Button from '../components/Button';
import Input from '../components/Input';
import Loader from '../components/Loader';

const Dashboard = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Inquiries State
  const [showInquiries, setShowInquiries] = useState(null); // stores propertyId
  const [inquiries, setInquiries] = useState([]);
  const [activeInquiry, setActiveInquiry] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [replyMessage, setReplyMessage] = useState('');

  const fetchProperties = async () => {
    try {
      const data = await propertyService.getMine();
      setProperties(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to load your properties');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const formik = useFormik({
    initialValues: {
      title: '',
      city: '',
      address: '',
      rent: '',
      bhk: '',
      propertyType: 'APARTMENT',
      description: '',
      imageUrl: '',
      available: true
    },
    validationSchema: Yup.object({
      title: Yup.string().required('Title is required').max(160),
      city: Yup.string().required('City is required').max(80),
      address: Yup.string().required('Address is required').max(255),
      rent: Yup.number().positive().required('Rent is required'),
      bhk: Yup.number().positive().integer().required('BHK is required'),
      propertyType: Yup.string().required('Required'),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        const payload = {
          title: values.title,
          description: values.description,
          city: values.city,
          address: values.address,
          rent: values.rent,
          bhk: values.bhk,
          propertyType: values.propertyType,
          available: values.available,
          imageUrls: values.imageUrl ? [values.imageUrl] : []
        };
        
        if (editingId) {
          await propertyService.updateProperty(editingId, payload);
          toast.success('Property updated successfully');
        } else {
          await propertyService.createProperty(payload);
          toast.success('Property added successfully');
        }
        setShowForm(false);
        setEditingId(null);
        resetForm();
        fetchProperties();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to save property. Please check input fields.');
      }
    }
  });

  const handleEdit = async (prop) => {
    try {
      const property = await propertyService.getPropertyById(prop.id);
      setEditingId(property.id);
      formik.setValues({
        title: property.title || '',
        city: property.city || '',
        address: property.address || '',
        rent: property.rent || '',
        bhk: property.bhk || '',
        propertyType: property.propertyType || 'APARTMENT',
        description: property.description || '',
        imageUrl: property.imageUrls && property.imageUrls.length > 0 ? property.imageUrls[0] : '',
        available: property.available ?? true
      });
      setShowForm(true);
    } catch {
      toast.error('Failed to load property details for editing');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        await propertyService.deleteProperty(id);
        toast.success('Property deleted');
        fetchProperties();
      } catch (error) {
        toast.error('Failed to delete property');
      }
    }
  };

  const handleViewInquiries = async (propertyId) => {
    try {
      const data = await inquiryService.getInquiriesByProperty(propertyId);
      setInquiries(data || []);
      setShowInquiries(propertyId);
      setActiveInquiry(null);
    } catch (e) {
      toast.error('Failed to load queries');
    }
  };

  const handleOpenChat = (inquiry) => {
    setActiveInquiry(inquiry);
    const savedChat = localStorage.getItem(`chat_${inquiry.id}`);
    if (savedChat) {
      try {
        setChatMessages(JSON.parse(savedChat));
      } catch (e) {
        setChatMessages([{ id: 1, sender: 'TENANT', text: inquiry.message, date: inquiry.createdAt }]);
      }
    } else {
      // By default, the first message is the inquiry itself
      const firstMsg = { id: 1, sender: 'TENANT', text: inquiry.message, date: inquiry.createdAt };
      setChatMessages([firstMsg]);
    }
  };

  const sendReply = () => {
    if (!replyMessage.trim()) return;
    const newMsg = { id: Date.now(), sender: 'OWNER', text: replyMessage, date: new Date().toISOString() };
    const updatedChat = [...chatMessages, newMsg];
    setChatMessages(updatedChat);
    localStorage.setItem(`chat_${activeInquiry.id}`, JSON.stringify(updatedChat));
    setReplyMessage('');
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="bg-gray-50 min-h-screen py-10 relative">
      {/* Inquiries Modal Overlay */}
      {showInquiries && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl h-[80vh] flex flex-col md:flex-row overflow-hidden animate-fade-in-up">
            
            {/* Left Sidebar: List of Inquiries */}
            <div className={`md:w-1/3 border-r border-gray-100 flex flex-col ${activeInquiry ? 'hidden md:flex' : 'flex'}`}>
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 className="font-bold text-gray-900 flex items-center">
                  <MessageSquare className="h-5 w-5 mr-2 text-indigo-600" /> Requests
                </h3>
                <button onClick={() => setShowInquiries(null)} className="md:hidden text-gray-400 hover:text-gray-600">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="overflow-y-auto flex-1">
                {inquiries.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <p>No rent requests yet.</p>
                  </div>
                ) : (
                  inquiries.map((inq) => (
                    <button 
                      key={inq.id}
                      onClick={() => handleOpenChat(inq)}
                      className={`w-full text-left p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors ${activeInquiry?.id === inq.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}
                    >
                      <div className="flex items-center mb-1">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold mr-3 flex-shrink-0">
                          {inq.tenant?.name?.charAt(0).toUpperCase() || 'T'}
                        </div>
                        <div className="overflow-hidden">
                          <p className="font-bold text-gray-900 truncate">{inq.tenant?.name}</p>
                          <p className="text-xs text-gray-500 truncate">{inq.tenant?.email}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-1 mt-2">{inq.message}</p>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Right Side: Chat Window */}
            <div className={`flex-1 flex flex-col ${!activeInquiry ? 'hidden md:flex' : 'flex'}`}>
              {activeInquiry ? (
                <>
                  <div className="p-4 border-b border-gray-100 bg-white flex justify-between items-center shadow-sm z-10">
                    <div className="flex items-center">
                      <button onClick={() => setActiveInquiry(null)} className="md:hidden mr-3 text-gray-400">
                        <ArrowLeft className="h-5 w-5" />
                      </button>
                      <div>
                        <h3 className="font-bold text-gray-900">{activeInquiry.tenant?.name}</h3>
                        <p className="text-xs text-green-500 font-medium">Online</p>
                      </div>
                    </div>
                    <button onClick={() => setShowInquiries(null)} className="text-gray-400 hover:text-gray-600">
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  
                  <div className="flex-1 p-6 bg-gray-50 overflow-y-auto flex flex-col gap-4">
                    {chatMessages.map(msg => (
                      <div key={msg.id} className={`flex flex-col max-w-[85%] ${msg.sender === 'OWNER' ? 'self-end items-end' : 'self-start items-start'}`}>
                        <div className={`px-4 py-2.5 shadow-sm ${msg.sender === 'OWNER' ? 'bg-indigo-600 text-white rounded-2xl rounded-br-none' : 'bg-white border border-gray-200 text-gray-900 rounded-2xl rounded-bl-none'}`}>
                          {msg.text}
                        </div>
                        <span className="text-[10px] text-gray-400 mt-1 px-1">
                          {new Date(msg.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-white border-t border-gray-100 flex items-center gap-3">
                    <input
                      type="text"
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendReply()}
                      placeholder="Type your reply..."
                      className="flex-1 px-5 py-3 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                    />
                    <button 
                      onClick={sendReply}
                      disabled={!replyMessage.trim()}
                      className={`p-3 rounded-full flex-shrink-0 transition-transform ${replyMessage.trim() ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 shadow-md' : 'bg-gray-100 text-gray-400'}`}
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 text-gray-400 p-8 text-center relative">
                  <button onClick={() => setShowInquiries(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <X className="h-5 w-5" />
                  </button>
                  <MessageSquare className="h-16 w-16 mb-4 opacity-50" />
                  <p className="text-lg font-medium text-gray-500">Select a request to start messaging</p>
                  <p className="text-sm mt-2 max-w-sm">Connect with interested tenants, negotiate rent, and finalize your renting process securely.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-10 border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Owner Dashboard</h1>
            <p className="mt-2 text-gray-600">Manage your property listings and requests.</p>
          </div>
          <Button 
            onClick={() => {
              setEditingId(null);
              formik.resetForm();
              setShowForm(!showForm);
            }}
            className="flex items-center gap-2 shadow-sm"
          >
            {showForm ? 'Cancel' : <><Plus className="h-5 w-5" /> Add Property</>}
          </Button>
        </div>

        {showForm && (
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 mb-10 animate-fade-in-up">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-4">
              {editingId ? 'Edit Property' : 'List New Property'}
            </h2>
            <form onSubmit={formik.handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Title" id="title" name="title" {...formik.getFieldProps('title')} error={formik.errors.title} touched={formik.touched.title} />
                
                <div className="flex flex-col">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Property Image</label>
                  <div className="flex items-center gap-4 mt-1">
                    <label className="cursor-pointer bg-white px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-bold text-gray-700 hover:bg-gray-50 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500 transition-colors">
                      <span>Upload Image</span>
                      <input 
                        id="image-upload" 
                        name="image-upload" 
                        type="file" 
                        accept="image/*"
                        className="sr-only" 
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              const base64String = reader.result;
                              const fakeUrl = `localstore://${Date.now()}`;
                              try {
                                localStorage.setItem(fakeUrl, base64String);
                                formik.setFieldValue('imageUrl', fakeUrl);
                                toast.success("Image uploaded!");
                              } catch (err) {
                                toast.error("Image too large. Try a smaller file.");
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }} 
                      />
                      </label>
                    {formik.values.imageUrl && (
                      <div className="h-10 w-10 rounded overflow-hidden border border-gray-200 shadow-sm flex-shrink-0">
                        <img src={formik.values.imageUrl.startsWith('localstore://') ? localStorage.getItem(formik.values.imageUrl) : formik.values.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                      </div>
                    )}
                    <input type="hidden" name="imageUrl" {...formik.getFieldProps('imageUrl')} />
                  </div>
                  <p className="mt-1.5 text-xs text-gray-500 font-medium">PNG, JPG, HEIC allowed.</p>
                </div>
                
                <Input label="Address" id="address" name="address" {...formik.getFieldProps('address')} error={formik.errors.address} touched={formik.touched.address} />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <select
                    name="city"
                    {...formik.getFieldProps('city')}
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select City</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Pune">Pune</option>
                  </select>
                  {formik.touched.city && formik.errors.city && <p className="mt-1.5 text-sm text-red-500">{formik.errors.city}</p>}
                </div>

                <Input label="Monthly Rent (₹)" id="rent" name="rent" type="number" {...formik.getFieldProps('rent')} error={formik.errors.rent} touched={formik.touched.rent} />
                <Input label="BHK" id="bhk" name="bhk" type="number" {...formik.getFieldProps('bhk')} error={formik.errors.bhk} touched={formik.touched.bhk} />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
                  <select
                    name="propertyType"
                    {...formik.getFieldProps('propertyType')}
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="APARTMENT">Apartment</option>
                    <option value="HOUSE">House</option>
                    <option value="VILLA">Villa</option>
                    <option value="STUDIO">Studio</option>
                    <option value="PENTHOUSE">Penthouse</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  rows="4"
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  {...formik.getFieldProps('description')}
                ></textarea>
              </div>

              <div className="flex items-center">
                <input
                  id="available"
                  name="available"
                  type="checkbox"
                  className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  checked={formik.values.available}
                  onChange={formik.handleChange}
                />
                <label htmlFor="available" className="ml-3 block text-base text-gray-900 font-medium">
                  Property is currently available for rent
                </label>
              </div>

              <div className="flex justify-end gap-4 pt-4 border-t border-gray-100">
                <Button variant="secondary" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" isLoading={formik.isSubmitting}>
                  {editingId ? 'Save Changes' : 'List Property'}
                </Button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {properties.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Property</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Rent</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {properties.map((property) => {
                    const imgUrl = property.thumbnailUrl || (property.imageUrls && property.imageUrls.length > 0 && !property.imageUrls[0].startsWith('blob:') ? property.imageUrls[0] : null);
                    const finalImage = imgUrl && imgUrl.startsWith('localstore://') ? localStorage.getItem(imgUrl) : imgUrl;
                    
                    return (
                    <tr key={property.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                            {finalImage ? (
                              <img className="h-full w-full object-cover" src={finalImage} alt="" />
                            ) : (
                              <Home className="h-5 w-5 text-gray-300" />
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{property.title}</div>
                            <div className="text-sm text-gray-500">{property.bhk} BHK {property.propertyType}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{property.city}</div>
                        <div className="text-sm text-gray-500 max-w-[150px] truncate">{property.address || property.location}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                        ₹{property.rent?.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${property.available ?? true ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {property.available ?? true ? 'Available' : 'Rented'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end">
                        <button onClick={() => handleViewInquiries(property.id)} className="text-emerald-600 hover:text-emerald-900 mr-2 p-2 hover:bg-emerald-50 rounded-full transition-colors relative" title="View Requests">
                          <MessageSquare className="h-5 w-5" />
                        </button>
                        <button onClick={() => handleEdit(property)} className="text-indigo-600 hover:text-indigo-900 mr-2 p-2 hover:bg-indigo-50 rounded-full transition-colors" title="Edit">
                          <Edit2 className="h-5 w-5" />
                        </button>
                        <button onClick={() => handleDelete(property.id)} className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-full transition-colors" title="Delete">
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="mx-auto w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <Home className="h-10 w-10 text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No properties listed</h3>
              <p className="text-gray-500 mb-6">Get started by adding your first property.</p>
              <Button onClick={() => setShowForm(true)} className="gap-2">
                <Plus className="h-4 w-4" /> Add Property
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
