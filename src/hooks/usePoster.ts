import {useQuery} from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {findPosterUrl} from '../api/posterResolver';

const POSTER_STALE_MS = 24 * 60 * 60 * 1000;
const POSTER_CACHE_PREFIX = 'poster:';

async function loadCachedPoster(folderHref: string): Promise<string | null | undefined> {
  const raw = await AsyncStorage.getItem(`${POSTER_CACHE_PREFIX}${folderHref}`);
  if (raw === null) {
    return undefined;
  }
  return raw === 'null' ? null : raw;
}

async function saveCachedPoster(folderHref: string, posterUrl: string | null): Promise<void> {
  await AsyncStorage.setItem(
    `${POSTER_CACHE_PREFIX}${folderHref}`,
    posterUrl ?? 'null',
  );
}

export function usePoster(folderHref: string, enabled: boolean) {
  return useQuery({
    queryKey: ['poster', folderHref],
    enabled,
    staleTime: POSTER_STALE_MS,
    gcTime: POSTER_STALE_MS,
    queryFn: async () => {
      const cached = await loadCachedPoster(folderHref);
      if (cached !== undefined) {
        return cached;
      }
      const posterUrl = await findPosterUrl(folderHref);
      await saveCachedPoster(folderHref, posterUrl);
      return posterUrl;
    },
  });
}
