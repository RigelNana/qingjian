import * as React from "react";
import type { Metadata } from "next";
import { PracticeClient } from "@/components/practice-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "在线练习与零安装试打",
  description: "青简输入法（鸣玉简 / 和鸣繁）四合一练习台：基础字根间隔重复、必拆字特训、赛文跟打与零安装全字集自由试打。",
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
