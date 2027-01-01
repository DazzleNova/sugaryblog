import type { PageMeta } from "./pageMeta.ts";

export type RecordCategory = {
  key: string;
  label: string;
  icon?: string;
  description?: string;
};

export type MediaType = "digital" | "cd";

export interface RecordItem {
  enable?: boolean;
  id: string;
  title: string;
  artist: string;
  category: string;
  mediaType: MediaType;
  cover?: string;
  icon?: string;
  rating?: number;
  year?: string;
  tags?: string[];
  description: string;
  link?: string;
  reviewUrl?: string;
  featured?: boolean;
}

export interface RecordsConfig extends PageMeta {
  enable: boolean;
  categories: RecordCategory[];
  disabledIds?: string[];
  disabledKeys?: string[];
  items?: RecordItem[];
}
