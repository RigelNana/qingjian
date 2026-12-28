"use client";

import { getGlyphDisplay, qingjian, type RawRoot } from "@/lib/qingjian-engine";
import { cn } from "@/lib/utils";

interface RootGlyphProps {
  rIdx?: number;
  root?: RawRoot;
  size?: number;
  className?: string;
}

export function RootGlyph({ rIdx, root, size = 20, className }: RootGlyphProps) {
  const r = root ?? (rIdx !== undefined ? qingjian.data?.roots[rIdx] : undefined);
  if (!r) return null;
  const { text, isPua } = getGlyphDisplay(r);
  return (
    <span
      className={cn("inline-block leading-none select-none", isPua && "gch-pua", className)}
      style={{ fontSize: `${size}px` }}
    >
      {text}
    </span>
  );
}
