import React from 'react';
import { formatSyncTime } from '../db/cache';
import { useLanguage } from '../context/LanguageContext';

export default function SyncBadge({ syncedAt, isStale }) {
  const { t } = useLanguage();

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      fontSize: 11, fontWeight: 600,
      color: isStale ? '#FDE68A' : '#A7F3D0',
      padding: '5px 12px', borderRadius: 20,
      background: 'rgba(14, 28, 23, 0.62)',
      border: isStale ? '1px solid rgba(251,191,36,0.38)' : '1px solid rgba(52,211,153,0.35)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.22)',
      textShadow: '0 1px 2px rgba(0,0,0,0.5)',
      width: 'fit-content',
      marginBottom: '16px'
    }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%',
        background: isStale ? '#FBBF24' : '#34D399',
        display: 'inline-block' }} />
      {isStale ? `⚠ ${t('offline')} — ` : `✓ ${t('online')} — `}
      {t('last_updated')}: {formatSyncTime(syncedAt)}
    </div>
  );
}
