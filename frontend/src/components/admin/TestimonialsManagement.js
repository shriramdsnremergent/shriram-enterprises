import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Upload, Trash2, CheckCircle, AlertCircle, Plus } from 'lucide-react';

function TestimonialsManagement() {
  const [testimonials, setTestimonials] = useState([]);
  const [newTestimonial, setNewTestimonial] = useState({ image_base64: '', name: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const fileRef = useRef(null);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/admin/testimonials', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      setTestimonials(response.data || []);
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

  const handleImageUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewTestimonial(prev => ({ ...prev, image_base64: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = async () => {
    if (!newTestimonial.image_base64) {
      showMessage('error', 'Please upload an image');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axiosInstance.post('/admin/testimonial', newTestimonial, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      if (response.data.success) {
        showMessage('success', response.data.message);
        setNewTestimonial({ image_base64: '', name: '', text: '' });
        fetchTestimonials();
      }
    } catch (error) {
      showMessage('error', error.response?.data?.detail || 'Failed to add');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return;
    
    try {
      const response = await axiosInstance.delete(`/admin/testimonial/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      if (response.data.success) {
        showMessage('success', response.data.message);
        fetchTestimonials();
      }
    } catch (error) {
      showMessage('error', 'Failed to delete');
      console.error('Error:', error);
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
        <h2 className="text-2xl font-bold text-white">Testimonials (Module 7)</h2>
        <p className="text-gray-400 mt-1">Add up to 12 testimonials (4-box carousel grid)</p>
        <p className="text-cyan-400 text-sm mt-1">{testimonials.length}/12 testimonials added</p>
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

      {/* Add New Testimonial */}
      {testimonials.length < 12 && (
        <div className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-4">Add New Testimonial</h3>
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              {newTestimonial.image_base64 ? (
                <div className="relative">
                  <img 
                    src={newTestimonial.image_base64} 
                    alt="Preview"
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => setNewTestimonial(prev => ({ ...prev, image_base64: '' }))}
                    className="absolute top-1 right-1 p-1 bg-red-500 rounded-full"
                  >
                    <Trash2 className="w-3 h-3 text-white" />
                  </button>
                </div>
              ) : (
                <div 
                  onClick={() => fileRef.current?.click()}
                  className="w-full h-24 border-2 border-dashed border-cyan-400/50 rounded-lg flex items-center justify-center cursor-pointer hover:border-cyan-400 transition"
                >
                  <Upload className="w-6 h-6 text-cyan-400/50" />
                </div>
              )}
              <input
                type="file"
                ref={fileRef}
                accept="image/*"
                onChange={(e) => handleImageUpload(e.target.files[0])}
                className="hidden"
              />
            </div>
            <input
              type="text"
              placeholder="Name"
              value={newTestimonial.name}
              onChange={(e) => setNewTestimonial(prev => ({ ...prev, name: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-500"
            />
            <input
              type="text"
              placeholder="Testimonial text"
              value={newTestimonial.text}
              onChange={(e) => setNewTestimonial(prev => ({ ...prev, text: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-500"
            />
            <button
              onClick={handleAdd}
              disabled={loading}
              className="flex items-center justify-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-4 py-2 rounded-lg font-semibold transition disabled:opacity-50"
            >
              <Plus className="w-5 h-5" />
              <span>{loading ? 'Adding...' : 'Add'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Existing Testimonials */}
      <div className="grid md:grid-cols-4 gap-4">
        {testimonials.map((t) => (
          <div key={t.id} className="bg-blue-900/50 border border-cyan-400/30 rounded-xl p-3 relative group">
            {t.image_base64 && (
              <img src={t.image_base64} alt={t.name} className="w-full h-20 object-cover rounded-lg mb-2" />
            )}
            <p className="text-white font-semibold text-sm">{t.name || 'No name'}</p>
            <p className="text-gray-400 text-xs truncate">{t.text || 'No text'}</p>
            <button
              onClick={() => handleDelete(t.id)}
              className="absolute top-2 right-2 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition"
            >
              <Trash2 className="w-3 h-3 text-white" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TestimonialsManagement;
