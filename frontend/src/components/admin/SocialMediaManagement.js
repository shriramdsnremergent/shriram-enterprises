import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { Save, CheckCircle, AlertCircle, Facebook, Instagram, MessageCircle } from 'lucide-react';

function SocialMediaManagement() {
  const [links, setLinks] = useState({
    facebook_link: '',
    instagram_link: '',
    whatsapp_link: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchSocialMedia();
  }, []);

  const fetchSocialMedia = async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/admin/social-media', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      setLinks({
        facebook_link: response.data.facebook_link || '',
        instagram_link: response.data.instagram_link || '',
        whatsapp_link: response.data.whatsapp_link || ''
      });
    } catch (error) {
      console.error('Error fetching social media:', error);
    } finally {
      setFetching(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleChange = (e) => {
    setLinks({ ...links, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.put('/admin/social-media', links, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      
      if (response.data.success) {
        showMessage('success', response.data.message || 'Social Media links saved successfully!');
      }
    } catch (error) {
      showMessage('error', 'Failed to save links. Please try again.');
      console.error('Error saving social media:', error);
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
        <h2 className="text-2xl font-bold text-white">Social Media</h2>
        <p className="text-gray-400 mt-1">Configure social media links (Facebook, Instagram, WhatsApp)</p>
      </div>

      {/* Success/Error Message */}
      {message.text && (
        <div className={`flex items-center space-x-3 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-500/20 border border-green-500 text-green-300' 
            : 'bg-red-500/20 border border-red-500 text-red-300'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span className="font-medium">{message.text}</span>
        </div>
      )}

      <div className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-6 space-y-6">
        {/* Facebook */}
        <div>
          <label className="flex items-center space-x-2 text-white font-semibold mb-2">
            <Facebook className="w-5 h-5 text-blue-400" />
            <span>Facebook Link</span>
          </label>
          <input
            type="url"
            name="facebook_link"
            value={links.facebook_link}
            onChange={handleChange}
            placeholder="https://facebook.com/yourpage"
            className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition"
          />
        </div>

        {/* Instagram */}
        <div>
          <label className="flex items-center space-x-2 text-white font-semibold mb-2">
            <Instagram className="w-5 h-5 text-pink-400" />
            <span>Instagram Link</span>
          </label>
          <input
            type="url"
            name="instagram_link"
            value={links.instagram_link}
            onChange={handleChange}
            placeholder="https://instagram.com/yourprofile"
            className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition"
          />
        </div>

        {/* WhatsApp */}
        <div>
          <label className="flex items-center space-x-2 text-white font-semibold mb-2">
            <MessageCircle className="w-5 h-5 text-green-400" />
            <span>WhatsApp Link</span>
          </label>
          <input
            type="url"
            name="whatsapp_link"
            value={links.whatsapp_link}
            onChange={handleChange}
            placeholder="https://wa.me/919876543210"
            className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition"
          />
          <p className="text-gray-500 text-sm mt-1">Format: https://wa.me/91XXXXXXXXXX (with country code)</p>
        </div>

        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full flex items-center justify-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          <span>{loading ? 'Saving...' : 'Save Links'}</span>
        </button>
      </div>
    </div>
  );
}

export default SocialMediaManagement;
