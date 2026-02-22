import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function ProductShowcase() {
  const [products, setProducts] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axiosInstance.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, products.length));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + products.length) % Math.max(1, products.length));
  };

  if (products.length === 0) {
    return null;
  }

  return (
    <section id="products" className="py-20 bg-blue-950 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-10 right-10 w-32 h-32 bg-cyan-400/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 left-10 w-40 h-40 bg-cyan-400/10 rounded-full blur-3xl"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="text-3xl md:text-5xl font-bold text-center text-white mb-4">Our Products</h2>
        <div className="w-24 h-1 bg-cyan-400 mx-auto mb-12"></div>

        {/* Product Carousel */}
        <div className="relative">
          <div className="flex items-center justify-center space-x-4 overflow-hidden">
            <button
              onClick={prevSlide}
              className="absolute left-0 z-20 bg-cyan-500/80 hover:bg-cyan-500 text-white p-3 rounded-full transition transform hover:scale-110"
              data-testid="prev-product-btn"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
              {products.slice(currentIndex, currentIndex + 3).map((product) => (
                <div key={product.id} className="bg-blue-800/50 backdrop-blur-sm border border-cyan-400/30 rounded-2xl p-6 hover:border-cyan-400 transition transform hover:scale-105">
                  {product.image_base64 ? (
                    <img
                      src={product.image_base64}
                      alt={product.title}
                      className="w-full h-48 object-cover rounded-xl mb-4"
                    />
                  ) : (
                    <div className="w-full h-48 bg-blue-900 rounded-xl mb-4 flex items-center justify-center">
                      <span className="text-6xl">📦</span>
                    </div>
                  )}
                  <h3 className="text-white text-xl font-semibold text-center">{product.title}</h3>
                </div>
              ))}
            </div>

            <button
              onClick={nextSlide}
              className="absolute right-0 z-20 bg-cyan-500/80 hover:bg-cyan-500 text-white p-3 rounded-full transition transform hover:scale-110"
              data-testid="next-product-btn"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductShowcase;
