import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { AuthContext } from '../context/AuthContext';
import { ArrowRightLeft } from 'lucide-react';

const Transfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ assetId: '', fromBase: '', toBase: '', quantity: 1 });

  const fetchData = async () => {
    try {
      const [{ data: tData }, { data: aData }] = await Promise.all([
        api.get('/transfers'),
        api.get('/assets')
      ]);
      setTransfers(tData);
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

  const handleAssetChange = (e) => {
    const selected = assets.find(a => a._id === e.target.value);
    setFormData({ ...formData, assetId: e.target.value, fromBase: selected ? selected.base : '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transfers', formData);
      setIsModalOpen(false);
      fetchData();
      setFormData({ assetId: '', fromBase: '', toBase: '', quantity: 1 });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record transfer');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Asset Transfers Log</h2>
        {['Admin', 'Logistics Officer', 'Base Commander'].includes(user?.role) && (
          <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center">
            <ArrowRightLeft className="w-5 h-5 mr-2" /> Initiate Transfer
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asset</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">From</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">To</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transfers.map(t => (
              <tr key={t._id}>
                <td className="px-6 py-4 whitespace-nowrap">{t.assetId?.assetName || 'Unknown'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-red-600">{t.fromBase}</td>
                <td className="px-6 py-4 whitespace-nowrap text-green-600">{t.toBase}</td>
                <td className="px-6 py-4 whitespace-nowrap font-medium">{t.quantity}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(t.date).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Initiate Asset Transfer">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Source Asset</label>
            <select required className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.assetId} onChange={handleAssetChange}>
              <option value="">-- Select Asset --</option>
              {assets.map(a => <option key={a._id} value={a._id}>{a.assetName} ({a.quantity} available at {a.base})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Destination Base</label>
            <input required type="text" className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.toBase} onChange={e => setFormData({...formData, toBase: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity to Transfer</label>
            <input required type="number" min="1" className="w-full border-gray-300 border rounded-md px-3 py-2"
              value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} />
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Transfer</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Transfers;
