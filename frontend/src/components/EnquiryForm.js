import React, { useState } from 'react';
import axiosInstance from '../api/axios';
import { Mail, Phone, User, MessageSquare } from 'lucide-react';

function EnquiryForm() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    product_interest: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone) {
      setError('Name and Phone are required');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await axiosInstance.post('/enquiries', formData);
      setSuccess(true);
      setFormData({
        name: '',
        phone: '',
        email: '',
        product_interest: '',
        message: ''
      });
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError('Failed to submit enquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-gradient-to-br from-blue-900 via-blue-950 to-blue-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-5xl font-bold text-center text-white mb-4">Get in Touch</h2>
        <p className="text-center text-gray-300 mb-8">Have a question or need assistance? Fill out the form below and we'll get back to you soon!</p>
        <div className="w-24 h-1 bg-cyan-400 mx-auto mb-12"></div>

        <div className="bg-blue-800/50 backdrop-blur-sm border border-cyan-400/30 rounded-2xl p-8">
          {success && (
            <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-300 text-center" data-testid="enquiry-success-message">
              ✅ Thank you! Your enquiry has been submitted successfully. We'll contact you soon.
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-300 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white font-semibold mb-2">
                  <User className="inline w-4 h-4 mr-2" />
                  Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                  placeholder="Your full name"
                  data-testid="enquiry-name-input"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-2">
                  <Phone className="inline w-4 h-4 mr-2" />
                  Phone *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                  placeholder="Your phone number"
                  data-testid="enquiry-phone-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">
                <Mail className="inline w-4 h-4 mr-2" />
                Email (Optional)
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                placeholder="your.email@example.com"
                data-testid="enquiry-email-input"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">
                Product Interest (Optional)
              </label>
              <input
                type="text"
                name="product_interest"
                value={formData.product_interest}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                placeholder="e.g., Switches, Wires, Lighting"
                data-testid="enquiry-product-input"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">
                <MessageSquare className="inline w-4 h-4 mr-2" />
                Message (Optional)
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="4"
                className="w-full px-4 py-3 rounded-lg bg-blue-900/50 border border-cyan-400/30 text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition"
                placeholder="Tell us more about your requirements..."
                data-testid="enquiry-message-input"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-500 text-blue-950 py-4 rounded-lg font-bold text-lg hover:bg-cyan-400 transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="enquiry-submit-btn"
            >
              {loading ? 'Submitting...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default EnquiryForm;
