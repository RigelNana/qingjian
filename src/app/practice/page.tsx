import * as React from "react";
import type { Metadata } from "next";
import { PracticeClient } from "@/components/practice-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "字根与必拆字练习",
  description: "青简输入法（鸣玉简 / 和鸣繁）在线特训台：612 基础字根间隔重复记忆与高频必拆字拆根练习。",
};

export default function PracticePage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-6 pt-28">
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      }
    >
      <PracticeClient />
    </React.Suspense>
  );
}
