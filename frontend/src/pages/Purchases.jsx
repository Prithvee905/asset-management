import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { AuthContext } from '../context/AuthContext';
import { Plus } from 'lucide-react';

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ assetId: '', quantity: 1, base: '' });

  const fetchData = async () => {
    try {
      const [{ data: pData }, { data: aData }] = await Promise.all([
        api.get('/purchases'),
        api.get('/assets')
      ]);
      setPurchases(pData);
      setAssets(aData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/purchases', formData);
      setIsModalOpen(false);
      fetchData();
      setFormData({ assetId: '', quantity: 1, base: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record purchase');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Acquisitions & Purchases</h2>
        {['Admin', 'Logistics Officer'].includes(user?.role) && (
          <button onClick={() => setIsModalOpen(true)} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center">
            <Plus className="w-5 h-5 mr-2" /> Record Purchase
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asset</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Base</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {purchases.map(p => (
              <tr key={p._id}>
                <td className="px-6 py-4 whitespace-nowrap">{p.assetId?.assetName || 'Unknown'}</td>
                <td className="px-6 py-4 whitespace-nowrap font-medium text-green-600">+{p.quantity}</td>
                <td className="px-6 py-4 whitespace-nowrap">{p.base}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(p.date).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record New Acquisition">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Asset</label>
            <select required className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.assetId} onChange={e => setFormData({...formData, assetId: e.target.value})}>
              <option value="">-- Select Asset --</option>
              {assets.map(a => <option key={a._id} value={a._id}>{a.assetName} (Current Base: {a.base})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Acquired</label>
            <input required type="number" min="1" className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Destination Base</label>
            <input required type="text" className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.base} onChange={e => setFormData({...formData, base: e.target.value})} />
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md">Record</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Purchases;
