import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { Save, CheckCircle, AlertCircle, Phone, MessageCircle, Mail, MapPin } from 'lucide-react';

function ContactUsManagement() {
  const [data, setData] = useState({ phone: '', whatsapp: '', email: '', google_maps_link: '' });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/admin/contact-us', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      setData(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setFetching(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleChange = (e) => {
    setData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.put('/admin/contact-us', data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      if (response.data.success) {
        showMessage('success', response.data.message);
      }
    } catch (error) {
      showMessage('error', 'Failed to save');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-cyan-400 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Contact Us (Module 12)</h2>
        <p className="text-gray-400 mt-1">Configure contact information displayed on the website</p>
      </div>

      {message.text && (
        <div className={`flex items-center space-x-3 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-500/20 border border-green-500 text-green-300' 
            : 'bg-red-500/20 border border-red-500 text-red-300'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-medium">{message.text}</span>
        </div>
      )}

      <div className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-6 space-y-4">
        <div>
          <label className="flex items-center space-x-2 text-white font-semibold mb-2">
            <Phone className="w-5 h-5 text-cyan-400" />
            <span>Phone Number</span>
          </label>
          <input
            type="tel"
            name="phone"
            value={data.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
            className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label className="flex items-center space-x-2 text-white font-semibold mb-2">
            <MessageCircle className="w-5 h-5 text-green-400" />
            <span>WhatsApp Number</span>
          </label>
          <input
            type="tel"
            name="whatsapp"
            value={data.whatsapp}
            onChange={handleChange}
            placeholder="Enter WhatsApp number"
            className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label className="flex items-center space-x-2 text-white font-semibold mb-2">
            <Mail className="w-5 h-5 text-red-400" />
            <span>Email</span>
          </label>
          <input
            type="email"
            name="email"
            value={data.email}
            onChange={handleChange}
            placeholder="Enter email address"
            className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label className="flex items-center space-x-2 text-white font-semibold mb-2">
            <MapPin className="w-5 h-5 text-blue-400" />
            <span>Google Maps Link</span>
          </label>
          <input
            type="url"
            name="google_maps_link"
            value={data.google_maps_link}
            onChange={handleChange}
            placeholder="https://maps.google.com/..."
            className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
          />
          <p className="text-gray-500 text-sm mt-1">Paste Google Maps share link for your store location</p>
        </div>

        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full flex items-center justify-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          <span>{loading ? 'Saving...' : 'Save Contact Info'}</span>
        </button>
      </div>
    </div>
  );
}

export default ContactUsManagement;
