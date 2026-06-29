import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type PlaybackState = {
  positions: Record<string, number>;
  setPosition: (url: string, seconds: number) => void;
  getPosition: (url: string) => number;
};

export const usePlaybackStore = create<PlaybackState>()(
  persist(
    (set, get) => ({
      positions: {},
      setPosition: (url, seconds) =>
        set(state => ({
          positions: {...state.positions, [url]: seconds},
        })),
      getPosition: url => get().positions[url] ?? 0,
    }),
    {
      name: 'dhakaflix-playback',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
