import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { ExternalLink } from 'lucide-react';

const LoansPanel = ({ isActive }) => {
  const { t } = useLanguage();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isActive) {
      fetchLoans();
    }
  }, [isActive]);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/loans');
      setLoans(res.data);
    } catch (err) {
      console.error('Failed to load loans:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isActive) return null;

  return (
    <div>
      {loading && <p className="text-center">{t('dashboard.loadingWeather')}</p>}
      {!loading && loans.length === 0 && (
        <p className="text-center">{t('loans.noLoans')}</p>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
        {loans.map((loan) => (
          <div key={loan._id} className="surface-card">
            <h3 style={{ margin: '0 0 8px 0' }}>{loan.providerName}</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              {t('loans.interestRate')}: <span style={{ color: 'var(--text-highlight)', fontWeight: '600' }}>{loan.interestRate}</span>
            </p>
            <a
              href={loan.guidelinesLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary flex items-center justify-center gap-2"
              style={{ display: 'flex', textDecoration: 'none' }}
            >
              <ExternalLink size={16} /> {t('btn.viewGuidelines')}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LoansPanel;
