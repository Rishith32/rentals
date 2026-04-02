import React from 'react';
import { Home, Mail, Phone, MapPin, Globe, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 pt-12 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center space-x-2 mb-4 group">
              <div className="bg-indigo-500 text-white p-1 rounded-lg">
                <Home className="h-5 w-5" />
              </div>
              <span className="font-bold text-xl text-white tracking-tight">RentEasy</span>
            </Link>
            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              Find your perfect home or showcase your property with the most trusted rental platform.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors bg-gray-800 p-2 rounded-full hover:bg-indigo-500 hover:text-white">
                <Globe className="h-4 w-4" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors bg-gray-800 p-2 rounded-full hover:bg-indigo-500 hover:text-white">
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4 uppercase text-sm tracking-wider">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/properties" className="text-gray-400 hover:text-indigo-400 transition-colors">View Properties</Link></li>
              <li><Link to="/login" className="text-gray-400 hover:text-indigo-400 transition-colors">Login / Register</Link></li>
              <li><a href="#" className="text-gray-400 hover:text-indigo-400 transition-colors">About Us</a></li>
              <li><a href="#" className="text-gray-400 hover:text-indigo-400 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4 uppercase text-sm tracking-wider">For Owners</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/register" className="text-gray-400 hover:text-indigo-400 transition-colors">List Your Property</Link></li>
              <li><a href="#" className="text-gray-400 hover:text-indigo-400 transition-colors">Owner Policies</a></li>
              <li><a href="#" className="text-gray-400 hover:text-indigo-400 transition-colors">Pricing & Plans</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4 uppercase text-sm tracking-wider">Contact Us</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-indigo-400 flex-shrink-0" />
                <span>123 Tech Park, Innovation St, Startuptown, ST 12345</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-indigo-400 flex-shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-indigo-400 flex-shrink-0" />
                <span>support@renteasy.com</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 pt-8 mt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} RentEasy. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
