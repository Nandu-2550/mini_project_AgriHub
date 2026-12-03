import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import SyncBadge from '../components/SyncBadge';
import { useCachedFetch } from '../hooks/useCachedFetch';
import { useLanguage } from '../context/LanguageContext';
import { ScanLine, Briefcase, Tractor, CloudSun, ShoppingBasket, FileText, Landmark, Droplets, Wind } from 'lucide-react';

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: 'easeOut' } },
};

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'F';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t } = useLanguage();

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

  return (
    <div className="page-container pb-20">

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center mb-5"
      >
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            aria-label="Open Profile"
            title="View & Edit Profile"
            className="shrink-0 transition-transform duration-150 hover:scale-105 cursor-pointer"
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              padding: 2.5,
              background: 'linear-gradient(135deg, #34D399, #10B981, #F59E0B)',
              boxShadow: '0 0 18px rgba(52,211,153,0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-full h-full rounded-full object-cover bg-[#0f2419]"
              />
            ) : (
              <span
                className="w-full h-full rounded-full flex items-center justify-center font-extrabold text-sm"
                style={{ background: 'rgba(13, 30, 23, 0.92)', color: '#6EE7B7' }}
              >
                {getInitials(user.name)}
              </span>
            )}
          </button>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 3, textShadow: '0 1px 6px rgba(0,0,0,0.65)' }}>
              {t('welcome') || 'Namaskara'} 🌾
            </p>
            <h1 className="text-white text-2xl font-extrabold tracking-tight" style={{ textShadow: '0 2px 10px rgba(0,0,0,0.65)' }}>{user.name}</h1>
          </div>
        </div>
      </motion.div>

      <SyncBadge syncedAt={weatherSync} isStale={weatherStale} />

      {/* ── Weather Hero ── */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="nfv-weather-hero p-5 mb-6 overflow-hidden relative"
      >
        <div style={{ position: 'absolute', top: 0, right: 0, width: 120, height: 120, background: 'rgba(52,211,153,0.06)', borderRadius: '50%', transform: 'translate(30%, -30%)', filter: 'blur(30px)', pointerEvents: 'none' }} />
        {weather ? (
          weather.current ? (
            <div className="flex items-center justify-between">
              <div>
                <p style={{ color: '#A7F3D0', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4, textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
                  {t('weather') || 'Current Weather'} · {user.district}
                </p>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
                  <h2 className="text-white font-black" style={{ fontSize: 52, lineHeight: 1, textShadow: '0 2px 10px rgba(0,0,0,0.45)' }}>
                    {Math.round(weather.current.temp)}°
                  </h2>
                  <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 18, marginBottom: 4 }}>C</span>
                </div>
                <p style={{ color: '#A7F3D0', fontSize: 14, fontWeight: 600, textTransform: 'capitalize', marginTop: 4, textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
                  {weather.current.description}
                </p>
                <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
                  {weather.current.humidity && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.90)', fontSize: 12, fontWeight: 600 }}>
                      <Droplets size={12} color="#60A5FA" /> {weather.current.humidity}%
                    </span>
                  )}
                  {weather.current.wind_speed && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.90)', fontSize: 12, fontWeight: 600 }}>
                      <Wind size={12} color="#E2E8F0" /> {Math.round(weather.current.wind_speed)} km/h
                    </span>
                  )}
                </div>
              </div>
              {weather.current.icon && (
                <img
                  src={`https://openweathermap.org/img/wn/${weather.current.icon}@2x.png`}
                  alt="weather"
                  style={{ width: 80, height: 80, filter: 'drop-shadow(0 0 14px rgba(52,211,153,0.45))' }}
                />
              )}
            </div>
          ) : (
            <p style={{ color: 'rgba(255,255,255,0.42)', fontSize: 13 }}>Current weather data not available.</p>
          )
        ) : (
          <div className="flex items-center gap-4">
            <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(255,255,255,0.05)' }} className="shimmer" />
            <div className="space-y-2 flex-1">
              <div style={{ height: 36, width: '40%', borderRadius: 99, background: 'rgba(255,255,255,0.05)' }} className="shimmer" />
              <div style={{ height: 12, width: '55%', borderRadius: 99, background: 'rgba(255,255,255,0.04)' }} className="shimmer" />
            </div>
          </div>
        )}
      </motion.div>

      {/* ── Quick Actions ── */}
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-white font-bold text-base" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.7)' }}>{t('quick_actions')}</h3>
      </div>

      <motion.div
        variants={containerVariants} initial="hidden" animate="visible"
        className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-7"
      >
        {[
          { icon: <ScanLine size={22} color="#34D399" />, title: t('scan_crop'), path: '/diagnose', glow: 'rgba(52,211,153,0.25)' },
          { icon: <Briefcase size={22} color="#60A5FA" />, title: t('find_jobs'), path: '/jobs', glow: 'rgba(96,165,250,0.25)' },
          { icon: <Tractor size={22} color="#FBBF24" />, title: t('rent_machinery'), path: '/machinery', glow: 'rgba(251,191,36,0.25)' },
          { icon: <CloudSun size={22} color="#38BDF8" />, title: t('weather'), path: '/weather', glow: 'rgba(56,189,248,0.25)' },
          { icon: <ShoppingBasket size={22} color="#A78BFA" />, title: t('sell_crops'), path: '/market', glow: 'rgba(167,139,250,0.25)' },
          { icon: <FileText size={22} color="#FB7185" />, title: t('view_schemes'), path: '/schemes', glow: 'rgba(251,113,133,0.25)' },
          { icon: <Landmark size={22} color="#FB923C" />, title: t('find_loans'), path: '/loans', glow: 'rgba(251,146,60,0.25)' },
        ].map(({ icon, title, path, glow }) => (
          <motion.div key={path} variants={itemVariants}>
            <QuickActionCard icon={icon} title={title} glow={glow} onClick={() => navigate(path)} />
          </motion.div>
        ))}
      </motion.div>

      {/* ── Recent Jobs ── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-white font-bold text-base" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.7)' }}>
            {t('recent_jobs') === 'recent_jobs' ? 'Recent Jobs' : t('recent_jobs')}
          </h3>
          <span
            onClick={() => navigate('/jobs')}
            style={{
              color: '#A7F3D0',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              background: 'rgba(14, 28, 23, 0.62)',
              border: '1px solid rgba(52, 211, 153, 0.32)',
              backdropFilter: 'blur(12px)',
              padding: '4px 12px',
              borderRadius: 999,
            }}
          >
            {t('see_all') === 'see_all' ? 'See all' : t('see_all')} →
          </span>
        </div>
        {recentJobs.length > 0 ? (
          <div className="space-y-3">
            {recentJobs.map(job => <JobCard key={job._id} job={job} isOwner={false} />)}
          </div>
        ) : (
          <div className="nfv-card" style={{ padding: 32, textAlign: 'center' }}>
            <p style={{ color: 'rgba(255,255,255,0.88)', fontSize: 13 }}>{t('no_recent_jobs')}</p>
            <button onClick={() => navigate('/jobs')} className="btn-emerald mt-4" style={{ fontSize: 13, padding: '8px 20px' }}>
              {t('browse_all_jobs')}
            </button>
          </div>
        )}
      </motion.div>

    </div>
  );
};

const QuickActionCard = ({ icon, title, onClick, glow }) => (
  <motion.div
    whileHover={{ scale: 1.03, y: -2 }}
    whileTap={{ scale: 0.95 }}
    transition={{ type: 'spring', stiffness: 400, damping: 26 }}
    onClick={onClick}
    className="group cursor-pointer nfv-card"
    style={{
      padding: '16px 8px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      minHeight: 80,
    }}
    onMouseEnter={e => {
      e.currentTarget.style.borderColor = glow.replace('0.25)', '0.40)');
      e.currentTarget.style.boxShadow = `0 0 20px ${glow}`;
    }}
    onMouseLeave={e => {
      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
      e.currentTarget.style.boxShadow = 'none';
    }}
  >
    <div className="mb-1.5 nfv-icon-glow">{icon}</div>
    <span style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 12, lineHeight: 1.3 }}>
      {title}
    </span>
  </motion.div>
);

export default Dashboard;

