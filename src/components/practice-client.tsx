"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Eye, HelpCircle, Keyboard, SkipForward } from "lucide-react";
import { useQingjian } from "@/components/providers";
import { RootGlyph } from "@/components/root-glyph";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  LEFT_KEYS,
  lvName,
  qingjian,
  QWERTY,
  STROKE_LABELS,
  type CharLookupResult,
  type RootInfo,
  type SchemeId,
} from "@/lib/qingjian-engine";
import { cn } from "@/lib/utils";

type PracticeMode = "base" | "split";

function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

const MODES: { id: PracticeMode; label: string }[] = [
  { id: "base", label: "基础字根" },
  { id: "split", label: "必拆字" },
];

export function PracticeClient() {
  const { ready, error } = useQingjian();
  const params = useSearchParams();

  const [mode, setMode] = React.useState<PracticeMode>("base");
  const [scheme, setScheme] = React.useState<SchemeId>("mingyu");
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [showVkb, setShowVkb] = React.useState(false);
  const [pressedKey, setPressedKey] = React.useState("");

  // Mode 1: Base Root Drill
  const [bScope, setBScope] = React.useState("core");
  const [bLen, setBLen] = React.useState<1 | 2>(1);
  const [bQueue, setBQueue] = React.useState<RootInfo[]>([]);
  const [bCur, setBCur] = React.useState<RootInfo | null>(null);
  const [bBuf, setBBuf] = React.useState("");
  const [bPeek, setBPeek] = React.useState(false);
  const [bFlash, setBFlash] = React.useState<"" | "ok" | "err">("");
  const [bStats, setBStats] = React.useState({ score: 0, streak: 0, ok: 0, total: 0 });

  // Mode 2: Split Char Drill
  const [sScope, setSScope] = React.useState("cover");
  const [sAllowShort, setSAllowShort] = React.useState(true);
  const [sQueue, setSQueue] = React.useState<string[]>([]);
  const [sCur, setSCur] = React.useState<CharLookupResult | null>(null);
  const [sBuf, setSBuf] = React.useState("");
  const [sPeek, setSPeek] = React.useState(false);
  const [sFlash, setSFlash] = React.useState<"" | "ok" | "err">("");
  const [sStats, setSStats] = React.useState({ done: 0, streak: 0, ok: 0, total: 0 });

  // URL mode sync
  React.useEffect(() => {
    const m = params.get("mode");
    if (m === "base" || m === "split") setMode(m);
    else if (m) setMode("base");
  }, [params]);

  const idx = ready ? qingjian.getIndex(scheme) : null;

  // Init Base Drill
  const initBase = React.useCallback(
    (sc: SchemeId = scheme, scope: string = bScope) => {
      if (!ready) return;
      const curIdx = qingjian.getIndex(sc);
      let pool = [...curIdx.rootInfo.values()];
      if (scope === "core") pool = pool.filter((r) => r.uses >= 110).sort((a, b) => b.uses - a.uses).slice(0, 180);
      else if (scope === "char") pool = pool.filter((r) => r.root[3] === 0 && !r.root[5]);
      else if (scope === "left") pool = pool.filter((r) => LEFT_KEYS.has(r.d));
      else if (scope === "right") pool = pool.filter((r) => !LEFT_KEYS.has(r.d));
      const q = shuffle(pool);
      setBCur(q[0] ?? null);
      setBQueue(q.slice(1));
      setBBuf("");
      setBPeek(false);
      setBFlash("");
    },
    [ready, scheme, bScope],
  );

  // Init Split Drill
  const initSplit = React.useCallback(
    (sc: SchemeId = scheme, scope: string = sScope) => {
      if (!ready) return;
      const curIdx = qingjian.getIndex(sc);
      const pool: string[] = [];
      if (scope === "cover") {
        const picked = new Set<number>();
        for (const r of curIdx.rootInfo.values()) {
          const ex = curIdx.rootExamples.get(r.rIdx) ?? [];
          for (const ci of ex) {
            if (!picked.has(ci) && (qingjian.charMask[ci]! & 4)) {
              picked.add(ci);
              pool.push(qingjian.chars[ci]!);
              break;
            }
          }
        }
      } else if (scope === "top500") {
        const arr: number[] = [];
        for (let i = 0; i < qingjian.chars.length; i++) if (qingjian.charMask[i]! & 1) arr.push(i);
        arr.sort((a, b) => qingjian.charFreq[b]! - qingjian.charFreq[a]!);
        for (const ci of arr.slice(0, 500)) pool.push(qingjian.chars[ci]!);
      } else if (scope === "multi") {
        const arr: number[] = [];
        for (let i = 0; i < qingjian.chars.length; i++) {
          if ((qingjian.charMask[i]! & 1) && (qingjian.sp612[i]!.length >> 1) >= 3) arr.push(i);
        }
        arr.sort((a, b) => qingjian.charFreq[b]! - qingjian.charFreq[a]!);
        for (const ci of arr.slice(0, 400)) pool.push(qingjian.chars[ci]!);
      } else {
        for (let i = 0; i < qingjian.chars.length; i++) {
          if ((qingjian.charMask[i]! & 8) && !(qingjian.charMask[i]! & 4)) pool.push(qingjian.chars[i]!);
        }
      }
      const q = shuffle(pool);
      const first = q[0];
      setSCur(first ? qingjian.lookupChar(first, sc) : null);
      setSQueue(q.slice(1));
      setSBuf("");
      setSPeek(false);
      setSFlash("");
    },
    [ready, scheme, sScope],
  );

  React.useEffect(() => {
    if (!ready) return;
    initBase(scheme, bScope);
    initSplit(scheme, sScope);
  }, [ready, scheme, bScope, sScope, initBase, initSplit]);

  const nextBase = React.useCallback(() => {
    setBQueue((prev) => {
      if (!prev.length) {
        initBase();
        return prev;
      }
      setBCur(prev[0] ?? null);
      setBBuf("");
      setBPeek(false);
      setBFlash("");
      return prev.slice(1);
    });
  }, [initBase]);

  const nextSplit = React.useCallback(() => {
    setSQueue((prev) => {
      if (!prev.length) {
        initSplit();
        return prev;
      }
      setSCur(qingjian.lookupChar(prev[0]!, scheme));
      setSBuf("");
      setSPeek(false);
      setSFlash("");
      return prev.slice(1);
    });
  }, [initSplit, scheme]);

  const flashVkb = React.useCallback((k: string) => {
    setPressedKey(k);
    setTimeout(() => setPressedKey((cur) => (cur === k ? "" : cur)), 110);
  }, []);

  const inputBaseLetter = React.useCallback(
    (k: string) => {
      if (!bCur) return;
      flashVkb(k);
      const target = bLen === 1 ? bCur.d : bCur.d + bCur.x1;
      const next = bBuf + k;
      setBStats((st) => ({ ...st, total: st.total + 1 }));
      if (target.startsWith(next)) {
        setBBuf(next);
        if (next === target) {
          setBStats((st) => ({
            ...st,
            ok: st.ok + 1,
            streak: st.streak + 1,
            score: st.score + (bPeek ? 20 : 100 + Math.min(st.streak + 1, 15) * 10),
          }));
          setBFlash("ok");
          setTimeout(nextBase, 160);
        }
      } else {
        setBStats((st) => ({ ...st, streak: 0 }));
        setBBuf(next);
        setBFlash("err");
        setBQueue((q) => {
          if (q.slice(0, 5).includes(bCur)) return q;
          const copy = q.slice();
          copy.splice(Math.min(3, copy.length), 0, bCur);
          return copy;
        });
        setTimeout(() => { setBBuf(""); setBFlash(""); }, 320);
      }
    },
    [bCur, bLen, bBuf, bPeek, flashVkb, nextBase],
  );

  const inputSplitLetter = React.useCallback(
    (k: string) => {
      if (!sCur) return;
      flashVkb(k);
      const next = sBuf + k;
      setSBuf(next);
      if (next === sCur.full) {
        setSStats((st) => ({ ...st, total: st.total + 1, done: st.done + 1, ok: st.ok + 1, streak: st.streak + 1 }));
        setSFlash("ok");
        setTimeout(nextSplit, 160);
      } else if (next.length >= sCur.full.length) {
        setSStats((st) => ({ ...st, total: st.total + 1, streak: 0 }));
        setSFlash("err");
        setSQueue((q) => {
          if (q.slice(0, 5).includes(sCur.ch)) return q;
          const copy = q.slice();
          copy.splice(Math.min(3, copy.length), 0, sCur.ch);
          return copy;
        });
        setTimeout(() => { setSBuf(""); setSFlash(""); }, 340);
      }
    },
    [sCur, sBuf, flashVkb, nextSplit],
  );

  // Highlight next target key on the visual keyboard ONLY when user peeked or erred
  const hintKey = React.useMemo(() => {
    if (mode === "base" && bCur && (bPeek || bFlash === "err")) {
      const target = bLen === 1 ? bCur.d : bCur.d + bCur.x1;
      return target[bBuf.length] ?? target[0] ?? "";
    }
    if (mode === "split" && sCur && (sPeek || sFlash === "err")) {
      return sCur.full[sBuf.length] ?? sCur.full[0] ?? "";
    }
    return "";
  }, [mode, bCur, bPeek, bFlash, bLen, bBuf, sCur, sPeek, sFlash, sBuf]);

  // Global keyboard listener
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!ready || helpOpen) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const activeEl = document.activeElement;
      if (activeEl?.tagName === "INPUT" || activeEl?.tagName === "SELECT" || activeEl?.tagName === "TEXTAREA") return;

      if (mode === "base") {
        if (!bCur) return;
        if (e.key === " ") {
          e.preventDefault();
          setBPeek(true);
          setBQueue((q) => {
            if (q.slice(0, 5).includes(bCur)) return q;
            const copy = q.slice();
            copy.splice(Math.min(3, copy.length), 0, bCur);
            return copy;
          });
          return;
        }
        if (e.key === "Backspace") { e.preventDefault(); setBBuf((b) => b.slice(0, -1)); return; }
        if (/^[a-zA-Z]$/.test(e.key)) {
          e.preventDefault();
          inputBaseLetter(e.key.toLowerCase());
        }
        return;
      }

      if (!sCur) return;
      if (e.key === "Tab") {
        e.preventDefault();
        setSPeek((p) => !p);
        setSQueue((q) => {
          if (q.slice(0, 5).includes(sCur.ch)) return q;
          const copy = q.slice();
          copy.splice(Math.min(4, copy.length), 0, sCur.ch);
          return copy;
        });
        return;
      }
      if (e.key === "Backspace") { e.preventDefault(); setSBuf((b) => b.slice(0, -1)); return; }
      if (e.key === " ") {
        e.preventDefault();
        if (!sBuf) { setSPeek(true); return; }
        const okShort = sAllowShort && sCur.shortCode && sBuf === sCur.shortCode;
        setSStats((st) => ({ ...st, total: st.total + 1 }));
        if (sBuf === sCur.full || okShort) {
          setSStats((st) => ({ ...st, done: st.done + 1, ok: st.ok + 1, streak: st.streak + 1 }));
          setSFlash("ok");
          setTimeout(nextSplit, 160);
        } else {
          setSStats((st) => ({ ...st, streak: 0 }));
          setSFlash("err");
          setSQueue((q) => {
            if (q.slice(0, 5).includes(sCur.ch)) return q;
            const copy = q.slice();
            copy.splice(Math.min(3, copy.length), 0, sCur.ch);
            return copy;
          });
          setTimeout(() => { setSBuf(""); setSFlash(""); }, 340);
        }
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        inputSplitLetter(e.key.toLowerCase());
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [ready, helpOpen, mode, bCur, sCur, sBuf, sAllowShort, nextSplit, inputBaseLetter, inputSplitLetter]);

  return (
    <main className="relative min-h-[calc(100svh-12rem)] pt-24 pb-20">
      <div className="qj-hero-ambient pointer-events-none fixed inset-0 -z-10 opacity-50" />

      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 sm:px-6">
        <h1 className="sr-only">青简字根与必拆字练习</h1>

        {/* Top Mode Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-border/80 bg-card/85 p-1 backdrop-blur-md">
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "relative rounded-full px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm",
                    active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="practice-mode-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-primary"
                    />
                  )}
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <ToggleGroup
              type="single"
              value={scheme}
              onValueChange={(v) => { if (v === "mingyu" || v === "heming") setScheme(v); }}
              variant="outline"
            >
              <ToggleGroupItem value="mingyu" className="px-3 text-xs font-bold">鸣玉简</ToggleGroupItem>
              <ToggleGroupItem value="heming" className="px-3 text-xs font-bold">和鸣繁</ToggleGroupItem>
            </ToggleGroup>
            <Button
              variant={showVkb ? "secondary" : "outline"}
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => setShowVkb((v) => !v)}
            >
              <Keyboard data-icon="inline-start" />
              键盘参考
            </Button>
            <Button variant="outline" size="icon" onClick={() => setHelpOpen(true)} aria-label="练习帮助">
              <HelpCircle className="size-4" />
            </Button>
          </div>
        </header>

        {error ? (
          <Card className="border-destructive/40 bg-destructive/10 p-6 text-center text-sm text-destructive">{error}</Card>
        ) : !ready ? (
          <Skeleton className="h-96 w-full rounded-2xl" />
        ) : mode === "base" ? (
          /* ==================== MODE 1: BASE ROOT DRILL ==================== */
          <Card className="border-border/80 bg-card/90 shadow-lg">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b pb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <Select value={bScope} onValueChange={setBScope}>
                  <SelectTrigger className="w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="core">高频核心 180 根</SelectItem>
                      <SelectItem value="all">全部 613 字根</SelectItem>
                      <SelectItem value="char">成字根专练</SelectItem>
                      <SelectItem value="left">左手区字根</SelectItem>
                      <SelectItem value="right">右手区字根</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>

                <ToggleGroup
                  type="single"
                  value={String(bLen)}
                  onValueChange={(v) => { if (v === "1" || v === "2") { setBLen(Number(v) as 1 | 2); setBBuf(""); } }}
                  variant="outline"
                >
                  <ToggleGroupItem value="1" className="text-xs">只练大码</ToggleGroupItem>
                  <ToggleGroupItem value="2" className="text-xs">大码 + 小码</ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div className="flex items-center gap-4 font-mono text-xs">
                <span>得分 <strong className="text-primary">{bStats.score}</strong></span>
                <span>连击 <strong className="text-primary">{bStats.streak}</strong></span>
                <span>完成 <strong>{bStats.ok}</strong></span>
                <span>正确率 <strong>{bStats.total ? Math.round((bStats.ok / bStats.total) * 100) : 100}%</strong></span>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col items-center gap-6 py-10">
              {bCur && (
                <>
                  <motion.div
                    key={bCur.rIdx}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 26 }}
                    className="inline-grid size-28 place-items-center rounded-3xl border border-primary/20 bg-primary/10 text-foreground"
                  >
                    <RootGlyph rIdx={bCur.rIdx} size={68} />
                  </motion.div>

                  <div className="flex items-center gap-3">
                    {Array.from({ length: bLen }).map((_, i) => {
                      const ch = bBuf[i] ?? "";
                      const active = !bFlash && i === bBuf.length;
                      return (
                        <div
                          key={i}
                          className={cn(
                            "inline-grid size-13 place-items-center rounded-xl border-2 font-mono text-2xl font-extrabold uppercase transition-colors",
                            bFlash === "ok" && "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                            bFlash === "err" && "border-destructive bg-destructive/15 text-destructive",
                            !bFlash && active && "border-primary bg-primary/10",
                            !bFlash && !active && "border-border bg-muted/40",
                          )}
                        >
                          {ch}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex min-h-8 flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                    {bPeek || bFlash === "err" ? (
                      <>
                        <Badge className="font-mono">大码 {bCur.d.toUpperCase()}</Badge>
                        <Badge variant="secondary" className="font-mono text-primary">小码 {bCur.x1}</Badge>
                        <Badge variant="outline" className="font-mono">首笔 {STROKE_LABELS[bCur.x2] || bCur.x2}</Badge>
                        <Badge variant="outline" className="font-mono">末笔 {STROKE_LABELS[bCur.x3] || bCur.x3}</Badge>
                        <span>{(bCur.root[4] || "").replace(/^随[^:]+:/, "")}</span>
                      </>
                    ) : (
                      <span>直接敲击键盘输入{bLen === 1 ? "大码" : "大码 + 音托小码"} · 忘记请按 <kbd className="rounded border px-1 font-mono">Space</kbd> 看提示</span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setBPeek(true)}>
                      <Eye data-icon="inline-start" />
                      看提示 (Space)
                    </Button>
                    <Button variant="ghost" size="sm" onClick={nextBase}>
                      <SkipForward data-icon="inline-start" />
                      跳过
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground">
                    <span>即将练习：</span>
                    {bQueue.slice(0, 6).map((x, i) => (
                      <span key={`${x.rIdx}-${i}`} className="inline-grid size-8 place-items-center rounded-lg border bg-muted/40">
                        <RootGlyph rIdx={x.rIdx} size={17} />
                      </span>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          /* ==================== MODE 2: MUST-SPLIT CHAR DRILL ==================== */
          <Card className="border-border/80 bg-card/90 shadow-lg">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b pb-4">
              <div className="flex flex-wrap items-center gap-3">
                <Select value={sScope} onValueChange={setSScope}>
                  <SelectTrigger className="w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="cover">全根覆盖必拆字</SelectItem>
                      <SelectItem value="top500">Top 500 高频单字</SelectItem>
                      <SelectItem value="multi">三根及以上多根字</SelectItem>
                      <SelectItem value="trad">核心繁体专练</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                  <Switch checked={sAllowShort} onCheckedChange={setSAllowShort} />
                  <span>允许简码 + Space 过关</span>
                </label>
              </div>
              <div className="flex items-center gap-4 font-mono text-xs">
                <span>完成 <strong className="text-primary">{sStats.done}</strong></span>
                <span>连击 <strong className="text-primary">{sStats.streak}</strong></span>
                <span>正确率 <strong>{sStats.total ? Math.round((sStats.ok / sStats.total) * 100) : 100}%</strong></span>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col items-center gap-6 py-10">
              {sCur && (
                <>
                  <motion.div
                    key={sCur.ch}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 26 }}
                    className="inline-grid size-28 place-items-center rounded-3xl border border-primary/20 bg-primary/10 font-sans text-6xl font-extrabold text-foreground"
                  >
                    {sCur.ch}
                  </motion.div>

                  <div className="flex items-center gap-2.5">
                    {Array.from({ length: sCur.full.length }).map((_, i) => {
                      const ch = sBuf[i] ?? "";
                      const active = !sFlash && i === sBuf.length;
                      return (
                        <div
                          key={i}
                          className={cn(
                            "inline-grid size-13 place-items-center rounded-xl border-2 font-mono text-2xl font-extrabold uppercase transition-colors",
                            sFlash === "ok" && "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                            sFlash === "err" && "border-destructive bg-destructive/15 text-destructive",
                            !sFlash && active && "border-primary bg-primary/10",
                            !sFlash && !active && "border-border bg-muted/40",
                          )}
                        >
                          {ch}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex min-h-8 flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                    {sPeek || sFlash === "err" ? (
                      <>
                        {sCur.roots.map((r, i) => (
                          <span key={`${r.rIdx}-${i}`} className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-foreground">
                            <RootGlyph rIdx={r.rIdx} size={17} />
                            <code className="font-mono text-primary">{r.d}·{r.x1}</code>
                          </span>
                        ))}
                        <Badge className="font-mono">全码 {sCur.full}</Badge>
                        {sCur.shortCode && <Badge variant="secondary" className="font-mono text-primary">{lvName(sCur.shortLv)} {sCur.shortCode}</Badge>}
                        <Link
                          href={`/search/?q=${encodeURIComponent(sCur.ch)}&scheme=${scheme}`}
                          className="font-semibold text-primary hover:underline"
                        >
                          详解 →
                        </Link>
                      </>
                    ) : (
                      <span>{sCur.ruleTag} · 按 <kbd className="rounded border px-1 font-mono">Tab</kbd> 查看拆根</span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSPeek((p) => !p)}>
                      <Eye data-icon="inline-start" />
                      查看拆根 (Tab)
                    </Button>
                    <Button variant="ghost" size="sm" onClick={nextSplit}>
                      <SkipForward data-icon="inline-start" />
                      跳过
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground">
                    <span>接下来：</span>
                    {sQueue.slice(0, 7).map((c, i) => (
                      <span key={`${c}-${i}`} className="inline-grid size-8 place-items-center rounded-lg border bg-muted/40 font-sans font-bold text-foreground">
                        {c}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Optional Visual Keyboard Reference */}
        {showVkb && idx && (
          <Card className="hidden border-border/75 bg-card/85 md:block">
            <CardContent className="flex flex-col gap-1.5 p-3.5">
              {QWERTY.map((row, ri) => (
                <div
                  key={row}
                  className={cn(
                    "grid gap-1.5",
                    ri === 0 && "grid-cols-10",
                    ri === 1 && "grid-cols-9 px-5",
                    ri === 2 && "grid-cols-7 px-14",
                  )}
                >
                  {[...row].map((k) => {
                    const isLeft = LEFT_KEYS.has(k);
                    const j1 = idx.jian1ByKey.get(k) ?? "";
                    const topRoots = (idx.keyRoots.get(k) ?? []).slice().sort((a, b) => b.uses - a.uses).slice(0, 4);
                    const isTarget = k === hintKey;
                    const isPressed = k === pressedKey;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => (mode === "base" ? inputBaseLetter(k) : inputSplitLetter(k))}
                        className={cn(
                          "flex flex-col gap-0.5 rounded-lg border p-1.5 text-left transition-all",
                          isLeft ? "border-t-2 border-t-sky-500/60" : "border-t-2 border-t-teal-500/60",
                          isTarget && "border-primary bg-primary/18 ring-2 ring-primary/50",
                          isPressed && "scale-95 bg-primary/25",
                          !isTarget && !isPressed && "bg-background/85 hover:border-primary/50",
                        )}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono font-extrabold uppercase text-foreground">{k}</span>
                          <span className="font-bold text-primary">{j1}</span>
                        </div>
                        <div className="flex flex-wrap gap-0.5 text-muted-foreground">
                          {topRoots.map((r) => <RootGlyph key={r.rIdx} rIdx={r.rIdx} size={11} />)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Help Modal */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>字根与必拆字练习说明</DialogTitle>
            <DialogDescription>先切至英文输入状态，直接敲击键盘即可无延迟特训</DialogDescription>
          </DialogHeader>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li><strong className="text-foreground">基础字根</strong>：支持「只练大码」或「大码 + 音托小码」，按错或按 <code>Space</code> 看提示后会在 3 题后自动复现强化。</li>
            <li><strong className="text-foreground">必拆字特训</strong>：支持全根覆盖、Top 500、三根及以上多根字与核心繁体；按 <code>Tab</code> 查看拆根与全码公式，开启「允许简码」时输入简码 + <code>Space</code> 即可过关。</li>
            <li>可随时点击右上角「键盘参考」展开 26 键位速查，提示状态下自动高亮目标键位。</li>
            <li>日常实战打字请直接前往首页安装 Rime 方案包，获得完整词库与原生低延迟体验。</li>
          </ol>
        </DialogContent>
      </Dialog>
    </main>
  );
}
