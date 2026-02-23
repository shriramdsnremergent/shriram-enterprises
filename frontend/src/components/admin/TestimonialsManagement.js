import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axios';
import { Upload, Trash2, CheckCircle, AlertCircle, Plus, Star } from 'lucide-react';

function TestimonialsManagement() {
  const [testimonials, setTestimonials] = useState([]);
  const [newTestimonial, setNewTestimonial] = useState({ 
    customer_name: '', 
    review_text: '', 
    rating: 5, 
    image_base64: '' 
  });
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
    if (!newTestimonial.customer_name || !newTestimonial.review_text) {
      showMessage('error', 'Please fill customer name and review text');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axiosInstance.post('/admin/testimonial', newTestimonial, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      if (response.data.success) {
        showMessage('success', response.data.message);
        setNewTestimonial({ customer_name: '', review_text: '', rating: 5, image_base64: '' });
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
        <p className="text-gray-400 mt-1">Add up to 12 testimonials - 4 box carousel grid</p>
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
          <div className="grid md:grid-cols-2 gap-4">
            {/* Image Upload */}
            <div>
              <label className="block text-gray-300 text-sm mb-2">Customer Photo (Optional)</label>
              {newTestimonial.image_base64 ? (
                <div className="relative w-24 h-24">
                  <img 
                    src={newTestimonial.image_base64} 
                    alt="Preview"
                    className="w-24 h-24 object-cover rounded-full"
                  />
                  <button
                    onClick={() => setNewTestimonial(prev => ({ ...prev, image_base64: '' }))}
                    className="absolute -top-1 -right-1 p-1 bg-red-500 rounded-full"
                  >
                    <Trash2 className="w-3 h-3 text-white" />
                  </button>
                </div>
              ) : (
                <div 
                  onClick={() => fileRef.current?.click()}
                  className="w-24 h-24 border-2 border-dashed border-cyan-400/50 rounded-full flex items-center justify-center cursor-pointer hover:border-cyan-400 transition"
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

            {/* Form Fields */}
            <div className="space-y-3">
              <div>
                <label className="block text-gray-300 text-sm mb-1">Customer Name *</label>
                <input
                  type="text"
                  value={newTestimonial.customer_name}
                  onChange={(e) => setNewTestimonial(prev => ({ ...prev, customer_name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white"
                  placeholder="Enter customer name"
                />
              </div>
              
              <div>
                <label className="block text-gray-300 text-sm mb-1">Rating</label>
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewTestimonial(prev => ({ ...prev, rating: star }))}
                      className="p-1"
                    >
                      <Star 
                        className={`w-6 h-6 ${star <= newTestimonial.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-500'}`} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-1">Review Text *</label>
                <textarea
                  value={newTestimonial.review_text}
                  onChange={(e) => setNewTestimonial(prev => ({ ...prev, review_text: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white"
                  placeholder="Enter review text"
                  rows="2"
                />
              </div>

              <button
                onClick={handleAdd}
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-4 py-2 rounded-lg font-semibold transition disabled:opacity-50"
              >
                <Plus className="w-5 h-5" />
                <span>{loading ? 'Adding...' : 'Add Testimonial'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Existing Testimonials Grid */}
      <div className="grid md:grid-cols-4 gap-4">
        {testimonials.map((t) => (
          <div key={t.id} className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-4 relative group">
            <button
              onClick={() => handleDelete(t.id)}
              className="absolute top-2 right-2 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition"
            >
              <Trash2 className="w-3 h-3 text-white" />
            </button>
            
            {t.image_base64 && (
              <img src={t.image_base64} alt={t.customer_name} className="w-16 h-16 rounded-full mx-auto mb-3 object-cover" />
            )}
            
            <div className="flex justify-center mb-2">
              {[1, 2, 3, 4, 5].map(star => (
                <Star 
                  key={star}
                  className={`w-4 h-4 ${star <= t.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-500'}`} 
                />
              ))}
            </div>
            
            <p className="text-white font-semibold text-sm text-center">{t.customer_name}</p>
            <p className="text-gray-400 text-xs text-center mt-1 line-clamp-2">"{t.review_text}"</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TestimonialsManagement;
