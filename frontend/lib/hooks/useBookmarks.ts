"use client";

import { useCallback, useEffect, useState } from "react";

export interface BookmarkItem {
  id: string;
  type: "news" | "document" | "gallery" | "mission" | "hotspot";
  title: string;
  url: string;
  subtitle?: string;
  savedAt: string;
}

const STORAGE_KEY = "mars_atlas_3d_bookmarks_v1";

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setBookmarks(parsed);
      }
    } catch {
      // ignore storage errors
    } finally {
      setReady(true);
    }
  }, []);

  const persist = useCallback((next: BookmarkItem[]) => {
    setBookmarks(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("mars-atlas-bookmarks"));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const sync = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setBookmarks(JSON.parse(raw));
      } catch {
        // ignore
      }
    };
    window.addEventListener("mars-atlas-bookmarks", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("mars-atlas-bookmarks", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const isBookmarked = useCallback(
    (id: string) => bookmarks.some((b) => b.id === id),
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    (item: Omit<BookmarkItem, "savedAt">) => {
      const exists = bookmarks.some((b) => b.id === item.id);
      if (exists) {
        persist(bookmarks.filter((b) => b.id !== item.id));
      } else {
        persist([
          { ...item, savedAt: new Date().toISOString() },
          ...bookmarks,
        ]);
      }
    },
    [bookmarks, persist]
  );

  const removeBookmark = useCallback(
    (id: string) => persist(bookmarks.filter((b) => b.id !== id)),
    [bookmarks, persist]
  );

  const clearBookmarks = useCallback(() => persist([]), [persist]);

  return {
    bookmarks,
    ready,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    clearBookmarks,
  };
}
