import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type SettingsState = {
  portalHost: string;
  testUrl: string;
  hydrate: () => void;
  setPortalHost: (host: string) => void;
  setTestUrl: (url: string) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      portalHost: '172.16.50.4',
      testUrl: 'http://172.16.50.7/DHAKA-FLIX-7/English%20Movies/',
      hydrate: () => {},
      setPortalHost: portalHost => set({portalHost}),
      setTestUrl: testUrl => set({testUrl}),
    }),
    {
      name: 'dhakaflix-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
