import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { settingsAPI } from '../services/api';

export const DEFAULT_FEATURE_FLAGS = {
  freeTrialPopup: true,
  demoLectureForm: true,
  videoTestimonials: true,
  partnerCultureSlider: true,
  servicesPartnershipPages: true,
  maintenanceBanner: false,
};

const FeatureFlagsContext = createContext({
  flags: DEFAULT_FEATURE_FLAGS,
  isEnabled: (key) => Boolean(DEFAULT_FEATURE_FLAGS[key]),
  refreshFlags: () => Promise.resolve(),
});

export const FeatureFlagsProvider = ({ children }) => {
  const [flags, setFlags] = useState(DEFAULT_FEATURE_FLAGS);

  const refreshFlags = useCallback(async () => {
    try {
      const res = await settingsAPI.get();
      if (res.data?.featureFlags && typeof res.data.featureFlags === 'object') {
        setFlags({ ...DEFAULT_FEATURE_FLAGS, ...res.data.featureFlags });
      }
    } catch {
      // Keep defaults if offline
    }
  }, []);

  useEffect(() => {
    refreshFlags();
  }, [refreshFlags]);

  const isEnabled = useCallback(
    (key) => (flags[key] !== undefined ? Boolean(flags[key]) : Boolean(DEFAULT_FEATURE_FLAGS[key])),
    [flags]
  );

  const value = useMemo(() => ({ flags, isEnabled, refreshFlags }), [flags, isEnabled, refreshFlags]);

  return <FeatureFlagsContext.Provider value={value}>{children}</FeatureFlagsContext.Provider>;
};

export const useFeatureFlags = () => useContext(FeatureFlagsContext);

export default FeatureFlagsProvider;
