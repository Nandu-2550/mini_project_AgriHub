import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ScanLine, Briefcase, Tractor, CloudSun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const BottomNav = () => {
  const { t, lang, setLang } = useLanguage();

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '100%',
      maxWidth: '430px',
      backgroundColor: 'var(--surface-color)',
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      padding: '12px 0',
      borderTop: '1px solid #000',
      zIndex: 1000
    }}>
      <NavItem to="/dashboard" icon={<Home size={24} />} label={t('nav.home')} />
      <NavItem to="/diagnose" icon={<ScanLine size={24} />} label={t('nav.diagnose')} />
      <NavItem to="/jobs" icon={<Briefcase size={24} />} label={t('nav.jobs')} />
      <NavItem to="/machinery" icon={<Tractor size={24} />} label={t('nav.machinery')} />
      <NavItem to="/weather" icon={<CloudSun size={24} />} label={t('nav.weather')} />

      {/* Language Selector */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          style={{
            backgroundColor: 'transparent',
            color: 'var(--text-secondary)',
            border: '1px solid var(--primary-color)',
            borderRadius: '4px',
            fontSize: '10px',
            padding: '4px 6px',
            minWidth: '64px',
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          <option value="en">EN</option>
          <option value="kn">ಕನ್ನಡ</option>
          <option value="hi">हिन्दी</option>
        </select>
        <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>🌐</span>
      </div>
    </nav>
  );
};

const NavItem = ({ to, icon, label }) => {
  return (
    <NavLink 
      to={to}
      style={({ isActive }) => ({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: isActive ? 'var(--accent-color)' : 'var(--text-secondary)',
        textDecoration: 'none',
        fontSize: '12px',
        gap: '4px'
      })}
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
};

export default BottomNav;
