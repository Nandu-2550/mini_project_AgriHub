import React, { useContext, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import JobCard from '../components/JobCard';
import SyncBadge from '../components/SyncBadge';
import { useCachedFetch } from '../hooks/useCachedFetch';
import { ScanLine, Briefcase, Tractor, TrendingUp } from 'lucide-react';
import CropMarketplace from './CropMarketplace';
import SchemesPanel from './SchemesPanel';
import LoansPanel from './LoansPanel';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Sub-dashboard tab: 'home' | 'machineries' | 'crops' | 'schemes' | 'loans'
  const initialTab = searchParams.get('tab') || 'home';
  const [activeTab, setActiveTab] = useState(initialTab);

  const { data: weather, syncedAt: weatherSync, isStale: weatherStale } = useCachedFetch(
    `weather_${user?.district}`,
    user ? `/api/weather?district=${user.district}` : null
  );

  const { data: recentJobsRaw } = useCachedFetch(
    `jobs_${user?.district}`,
    user ? `/api/jobs` : null
  );
  const recentJobs = recentJobsRaw ? recentJobsRaw.slice(0, 3) : [];

  if (!user) return null;

  const tabs = [
    { key: 'home', label: t('nav.home') },
    { key: 'machineries', label: t('tab.machineries') },
    { key: 'crops', label: t('tab.crops') },
    { key: 'schemes', label: t('tab.schemes') },
    { key: 'loans', label: t('tab.loans') },
  ];

  return (
    <div className="page-container">
      <div className="flex justify-between items-center mb-3">
        <div>
          <h2 style={{ color: 'var(--text-primary)' }}>{t('dashboard.greeting')}</h2>
          <h1 style={{ color: 'var(--accent-color)' }}>{user.name}!</h1>
        </div>
        <span style={{ 
          backgroundColor: 'var(--surface-color)', 
          padding: '6px 12px', 
          borderRadius: '16px',
          border: '1px solid var(--primary-color)'
        }}>
          📍 {user.district}
        </span>
      </div>

      {/* Sub-Dashboard Tab Bar */}
      <div className="flex gap-2 mb-3" style={{ overflowX: 'auto', paddingBottom: '4px' }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={activeTab === tab.key ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '8px 12px', whiteSpace: 'nowrap', fontSize: '13px' }}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Home Tab — original dashboard content */}
      {activeTab === 'home' && (
        <>
          <SyncBadge syncedAt={weatherSync} isStale={weatherStale} />

          {/* Weather Card */}
          <div className="surface-card mb-3 flex items-center justify-between">
            {weather?.current ? (
              <>
                <div>
                  <p style={{ fontSize: '14px' }}>{t('dashboard.currentWeather')}</p>
                  <h2 style={{ fontSize: '32px', margin: '4px 0' }}>
                    {typeof weather.current.temp === 'number'
                      ? `${Math.round(weather.current.temp)}°C`
                      : t('dashboard.loadingWeather')}
                  </h2>
                  <p style={{ textTransform: 'capitalize' }}>
                    {weather.current.description || t('dashboard.loadingWeather')}
                  </p>
                </div>
                {weather.current.icon ? (
                  <img src={`https://openweathermap.org/img/wn/${weather.current.icon}@2x.png`} alt="weather" />
                ) : null}
              </>
            ) : (
              <p>{t('dashboard.loadingWeather')}</p>
            )}
          </div>

          {/* Quick Actions Grid */}
          <h3 className="mb-2">{t('dashboard.quickActions')}</h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '12px',
            marginBottom: '24px'
          }}>
            <QuickActionCard 
              icon={<ScanLine size={32} color="var(--accent-color)" />} 
              title={t('dashboard.diagnoseCrop')} 
              onClick={() => navigate('/diagnose')} 
            />
            <QuickActionCard 
              icon={<Briefcase size={32} color="var(--accent-color)" />} 
              title={t('dashboard.findWorkers')} 
              onClick={() => navigate('/jobs')} 
            />
            <QuickActionCard 
              icon={<Tractor size={32} color="var(--accent-color)" />} 
              title={t('dashboard.rentMachinery')} 
              onClick={() => navigate('/machinery')} 
            />
            <QuickActionCard 
              icon={<TrendingUp size={32} color="var(--accent-color)" />} 
              title={t('dashboard.marketPrices')} 
              onClick={() => navigate('/weather')} 
            />
          </div>

          {/* Recent Activity */}
          <div className="flex justify-between items-center mb-2">
            <h3>{t('dashboard.recentJobs')}</h3>
            <span onClick={() => navigate('/jobs')} style={{ color: 'var(--accent-color)', cursor: 'pointer', fontSize: '14px' }}>{t('btn.seeAll')}</span>
          </div>
          
          {recentJobs.length > 0 ? (
            recentJobs.map(job => (
              <JobCard key={job._id} job={job} isOwner={false} />
            ))
          ) : (
            <p className="text-center" style={{ marginTop: '20px' }}>{t('dashboard.noJobs')}</p>
          )}
        </>
      )}

      {/* Machineries Tab — redirect to machinery page */}
      {activeTab === 'machineries' && (
        <div className="text-center" style={{ padding: '40px 0' }}>
          <Tractor size={48} color="var(--accent-color)" style={{ margin: '0 auto 16px' }} />
          <h3 className="mb-2">{t('tab.machineries')}</h3>
          <button className="btn-primary" style={{ width: 'auto', padding: '12px 32px' }} onClick={() => navigate('/machinery')}>
            {t('dashboard.rentMachinery')}
          </button>
        </div>
      )}

      {/* Crops Tab */}
      <CropMarketplace isActive={activeTab === 'crops'} />

      {/* Schemes Tab */}
      <SchemesPanel isActive={activeTab === 'schemes'} />

      {/* Loans Tab */}
      <LoansPanel isActive={activeTab === 'loans'} />
    </div>
  );
};

const QuickActionCard = ({ icon, title, onClick }) => (
  <div 
    className="surface-card flex flex-col items-center justify-center text-center" 
    style={{ cursor: 'pointer', padding: '20px 10px', margin: 0 }}
    onClick={onClick}
  >
    <div style={{ marginBottom: '8px' }}>{icon}</div>
    <span style={{ fontWeight: '600', fontSize: '14px' }}>{title}</span>
  </div>
);

export default Dashboard;
