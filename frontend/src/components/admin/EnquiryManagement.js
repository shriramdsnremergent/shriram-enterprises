import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';

function EnquiryManagement() {
  const [enquiries, setEnquiries] = useState([]);

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const fetchEnquiries = async () => {
    try {
      const response = await axiosInstance.get('/admin/enquiries');
      setEnquiries(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axiosInstance.put(`/admin/enquiries/${id}?status=${status}`);
      fetchEnquiries();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Customer Enquiries</h2>
      <div className="bg-blue-900/50 border border-cyan-400/30 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-800">
              <tr>
                <th className="px-6 py-4 text-left text-white font-semibold">Name</th>
                <th className="px-6 py-4 text-left text-white font-semibold">Phone</th>
                <th className="px-6 py-4 text-left text-white font-semibold">Email</th>
                <th className="px-6 py-4 text-left text-white font-semibold">Product Interest</th>
                <th className="px-6 py-4 text-left text-white font-semibold">Status</th>
                <th className="px-6 py-4 text-left text-white font-semibold">Date</th>
                <th className="px-6 py-4 text-left text-white font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((enq) => (
                <tr key={enq.id} className="border-t border-cyan-400/20 hover:bg-blue-800/30">
                  <td className="px-6 py-4 text-white">{enq.name}</td>
                  <td className="px-6 py-4 text-white">{enq.phone}</td>
                  <td className="px-6 py-4 text-gray-300">{enq.email || '-'}</td>
                  <td className="px-6 py-4 text-gray-300">{enq.product_interest || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      enq.status === 'new' ? 'bg-yellow-500/20 text-yellow-300' :
                      enq.status === 'contacted' ? 'bg-blue-500/20 text-blue-300' :
                      'bg-green-500/20 text-green-300'
                    }`}>
                      {enq.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-300">{new Date(enq.submitted_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <select
                      value={enq.status}
                      onChange={(e) => updateStatus(enq.id, e.target.value)}
                      className="bg-blue-800 text-white px-3 py-1 rounded border border-cyan-400/30"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default EnquiryManagement;
