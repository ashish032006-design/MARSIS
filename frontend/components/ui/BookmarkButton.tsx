"use client";

import React from "react";
import { Bookmark } from "lucide-react";
import { useBookmarks, type BookmarkItem } from "@/lib/hooks/useBookmarks";
import { cn } from "@/lib/utils";

interface BookmarkButtonProps {
  item: Omit<BookmarkItem, "savedAt">;
  className?: string;
  showLabel?: boolean;
}

export function BookmarkButton({ item, className, showLabel = false }: BookmarkButtonProps) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const saved = isBookmarked(item.id);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        toggleBookmark(item);
      }}
      aria-label={saved ? "Remove bookmark" : "Save bookmark"}
      title={saved ? "Saved in bookmarks" : "Bookmark"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all",
        saved
          ? "border-[#E67E45]/50 bg-[#E67E45]/15 text-[#E67E45]"
          : "border-slate-300 dark:border-white/15 bg-white/60 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:border-[#8BDCF5]/40 hover:text-slate-900 dark:hover:text-white",
        className
      )}
    >
      <Bookmark className={cn("h-3.5 w-3.5", saved && "fill-current")} />
      {showLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
