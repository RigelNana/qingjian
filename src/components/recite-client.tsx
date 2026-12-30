"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  EyeOff,
  Flame,
  HelpCircle,
  Keyboard,
  Layers,
  RotateCcw,
  Settings2,
  SkipForward,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  decodeSplitSeq,
  LEFT_KEYS,
  lvName,
  qingjian,
  QWERTY,
  STROKE_LABELS,
  type CharLookupResult,
  type RootInfo,
  type SchemeId,
} from "@/lib/qingjian-engine";
import {
  buildReciteQueue,
  computeKeyMastery,
  computeOverallMastery,
  emptyStore,
  filterRootsByScope,
  gradeRootAnswer,
  LEVEL_LABELS,
  loadReciteStore,
  playReciteSound,
  ROW_KEYS,
  saveReciteStore,
  type GradeOutcome,
  type ReciteScope,
  type ReciteStore,
} from "@/lib/recite-srs";
import { cn } from "@/lib/utils";

type ReciteTab = "recite" | "cards" | "split";

interface LastEcho {
  root: RootInfo;
  elapsedMs: number;
  speedTag: GradeOutcome["speedTag"];
  prevLevel: number;
  nextLevel: number;
  siblings: RootInfo[];
  examples: string[];
}

interface SessionItemResult {
  root: RootInfo;
  ok: boolean;
  elapsedMs: number;
  prevLevel: number;
  nextLevel: number;
}

const TABS: { id: ReciteTab; label: string }[] = [
  { id: "recite", label: "字根背诵" },
  { id: "cards", label: "键位速览" },
  { id: "split", label: "必拆字实战" },
];

