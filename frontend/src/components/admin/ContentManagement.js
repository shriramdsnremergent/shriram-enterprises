import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { Save } from 'lucide-react';

function ContentManagement() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await axiosInstance.get('/content');
      setContent(response.data);
    } catch (error) {
      console.error('Error fetching content:', error);
    }
  };

  const handleChange = (e) => {
    setContent({ ...content, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axiosInstance.put('/admin/content', content);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError('Failed to update content');
    } finally {
      setLoading(false);
    }
  };

  if (!content) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Content Management</h2>

      {success && (
        <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-300">
          ✅ Content updated successfully!
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Hero Section</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-white font-semibold mb-2">Title</label>
              <input
                type="text"
                name="hero_title"
                value={content.hero_title}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Description</label>
              <input
                type="text"
                name="hero_description"
                value={content.hero_description}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">About Text</label>
              <textarea
                name="about_text"
                value={content.about_text}
                onChange={handleChange}
                rows="6"
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              ></textarea>
            </div>
          </div>
        </div>

        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Contact Information</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white font-semibold mb-2">Phone</label>
              <input
                type="text"
                name="contact_phone"
                value={content.contact_phone}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Email</label>
              <input
                type="email"
                name="contact_email"
                value={content.contact_email}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-white font-semibold mb-2">Address</label>
            <textarea
              name="contact_address"
              value={content.contact_address}
              onChange={handleChange}
              rows="3"
              className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
            ></textarea>
          </div>
        </div>

        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Social Media Links</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-white font-semibold mb-2">YouTube URL</label>
              <input
                type="url"
                name="youtube_link"
                value={content.youtube_link}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                placeholder="https://youtube.com/..."
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Instagram URL</label>
              <input
                type="url"
                name="instagram_link"
                value={content.instagram_link}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                placeholder="https://instagram.com/..."
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Facebook URL</label>
              <input
                type="url"
                name="facebook_link"
                value={content.facebook_link}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                placeholder="https://facebook.com/..."
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-cyan-500 text-blue-950 px-8 py-3 rounded-lg font-bold hover:bg-cyan-400 transition transform hover:scale-105 disabled:opacity-50 flex items-center space-x-2"
        >
          <Save className="w-5 h-5" />
          <span>{loading ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </form>
    </div>
  );
}

export default ContentManagement;
