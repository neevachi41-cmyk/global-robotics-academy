import React, { useEffect, useState } from 'react';
import { settingsAPI } from '../../services/api';
import { DEFAULT_FEATURE_FLAGS, useFeatureFlags } from '../../context/FeatureFlagsContext.jsx';
import { useToast } from '../../components/ToastProvider.jsx';
import './shared.css';

const FLAG_META = [
  {
    key: 'freeTrialPopup',
    label: 'Free Trial Slide-In Popup',
    desc: 'Shows the right-to-left Free Trial alert for Society Residential & 1:1 Guidance courses.',
  },
  {
    key: 'demoLectureForm',
    label: 'Demo Lecture Booking Form',
    desc: 'Enables the Demo Lecture / Free Trial modal and embedded booking form on /guidance.',
  },
  {
    key: 'videoTestimonials',
    label: 'Video Testimonials',
    desc: 'Renders video embeds and video clips inside student & parent testimonials.',
  },
  {
    key: 'partnerCultureSlider',
    label: 'Partner Culture Scrolling Banner',
    desc: 'Displays the "Build a Competition-Ready Robotics Culture" image slider on Home.',
  },
  {
    key: 'servicesPartnershipPages',
    label: 'Services Partnership & Partner With Us Pages',
    desc: 'Keeps /services-partnership and /partner-with-us live for visitors.',
  },
  {
    key: 'maintenanceBanner',
    label: 'Site-Wide Maintenance / Notice Banner',
    desc: 'Displays a top announcement banner across the website when turned ON.',
  },
];

const FeatureFlags = () => {
  const toast = useToast();
  const { refreshFlags } = useFeatureFlags();
  const [flags, setFlags] = useState(DEFAULT_FEATURE_FLAGS);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState('');

  useEffect(() => {
    settingsAPI
      .get()
      .then((res) => {
        if (res.data?.featureFlags) {
          setFlags({ ...DEFAULT_FEATURE_FLAGS, ...res.data.featureFlags });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (key) => {
    const nextFlags = { ...flags, [key]: !flags[key] };
    setFlags(nextFlags);
    setSavingKey(key);
    try {
      await settingsAPI.update({ featureFlags: nextFlags });
      await refreshFlags();
      toast.success(`${key} turned ${nextFlags[key] ? 'ON' : 'OFF'} instantly.`);
    } catch (err) {
      setFlags(flags);
      toast.error(err.response?.data?.message || 'Failed to update feature flag.');
    } finally {
      setSavingKey('');
    }
  };

  if (loading) return <div className="admin-loading">Loading feature flags...</div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h2>Feature Flags (Instant Kill Switches)</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#64748b' }}>
            Turn any website feature ON or OFF in 1 click without redeploying code.
          </p>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Feature</th>
              <th>Description</th>
              <th>Status</th>
              <th>Toggle</th>
            </tr>
          </thead>
          <tbody>
            {FLAG_META.map((item) => {
              const enabled = Boolean(flags[item.key]);
              return (
                <tr key={item.key}>
                  <td><strong>{item.label}</strong></td>
                  <td style={{ color: '#475569', fontSize: '0.9rem' }}>{item.desc}</td>
                  <td>
                    <span className={`status-badge ${enabled ? 'active' : 'inactive'}`}>
                      {enabled ? 'ON' : 'OFF'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`Toggle ${item.label}`}
                      className={`gra-squash-switch ${enabled ? 'is-on' : ''}`}
                      disabled={savingKey === item.key}
                      onClick={() => handleToggle(item.key)}
                    >
                      <span className="gra-squash-thumb" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FeatureFlags;
