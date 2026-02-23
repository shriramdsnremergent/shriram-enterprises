import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { Save } from 'lucide-react';

function SettingsManagement() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axiosInstance.get('/settings');
      setSettings(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.put('/admin/settings', settings);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  if (!settings) return <div className="text-white">Loading...</div>;

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Settings</h2>
      <p className="text-gray-300 mb-6">
        Configure your business contact information. These details will be used throughout the website and for notifications.
      </p>

      {success && (
        <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-300 text-center">
          ✅ Settings updated successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Contact Information</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-white font-semibold mb-2">WhatsApp Business Number</label>
              <input
                type="text"
                value={settings.whatsapp_number}
                onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                placeholder="+919876543210"
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              <p className="text-gray-400 text-sm mt-1">Used for form notifications via WhatsApp</p>
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Notification Email</label>
              <input
                type="email"
                value={settings.notification_email}
                onChange={(e) => setSettings({ ...settings, notification_email: e.target.value })}
                placeholder="info@shriramenterprises.com"
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              <p className="text-gray-400 text-sm mt-1">Used for form notifications via email</p>
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Google Maps Link (Optional)</label>
              <input
                type="url"
                value={settings.google_maps_link}
                onChange={(e) => setSettings({ ...settings, google_maps_link: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-cyan-500 text-blue-950 px-8 py-3 rounded-lg font-bold hover:bg-cyan-400 transition flex items-center space-x-2"
        >
          <Save className="w-5 h-5" />
          <span>{loading ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </form>
    </div>
  );
}

export default SettingsManagement;
