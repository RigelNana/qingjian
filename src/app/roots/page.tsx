import * as React from "react";
import type { Metadata } from "next";
import { RootsClient } from "@/components/roots-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "612 字根对照表与方案速查",
  description: "青简输入法（鸣玉简 / 和鸣繁）612 提纯大字根完整对照表、26 键交互键盘图、高清字根图与取码规则速查。",
};

export default function RootsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-6 pt-28">
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      }
    >
      <RootsClient />
    </React.Suspense>
  );
}
