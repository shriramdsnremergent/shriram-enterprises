import React from 'react';
import { MapPin, Phone, Mail, Youtube, Instagram, Facebook } from 'lucide-react';

function Footer({ content }) {
  return (
    <footer className="bg-blue-900 border-t border-cyan-400/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-cyan-400 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">ShriRam Enterprises</h3>
                <p className="text-cyan-400 text-xs">The Electrical Super Market</p>
              </div>
            </div>
            <p className="text-gray-300 text-sm">
              Your trusted partner for all electrical needs since 40 years.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Contact Us</h3>
            <div className="space-y-3">
              {content.contact_address && (
                <div className="flex items-start space-x-2 text-gray-300 text-sm">
                  <MapPin className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>{content.contact_address}</span>
                </div>
              )}
              {content.contact_phone && (
                <div className="flex items-center space-x-2 text-gray-300 text-sm">
                  <Phone className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                  <a href={`tel:${content.contact_phone}`} className="hover:text-cyan-400 transition">
                    {content.contact_phone}
                  </a>
                </div>
              )}
              {content.contact_email && (
                <div className="flex items-center space-x-2 text-gray-300 text-sm">
                  <Mail className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                  <a href={`mailto:${content.contact_email}`} className="hover:text-cyan-400 transition">
                    {content.contact_email}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Follow Us</h3>
            <div className="flex space-x-4">
              {content.youtube_link && (
                <a
                  href={content.youtube_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-blue-950 transition transform hover:scale-110"
                >
                  <Youtube className="w-5 h-5" />
                </a>
              )}
              {content.instagram_link && (
                <a
                  href={content.instagram_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-blue-950 transition transform hover:scale-110"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {content.facebook_link && (
                <a
                  href={content.facebook_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-blue-950 transition transform hover:scale-110"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-cyan-400/20 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} ShriRam Enterprises. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
