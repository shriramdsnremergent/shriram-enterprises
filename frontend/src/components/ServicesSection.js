import React from 'react';
import { Package, Headphones, Wrench } from 'lucide-react';

function ServicesSection() {
  const services = [
    {
      icon: <Package className="w-12 h-12" />,
      title: "ELECTRICAL SUPPLIES",
      description: "Explore our wide range of electrical supplies, from basic components to advanced solutions, all sourced from top-notch brands and manufacturers."
    },
    {
      icon: <Headphones className="w-12 h-12" />,
      title: "CUSTOMER SUPPORT",
      description: "Our dedicated team is committed to providing exceptional customer support, ensuring a seamless experience from inquiry to delivery."
    },
    {
      icon: <Wrench className="w-12 h-12" />,
      title: "TECHNICAL CONSULTATION",
      description: "Need technical advice? Our experts are here to provide professional consultation and guidance for all your electrical needs."
    }
  ];

  return (
    <section className="py-20 bg-blue-950 relative overflow-hidden">
      {/* Decorative glowing effects */}
      <div className="absolute top-1/2 left-0 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 right-0 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-blue-900 to-blue-800 border-2 border-cyan-400/30 rounded-2xl p-8 hover:border-cyan-400 transition transform hover:scale-105 hover:shadow-2xl hover:shadow-cyan-400/20 group"
              data-testid={`service-${index}`}
            >
              <div className="w-20 h-20 bg-cyan-400/20 rounded-full flex items-center justify-center mb-6 mx-auto group-hover:bg-cyan-400/30 transition glow-effect">
                <div className="text-cyan-400 group-hover:text-cyan-300 transition">
                  {service.icon}
                </div>
              </div>
              <h3 className="text-white text-xl font-bold mb-4 text-center">
                {service.title}
              </h3>
              <p className="text-gray-300 text-center leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ServicesSection;
