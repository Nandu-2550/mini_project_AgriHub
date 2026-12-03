import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { ExternalLink } from 'lucide-react';

const SchemesPanel = ({ isActive }) => {
  const { t } = useLanguage();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isActive) {
      fetchSchemes();
    }
  }, [isActive]);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/schemes');
      setSchemes(res.data);
    } catch (err) {
      console.error('Failed to load schemes:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isActive) return null;

  return (
    <div>
      {loading && <p className="text-center">{t('dashboard.loadingWeather')}</p>}
      {!loading && schemes.length === 0 && (
        <p className="text-center">{t('schemes.noSchemes')}</p>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
        {schemes.map((scheme) => (
          <div key={scheme._id} className="surface-card">
            <h3 style={{ margin: '0 0 8px 0' }}>{scheme.title}</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              {scheme.summary}
            </p>
            <a
              href={scheme.applicationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary flex items-center justify-center gap-2"
              style={{ display: 'flex', textDecoration: 'none' }}
            >
              <ExternalLink size={16} /> {t('btn.applyNow')}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SchemesPanel;
