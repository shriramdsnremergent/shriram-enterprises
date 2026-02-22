import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import HeroSection from '../components/HeroSection';
import ProductShowcase from '../components/ProductShowcase';
import BrandSection from '../components/BrandSection';
import ServicesSection from '../components/ServicesSection';
import EnquiryForm from '../components/EnquiryForm';
import ElectricianModal from '../components/ElectricianModal';
import TestimonialsSection from '../components/TestimonialsSection';
import BlogSection from '../components/BlogSection';
import Footer from '../components/Footer';
import axiosInstance from '../api/axios';

function HomePage() {
  const [content, setContent] = useState(null);
  const [showElectricianModal, setShowElectricianModal] = useState(false);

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

  if (!content) {
    return (
      <div className="min-h-screen bg-blue-950 flex items-center justify-center">
        <div className="text-cyan-400 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-950">
      <Navigation content={content} onElectricianClick={() => setShowElectricianModal(true)} />
      <HeroSection content={content} />
      <ProductShowcase />
      <BrandSection />
      <ServicesSection />
      <EnquiryForm />
      <TestimonialsSection />
      <BlogSection />
      <Footer content={content} />
      {showElectricianModal && (
        <ElectricianModal onClose={() => setShowElectricianModal(false)} />
      )}
    </div>
  );
}

export default HomePage;
