import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';

function BrandSection() {
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await axiosInstance.get('/brands');
      setBrands(response.data);
    } catch (error) {
      console.error('Error fetching brands:', error);
    }
  };

  if (brands.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-gradient-to-br from-blue-900 via-blue-950 to-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-5xl font-bold text-center text-white mb-2">
          EXTRAORDINARY RANGE
        </h2>
        <p className="text-2xl md:text-4xl font-bold text-center gradient-text mb-12">
          EXTRA ORDINARY PRICES
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {brands.map((brand) => (
            <div
              key={brand.id}
              className="bg-white rounded-xl p-4 hover:shadow-2xl hover:shadow-cyan-400/50 transition transform hover:scale-105 cursor-pointer"
            >
              {brand.logo_base64 ? (
                <img
                  src={brand.logo_base64}
                  alt={brand.name}
                  className="w-full h-20 object-contain"
                />
              ) : (
                <div className="w-full h-20 flex items-center justify-center bg-gray-100 rounded">
                  <span className="text-blue-950 font-bold text-sm">{brand.name}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default BrandSection;
