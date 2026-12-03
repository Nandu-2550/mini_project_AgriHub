import React, { useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function ProfileCornerButton() {
  const { user } = useContext(AuthContext);
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  // Hide on login/onboarding page or when unauthenticated
  if (!user || location.pathname === '/') {
    return null;
  }

  const isProfilePage = location.pathname === '/profile';

  if (isProfilePage) {
    return (
      <button
        type="button"
        onClick={() => navigate('/dashboard')}
        aria-label="Back to Dashboard"
        style={{
          position: 'fixed',
          top: '12px',
          left: '12px',
          zIndex: 1000,
          background: 'rgba(14, 28, 23, 0.65)',
          border: '1px solid rgba(255,255,255,0.20)',
          borderRadius: '999px',
          padding: '7px 14px',
          color: '#fff',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '13px',
          fontWeight: '600',
          boxShadow: '0 4px 14px rgba(0,0,0,0.28)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
        }}
      >
        <ArrowLeft size={15} color="#34D399" />
        <span>{t('dashboard')}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => navigate('/dashboard')}
      aria-label="AgriHub Dashboard"
      title="AgriHub"
      style={{
        position: 'fixed',
        top: '12px',
        left: '12px',
        zIndex: 1000,
        width: 42,
        height: 42,
        borderRadius: '50%',
        padding: 1.5,
        background: 'rgba(14, 28, 23, 0.72)',
        border: '1px solid rgba(52, 211, 153, 0.38)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
        overflow: 'hidden',
        transition: 'transform 0.15s ease',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.06)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
    >
      <img
        src="/logo.png"
        alt="AgriHub"
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          objectFit: 'cover',
        }}
      />
    </button>
  );
}
