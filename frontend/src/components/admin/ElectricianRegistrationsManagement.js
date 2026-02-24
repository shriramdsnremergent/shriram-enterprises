import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { RefreshCw, Phone, MapPin, Briefcase, Instagram, Facebook, Trash2, CheckCircle, AlertCircle } from 'lucide-react';

function ElectricianRegistrationsManagement() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/admin/electrician-registrations', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      setRegistrations(response.data || []);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this registration? This action cannot be undone.')) return;
    
    try {
      const response = await axiosInstance.delete(`/admin/electrician-registrations/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      if (response.data.success) {
        showMessage('success', response.data.message);
        fetchRegistrations();
      }
    } catch (error) {
      showMessage('error', error.response?.data?.detail || 'Failed to delete');
      console.error('Error:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-cyan-400 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Electrician Registrations (Module 11)</h2>
          <p className="text-gray-400 mt-1">View all electrician registrations received</p>
        </div>
        <button
          onClick={fetchRegistrations}
          className="flex items-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-4 py-2 rounded-lg font-semibold transition"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      <p className="text-cyan-400">Total Registrations: {registrations.length}</p>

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

      {registrations.length === 0 ? (
        <div className="bg-blue-800/30 rounded-xl p-8 text-center">
          <p className="text-gray-400">No registrations received yet</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {registrations.map((reg) => (
            <div key={reg.id} className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-4 relative group">
              <button
                onClick={() => handleDelete(reg.id)}
                className="absolute top-3 right-3 p-2 bg-red-500 hover:bg-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition"
                title="Delete registration"
              >
                <Trash2 className="w-4 h-4 text-white" />
              </button>
              <div className="flex gap-4">
                {/* Photo */}
                {reg.photo_base64 && (
                  <img 
                    src={reg.photo_base64} 
                    alt={reg.name} 
                    className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-white font-bold text-lg">{reg.name}</h3>
                    <span className="text-gray-500 text-xs">
                      {new Date(reg.created_at).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center space-x-2 text-gray-300">
                      <Phone className="w-4 h-4 text-cyan-400" />
                      <span>Phone: {reg.phone}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-gray-300">
                      <Phone className="w-4 h-4 text-green-400" />
                      <span>WhatsApp: {reg.whatsapp}</span>
                    </div>
                    
                    {reg.alternate_phone && (
                      <div className="flex items-center space-x-2 text-gray-300">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span>Alt: {reg.alternate_phone}</span>
                      </div>
                    )}
                    
                    {reg.address && (
                      <div className="flex items-center space-x-2 text-gray-300">
                        <MapPin className="w-4 h-4 text-cyan-400" />
                        <span>{reg.address}</span>
                      </div>
                    )}
                    
                    {reg.experience && (
                      <div className="flex items-center space-x-2 text-gray-300">
                        <Briefcase className="w-4 h-4 text-cyan-400" />
                        <span>Exp: {reg.experience}</span>
                      </div>
                    )}
                    
                    <div className="flex space-x-3 mt-2">
                      {reg.instagram_id && (
                        <div className="flex items-center space-x-1 text-pink-400 text-xs">
                          <Instagram className="w-3 h-3" />
                          <span>{reg.instagram_id}</span>
                        </div>
                      )}
                      {reg.facebook_id && (
                        <div className="flex items-center space-x-1 text-blue-400 text-xs">
                          <Facebook className="w-3 h-3" />
                          <span>{reg.facebook_id}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ElectricianRegistrationsManagement;
