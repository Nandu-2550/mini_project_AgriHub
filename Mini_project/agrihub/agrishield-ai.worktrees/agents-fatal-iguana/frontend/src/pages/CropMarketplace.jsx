import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import client from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { Phone } from 'lucide-react';

const CropMarketplace = ({ isActive }) => {
  const { t } = useLanguage();
  const [crops, setCrops] = useState([]);
  const [view, setView] = useState('browse'); // 'browse' | 'add'
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    price: '',
    location: '',
    sellerName: '',
    sellerContact: '',
    sellerEmail: '',
  });

  useEffect(() => {
    if (isActive) fetchCrops();
  }, [isActive]);

  const fetchCrops = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/crops');
      setCrops(res.data);
    } catch (err) {
      console.error('Failed to load crops:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await client.post('/api/crops', {
        ...formData,
        quantity: Number(formData.quantity),
        price: Number(formData.price),
      });
      setCrops((prev) => [res.data, ...prev]);
      toast.success('Crop listed successfully!');
      setView('browse');
      setFormData({
        title: '',
        description: '',
        quantity: '',
        price: '',
        location: '',
        sellerName: '',
        sellerContact: '',
        sellerEmail: '',
      });
    } catch (err) {
      toast.error('Failed to list crop');
    }
  };

  const handleMarkSoldOut = async (id) => {
    try {
      const res = await client.patch(`/api/crops/${id}/status`);
      setCrops((prev) => prev.map((c) => (c._id === id ? res.data : c)));
      toast.success('Status updated');
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await client.delete(`/api/crops/${id}`);
      setCrops((prev) => prev.filter((c) => c._id !== id));
      toast.success('Listing deleted');
    } catch (err) {
      toast.error('Failed to delete listing');
    }
  };

  if (!isActive) return null;

  return (
    <div>
      {/* View Toggles */}
      <div className="flex gap-2 mb-3">
        <button
          className={view === 'browse' ? 'btn-primary' : 'btn-secondary'}
          style={{ padding: '8px' }}
          onClick={() => setView('browse')}
        >
          {t('crops.browse')}
        </button>
        <button
          className={view === 'add' ? 'btn-primary' : 'btn-secondary'}
          style={{ padding: '8px' }}
          onClick={() => setView('add')}
        >
          {t('crops.addListing')}
        </button>
      </div>

      {/* Browse View */}
      {view === 'browse' && (
        <>
          {loading && <p className="text-center">{t('dashboard.loadingWeather')}</p>}
          {!loading && crops.length === 0 && (
            <p className="text-center">{t('crops.noCrops')}</p>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
            {crops.map((crop) => (
              <div key={crop._id} className="surface-card" style={{ opacity: crop.status === 'Sold Out' ? 0.6 : 1 }}>
                <div className="flex justify-between items-center mb-2">
                  <h3 style={{ margin: 0 }}>{crop.title}</h3>
                  <span
                    style={{
                      backgroundColor: crop.status === 'Available' ? 'var(--primary-color)' : '#444',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                    }}
                  >
                    {crop.status === 'Available' ? t('crops.available') : t('crops.soldOut')}
                  </span>
                </div>
                {crop.description && (
                  <p className="mb-1" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                    {crop.description}
                  </p>
                )}
                <div className="mb-2">
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--text-highlight)' }}>
                    ₹{crop.price}
                  </span>
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)', marginLeft: '8px' }}>
                    {crop.quantity} kg
                  </span>
                </div>
                <p className="mb-1" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  📍 {crop.location}
                </p>
                <p className="mb-2" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {t('crops.seller')}: {crop.sellerName}
                </p>

                <div className="flex gap-2">
                  <a
                    href={`tel:${crop.sellerContact}`}
                    className="btn-primary flex items-center justify-center gap-2"
                    style={{ display: 'flex', textDecoration: 'none', flex: 1 }}
                  >
                    <Phone size={16} /> {t('btn.callOwner')}
                  </a>
                  <button
                    className="btn-secondary"
                    style={{ padding: '8px', width: 'auto' }}
                    onClick={() => handleMarkSoldOut(crop._id)}
                  >
                    {crop.status === 'Available' ? t('btn.markSoldOut') : t('btn.markAvailable')}
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ padding: '8px', color: '#ff4d4d', borderColor: '#ff4d4d', width: 'auto' }}
                    onClick={() => handleDelete(crop._id)}
                  >
                    {t('btn.delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Add Listing View */}
      {view === 'add' && (
        <div className="surface-card">
          <h2 className="mb-2">{t('crops.addCrop')}</h2>
          <form onSubmit={handleSubmit}>
            <label className="mb-1 block">{t('crops.cropTitle')}</label>
            <input
              type="text"
              placeholder="e.g. Organic Rice, Fresh Tomatoes"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />

            <label className="mb-1 block">{t('crops.description')}</label>
            <input
              type="text"
              placeholder="Quality, variety, harvest date..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />

            <div className="flex gap-2">
              <div style={{ flex: 1 }}>
                <label className="mb-1 block">{t('crops.quantity')}</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label className="mb-1 block">{t('crops.price')}</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
            </div>

            <label className="mb-1 block">{t('crops.location')}</label>
            <input
              type="text"
              placeholder="Village, Taluk, District"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />

            <label className="mb-1 block">{t('crops.sellerName')}</label>
            <input
              type="text"
              required
              value={formData.sellerName}
              onChange={(e) => setFormData({ ...formData, sellerName: e.target.value })}
            />

            <label className="mb-1 block">{t('crops.sellerContact')}</label>
            <input
              type="tel"
              required
              pattern="[0-9]{10}"
              value={formData.sellerContact}
              onChange={(e) => setFormData({ ...formData, sellerContact: e.target.value })}
            />

            <label className="mb-1 block">{t('crops.sellerEmail')}</label>
            <input
              type="email"
              value={formData.sellerEmail}
              onChange={(e) => setFormData({ ...formData, sellerEmail: e.target.value })}
            />

            <button type="submit" className="btn-primary">
              {t('btn.addListing')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default CropMarketplace;
