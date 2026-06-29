import type {MediaKind} from '../types';

export const VIDEO_EXT = /\.(mkv|mp4|avi|m4v|webm|mov)$/i;
export const AUDIO_EXT = /\.(mp3|flac|aac|m4a|wav)$/i;
export const IMAGE_EXT = /\.(jpg|jpeg|png|webp|gif)$/i;

const POSTER_HINTS = /poster|cover|folder|fanart|thumb|backdrop/i;

export function getMediaKind(name: string, isDir: boolean): MediaKind {
  if (isDir) {
    return 'folder';
  }
  if (VIDEO_EXT.test(name)) {
    return 'video';
  }
  if (AUDIO_EXT.test(name)) {
    return 'audio';
  }
  if (IMAGE_EXT.test(name)) {
    return 'image';
  }
  return 'unknown';
}

export function isPosterCandidate(name: string): boolean {
  return IMAGE_EXT.test(name) && POSTER_HINTS.test(name);
}

export function formatBytes(bytes?: number): string {
  if (bytes == null || bytes === 0) {
    return '';
  }
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

export function decodeEntryName(name: string): string {
  try {
    return decodeURIComponent(name.replace(/\/$/, ''));
  } catch {
    return name.replace(/\/$/, '');
  }
}

export function parentDirectoryUrl(url: string): string | null {
  const trimmed = url.replace(/\/$/, '');
  const lastSlash = trimmed.lastIndexOf('/');
  if (lastSlash <= 'http://x'.length) {
    return null;
  }
  return `${trimmed.slice(0, lastSlash + 1)}`;
}

export function getUrlHost(url: string): string {
  const afterProtocol = url.indexOf('//') + 2;
  const hostEnd = url.indexOf('/', afterProtocol);
  return hostEnd === -1 ? url.slice(afterProtocol) : url.slice(afterProtocol, hostEnd);
}

export function pathSegments(url: string): {label: string; url: string}[] {
  const afterProtocol = url.indexOf('//') + 2;
  const hostEnd = url.indexOf('/', afterProtocol);
  if (hostEnd === -1) {
    return [];
  }
  const base = url.slice(0, hostEnd + 1);
  const pathname = url.slice(hostEnd);
  const parts = pathname.split('/').filter(Boolean);
  const crumbs: {label: string; url: string}[] = [];
  let acc = base;
  for (const part of parts) {
    acc += `${part}/`;
    crumbs.push({label: decodeEntryName(part), url: acc});
  }
  return crumbs;
}
