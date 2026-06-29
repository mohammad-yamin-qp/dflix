import {fetchDirectory, urlExists} from './mediaClient';
import {IMAGE_EXT, isPosterCandidate} from '../utils/mediaTypes';

const COMMON_POSTER_NAMES = [
  'poster.jpg',
  'Poster.jpg',
  'cover.jpg',
  'folder.jpg',
  'fanart.jpg',
  'thumb.jpg',
  'backdrop.jpg',
];

let activeProbes = 0;
const MAX_CONCURRENT = 4;
const waitQueue: Array<() => void> = [];

async function acquireProbeSlot(): Promise<void> {
  if (activeProbes < MAX_CONCURRENT) {
    activeProbes += 1;
    return;
  }
  await new Promise<void>(resolve => waitQueue.push(resolve));
  activeProbes += 1;
}

function releaseProbeSlot(): void {
  activeProbes -= 1;
  const next = waitQueue.shift();
  if (next) {
    next();
  }
}

function folderBase(folderHref: string): string {
  return folderHref.endsWith('/') ? folderHref : `${folderHref}/`;
}

async function probeCommonNames(folderHref: string): Promise<string | null> {
  const base = folderBase(folderHref);
  for (const name of COMMON_POSTER_NAMES) {
    const candidate = `${base}${name}`;
    if (await urlExists(candidate)) {
      return candidate;
    }
  }
  return null;
}

async function probeDirectory(folderHref: string): Promise<string | null> {
  const entries = await fetchDirectory(folderHref);
  const images = entries.filter(entry => !entry.isDir && IMAGE_EXT.test(entry.name));
  if (images.length === 0) {
    return null;
  }
  const preferred = images.find(entry => isPosterCandidate(entry.name));
  return (preferred ?? images[0]).href;
}

export async function findPosterUrl(folderHref: string): Promise<string | null> {
  await acquireProbeSlot();
  try {
    const common = await probeCommonNames(folderHref);
    if (common) {
      return common;
    }
    return await probeDirectory(folderHref);
  } catch {
    return null;
  } finally {
    releaseProbeSlot();
  }
}
