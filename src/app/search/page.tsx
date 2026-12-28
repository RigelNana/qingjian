import * as React from "react";
import type { Metadata } from "next";
import { SearchClient } from "@/components/search-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "单字拆分查询",
  description: "输入任意汉字或 1~4 位编码，即时查看青简输入法（鸣玉简 / 和鸣繁）Unicode 18 10.3 万全字集单字拆分、音托小码公式与同码单字。",
};

export default function SearchPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-6 pt-28">
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      }
    >
      <SearchClient />
    </React.Suspense>
  );
}
