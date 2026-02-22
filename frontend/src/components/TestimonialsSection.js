import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { Star, Quote } from 'lucide-react';

function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const response = await axiosInstance.get('/testimonials');
      setTestimonials(response.data);
    } catch (error) {
      console.error('Error fetching testimonials:', error);
    }
  };

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-gradient-to-br from-blue-900 via-blue-950 to-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-5xl font-bold text-center text-white mb-4">
          WHAT OUR CUSTOMERS SAY
        </h2>
        <div className="w-24 h-1 bg-cyan-400 mx-auto mb-12"></div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="bg-blue-800/50 backdrop-blur-sm border border-cyan-400/30 rounded-2xl p-6 hover:border-cyan-400 transition transform hover:scale-105 relative"
            >
              <Quote className="absolute top-4 right-4 w-8 h-8 text-cyan-400/30" />
              <div className="flex mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-gray-200 mb-4 italic">"{testimonial.review_text}"</p>
              <p className="text-cyan-400 font-semibold">- {testimonial.customer_name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TestimonialsSection;
