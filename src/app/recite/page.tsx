import * as React from "react";
import type { Metadata } from "next";
import { ReciteClient } from "@/components/recite-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "字根背诵器",
  description: "青简输入法（鸣玉简 / 和鸣繁）字根背诵器：26 键实时掌握度热力地图、艾宾浩斯 SRS 间隔重复记忆、466 同源归并组速览与定向必拆字实战。",
};

export default function RecitePage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-6 pt-28">
          <Skeleton className="h-[460px] w-full rounded-2xl" />
        </div>
      }
    >
      <ReciteClient defaultTab="recite" />
    </React.Suspense>
  );
}
