export type DirectoryEntry = {
  name: string;
  href: string;
  isDir: boolean;
  size?: number;
  modified?: string;
};

export type MediaKind = 'folder' | 'video' | 'audio' | 'image' | 'unknown';

export type CatalogItem = {
  label: string;
  url: string;
};

export type CatalogGroup = {
  group: string;
  items: CatalogItem[];
};

export type Catalog = {
  portalHost: string;
  categories: CatalogGroup[];
};

export type RootStackParamList = {
  Catalog: undefined;
  Browse: {url: string; title?: string};
  Player: {
    url: string;
    title: string;
    posterUrl?: string | null;
    size?: number;
  };
  Settings: undefined;
  Search: undefined;
  ImageViewer: {urls: string[]; index: number; title: string};
};
