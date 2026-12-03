import React, { useState, useEffect, useContext } from 'react';
import toast from 'react-hot-toast';
import client from '../api/client';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import MachineryCard from '../components/MachineryCard';
import SyncBadge from '../components/SyncBadge';
import { useCachedFetch } from '../hooks/useCachedFetch';

const Machinery = () => {
  const { user } = useContext(AuthContext);
  const { t } = useLanguage();
  const { data: equipmentListRaw, setData: setEquipmentList, syncedAt, isStale } = useCachedFetch(
    `equipment_${user?.district}`,
    user ? `/api/equipment` : null
  );
  const equipmentList = equipmentListRaw || [];
  const [myEquipment, setMyEquipment] = useState([]);
  const [view, setView] = useState('browse'); // 'browse', 'my', 'add'
  const [categoryFilter, setCategoryFilter] = useState('');

  const [formData, setFormData] = useState({
    category: 'Tractor',
    brand: '',
    description: '',
    pricePerDay: 1000,
    contactPhone: user.phone
  });

  const categories = [
    // Agricultural Machinery
    "Tractor", "Harvester", "Sprayer", "Rotavator", "Power Tiller", "Cultivator", 
    "Seed Drill", "Thresher", "Baler", "Chaff Cutter", "Milking Machine", 
    "Brush Cutter", "Reaper", "Disk Harrow", "Planter",
    // Construction Machinery
    "JCB / Backhoe Loader", "Excavator", "Bulldozer", "Road Roller", "Concrete Mixer", 
    "Crane", "Dumper / Tipper", "Borewell Drilling Rig", "Grader", "Paver", 
    "Scraper", "Pile Driver", "Concrete Pump",
    // Processing & Industrial Machinery
    "Rice Mill Machinery", "Flour Mill / Atta Chakki", "Sugarcane Crusher", "Generator", 
    "Water Pump", "Forklift", "Chain Saw", "Air Compressor", "Welding Machine", 
    "Lathe Machine", "Conveyor Belt"
  ];

  useEffect(() => {
    if (view === 'my') {
      fetchMyEquipment();
    }
  }, [view]);

  const fetchMyEquipment = async () => {
    try {
      const res = await client.get('/api/equipment/mine');
      setMyEquipment(res.data);
    } catch (err) {
      toast.error("Failed to load your machinery");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await client.post('/api/equipment', formData);
      toast.success("Equipment listed successfully!");
      setView('my');
    } catch (err) {
      toast.error("Failed to list equipment");
    }
  };

  const handleToggle = async (id) => {
    try {
      await client.patch(`/api/equipment/${id}/toggle`);
      toast.success("Availability updated");
      fetchMyEquipment();
      // Re-fetch global equipment silently
      client.get('/api/equipment').then(res => setEquipmentList(res.data)).catch(()=>{});
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this listing?")) return;
    try {
      await client.delete(`/api/equipment/${id}`);
      toast.success("Listing deleted");
      fetchMyEquipment();
      client.get('/api/equipment').then(res => setEquipmentList(res.data)).catch(()=>{});
    } catch (err) {
      toast.error("Failed to delete listing");
    }
  };

  const filteredList = categoryFilter ? equipmentList.filter(e => e.category === categoryFilter) : equipmentList;

  return (
    <div className="page-container">
      <h1 className="mb-1">{t('machinery.title')}</h1>
      <SyncBadge syncedAt={syncedAt} isStale={isStale} />

      <div className="flex gap-2 mb-3">
        <button 
          className={view === 'browse' ? 'btn-primary' : 'btn-secondary'} 
          style={{ padding: '8px' }}
          onClick={() => setView('browse')}
        >
          {t('machinery.browse')}
        </button>
        <button 
          className={view === 'my' ? 'btn-primary' : 'btn-secondary'} 
          style={{ padding: '8px' }}
          onClick={() => setView('my')}
        >
          {t('machinery.myMachinery')}
        </button>
        <button 
          className={view === 'add' ? 'btn-primary' : 'btn-secondary'} 
          style={{ padding: '8px' }}
          onClick={() => setView('add')}
        >
          {t('btn.add')}
        </button>
      </div>

      {view === 'browse' && (
        <>
          <div className="flex flex-col gap-2 w-full md:w-48 mb-3">
            <button 
              className={`${categoryFilter === '' ? "btn-primary" : "btn-secondary"} w-full text-left px-3 py-2 rounded-md`}
              onClick={() => setCategoryFilter('')}
            >
              {t('machinery.all')}
            </button>
            {categories.map(c => (
              <button 
                key={c}
                className={`${categoryFilter === c ? "btn-primary" : "btn-secondary"} w-full text-left px-3 py-2 rounded-md`}
                onClick={() => setCategoryFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>

          {filteredList.length === 0 && <p className="text-center">{t('machinery.noEquipment')}</p>}
          {filteredList.map(item => (
            <MachineryCard key={item._id} equipment={item} isOwner={false} />
          ))}
        </>
      )}

      {view === 'my' && (
        <>
          {myEquipment.length === 0 && <p className="text-center">{t('machinery.noListed')}</p>}
          {myEquipment.map(item => (
            <div key={item._id} style={{ opacity: item.available ? 1 : 0.6 }}>
              <MachineryCard 
                equipment={item} 
                isOwner={true} 
                onToggleAvailable={handleToggle}
                onDelete={handleDelete}
              />
            </div>
          ))}
        </>
      )}

      {view === 'add' && (
        <div className="surface-card">
          <h2 className="mb-2">{t('machinery.listEquipment')}</h2>
          <form onSubmit={handleSubmit}>
            <label className="mb-1 block">{t('machinery.category')}</label>
            <select 
              value={formData.category} 
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <label className="mb-1 block">{t('machinery.brand')}</label>
            <input 
              type="text" 
              placeholder="e.g. Mahindra, John Deere"
              value={formData.brand}
              onChange={(e) => setFormData({...formData, brand: e.target.value})}
            />

            <label className="mb-1 block">{t('machinery.description')}</label>
            <input 
              type="text" 
              placeholder="Year, condition, attachments..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />

            <label className="mb-1 block">{t('machinery.pricePerDay')}</label>
            <input 
              type="number" min="1" required
              value={formData.pricePerDay}
              onChange={(e) => setFormData({...formData, pricePerDay: e.target.value})}
            />

            <label className="mb-1 block">{t('machinery.contactPhone')}</label>
            <input 
              type="tel" required pattern="[0-9]{10}"
              value={formData.contactPhone}
              onChange={(e) => setFormData({...formData, contactPhone: e.target.value})}
            />

            <button type="submit" className="btn-primary">{t('btn.listEquipment')}</button>
          </form>
        </div>
      )}

    </div>
  );
};

export default Machinery;
