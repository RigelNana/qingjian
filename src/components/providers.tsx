"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import { MotionConfig } from "motion/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { qingjian } from "@/lib/qingjian-engine";

interface QingjianContextValue {
  ready: boolean;
  error: string | null;
}

const QingjianContext = React.createContext<QingjianContextValue>({
  ready: false,
  error: null,
});

export function useQingjian() {
  return React.useContext(QingjianContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let alive = true;
    qingjian
      .load()
      .then(() => {
        if (!alive) return;
        qingjian.getIndex("mingyu");
        setReady(true);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "数据加载失败");
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={180}>
          <QingjianContext.Provider value={{ ready, error }}>
            {children}
          </QingjianContext.Provider>
          <Toaster position="bottom-right" richColors />
        </TooltipProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
