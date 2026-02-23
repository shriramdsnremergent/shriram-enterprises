import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { RefreshCw, Phone, MapPin, HelpCircle, FileText } from 'lucide-react';

function CustomerEnquiriesManagement() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/admin/customer-enquiries', {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      setEnquiries(response.data || []);
    } catch (error) {
      console.error('Error fetching enquiries:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-cyan-400 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Customer Enquiries (Module 10)</h2>
          <p className="text-gray-400 mt-1">View all customer enquiries received</p>
        </div>
        <button
          onClick={fetchEnquiries}
          className="flex items-center space-x-2 bg-cyan-500 hover:bg-cyan-400 text-blue-950 px-4 py-2 rounded-lg font-semibold transition"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      <p className="text-cyan-400">Total Enquiries: {enquiries.length}</p>

      {enquiries.length === 0 ? (
        <div className="bg-blue-800/30 rounded-xl p-8 text-center">
          <p className="text-gray-400">No enquiries received yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enquiry) => (
            <div key={enquiry.id} className="bg-blue-800/50 border border-cyan-400/30 rounded-xl p-4">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-white font-bold text-lg">{enquiry.name}</h3>
                <span className="text-gray-500 text-xs">
                  {new Date(enquiry.created_at).toLocaleString()}
                </span>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2 text-gray-300">
                  <Phone className="w-4 h-4 text-cyan-400" />
                  <span>{enquiry.phone || 'N/A'}</span>
                </div>
                
                <div className="flex items-center space-x-2 text-gray-300">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  <span>{enquiry.address || 'N/A'}</span>
                </div>
                
                <div className="flex items-center space-x-2 text-gray-300">
                  <HelpCircle className="w-4 h-4 text-cyan-400" />
                  <span>Enquiry For: {enquiry.enquiry_for || 'N/A'}</span>
                </div>
              </div>
              
              {enquiry.description && (
                <div className="mt-3 pt-3 border-t border-cyan-400/20">
                  <div className="flex items-start space-x-2 text-gray-300">
                    <FileText className="w-4 h-4 text-cyan-400 mt-1" />
                    <p>{enquiry.description}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CustomerEnquiriesManagement;
