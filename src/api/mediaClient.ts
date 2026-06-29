import {parseH5aiListing} from './h5aiParser';
import type {DirectoryEntry} from '../types';

const FETCH_TIMEOUT_MS = 15000;

async function fetchHtml(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {Accept: 'text/html'},
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${url}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchDirectory(url: string): Promise<DirectoryEntry[]> {
  const normalized = url.endsWith('/') ? url : `${url}/`;
  const html = await fetchHtml(normalized);
  return parseH5aiListing(html, normalized);
}

export type ConnectionTestResult = {
  ok: boolean;
  latencyMs: number;
  itemCount: number;
  message: string;
};

export async function testConnection(
  url: string,
): Promise<ConnectionTestResult> {
  const start = Date.now();
  try {
    const entries = await fetchDirectory(url);
    return {
      ok: true,
      latencyMs: Date.now() - start,
      itemCount: entries.length,
      message: `Connected · ${entries.length} items`,
    };
  } catch (error) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      itemCount: 0,
      message: error instanceof Error ? error.message : 'Connection failed',
    };
  }
}

export async function urlExists(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, {method: 'HEAD', signal: controller.signal});
    if (response.ok) {
      return true;
    }
    const getResponse = await fetch(url, {
      method: 'GET',
      headers: {Range: 'bytes=0-0'},
      signal: controller.signal,
    });
    return getResponse.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
