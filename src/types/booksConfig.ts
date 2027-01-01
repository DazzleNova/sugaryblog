// src/types/booksConfig.ts
import type { PageMeta } from "./pageMeta.ts";

export type BookStatus = "reading" | "finished" | "backlog" | "wishlist";

export interface BookCategory {
  key: string;
  label: string;
  icon?: string;
  description?: string;
}

export interface BookItem {
  enable?: boolean;          // per-entry switch, like GameItem
  id: string;
  title: string;
  author: string;
  category: string;           // must match a BookCategory.key
  status: BookStatus;
  cover?: string;             // square, e.g. "assets/books/piranesi.jpg"
  icon?: string;              // Iconify fallback when no cover
  rating?: number;            // 0–5, 0.5 steps — same contract as GameItem
  pages?: number;
  format?: "paper" | "ebook" | "audio";
  year?: string;
  tags?: string[];
  description: string;
  link?: string;              // external: publisher, Goodreads, store
  reviewUrl?: string;         // internal: "/posts/whatever/" — see below
  featured?: boolean;         // Featured badge
}

export interface BooksConfig extends PageMeta {
  enable: boolean;
  categories: BookCategory[];
  disabledIds?: string[];
  disabledKeys?: string[];
  items?: BookItem[];
}
