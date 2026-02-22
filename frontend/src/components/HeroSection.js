import React from 'react';

function HeroSection({ content }) {
  return (
    <section id="home" className="relative min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-blue-950 overflow-hidden">
      {/* Decorative floating bulbs */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-cyan-400/20 rounded-full blur-3xl floating" style={{ animationDelay: '0s' }}></div>
      <div className="absolute top-40 right-20 w-32 h-32 bg-cyan-400/20 rounded-full blur-3xl floating" style={{ animationDelay: '1s' }}></div>
      <div className="absolute bottom-40 left-1/4 w-24 h-24 bg-cyan-400/20 rounded-full blur-3xl floating" style={{ animationDelay: '2s' }}></div>
      <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-cyan-400/20 rounded-full blur-3xl floating" style={{ animationDelay: '1.5s' }}></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              {content.hero_title}
            </h1>
            <p className="text-2xl md:text-3xl text-cyan-400 mb-8 font-semibold">
              {content.hero_description}
            </p>
            <div id="about" className="text-gray-200 text-lg leading-relaxed mb-8">
              {content.about_text}
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <a href="#contact" className="bg-cyan-500 text-blue-950 px-8 py-3 rounded-lg font-semibold hover:bg-cyan-400 transition transform hover:scale-105">
                Get in Touch
              </a>
              <a href="#products" className="border-2 border-cyan-400 text-cyan-400 px-8 py-3 rounded-lg font-semibold hover:bg-cyan-400 hover:text-blue-950 transition transform hover:scale-105">
                View Products
              </a>
            </div>
          </div>

          {/* Right Content - Product Categories Grid */}
          <div className="grid grid-cols-2 gap-4">
            <ProductCategoryCard icon="💡" title="Lighting" />
            <ProductCategoryCard icon="🔌" title="Switches" />
            <ProductCategoryCard icon="🔋" title="Wires & Cables" />
            <ProductCategoryCard icon="🏠" title="Home Appliances" />
            <ProductCategoryCard icon="⚡" title="MCB & Distribution" />
            <ProductCategoryCard icon="🌀" title="Ceiling Fans" />
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductCategoryCard({ icon, title }) {
  return (
    <div className="bg-blue-800/50 backdrop-blur-sm border border-cyan-400/30 rounded-xl p-6 hover:bg-blue-800/70 transition transform hover:scale-105 cursor-pointer group">
      <div className="text-5xl mb-3 group-hover:scale-110 transition transform">{icon}</div>
      <p className="text-white font-semibold text-sm md:text-base">{title}</p>
    </div>
  );
}

export default HeroSection;
