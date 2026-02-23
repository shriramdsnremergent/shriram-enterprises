import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { Plus, Edit, Trash2 } from 'lucide-react';

function TestimonialManagement() {
  const [testimonials, setTestimonials] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ customer_name: '', review_text: '', rating: 5 });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const response = await axiosInstance.get('/testimonials');
      setTestimonials(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if adding new and already have 12
    if (!editingId) {
      if (testimonials.length >= 12) {
        alert('Maximum 12 testimonials allowed!');
        return;
      }
    }
    
    try {
      if (editingId) {
        await axiosInstance.put(`/admin/testimonials/${editingId}`, formData);
      } else {
        await axiosInstance.post('/admin/testimonials', formData);
      }
      fetchTestimonials();
      setShowForm(false);
      setEditingId(null);
      setFormData({ customer_name: '', review_text: '', rating: 5 });
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleEdit = (testimonial) => {
    setFormData({ customer_name: testimonial.customer_name, review_text: testimonial.review_text, rating: testimonial.rating });
    setEditingId(testimonial.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this testimonial?')) {
      try {
        await axiosInstance.delete(`/admin/testimonials/${id}`);
        fetchTestimonials();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Testimonials</h2>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ customer_name: '', review_text: '', rating: 5 }); }}
          className="bg-cyan-500 text-blue-950 px-6 py-3 rounded-lg font-semibold hover:bg-cyan-400 transition flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Testimonial</span>
        </button>
      </div>

      {showForm && (
        <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6 mb-6">
          <h3 className="text-xl font-bold text-white mb-4">{editingId ? 'Edit' : 'Add'} Testimonial</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white font-semibold mb-2">Customer Name</label>
              <input
                type="text"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white"
              />
            </div>
            <div>
              <label className="block text-white font-semibold mb-2">Review</label>
              <textarea
                value={formData.review_text}
                onChange={(e) => setFormData({ ...formData, review_text: e.target.value })}
                required
                rows="4"
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white"
              ></textarea>
            </div>
            <div>
              <label className="block text-white font-semibold mb-2">Rating</label>
              <select
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-cyan-400/30 text-white"
              >
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
              </select>
            </div>
            <div className="flex space-x-4">
              <button type="submit" className="bg-cyan-500 text-blue-950 px-6 py-2 rounded-lg font-semibold hover:bg-cyan-400">
                {editingId ? 'Update' : 'Add'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} className="bg-gray-600 text-white px-6 py-2 rounded-lg">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {testimonials.map((testimonial) => (
          <div key={testimonial.id} className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl p-6">
            <div className="flex justify-between mb-4">
              <div>
                <p className="text-white font-semibold">{testimonial.customer_name}</p>
                <p className="text-yellow-400">{'⭐'.repeat(testimonial.rating)}</p>
              </div>
              <div className="flex space-x-2">
                <button onClick={() => handleEdit(testimonial)} className="text-cyan-400 hover:text-cyan-300">
                  <Edit className="w-5 h-5" />
                </button>
                <button onClick={() => handleDelete(testimonial.id)} className="text-red-400 hover:text-red-300">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
            <p className="text-gray-300 italic">"{testimonial.review_text}"</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TestimonialManagement;