const SCOPE_PRESETS: { id: ReciteScope; label: string; hemingOnly?: boolean }[] = [
  { id: "srs", label: "智能 SRS" },
  { id: "core", label: "核心 180 根" },
  { id: "home", label: "中排 ASDFGHJKL" },
  { id: "top", label: "上排 QWERTYUIOP" },
  { id: "bottom", label: "下排 ZXCVBNM" },
  { id: "left", label: "左手区" },
  { id: "right", label: "右手区" },
  { id: "weak", label: "错根强化" },
  { id: "trad", label: "和鸣繁旁", hemingOnly: true },
  { id: "all", label: "全部 613 根" },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function PhoneticNote({ desc, x1 }: { desc: string; x1: string }) {
  const clean = (desc || "").replace(/^随[^:]+:/, "").trim();
  if (!clean) return <span className="text-muted-foreground">小码 {x1}</span>;
  if (clean[0]?.toLowerCase() === x1.toLowerCase()) {
    return (
      <span>
        <span className="font-extrabold text-primary underline decoration-primary/40 underline-offset-2">{clean[0]}</span>
        {clean.slice(1)}
      </span>
    );
  }
  return <span>{clean}</span>;
}

function levelBadgeClass(lv: number): string {
  if (lv <= 0) return "bg-muted text-muted-foreground border-border";
  if (lv === 1) return "bg-rose-500/12 text-rose-600 border-rose-500/30 dark:text-rose-400";
  if (lv === 2) return "bg-amber-500/12 text-amber-700 border-amber-500/30 dark:text-amber-400";
  if (lv === 3) return "bg-sky-500/12 text-sky-700 border-sky-500/30 dark:text-sky-400";
  if (lv === 4) return "bg-teal-500/12 text-teal-700 border-teal-500/30 dark:text-teal-400";
  return "bg-emerald-500/15 text-emerald-700 border-emerald-500/35 dark:text-emerald-400";
}

function speedLabel(tag: GradeOutcome["speedTag"]): { text: string; cls: string } {
  switch (tag) {
    case "reflex":
      return { text: "秒杀 · 反射", cls: "text-emerald-600 dark:text-emerald-400" };
    case "fast":
      return { text: "流畅", cls: "text-teal-600 dark:text-teal-400" };
    case "steady":
      return { text: "稳健", cls: "text-sky-600 dark:text-sky-400" };
    case "slow":
      return { text: "偏慢 · 待巩固", cls: "text-amber-600 dark:text-amber-400" };
    case "miss":
      return { text: "已入错根本", cls: "text-destructive" };
  }
}

export function ReciteClient({ defaultTab = "recite" }: { defaultTab?: ReciteTab }) {
  const { ready, error } = useQingjian();
  const params = useSearchParams();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [tab, setTab] = React.useState<ReciteTab>(defaultTab);
  const [scheme, setScheme] = React.useState<SchemeId>("mingyu");
  const [store, setStore] = React.useState<ReciteStore>(() => emptyStore("mingyu"));
  const [soundOn, setSoundOn] = React.useState(true);
  const [showHeatmap, setShowHeatmap] = React.useState(true);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [manageOpen, setManageOpen] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);

  // Recite scope & settings
  const [scope, setScope] = React.useState<ReciteScope>("srs");
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string>>(() => new Set());
  const [codeLen, setCodeLen] = React.useState<1 | 2>(1);
  const [batchSize, setBatchSize] = React.useState<number>(20);
  const [groupHintAlways, setGroupHintAlways] = React.useState(false);

  // Recite active session
  const [queue, setQueue] = React.useState<RootInfo[]>([]);
  const [curIdx, setCurIdx] = React.useState(0);
  const [roundTotal, setRoundTotal] = React.useState(0);
  const [buf, setBuf] = React.useState("");
  const [peek, setPeek] = React.useState(false);
  const [flash, setFlash] = React.useState<"" | "ok" | "err">("");
  const [pressedKey, setPressedKey] = React.useState("");
  const [streak, setStreak] = React.useState(0);
  const [lastEcho, setLastEcho] = React.useState<LastEcho | null>(null);
  const [sessionDone, setSessionDone] = React.useState(false);
  const [sessionResults, setSessionResults] = React.useState<SessionItemResult[]>([]);
  const [roundTick, setRoundTick] = React.useState(0);
  const cardStartRef = React.useRef<number>(Date.now());
  const lockedRef = React.useRef<boolean>(false);

  // Cards (键位速览) self-check masks
  const [hideKeyMask, setHideKeyMask] = React.useState(false);
  const [hideSmallMask, setHideSmallMask] = React.useState(false);
  const [revealedCardIds, setRevealedCardIds] = React.useState<Set<number>>(() => new Set());

  // Split Char Drill (必拆字实战)
  const [sScope, setSScope] = React.useState<string>("cover");
  const [sAllowShort, setSAllowShort] = React.useState(true);
  const [sQueue, setSQueue] = React.useState<string[]>([]);
  const [sCur, setSCur] = React.useState<CharLookupResult | null>(null);
  const [sBuf, setSBuf] = React.useState("");
  const [sPeek, setSPeek] = React.useState(false);
  const [sFlash, setSFlash] = React.useState<"" | "ok" | "err">("");
  const [sStats, setSStats] = React.useState({ done: 0, streak: 0, ok: 0, total: 0 });

  // Sync URL query parameters
  React.useEffect(() => {
    const m = params.get("mode");
    if (m === "split") setTab("split");
    else if (m === "cards") setTab("cards");
    else if (m === "base" || m === "recite") setTab("recite");
    const sc = params.get("scheme");
    if (sc === "mingyu" || sc === "heming") setScheme(sc);
    const ks = params.get("keys");
    if (ks) {
      const parsed = new Set(ks.toLowerCase().replace(/[^a-z]/g, "").split(""));
      if (parsed.size > 0) {
        setSelectedKeys(parsed);
        setScope("keys");
      }
    }
  }, [params]);

  // Load localStorage store when scheme changes
  React.useEffect(() => {
    const loaded = loadReciteStore(scheme);
    setStore(loaded);
    if (scheme === "mingyu") setScope((s) => (s === "trad" ? "srs" : s));
  }, [scheme]);

  const idx = ready ? qingjian.getIndex(scheme) : null;

  const keyStats = React.useMemo(
    () => (idx ? computeKeyMastery(idx, store) : new Map()),
    [idx, store],
  );
  const overall = React.useMemo(
    () => (idx ? computeOverallMastery(idx, store) : { total: 613, learned: 0, mastered: 0, reflex: 0, weak: 0, due: 0, avgMs: 0, pct: 0 }),
    [idx, store],
  );

  // Active pool for current scope / selectedKeys
  const activePool = React.useMemo(() => {
    if (!idx) return [];
    return filterRootsByScope(idx, scope, selectedKeys, store);
  }, [idx, scope, selectedKeys, store]);

  const getSiblings = React.useCallback(
    (root: RootInfo): RootInfo[] => {
      if (!idx) return [];
      const ids = idx.groupsMap.get(root.grp) ?? [root.rIdx];
      return ids
        .map((id) => idx.rootInfo.get(id)!)
        .filter((x) => x && x.rIdx !== root.rIdx)
        .sort((a, b) => b.uses - a.uses);
    },
    [idx],
  );

  const getExamples = React.useCallback(
    (root: RootInfo, count = 4): string[] => {
      if (!idx) return [];
      const cis = idx.rootExamples.get(root.rIdx) ?? [];
      return cis.slice(0, count).map((ci) => qingjian.chars[ci]!).filter(Boolean);
    },
    [idx],
  );

  // Start a new recite session
  const startReciteSession = React.useCallback(
    (customPool?: RootInfo[], customStore?: ReciteStore) => {
      if (!idx) return;
      const st = customStore ?? store;
      const pool = customPool ?? filterRootsByScope(idx, scope, selectedKeys, st);
      const q = buildReciteQueue(pool, st, customPool ? 0 : batchSize);
      lockedRef.current = false;
      setQueue(q);
      setCurIdx(0);
      setRoundTotal(q.length);
      setBuf("");
      setPeek(false);
      setFlash("");
      setSessionDone(false);
      setSessionResults([]);
      setRoundTick((t) => t + 1);
      cardStartRef.current = Date.now();
    },
    [idx, store, scope, selectedKeys, batchSize],
  );

  // Re-initialize session when scheme / scope / selectedKeys / batchSize changes
  React.useEffect(() => {
    if (!ready || !idx) return;
    const loaded = loadReciteStore(scheme);
    const pool = filterRootsByScope(idx, scope, selectedKeys, loaded);
    const q = buildReciteQueue(pool, loaded, batchSize);
    lockedRef.current = false;
    setQueue(q);
    setCurIdx(0);
    setRoundTotal(q.length);
    setBuf("");
    setPeek(false);
    setFlash("");
    setSessionDone(false);
    setSessionResults([]);
    setRoundTick((t) => t + 1);
    cardStartRef.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, scheme, scope, selectedKeys, batchSize]);

  // Init Split Drill
  const initSplit = React.useCallback(
    (sc: SchemeId = scheme, sp: string = sScope, keysSet: Set<string> = selectedKeys) => {
      if (!ready) return;
      const curIdx = qingjian.getIndex(sc);
      const pool: string[] = [];
      if (sp === "selected_keys" && keysSet.size > 0) {
        const targetRoots = new Set<number>();
        for (const r of curIdx.rootInfo.values()) {
          if (keysSet.has(r.d)) targetRoots.add(r.rIdx);
        }
        const scored: [number, number][] = [];
        for (let ci = 0; ci < qingjian.chars.length; ci++) {
          if (!(qingjian.charMask[ci]! & 4)) continue;
          const seq = decodeSplitSeq(qingjian.sp612[ci]!);
          if (seq.length < 2) continue;
          let hits = 0;
          for (const r of seq) if (targetRoots.has(r)) hits++;
          if (hits > 0) {
            scored.push([ci, hits * 1_000_000 + qingjian.charFreq[ci]!]);
          }
        }
        scored.sort((a, b) => b[1] - a[1]);
        for (const [ci] of scored.slice(0, 260)) pool.push(qingjian.chars[ci]!);
      } else if (sp === "cover") {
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
      } else if (sp === "top500") {
        const arr: number[] = [];
        for (let i = 0; i < qingjian.chars.length; i++) if (qingjian.charMask[i]! & 1) arr.push(i);
        arr.sort((a, b) => qingjian.charFreq[b]! - qingjian.charFreq[a]!);
        for (const ci of arr.slice(0, 500)) pool.push(qingjian.chars[ci]!);
      } else if (sp === "multi") {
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
    [ready, scheme, sScope, selectedKeys],
  );

  React.useEffect(() => {
    if (!ready) return;
    initSplit(scheme, sScope, selectedKeys);
  }, [ready, scheme, sScope, selectedKeys, initSplit]);

  const curRoot = !sessionDone ? (queue[curIdx] ?? null) : null;

  const flashVkb = React.useCallback((k: string) => {
    setPressedKey(k);
    window.setTimeout(() => setPressedKey((cur) => (cur === k ? "" : cur)), 130);
  }, []);

  const advanceRecite = React.useCallback(
    (nextQueueLen: number) => {
      lockedRef.current = false;
      setCurIdx((ci) => {
        const next = ci + 1;
        if (next >= nextQueueLen) {
          setSessionDone(true);
          setStore((st) => {
            const updated = { ...st, totalSessions: st.totalSessions + 1 };
            saveReciteStore(updated);
            return updated;
          });
          if (soundOn) playReciteSound("done");
          return ci;
        }
        setBuf("");
        setPeek(false);
        setFlash("");
        setRoundTick((t) => t + 1);
        cardStartRef.current = Date.now();
        return next;
      });
    },
    [soundOn],
  );

  const reinsertMissed = React.useCallback((missed: RootInfo, curList: RootInfo[], atIdx: number): RootInfo[] => {
    const copy = curList.slice();
    // 3 题后和 8 题后各复现一次（避免紧邻重复）
    const p1 = Math.min(copy.length, atIdx + 4);
    if (!copy.slice(atIdx + 1, Math.min(copy.length, atIdx + 5)).some((x) => x.rIdx === missed.rIdx)) {
      copy.splice(p1, 0, missed);
    }
    const p2 = Math.min(copy.length, atIdx + 10);
    if (copy.length - atIdx > 6 && !copy.slice(atIdx + 6, Math.min(copy.length, atIdx + 12)).some((x) => x.rIdx === missed.rIdx)) {
      copy.splice(p2, 0, missed);
    }
    return copy;
  }, []);

  const inputReciteLetter = React.useCallback(
    (k: string) => {
      if (!curRoot || lockedRef.current) return;
      flashVkb(k);
      const target = codeLen === 1 ? curRoot.d : curRoot.d + curRoot.x1;
      const next = buf + k;
      if (target.startsWith(next)) {
        setBuf(next);
        if (next === target) {
          lockedRef.current = true;
          const elapsed = Date.now() - cardStartRef.current;
          const outcome = gradeRootAnswer(store, curRoot.rIdx, true, peek, elapsed, streak);
          setStore(outcome.nextStore);
          saveReciteStore(outcome.nextStore);
          const nextStreak = peek ? 0 : streak + 1;
          setStreak(nextStreak);
          setFlash("ok");
          if (soundOn) playReciteSound(outcome.speedTag === "reflex" ? "reflex" : "ok");
          setLastEcho({
            root: curRoot,
            elapsedMs: elapsed,
            speedTag: outcome.speedTag,
            prevLevel: outcome.prevLevel,
            nextLevel: outcome.nextLevel,
            siblings: getSiblings(curRoot),
            examples: getExamples(curRoot, 3),
          });
          setSessionResults((prev) => [
            ...prev,
            {
              root: curRoot,
              ok: !peek,
              elapsedMs: elapsed,
              prevLevel: outcome.prevLevel,
              nextLevel: outcome.nextLevel,
            },
          ]);
          const qLen = queue.length;
          window.setTimeout(() => advanceRecite(qLen), 150);
        }
      } else {
        lockedRef.current = true;
        const elapsed = Date.now() - cardStartRef.current;
        const outcome = gradeRootAnswer(store, curRoot.rIdx, false, true, elapsed, streak);
        setStore(outcome.nextStore);
        saveReciteStore(outcome.nextStore);
        setStreak(0);
        setBuf(next);
        setPeek(true);
        setFlash("err");
        if (soundOn) playReciteSound("err");
        setLastEcho({
          root: curRoot,
          elapsedMs: elapsed,
          speedTag: "miss",
          prevLevel: outcome.prevLevel,
          nextLevel: outcome.nextLevel,
          siblings: getSiblings(curRoot),
          examples: getExamples(curRoot, 3),
        });
        setQueue((prev) => reinsertMissed(curRoot, prev, curIdx));
        window.setTimeout(() => {
          setBuf("");
          setFlash("");
          lockedRef.current = false;
        }, 320);
      }
    },
    [curRoot, codeLen, buf, store, peek, streak, soundOn, queue.length, curIdx, flashVkb, getSiblings, getExamples, advanceRecite, reinsertMissed],
  );

  const triggerPeek = React.useCallback(() => {
    if (!curRoot || peek) return;
    setPeek(true);
    const elapsed = Date.now() - cardStartRef.current;
    const outcome = gradeRootAnswer(store, curRoot.rIdx, false, true, elapsed, streak);
    setStore(outcome.nextStore);
    saveReciteStore(outcome.nextStore);
    setStreak(0);
    setQueue((prev) => reinsertMissed(curRoot, prev, curIdx));
  }, [curRoot, peek, store, streak, reinsertMissed, curIdx]);

  const skipRecite = React.useCallback(() => {
    if (!curRoot || lockedRef.current) return;
    advanceRecite(queue.length);
  }, [curRoot, advanceRecite, queue.length]);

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

  const inputSplitLetter = React.useCallback(
    (k: string) => {
      if (!sCur) return;
      flashVkb(k);
      const next = sBuf + k;
      setSBuf(next);
      if (next === sCur.full) {
        setSStats((st) => ({ ...st, total: st.total + 1, done: st.done + 1, ok: st.ok + 1, streak: st.streak + 1 }));
        setSFlash("ok");
        if (soundOn) playReciteSound("ok");
        window.setTimeout(nextSplit, 160);
      } else if (next.length >= sCur.full.length) {
        setSStats((st) => ({ ...st, total: st.total + 1, streak: 0 }));
        setSFlash("err");
        if (soundOn) playReciteSound("err");
        setSQueue((q) => {
          if (q.slice(0, 5).includes(sCur.ch)) return q;
          const copy = q.slice();
          copy.splice(Math.min(3, copy.length), 0, sCur.ch);
          return copy;
        });
        window.setTimeout(() => { setSBuf(""); setSFlash(""); }, 340);
      }
    },
    [sCur, sBuf, flashVkb, nextSplit, soundOn],
  );

  // Target key pulse highlight on heatmap when peeking or erred
  const hintKey = React.useMemo(() => {
    if (tab === "recite" && curRoot && (peek || flash === "err")) {
      const target = codeLen === 1 ? curRoot.d : curRoot.d + curRoot.x1;
      return target[buf.length] ?? target[0] ?? "";
    }
    if (tab === "split" && sCur && (sPeek || sFlash === "err")) {
      return sCur.full[sBuf.length] ?? sCur.full[0] ?? "";
    }
    return "";
  }, [tab, curRoot, peek, flash, codeLen, buf, sCur, sPeek, sFlash, sBuf]);

  // Global keyboard handler
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!ready || helpOpen || manageOpen) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const el = document.activeElement;
      if (el?.tagName === "INPUT" || el?.tagName === "SELECT" || el?.tagName === "TEXTAREA") return;

      if (e.key === "/") {
        e.preventDefault();
        setShowHeatmap((v) => !v);
        return;
      }

      if (tab === "recite") {
        if (sessionDone) {
          if (e.key === "Enter") {
            e.preventDefault();
            startReciteSession();
          }
          return;
        }
        if (!curRoot) return;
        if (e.key === " ") {
          e.preventDefault();
          triggerPeek();
          return;
        }
        if (e.key === "Tab") {
          e.preventDefault();
          setTab("cards");
          return;
        }
        if (e.key === "ArrowRight") {
          e.preventDefault();
          skipRecite();
          return;
        }
        if (e.key === "Backspace") {
          e.preventDefault();
          setBuf((b) => b.slice(0, -1));
          return;
        }
        if (/^[a-zA-Z]$/.test(e.key)) {
          e.preventDefault();
          inputReciteLetter(e.key.toLowerCase());
        }
        return;
      }

      if (tab === "cards") {
        if (e.key === "Tab") {
          e.preventDefault();
          setTab("recite");
        }
        return;
      }

      // Split mode
      if (!sCur) return;
      if (e.key === "Tab") {
        e.preventDefault();
        setSPeek((p) => !p);
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        setSBuf((b) => b.slice(0, -1));
        return;
      }
      if (e.key === " ") {
        e.preventDefault();
        if (!sBuf) { setSPeek(true); return; }
        const okShort = sAllowShort && sCur.shortCode && sBuf === sCur.shortCode;
        setSStats((st) => ({ ...st, total: st.total + 1 }));
        if (sBuf === sCur.full || okShort) {
          setSStats((st) => ({ ...st, done: st.done + 1, ok: st.ok + 1, streak: st.streak + 1 }));
          setSFlash("ok");
          if (soundOn) playReciteSound("ok");
          window.setTimeout(nextSplit, 160);
        } else {
          setSStats((st) => ({ ...st, streak: 0 }));
          setSFlash("err");
          if (soundOn) playReciteSound("err");
          window.setTimeout(() => { setSBuf(""); setSFlash(""); }, 340);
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
  }, [
    ready, helpOpen, manageOpen, tab, sessionDone, curRoot, sCur, sBuf, sAllowShort, soundOn,
    startReciteSession, triggerPeek, skipRecite, inputReciteLetter, nextSplit, inputSplitLetter,
  ]);

  // Toggle a key on the 26-key mastery heatmap
  const toggleKeySelection = (k: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      if (next.size === 0) {
        setScope("srs");
        if (sScope === "selected_keys") setSScope("cover");
      } else {
        setScope("keys");
        if (tab === "split") setSScope("selected_keys");
      }
      return next;
    });
  };

  const selectPreset = (p: ReciteScope) => {
    setScope(p);
    if (p === "home") setSelectedKeys(new Set(ROW_KEYS.home));
    else if (p === "top") setSelectedKeys(new Set(ROW_KEYS.top));
    else if (p === "bottom") setSelectedKeys(new Set(ROW_KEYS.bottom));
    else if (p === "left") setSelectedKeys(new Set(LEFT_KEYS));
    else if (p === "right") setSelectedKeys(new Set("yuiophjklnm".split("")));
    else {
      setSelectedKeys(new Set());
      if (sScope === "selected_keys") setSScope("cover");
    }
  };

  // Grouped cards for 键位速览 mode
  const groupedCards = React.useMemo(() => {
    if (!idx) return [];
    const seen = new Set<string | number>();
    const poolSet = new Set(activePool.map((r) => r.rIdx));
    const groups: { key: string; main: RootInfo; members: RootInfo[]; examples: string[] }[] = [];
    for (const r of activePool) {
      if (seen.has(r.grp)) continue;
      seen.add(r.grp);
      const members = (idx.groupsMap.get(r.grp) ?? [r.rIdx])
        .map((id) => idx.rootInfo.get(id)!)
        .filter((x) => x && (poolSet.has(x.rIdx) || x.d === r.d))
        .sort((a, b) => (a.root[4]?.startsWith("随") ? 1 : 0) - (b.root[4]?.startsWith("随") ? 1 : 0) || b.uses - a.uses);
      const main = members[0]!;
      groups.push({
        key: main.d,
        main,
        members,
        examples: getExamples(main, 3),
      });
    }
    groups.sort((a, b) => a.key.localeCompare(b.key) || b.main.uses - a.main.uses);
    return groups;
  }, [idx, activePool, getExamples]);

  // Export / Import / Reset progress
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qingjian-recite-${scheme}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("已导出当前方案背诵进度");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ReciteStore;
        if (parsed.version !== 1 || !parsed.records) throw new Error("格式不正确");
        const next: ReciteStore = { ...parsed, scheme, updatedAt: Date.now() };
        setStore(next);
        saveReciteStore(next);
        startReciteSession(undefined, next);
        toast.success(`已导入 ${Object.keys(next.records).length} 条字根记忆进度`);
        setManageOpen(false);
      } catch {
        toast.error("导入失败：请选择有效的青简背诵进度 JSON 文件");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleReset = () => {
    const fresh = emptyStore(scheme);
    setStore(fresh);
    saveReciteStore(fresh);
    setConfirmReset(false);
    setManageOpen(false);
    setLastEcho(null);
    setStreak(0);
    startReciteSession(undefined, fresh);
    toast.success(`已清空「${scheme === "mingyu" ? "鸣玉简" : "和鸣繁"}」背诵进度`);
  };

  // Session summary stats
  const sessionSummary = React.useMemo(() => {
    if (!sessionResults.length) {
      return { total: 0, okCnt: 0, acc: 100, avgMs: 0, upgraded: 0, missedRoots: [] as RootInfo[] };
    }
    const okCnt = sessionResults.filter((r) => r.ok).length;
    const avgMs = Math.round(sessionResults.reduce((s, r) => s + r.elapsedMs, 0) / sessionResults.length);
    const upgraded = sessionResults.filter((r) => r.nextLevel > r.prevLevel).length;
    const missMap = new Map<number, RootInfo>();
    for (const r of sessionResults) {
      if (!r.ok || r.elapsedMs > 2200) missMap.set(r.root.rIdx, r.root);
    }
    return {
      total: sessionResults.length,
      okCnt,
      acc: Math.round((okCnt / sessionResults.length) * 100),
      avgMs,
      upgraded,
      missedRoots: [...missMap.values()],
    };
  }, [sessionResults]);

  const scopeLabel = React.useMemo(() => {
    if (scope === "keys" && selectedKeys.size > 0) {
      return `自选键位 (${[...selectedKeys].sort().join("").toUpperCase()})`;
    }
    return SCOPE_PRESETS.find((p) => p.id === scope)?.label ?? "智能 SRS";
  }, [scope, selectedKeys]);

  const curRecord = curRoot ? store.records[curRoot.rIdx] : undefined;
  const curSiblings = React.useMemo(() => (curRoot ? getSiblings(curRoot) : []), [curRoot, getSiblings]);
  const curExamples = React.useMemo(() => (curRoot ? getExamples(curRoot, 4) : []), [curRoot, getExamples]);

  return (
    <main className="relative min-h-[calc(100svh-12rem)] pt-24 pb-20">
      <div className="qj-hero-ambient pointer-events-none fixed inset-0 -z-10 opacity-50" />

      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 sm:px-6">
        <h1 className="sr-only">青简字根背诵器与必拆字实战台</h1>

        {/* Top Bar: Mode Pills + Scheme + Controls */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-border/80 bg-card/85 p-1 backdrop-blur-md">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "relative rounded-full px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm",
                    active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="recite-mode-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-primary"
                    />
                  )}
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup
              type="single"
              value={scheme}
              onValueChange={(v) => {
                if (v === "mingyu" || v === "heming") setScheme(v);
              }}
              variant="outline"
            >
              <ToggleGroupItem value="mingyu" className="px-3 text-xs font-bold">
                鸣玉简
              </ToggleGroupItem>
              <ToggleGroupItem value="heming" className="px-3 text-xs font-bold">
                和鸣繁
              </ToggleGroupItem>
            </ToggleGroup>

            <Button
              variant={soundOn ? "secondary" : "outline"}
              size="icon"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? "关闭提示音效" : "开启提示音效"}
              title={soundOn ? "音效已开" : "音效已关"}
            >
              {soundOn ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setManageOpen(true)}
              aria-label="进度管理与备份"
              title="进度导入/导出与重置"
            >
              <Settings2 className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setHelpOpen(true)}
              aria-label="使用说明与快捷键"
              title="快捷键与背诵策略"
            >
              <HelpCircle className="size-4" />
            </Button>
          </div>
        </header>

        {error ? (
          <Card className="border-destructive/40 bg-destructive/10 p-6 text-center text-sm text-destructive">
            {error}
          </Card>
        ) : !ready || !idx ? (
          <Skeleton className="h-[460px] w-full rounded-2xl" />
        ) : (
          <>
            {/* Compact Mastery Overview + 26-Key Interactive Heatmap */}
            <Card className="border-border/80 bg-card/88 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">总掌握</span>
                    <strong className="font-mono text-sm text-primary">
                      {overall.mastered} / {overall.total}
                    </strong>
                    <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-muted sm:block">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${overall.pct}%` }}
                      />
                    </div>
                    <span className="font-mono text-muted-foreground">{overall.pct}%</span>
                  </div>
                  <span className="text-muted-foreground">
                    待复习 <strong className={cn("font-mono", overall.due > 0 && "text-amber-600 dark:text-amber-400")}>{overall.due}</strong>
                  </span>
                  <span className="text-muted-foreground">
                    错根本 <strong className={cn("font-mono", overall.weak > 0 && "text-destructive")}>{overall.weak}</strong>
                  </span>
                  <span className="hidden text-muted-foreground sm:inline">
                    均速 <strong className="font-mono text-foreground">{overall.avgMs ? `${overall.avgMs}ms` : "—"}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {selectedKeys.size > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                      onClick={() => selectPreset("srs")}
                    >
                      <RotateCcw className="size-3" />
                      <span>清空选键</span>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-2 text-xs text-muted-foreground"
                    onClick={() => setShowHeatmap((v) => !v)}
                  >
                    <Keyboard className="size-3.5" />
                    <span>{showHeatmap ? "收起键位地图" : "展开键位地图"}</span>
                    {showHeatmap ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                  </Button>
                </div>
              </div>

              {showHeatmap && (
                <div className="border-t border-border/60 px-4 pt-3 pb-3.5">
                  {/* Scope Preset Strip */}
                  <div className="mb-3 flex flex-wrap items-center gap-1.5">
                    {SCOPE_PRESETS.filter((p) => !p.hemingOnly || scheme === "heming").map((p) => {
                      const active = scope === p.id;
                      const isWeakEmpty = p.id === "weak" && overall.weak === 0;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => selectPreset(p.id)}
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors",
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border/80 bg-background/70 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                            isWeakEmpty && !active && "opacity-60",
                          )}
                        >
                          {p.label}
                          {p.id === "weak" && overall.weak > 0 && (
                            <span className="ml-1 font-mono text-[10px]">({overall.weak})</span>
                          )}
                          {p.id === "srs" && overall.due > 0 && (
                            <span className="ml-1 font-mono text-[10px]">({overall.due})</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* 26-Key Mastery Heatmap */}
                  <div className="hidden flex-col gap-1.5 md:flex">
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
                          const st = keyStats.get(k);
                          const isLeft = LEFT_KEYS.has(k);
                          const isSelected = selectedKeys.has(k);
                          const isTarget = k === hintKey;
                          const isPressed = k === pressedKey;
                          const j1 = idx.jian1ByKey.get(k) ?? "";
                          const topRoots = (idx.keyRoots.get(k) ?? [])
                            .slice()
                            .sort((a, b) => b.uses - a.uses)
                            .slice(0, 3);
                          const pct = st?.pct ?? 0;

                          return (
                            <button
                              key={k}
                              type="button"
                              onClick={() => toggleKeySelection(k)}
                              title={`${k.toUpperCase()} 键：已掌握 ${st?.mastered ?? 0}/${st?.total ?? 0} 根 (${pct}%) · 点击选中/取消专攻`}
                              className={cn(
                                "group relative flex flex-col gap-0.5 overflow-hidden rounded-lg border p-1.5 text-left transition-all",
                                isLeft ? "border-t-2 border-t-sky-500/60" : "border-t-2 border-t-teal-500/60",
                                isTarget && "border-primary bg-primary/20 ring-2 ring-primary/60",
                                !isTarget && isSelected && "border-primary/80 bg-primary/12 shadow-xs",
                                !isTarget && !isSelected && pct >= 75 && "border-emerald-500/35 bg-emerald-500/8",
                                !isTarget && !isSelected && pct > 0 && pct < 75 && "border-amber-500/30 bg-amber-500/6",
                                !isTarget && !isSelected && pct === 0 && "bg-background/85 hover:border-primary/45",
                                isPressed && "scale-95",
                              )}
                            >
                              <div className="flex items-center justify-between text-[11px] leading-none">
                                <span className="font-mono font-extrabold uppercase text-foreground">{k}</span>
                                <span className="flex items-center gap-0.5">
                                  {(st?.weak ?? 0) > 0 && (
                                    <span className="size-1.5 rounded-full bg-destructive" title={`错根 ${st?.weak}`} />
                                  )}
                                  <span className="font-bold text-primary">{j1}</span>
                                </span>
                              </div>
                              <div className="flex items-center gap-0.5 text-muted-foreground">
                                {topRoots.map((r) => (
                                  <RootGlyph key={r.rIdx} rIdx={r.rIdx} size={11} />
                                ))}
                              </div>
                              <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-muted/80">
                                <div
                                  className={cn(
                                    "h-full transition-all duration-300",
                                    pct >= 75 ? "bg-emerald-500" : pct > 0 ? "bg-amber-500" : "bg-transparent",
                                  )}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 hidden text-[11px] text-muted-foreground md:block">
                    点击任意键位即可单选/多选定向突击（如只选 <code className="font-mono">A S D F</code>）；按 <kbd className="rounded border px-1 font-mono">/</kbd> 快速收起/展开地图。
                  </p>
                </div>
              )}
            </Card>

            {/* ==================== TAB 1: SRS RECITE STAGE ==================== */}
            {tab === "recite" && (
              <Card className="overflow-hidden border-border/80 bg-card/92 shadow-lg">
                {/* Round progress hairline */}
                <div className="h-1 w-full bg-muted">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{
                      width: `${roundTotal ? Math.min(100, Math.round(((sessionDone ? roundTotal : curIdx) / roundTotal) * 100)) : 0}%`,
                    }}
                  />
                </div>

                <CardHeader className="flex min-h-[58px] flex-row flex-wrap items-center justify-between gap-2.5 border-b py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="max-w-[230px] shrink-0 gap-1 truncate font-semibold">
                      <Layers className="size-3 shrink-0 text-primary" />
                      <span className="truncate">{scopeLabel}</span>
                      <span className="shrink-0 font-mono text-muted-foreground">· {activePool.length} 根</span>
                    </Badge>

                    <ToggleGroup
                      type="single"
                      value={String(codeLen)}
                      onValueChange={(v) => {
                        if (v === "1" || v === "2") {
                          setCodeLen(Number(v) as 1 | 2);
                          setBuf("");
                        }
                      }}
                      variant="outline"
                    >
                      <ToggleGroupItem value="1" className="h-7 px-2.5 text-xs">
                        背大码
                      </ToggleGroupItem>
                      <ToggleGroupItem value="2" className="h-7 px-2.5 text-xs">
                        大码 + 音托小码
                      </ToggleGroupItem>
                    </ToggleGroup>

                    <Select
                      value={String(batchSize)}
                      onValueChange={(v) => setBatchSize(Number(v))}
                    >
                      <SelectTrigger className="h-7 w-28 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="15">每轮 15 根</SelectItem>
                          <SelectItem value="20">每轮 20 根</SelectItem>
                          <SelectItem value="35">每轮 35 根</SelectItem>
                          <SelectItem value="0">全量刷完</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>

                    <label className="hidden cursor-pointer items-center gap-1.5 pl-1 text-xs text-muted-foreground sm:flex">
                      <Switch checked={groupHintAlways} onCheckedChange={setGroupHintAlways} />
                      <span>显示同源兄弟</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-muted-foreground">
                      进度 <strong className="text-foreground">{Math.min(curIdx + (sessionDone ? 1 : 0), queue.length)}/{queue.length}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Flame className={cn("size-3.5", streak >= 5 ? "text-amber-500" : "text-muted-foreground/60")} />
                      连击 <strong className="text-primary">{streak}</strong>
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => startReciteSession()}
                      title="重新抽一轮"
                    >
                      <RotateCcw className="size-3.5" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="flex min-h-[420px] flex-col items-center justify-between gap-5 px-6 py-7">
                  {activePool.length === 0 ? (
                    <div className="my-auto flex flex-col items-center gap-3 text-center">
                      <CheckCircle2 className="size-12 text-emerald-500" />
                      <h2 className="text-lg font-bold">当前范围没有待强化错根</h2>
                      <p className="max-w-md text-sm text-muted-foreground">
                        你的错根强化本目前是空的！可以切换回「智能 SRS」继续背新字根，或点击上方键位地图选择想特训的按键。
                      </p>
                      <Button onClick={() => selectPreset("srs")}>回到智能 SRS</Button>
                    </div>
                  ) : sessionDone ? (
                    /* ---------- Session Summary Screen ---------- */
                    <div className="my-auto flex w-full max-w-2xl flex-col items-center gap-5">
                      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                        <Sparkles className="size-6" />
                        <h2 className="text-xl font-extrabold">本轮背诵完成</h2>
                      </div>

                      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-xl border bg-muted/35 p-3 text-center">
                          <div className="text-xs text-muted-foreground">完成题次</div>
                          <div className="mt-1 font-mono text-2xl font-extrabold text-foreground">{sessionSummary.total}</div>
                        </div>
                        <div className="rounded-xl border bg-muted/35 p-3 text-center">
                          <div className="text-xs text-muted-foreground">一次通过率</div>
                          <div className="mt-1 font-mono text-2xl font-extrabold text-primary">{sessionSummary.acc}%</div>
                        </div>
                        <div className="rounded-xl border bg-muted/35 p-3 text-center">
                          <div className="text-xs text-muted-foreground">平均反应</div>
                          <div className="mt-1 font-mono text-2xl font-extrabold text-foreground">{sessionSummary.avgMs}ms</div>
                        </div>
                        <div className="rounded-xl border bg-muted/35 p-3 text-center">
                          <div className="text-xs text-muted-foreground">记忆升级</div>
                          <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                            +{sessionSummary.upgraded}
                          </div>
                        </div>
                      </div>

                      {sessionSummary.missedRoots.length > 0 && (
                        <div className="w-full rounded-xl border border-amber-500/30 bg-amber-500/6 p-3.5">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                            <AlertTriangle className="size-3.5" />
                            <span>本轮错根 / 反应偏慢（{sessionSummary.missedRoots.length} 个，建议立刻二刷）</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {sessionSummary.missedRoots.map((r) => (
                              <span
                                key={r.rIdx}
                                className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1 text-xs"
                              >
                                <RootGlyph rIdx={r.rIdx} size={18} />
                                <code className="font-mono font-bold text-primary uppercase">{r.d}</code>
                                <code className="font-mono text-muted-foreground">{r.x1}</code>
                                <span className="text-[11px] text-muted-foreground">
                                  {getExamples(r, 2).join("")}
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                        {sessionSummary.missedRoots.length > 0 && (
                          <Button onClick={() => startReciteSession(sessionSummary.missedRoots)}>
                            <Flame data-icon="inline-start" />
                            仅重刷本轮错根 ({sessionSummary.missedRoots.length})
                          </Button>
                        )}
                        <Button
                          variant={sessionSummary.missedRoots.length > 0 ? "secondary" : "default"}
                          onClick={() => startReciteSession()}
                        >
                          继续下一轮 (Enter)
                          <ArrowRight data-icon="inline-end" />
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            const keysFromRound = new Set(sessionResults.map((x) => x.root.d));
                            if (keysFromRound.size > 0) setSelectedKeys(keysFromRound);
                            setSScope("selected_keys");
                            setTab("split");
                          }}
                        >
                          用这些根做必拆字实战
                        </Button>
                      </div>
                    </div>
                  ) : (
                    curRoot && (
                      <>
                        {/* Card Status Badges */}
                        <div className="flex min-h-6 items-center gap-2">
                          <Badge variant="outline" className={cn("text-[11px] font-semibold", levelBadgeClass(curRecord?.level ?? 0))}>
                            {LEVEL_LABELS[curRecord?.level ?? 0]}
                          </Badge>
                          {curRoot.isTrad && (
                            <Badge variant="secondary" className="text-[11px]">
                              和鸣独立繁旁
                            </Badge>
                          )}
                          {curRecord && curRecord.avgMs > 0 && (
                            <span className="font-mono text-[11px] text-muted-foreground">
                              历史均速 {curRecord.avgMs}ms
                            </span>
                          )}
                        </div>

                        {/* Main Root Glyph + Optional Siblings */}
                        <div className="flex flex-col items-center gap-3">
                          <motion.div
                            key={`${curRoot.rIdx}-${roundTick}`}
                            initial={{ scale: 0.92, opacity: 0 }}
                            animate={
                              flash === "err"
                                ? { x: [-7, 7, -5, 5, 0], scale: 1, opacity: 1 }
                                : { x: 0, scale: 1, opacity: 1 }
                            }
                            transition={{ type: "spring", stiffness: 440, damping: 26 }}
                            className={cn(
                              "inline-grid size-32 place-items-center rounded-3xl border-2 text-foreground transition-colors",
                              flash === "ok" && "border-emerald-500 bg-emerald-500/12",
                              flash === "err" && "border-destructive bg-destructive/12",
                              !flash && "border-primary/25 bg-primary/8",
                            )}
                          >
                            <RootGlyph rIdx={curRoot.rIdx} size={74} />
                          </motion.div>

                          <div className="flex min-h-7 items-center gap-1.5 text-xs text-muted-foreground">
                            {(groupHintAlways || peek || flash === "err") && curSiblings.length > 0 ? (
                              <>
                                <span>同源组：</span>
                                {curSiblings.slice(0, 6).map((s) => (
                                  <span
                                    key={s.rIdx}
                                    className="inline-grid size-7 place-items-center rounded-md border bg-muted/50 text-foreground"
                                  >
                                    <RootGlyph rIdx={s.rIdx} size={16} />
                                  </span>
                                ))}
                              </>
                            ) : curSiblings.length > 0 ? (
                              <span className="text-[11px] opacity-65">本组共 {curSiblings.length + 1} 个同源形态</span>
                            ) : (
                              <span className="text-[11px] opacity-50">独立字根</span>
                            )}
                          </div>
                        </div>

                        {/* Code Input Slots */}
                        <div className="flex items-center gap-3">
                          {Array.from({ length: codeLen }).map((_, i) => {
                            const ch = buf[i] ?? "";
                            const active = !flash && i === buf.length;
                            return (
                              <div key={i} className="flex flex-col items-center gap-1">
                                <div
                                  className={cn(
                                    "inline-grid size-14 place-items-center rounded-xl border-2 font-mono text-2xl font-extrabold uppercase transition-colors",
                                    flash === "ok" && "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                                    flash === "err" && "border-destructive bg-destructive/15 text-destructive",
                                    !flash && active && "border-primary bg-primary/10",
                                    !flash && !active && "border-border bg-muted/40",
                                  )}
                                >
                                  {ch}
                                </div>
                                <span className="text-[10px] text-muted-foreground">
                                  {i === 0 ? "大码" : "音托小码"}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Fixed-height Memory Anchor / Hint Slot (zero layout jitter!) */}
                        <div className="flex min-h-[76px] w-full max-w-xl flex-col items-center justify-center gap-2 rounded-xl border border-border/60 bg-muted/25 px-4 py-2.5 text-center text-xs">
                          {peek || flash === "err" ? (
                            <>
                              <div className="flex flex-wrap items-center justify-center gap-2">
                                <Badge className="font-mono text-xs">大码 {curRoot.d.toUpperCase()}</Badge>
                                <Badge variant="secondary" className="font-mono text-xs text-primary">
                                  小码 {curRoot.x1}
                                </Badge>
                                <Badge variant="outline" className="font-mono text-[11px]">
                                  首 {STROKE_LABELS[curRoot.x2] || curRoot.x2} · 末 {STROKE_LABELS[curRoot.x3] || curRoot.x3}
                                </Badge>
                                <span className="text-foreground">
                                  <PhoneticNote desc={curRoot.root[4] || ""} x1={curRoot.x1} />
                                </span>
                              </div>
                              {curExamples.length > 0 && (
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                  <span>常见例字：</span>
                                  {curExamples.map((ch) => (
                                    <Link
                                      key={ch}
                                      href={`/search/?q=${encodeURIComponent(ch)}&scheme=${scheme}`}
                                      className="rounded border bg-background px-1.5 py-0.5 font-sans font-bold text-foreground hover:border-primary hover:text-primary"
                                    >
                                      {ch}
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </>
                          ) : (
                            <span className="text-muted-foreground">
                              英文状态下直接敲击键盘输入{codeLen === 1 ? "大码" : "大码 + 音托小码"} · 忘记按{" "}
                              <kbd className="rounded border bg-background px-1.5 py-0.5 font-mono text-foreground">Space</kbd>{" "}
                              看提示并记入错根本 · <kbd className="rounded border bg-background px-1.5 py-0.5 font-mono text-foreground">Tab</kbd> 切键位速览
                            </span>
                          )}
                        </div>

                        {/* Actions + Subtle Last-Root Passive Reinforcement Strip */}
                        <div className="flex w-full flex-col items-center gap-3">
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <Button variant="outline" size="sm" onClick={triggerPeek}>
                              <Eye data-icon="inline-start" />
                              看提示 (Space)
                            </Button>
                            <Button variant="ghost" size="sm" onClick={skipRecite}>
                              <SkipForward data-icon="inline-start" />
                              跳过 (→)
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setTab("cards")}>
                              <BookOpen data-icon="inline-start" />
                              先速览本批字根
                            </Button>
                          </div>

                          <div className="flex min-h-9 w-full flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                            {lastEcho ? (
                              <>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span>上一根：</span>
                                  <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-1.5 py-0.5 text-foreground">
                                    <RootGlyph rIdx={lastEcho.root.rIdx} size={15} />
                                    <code className="font-mono font-bold text-primary uppercase">{lastEcho.root.d}</code>
                                    <code className="font-mono text-muted-foreground">{lastEcho.root.x1}</code>
                                  </span>
                                  {lastEcho.siblings.length > 0 && (
                                    <span className="hidden items-center gap-1 sm:inline-flex">
                                      <span>同组</span>
                                      {lastEcho.siblings.slice(0, 4).map((s) => (
                                        <RootGlyph key={s.rIdx} rIdx={s.rIdx} size={13} className="text-foreground" />
                                      ))}
                                    </span>
                                  )}
                                  {lastEcho.examples.length > 0 && (
                                    <span className="hidden sm:inline">例：{lastEcho.examples.join(" ")}</span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 font-mono">
                                  <span>{lastEcho.elapsedMs}ms</span>
                                  <span className={cn("font-sans font-semibold", speedLabel(lastEcho.speedTag).cls)}>
                                    {speedLabel(lastEcho.speedTag).text}
                                  </span>
                                  {lastEcho.nextLevel > lastEcho.prevLevel && (
                                    <Badge variant="outline" className="h-5 px-1.5 text-[10px] text-emerald-600 dark:text-emerald-400">
                                      Lv{lastEcho.prevLevel}→{lastEcho.nextLevel}
                                    </Badge>
                                  )}
                                </div>
                              </>
                            ) : (
                              <>
                                <span>即将背诵：</span>
                                <div className="flex items-center gap-1.5">
                                  {queue.slice(curIdx + 1, curIdx + 8).map((x, i) => (
                                    <span
                                      key={`${x.rIdx}-${i}`}
                                      className="inline-grid size-7 place-items-center rounded-md border bg-muted/40 text-foreground"
                                    >
                                      <RootGlyph rIdx={x.rIdx} size={15} />
                                    </span>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </>
                    )
                  )}
                </CardContent>
              </Card>
            )}

            {/* ==================== TAB 2: GROUPED FLASHCARDS (先看再背) ==================== */}
            {tab === "cards" && (
              <Card className="border-border/80 bg-card/90 shadow-lg">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="font-semibold">
                      {scopeLabel} · {groupedCards.length} 组 ({activePool.length} 根)
                    </Badge>
                    <Button
                      variant={hideKeyMask ? "secondary" : "outline"}
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => {
                        setHideKeyMask((v) => !v);
                        setRevealedCardIds(new Set());
                      }}
                    >
                      {hideKeyMask ? <EyeOff data-icon="inline-start" /> : <Eye data-icon="inline-start" />}
                      {hideKeyMask ? "已遮住大码（点击卡片翻开）" : "遮住大码自测"}
                    </Button>
                    <Button
                      variant={hideSmallMask ? "secondary" : "outline"}
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => {
                        setHideSmallMask((v) => !v);
                        setRevealedCardIds(new Set());
                      }}
                    >
                      {hideSmallMask ? "已遮住音托小码" : "遮住小码自测"}
                    </Button>
                  </div>

                  <Button
                    size="sm"
                    onClick={() => {
                      startReciteSession();
                      setTab("recite");
                    }}
                  >
                    <Zap data-icon="inline-start" />
                    立刻开背当前 {activePool.length} 根
                  </Button>
                </CardHeader>

                <CardContent className="p-4 sm:p-5">
                  {groupedCards.length === 0 ? (
                    <div className="py-12 text-center text-sm text-muted-foreground">
                      当前范围内没有字根，请在上方键盘地图选择键位或切回「智能 SRS」。
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {groupedCards.map((g) => {
                        const rec = store.records[g.main.rIdx];
                        const lv = rec?.level ?? 0;
                        const revealed = revealedCardIds.has(g.main.rIdx);
                        const maskKey = hideKeyMask && !revealed;
                        const maskSmall = hideSmallMask && !revealed;

                        return (
                          <button
                            key={g.main.rIdx}
                            type="button"
                            onClick={() =>
                              setRevealedCardIds((prev) => {
                                const next = new Set(prev);
                                if (next.has(g.main.rIdx)) next.delete(g.main.rIdx);
                                else next.add(g.main.rIdx);
                                return next;
                              })
                            }
                            className="flex flex-col gap-2 rounded-xl border border-border/80 bg-background/85 p-3 text-left transition-all hover:border-primary/50 hover:shadow-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-grid size-10 place-items-center rounded-lg border border-primary/20 bg-primary/8 text-foreground">
                                  <RootGlyph rIdx={g.main.rIdx} size={24} />
                                </span>
                                {g.members.slice(1).map((m) => (
                                  <span
                                    key={m.rIdx}
                                    className="inline-grid size-8 place-items-center rounded-md border bg-muted/50 text-foreground"
                                  >
                                    <RootGlyph rIdx={m.rIdx} size={18} />
                                  </span>
                                ))}
                              </div>

                              <div className="flex shrink-0 items-center gap-1.5">
                                <span
                                  className={cn(
                                    "inline-grid size-7 place-items-center rounded-md font-mono text-sm font-extrabold uppercase",
                                    maskKey ? "bg-muted text-transparent select-none" : "bg-primary text-primary-foreground",
                                  )}
                                >
                                  {g.key}
                                </span>
                                <span
                                  className={cn(
                                    "inline-grid size-7 place-items-center rounded-md border font-mono text-xs font-bold",
                                    maskSmall ? "bg-muted text-transparent select-none" : "border-primary/30 bg-primary/10 text-primary",
                                  )}
                                >
                                  {g.main.x1}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="truncate text-muted-foreground">
                                {maskSmall ? "点击翻开音托" : <PhoneticNote desc={g.main.root[4] || ""} x1={g.main.x1} />}
                              </span>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {g.examples.length > 0 && (
                                  <span className="font-sans font-medium text-foreground/85">{g.examples.join("")}</span>
                                )}
                                <Badge variant="outline" className={cn("h-5 px-1.5 text-[10px]", levelBadgeClass(lv))}>
                                  {LEVEL_LABELS[lv]}
                                </Badge>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* ==================== TAB 3: MUST-SPLIT CHAR DRILL ==================== */}
            {tab === "split" && (
              <Card className="border-border/80 bg-card/90 shadow-lg">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b py-3.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <Select value={sScope} onValueChange={setSScope}>
                      <SelectTrigger className="h-8 w-48 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="selected_keys" disabled={selectedKeys.size === 0}>
                            按上方已选键位定向出字 {selectedKeys.size > 0 ? `(${[...selectedKeys].sort().join("").toUpperCase()})` : ""}
                          </SelectItem>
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

                <CardContent className="flex min-h-[410px] flex-col items-center justify-between gap-5 py-8">
                  {sCur ? (
                    <>
                      <motion.div
                        key={sCur.ch}
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={
                          sFlash === "err"
                            ? { x: [-7, 7, -5, 5, 0], scale: 1, opacity: 1 }
                            : { x: 0, scale: 1, opacity: 1 }
                        }
                        transition={{ type: "spring", stiffness: 420, damping: 26 }}
                        className="inline-grid size-30 place-items-center rounded-3xl border-2 border-primary/25 bg-primary/8 font-sans text-6xl font-extrabold text-foreground"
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

                      <div className="flex min-h-[56px] w-full max-w-xl flex-wrap items-center justify-center gap-2 rounded-xl border border-border/60 bg-muted/25 px-4 py-2 text-xs text-muted-foreground">
                        {sPeek || sFlash === "err" ? (
                          <>
                            {sCur.roots.map((r, i) => (
                              <span
                                key={`${r.rIdx}-${i}`}
                                className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-foreground"
                              >
                                <RootGlyph rIdx={r.rIdx} size={17} />
                                <code className="font-mono text-primary">{r.d}·{r.x1}</code>
                              </span>
                            ))}
                            <Badge className="font-mono">全码 {sCur.full}</Badge>
                            {sCur.shortCode && (
                              <Badge variant="secondary" className="font-mono text-primary">
                                {lvName(sCur.shortLv)} {sCur.shortCode}
                              </Badge>
                            )}
                            <Link
                              href={`/search/?q=${encodeURIComponent(sCur.ch)}&scheme=${scheme}`}
                              className="font-semibold text-primary hover:underline"
                            >
                              详解 →
                            </Link>
                          </>
                        ) : (
                          <span>
                            {sCur.ruleTag} · 按 <kbd className="rounded border bg-background px-1.5 py-0.5 font-mono text-foreground">Tab</kbd> 查看拆根
                          </span>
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

                      <div className="flex w-full items-center justify-center gap-2 border-t pt-3.5 text-xs text-muted-foreground">
                        <span>接下来：</span>
                        {sQueue.slice(0, 8).map((c, i) => (
                          <span
                            key={`${c}-${i}`}
                            className="inline-grid size-8 place-items-center rounded-lg border bg-muted/40 font-sans font-bold text-foreground"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="my-auto text-sm text-muted-foreground">请先选择拆字范围或点击上方键盘地图选键。</div>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>

      {/* Help Modal */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>青简字根背诵器 · 3 天速成策略与快捷键</DialogTitle>
            <DialogDescription>英文输入状态下全程免鼠标，配合艾宾浩斯间隔重复快速建立肌肉记忆</DialogDescription>
          </DialogHeader>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>
              <strong className="text-foreground">先看再背（1 组 3～4 个键）</strong>：在上方 26 键热力地图点选 3～4 个键（建议从中排主手区{" "}
              <code className="font-mono">A S D F</code> 起步），先切「键位速览」扫 20 秒同源组与例字，再一键开背。
            </li>
            <li>
              <strong className="text-foreground">先背大码，小码零死背</strong>：青简小码 100% 遵循读音首字母（音托），第一遍建议选「背大码」刷出肌肉反射（&lt;900ms 自动双级跳升），熟练后再切「大码 + 音托小码」。
            </li>
            <li>
              <strong className="text-foreground">自动错根复现与持久化</strong>：按错或按 <code className="font-mono">Space</code> 看提示的字根会在 3 题与 8 题后自动重出，同时记入本地浏览器存档的「错根强化本」。
            </li>
            <li>
              <strong className="text-foreground">快捷键</strong>：<code className="font-mono">a-z</code> 答题 ·{" "}
              <code className="font-mono">Space</code> 看提示 · <code className="font-mono">→</code> 跳过 ·{" "}
              <code className="font-mono">Tab</code> 切换速览/背诵 · <code className="font-mono">/</code> 折叠展开键位热力图。
            </li>
          </ol>
        </DialogContent>
      </Dialog>

      {/* Progress Manage Modal (Export / Import / Reset) */}
      <Dialog open={manageOpen} onOpenChange={(o) => { setManageOpen(o); if (!o) setConfirmReset(false); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>背诵进度管理（{scheme === "mingyu" ? "鸣玉简" : "和鸣繁"}）</DialogTitle>
            <DialogDescription>记忆曲线保存在本地浏览器中，鸣玉与和鸣各自独立存档</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border bg-muted/35 p-2.5">
              <div className="text-[11px] text-muted-foreground">累计复习</div>
              <div className="font-mono text-lg font-bold text-foreground">{store.totalReviews}</div>
            </div>
            <div className="rounded-lg border bg-muted/35 p-2.5">
              <div className="text-[11px] text-muted-foreground">完成轮次</div>
              <div className="font-mono text-lg font-bold text-foreground">{store.totalSessions}</div>
            </div>
            <div className="rounded-lg border bg-muted/35 p-2.5">
              <div className="text-[11px] text-muted-foreground">最高连击</div>
              <div className="font-mono text-lg font-bold text-primary">{store.bestStreak}</div>
            </div>
          </div>

          <Separator />

          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={handleExport}>
                <Download data-icon="inline-start" />
                导出 JSON 备份
              </Button>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Upload data-icon="inline-start" />
                导入备份
              </Button>
              <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
            </div>

            {!confirmReset ? (
              <Button
                variant="ghost"
                className="justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => setConfirmReset(true)}
              >
                <Trash2 data-icon="inline-start" />
                清空当前方案背诵进度
              </Button>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/8 p-2.5 text-xs">
                <span className="font-semibold text-destructive">确认清空全部 {overall.learned} 个已学记录？</span>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setConfirmReset(false)}>
                    取消
                  </Button>
                  <Button size="sm" variant="destructive" className="h-7 px-2.5" onClick={handleReset}>
                    确认清空
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
