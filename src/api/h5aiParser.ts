import type {DirectoryEntry} from '../types';
import {decodeEntryName} from '../utils/mediaTypes';

const ROW_REGEX =
  /<tr>[\s\S]*?<td class="fb-n"><a href="([^"]+)">([\s\S]*?)<\/a><\/td>[\s\S]*?<td class="fb-d">([^<]*)<\/td>[\s\S]*?<td class="fb-s">([^<]*)<\/td>/gi;

function resolveHref(href: string, baseUrl: string): string {
  if (href.startsWith('http://') || href.startsWith('https://')) {
    return href;
  }
  const afterProtocol = baseUrl.indexOf('//') + 2;
  const hostEnd = baseUrl.indexOf('/', afterProtocol);
  const origin = hostEnd === -1 ? baseUrl : baseUrl.slice(0, hostEnd);
  if (href.startsWith('/')) {
    return `${origin}${href}`;
  }
  const baseDir = baseUrl.slice(0, baseUrl.lastIndexOf('/') + 1);
  return `${baseDir}${href}`;
}

function parseSize(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }
  const match = trimmed.match(/^([\d.]+)\s*(B|KB|MB|GB|TB)?$/i);
  if (!match) {
    return undefined;
  }
  const value = Number(match[1]);
  const unit = (match[2] || 'B').toUpperCase();
  const multipliers: Record<string, number> = {
    B: 1,
    KB: 1024,
    MB: 1024 ** 2,
    GB: 1024 ** 3,
    TB: 1024 ** 4,
  };
  return Math.round(value * (multipliers[unit] ?? 1));
}

export function parseH5aiListing(html: string, baseUrl: string): DirectoryEntry[] {
  const entries: DirectoryEntry[] = [];
  let match: RegExpExecArray | null;
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  while ((match = ROW_REGEX.exec(html)) !== null) {
    const [, href, rawName, modified, sizeRaw] = match;
    const name = decodeEntryName(rawName.trim());
    if (!name || name === 'Parent Directory' || name === '..') {
      continue;
    }

    const resolvedHref = resolveHref(href, normalizedBase);
    const isDir = href.endsWith('/');
    entries.push({
      name,
      href: resolvedHref,
      isDir,
      modified: modified.trim() || undefined,
      size: isDir ? undefined : parseSize(sizeRaw),
    });
  }

  return entries.sort((a, b) => {
    if (a.isDir !== b.isDir) {
      return a.isDir ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
}
