import { useState, useEffect } from 'react';
import { Profile, DEFAULT_PROFILE, STORE_KEY } from '../types';

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Try chrome.storage.local first (extension context), fallback to localStorage
    const load = async () => {
      try {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
          const result = await chrome.storage.local.get(STORE_KEY);
          if (result[STORE_KEY]) {
            setProfile({ ...DEFAULT_PROFILE, ...result[STORE_KEY] });
          }
        } else {
          const raw = localStorage.getItem(STORE_KEY);
          if (raw) setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(raw) });
        }
      } catch (e) {
        console.error('ApplyKazi: failed to load profile', e);
      } finally {
        setLoaded(true);
      }
    };
    load();
  }, []);

  const saveProfile = async (updated: Profile) => {
    setProfile(updated);
    try {
      if (typeof chrome !== 'undefined' && chrome.storage?.local) {
        await chrome.storage.local.set({ [STORE_KEY]: updated });
      } else {
        localStorage.setItem(STORE_KEY, JSON.stringify(updated));
      }
    } catch (e) {
      console.error('ApplyKazi: failed to save profile', e);
    }
  };

  const hasResume = profile.resume.trim().length > 50;
  const hasApiKey = profile.openRouterKey.trim().length > 10;
  const hasEmailJs = !!(profile.ejsPubKey && profile.ejsService && profile.ejsTemplate);

  return { profile, saveProfile, loaded, hasResume, hasApiKey, hasEmailJs };
}
