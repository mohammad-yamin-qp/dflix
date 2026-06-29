import {useQuery} from '@tanstack/react-query';
import {fetchDirectory} from '../api/mediaClient';

const DIRECTORY_STALE_MS = 60_000;

export function useDirectory(url: string) {
  return useQuery({
    queryKey: ['directory', url],
    queryFn: () => fetchDirectory(url),
    staleTime: DIRECTORY_STALE_MS,
    gcTime: DIRECTORY_STALE_MS * 5,
  });
}
