"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Copy,
  Eye,
  HelpCircle,
  Keyboard,
  RotateCcw,
  Settings2,
  SkipForward,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useQingjian } from "@/components/providers";
import { RootGlyph } from "@/components/root-glyph";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  CN_PUNCT,
  LEFT_KEYS,
  lvName,
  PASSAGES,
  qingjian,
  QWERTY,
  STROKE_LABELS,
  type CandidateItem,
  type CharLookupResult,
  type CharsetMask,
  type RootInfo,
  type SchemeId,
  type ShortMode,
} from "@/lib/qingjian-engine";
import { cn } from "@/lib/utils";

type PracticeMode = "base" | "split" | "type" | "free";

interface TypeHistRecord {
  time: string;
  title: string;
  scheme: string;
  cpm: string;
  kps: string;
  ml: string;
  acc: number;
}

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
  { id: "type", label: "赛文跟打" },
  { id: "free", label: "自由试打" },
];

export function PracticeClient() {
  const { ready, error } = useQingjian();
  const params = useSearchParams();

  const [mode, setMode] = React.useState<PracticeMode>("type");
  const [scheme, setScheme] = React.useState<SchemeId>("mingyu");
  const [helpOpen, setHelpOpen] = React.useState(false);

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

  // Modes 3 & 4: IME Engine + Race / Free Typing
  const [cnMode, setCnMode] = React.useState(true);
  const [shortMode, setShortMode] = React.useState<ShortMode>("cjbcq");
  const [charsetMask, setCharsetMask] = React.useState<CharsetMask>("core");
  const [wordMode, setWordMode] = React.useState(true);
  const [jianciMode, setJianciMode] = React.useState(true);
  const [dupLimit3, setDupLimit3] = React.useState(true);
  const [compEmpty, setCompEmpty] = React.useState(false);
  const [auto4, setAuto4] = React.useState(true);
  const [showHint, setShowHint] = React.useState(true);
  const [showVkb, setShowVkb] = React.useState(true);
  const [showMasks, setShowMasks] = React.useState(false);

  const [buf, setBuf] = React.useState("");
  const [candPage, setCandPage] = React.useState(0);
  const [pressedKey, setPressedKey] = React.useState("");

  // Passage Race state
  const [passageIdx, setPassageIdx] = React.useState("0");
  const [targetText, setTargetText] = React.useState<string>(PASSAGES[0].text);
  const [passageTitle, setPassageTitle] = React.useState<string>(PASSAGES[0].title);
  const [customOpen, setCustomOpen] = React.useState(false);
  const [customInput, setCustomInput] = React.useState("");
  const [typedText, setTypedText] = React.useState("");
  const [pStart, setPStart] = React.useState(0);
  const [pKeys, setPKeys] = React.useState(0);
  const [pErrs, setPErrs] = React.useState(0);
  const [history, setHistory] = React.useState<TypeHistRecord[]>([]);
  const [inspectChar, setInspectChar] = React.useState<CharLookupResult | null>(null);

  // Free editor state
  const [freeText, setFreeText] = React.useState("");
  const [freeLast, setFreeLast] = React.useState("");
  const freeRef = React.useRef<HTMLTextAreaElement>(null);

  // URL mode sync
  React.useEffect(() => {
    const m = params.get("mode");
    if (m === "base" || m === "split" || m === "type" || m === "free") setMode(m);
  }, [params]);

  // Load history from localStorage
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("qingjian-type-hist");
      if (raw) setHistory(JSON.parse(raw) as TypeHistRecord[]);
    } catch {}
  }, []);

  // Init Base Drill
  const initBase = React.useCallback(
    (sc: SchemeId = scheme, scope: string = bScope) => {
      if (!ready) return;
      const idx = qingjian.getIndex(sc);
      let pool = [...idx.rootInfo.values()];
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
      const idx = qingjian.getIndex(sc);
      const pool: string[] = [];
      if (scope === "cover") {
        const picked = new Set<number>();
        for (const r of idx.rootInfo.values()) {
          const ex = idx.rootExamples.get(r.rIdx) ?? [];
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

  // Live candidates
  const cands: CandidateItem[] = React.useMemo(() => {
    if (!ready || !buf) return [];
    return qingjian.queryCandidates(buf, scheme, {
      shortMode,
      charsetMask,
      wordMode,
      jianciMode,
      wantComp: compEmpty,
      maxDup: dupLimit3 ? 3 : 0,
    });
  }, [ready, buf, scheme, shortMode, charsetMask, wordMode, jianciMode, compEmpty, dupLimit3]);

  const perPage = dupLimit3 ? 3 : 8;
  const totalPages = Math.max(1, Math.ceil(cands.length / perPage));
  const safePage = Math.min(candPage, totalPages - 1);
  const visibleCands = cands.slice(safePage * perPage, (safePage + 1) * perPage);

  // Passage calculations
  const targetChars = React.useMemo(() => [...targetText], [targetText]);
  const typedChars = React.useMemo(() => [...typedText], [typedText]);
  const pos = typedChars.length;

  const idx = ready ? qingjian.getIndex(scheme) : null;

  const wordMatch = React.useMemo(() => {
    if (!idx || !wordMode || pos >= targetChars.length) return null;
    for (let L = Math.min(4, targetChars.length - pos); L >= 2; L--) {
      const sub = targetChars.slice(pos, pos + L).join("");
      const hit = idx.wordSet.get(sub);
      if (hit) {
        return { w: sub, len: L, code: hit.code, jc: jianciMode ? idx.jianCiByWord.get(sub) ?? null : null };
      }
    }
    return null;
  }, [idx, wordMode, pos, targetChars, jianciMode]);

  const curCharInfo = React.useMemo(() => {
    if (!ready || pos >= targetChars.length) return null;
    return qingjian.lookupChar(targetChars[pos]!, scheme);
  }, [ready, pos, targetChars, scheme]);

  const curHintCode = React.useMemo(() => {
    if (!showHint || mode !== "type" || !curCharInfo) return "";
    return wordMatch ? wordMatch.jc || wordMatch.code : curCharInfo.shortCode || curCharInfo.full;
  }, [showHint, mode, curCharInfo, wordMatch]);

  const nextTargetKey =
    mode === "type" && curHintCode && curHintCode.startsWith(buf) ? curHintCode[buf.length] ?? "" : "";

  const commitText = React.useCallback(
    (txt: string) => {
      if (mode === "free") {
        setFreeText((prev) => prev + txt);
        setFreeLast(txt);
        return;
      }
      if (mode === "type") {
        const now = performance.now();
        const startTs = pStart || now;
        if (!pStart) setPStart(now);
        setTypedText((prev) => {
          const before = [...prev].length;
          const next = prev + txt;
          const after = [...next];
          let addedErr = 0;
          for (let i = before; i < after.length && i < targetChars.length; i++) {
            if (after[i] !== targetChars[i]) addedErr++;
          }
          if (addedErr) setPErrs((e) => e + addedErr);

          if (after.length >= targetChars.length) {
            const elapsedMin = Math.max((now - startTs) / 60000, 1 / 600);
            const elapsedSec = Math.max((now - startTs) / 1000, 0.1);
            const totalKeys = pKeys + 1;
            const totalErr = pErrs + addedErr;
            const rec: TypeHistRecord = {
              time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
              title: passageTitle.slice(0, 14),
              scheme: scheme === "mingyu" ? "鸣玉简" : "和鸣繁",
              cpm: (targetChars.length / elapsedMin).toFixed(1),
              kps: (totalKeys / elapsedSec).toFixed(2),
              ml: (totalKeys / targetChars.length).toFixed(2),
              acc: Math.max(0, Math.round(((targetChars.length - totalErr) / targetChars.length) * 100)),
            };
            setHistory((h) => {
              const updated = [rec, ...h].slice(0, 20);
              try { localStorage.setItem("qingjian-type-hist", JSON.stringify(updated)); } catch {}
              return updated;
            });
            toast.success(`跟打完成！速度 ${rec.cpm} 字/分 · 准确率 ${rec.acc}%`);
          }
          return next;
        });
      }
    },
    [mode, pStart, targetChars, pKeys, pErrs, passageTitle, scheme],
  );

  const selectCand = React.useCallback(
    (absIdx: number) => {
      const c = cands[absIdx];
      if (!c) return;
      setBuf("");
      setCandPage(0);
      commitText(c.text);
    },
    [cands, commitText],
  );

  const flashVkb = React.useCallback((k: string) => {
    setPressedKey(k);
    setTimeout(() => setPressedKey((cur) => (cur === k ? "" : cur)), 110);
  }, []);

  const handleImeLetter = React.useCallback(
    (k: string) => {
      flashVkb(k);
      if (mode === "type") setPKeys((n) => n + 1);
      if (buf.length >= 4) {
        if (cands.length) commitText(cands[0]!.text);
        setBuf(k);
        setCandPage(0);
        return;
      }
      const nextBuf = buf + k;
      setBuf(nextBuf);
      setCandPage(0);
      if (auto4 && nextBuf.length === 4) {
        const nextCands = qingjian.queryCandidates(nextBuf, scheme, {
          shortMode,
          charsetMask,
          wordMode,
          jianciMode,
          wantComp: compEmpty,
          maxDup: dupLimit3 ? 3 : 0,
        });
        if (nextCands.length === 1 && !nextCands[0]!.comp) {
          commitText(nextCands[0]!.text);
          setBuf("");
        }
      }
    },
    [flashVkb, mode, buf, cands, commitText, auto4, scheme, shortMode, charsetMask, wordMode, jianciMode, compEmpty, dupLimit3],
  );

  // Global keyboard listener
  const shiftSoloRef = React.useRef(false);
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!ready || helpOpen || inspectChar) return;
      if (e.key === "Shift" && !e.repeat) shiftSoloRef.current = true;
      else shiftSoloRef.current = false;

      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const activeEl = document.activeElement;
      if (activeEl?.tagName === "INPUT" || activeEl?.tagName === "SELECT") return;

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
          const k = e.key.toLowerCase();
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
        }
        return;
      }

      if (mode === "split") {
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
          const next = sBuf + e.key.toLowerCase();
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
        }
        return;
      }

      // Type & Free IME mode
      if (!cnMode) return;
      if (mode === "free" && activeEl !== freeRef.current) return;

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleImeLetter(e.key.toLowerCase());
        return;
      }
      if (buf.length > 0) {
        if (e.key === "Backspace") { e.preventDefault(); setBuf((b) => b.slice(0, -1)); setCandPage(0); return; }
        if (e.key === "Escape") { e.preventDefault(); setBuf(""); return; }
        if (e.key === " ") {
          e.preventDefault();
          if (mode === "type") setPKeys((n) => n + 1);
          if (cands.length) selectCand(safePage * perPage);
          else setBuf("");
          return;
        }
        if (e.key === ";" && cands[safePage * perPage + 1]) {
          e.preventDefault();
          if (mode === "type") setPKeys((n) => n + 1);
          selectCand(safePage * perPage + 1);
          return;
        }
        if (e.key === "'" && cands[safePage * perPage + 2]) {
          e.preventDefault();
          if (mode === "type") setPKeys((n) => n + 1);
          selectCand(safePage * perPage + 2);
          return;
        }
        if (/^[1-8]$/.test(e.key)) {
          const i = safePage * perPage + Number(e.key) - 1;
          if (cands[i]) {
            e.preventDefault();
            if (mode === "type") setPKeys((n) => n + 1);
            selectCand(i);
            return;
          }
        }
        if (e.key === "=" || e.key === "]") { e.preventDefault(); if (safePage + 1 < totalPages) setCandPage(safePage + 1); return; }
        if (e.key === "-" || e.key === "[") { e.preventDefault(); if (safePage > 0) setCandPage(safePage - 1); return; }
      } else if (mode === "type" && e.key === "Backspace") {
        e.preventDefault();
        setTypedText((prev) => [...prev].slice(0, -1).join(""));
        return;
      }
      if (CN_PUNCT[e.key]) {
        e.preventDefault();
        if (buf && cands.length) { commitText(cands[0]!.text); setBuf(""); }
        if (mode === "type") setPKeys((n) => n + 1);
        commitText(CN_PUNCT[e.key]!);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Shift" && shiftSoloRef.current && (mode === "type" || mode === "free")) {
        shiftSoloRef.current = false;
        setCnMode((c) => !c);
        setBuf("");
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    ready, helpOpen, inspectChar, mode, bCur, bLen, bBuf, bPeek, nextBase,
    sCur, sBuf, sAllowShort, nextSplit, cnMode, buf, cands, safePage, perPage, totalPages,
    handleImeLetter, selectCand, commitText,
  ]);

  const resetPassage = () => {
    setTypedText("");
    setPStart(0);
    setPKeys(0);
    setPErrs(0);
    setBuf("");
  };

  // Live metrics for passage race
  const elapsedMin = pStart ? Math.max((performance.now() - pStart) / 60000, 1 / 600) : 0;
  const elapsedSec = pStart ? Math.max((performance.now() - pStart) / 1000, 0.1) : 0;
  const cpm = elapsedMin ? pos / elapsedMin : 0;
  const kps = elapsedSec ? pKeys / elapsedSec : 0;
  const ml = pos ? pKeys / pos : 0;
  const acc = pos ? Math.max(0, Math.round(((pos - pErrs) / pos) * 100)) : 100;

  const freeLastInfo = React.useMemo(() => {
    if (!ready || !freeLast) return null;
    const cs = [...freeLast];
    if (cs.length >= 2) {
      const w = qingjian.lookupWord(freeLast, scheme);
      if (w) return { kind: "word" as const, w };
    }
    const ch = qingjian.lookupChar(cs[cs.length - 1]!, scheme);
    return ch ? { kind: "char" as const, ch } : null;
  }, [ready, freeLast, scheme]);

  return (
    <main className="relative min-h-[calc(100svh-12rem)] pt-24 pb-20">
      <div className="qj-hero-ambient pointer-events-none fixed inset-0 -z-10 opacity-50" />

      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 sm:px-6">
        <h1 className="sr-only">青简在线练习与零安装试打</h1>
        {/* Top Mode Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-border/80 bg-card/85 p-1 backdrop-blur-md">
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { setMode(m.id); setBuf(""); }}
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
                      <SelectItem value="all">全部 612 字根</SelectItem>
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
        ) : mode === "split" ? (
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
                    className="inline-grid size-28 place-items-center rounded-3xl border border-primary/20 bg-primary/10 font-serif text-6xl font-extrabold text-foreground"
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
                      <span key={`${c}-${i}`} className="inline-grid size-8 place-items-center rounded-lg border bg-muted/40 font-serif font-bold text-foreground">
                        {c}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          /* ==================== MODES 3 & 4: FULL IME + RACE / FREE ==================== */
          <div className="flex flex-col gap-4">
            {/* Toolbar + Metrics */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {mode === "type" && (
                  <>
                    <Select
                      value={passageIdx}
                      onValueChange={(v) => {
                        setPassageIdx(v);
                        const p = PASSAGES[Number(v)]!;
                        setTargetText(p.text);
                        setPassageTitle(p.title);
                        resetPassage();
                      }}
                    >
                      <SelectTrigger className="w-64">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {PASSAGES.map((p, i) => (
                            <SelectItem key={p.title} value={String(i)}>{p.title}</SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" onClick={() => setCustomOpen((o) => !o)}>自定义文段</Button>
                    <Button variant="outline" size="sm" onClick={resetPassage}>
                      <RotateCcw data-icon="inline-start" />
                      重来
                    </Button>
                  </>
                )}
                <Button variant={showMasks ? "secondary" : "outline"} size="sm" onClick={() => setShowMasks((o) => !o)}>
                  <Settings2 data-icon="inline-start" />
                  遮罩与设置
                </Button>
              </div>

              {mode === "type" && (
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                  <span>速度 <strong className="text-primary">{cpm.toFixed(1)}</strong> 字/分</span>
                  <span>击键 <strong>{kps.toFixed(2)}</strong></span>
                  <span>码长 <strong>{ml.toFixed(2)}</strong></span>
                  <span>准确 <strong>{acc}%</strong></span>
                  <span>进度 <strong>{Math.min(pos, targetChars.length)}/{targetChars.length}</strong></span>
                </div>
              )}
            </div>

            {customOpen && mode === "type" && (
              <Card className="p-3.5">
                <div className="flex gap-2">
                  <Input
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="粘贴任意中文段落进行跟打练习…"
                  />
                  <Button
                    onClick={() => {
                      if (!customInput.trim()) return;
                      setTargetText(customInput.trim());
                      setPassageTitle("自定义文段");
                      setCustomOpen(false);
                      resetPassage();
                    }}
                  >
                    载入
                  </Button>
                </div>
              </Card>
            )}

            {/* Rime Mask Drawer */}
            {showMasks && (
              <Card className="border-primary/25 bg-card/90">
                <CardContent className="flex flex-col gap-3.5 p-4 text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-muted-foreground">简全遮罩</span>
                      <ToggleGroup
                        type="single"
                        value={shortMode}
                        onValueChange={(v) => { if (v) setShortMode(v as ShortMode); }}
                        variant="outline"
                      >
                        <ToggleGroupItem value="cjbcq" className="text-xs">出简不出全</ToggleGroupItem>
                        <ToggleGroupItem value="cjrf" className="text-xs">出简让全</ToggleGroupItem>
                        <ToggleGroupItem value="keep" className="text-xs">简全共存</ToggleGroupItem>
                      </ToggleGroup>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-muted-foreground">字集遮罩</span>
                      <ToggleGroup
                        type="single"
                        value={charsetMask}
                        onValueChange={(v) => { if (v) setCharsetMask(v as CharsetMask); }}
                        variant="outline"
                      >
                        <ToggleGroupItem value="core" className="text-xs">常用</ToggleGroupItem>
                        <ToggleGroupItem value="basic" className="text-xs">基本区</ToggleGroupItem>
                        <ToggleGroupItem value="full_100k" className="text-xs">全字集</ToggleGroupItem>
                      </ToggleGroup>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-5">
                    <label className="flex cursor-pointer items-center gap-2"><Switch checked={wordMode} onCheckedChange={setWordMode} /><span>词组混输</span></label>
                    <label className="flex cursor-pointer items-center gap-2"><Switch checked={jianciMode} onCheckedChange={setJianciMode} /><span>空三简词</span></label>
                    <label className="flex cursor-pointer items-center gap-2"><Switch checked={dupLimit3} onCheckedChange={setDupLimit3} /><span>限 3 重</span></label>
                    <label className="flex cursor-pointer items-center gap-2"><Switch checked={compEmpty} onCheckedChange={setCompEmpty} /><span>空码补全</span></label>
                    <label className="flex cursor-pointer items-center gap-2"><Switch checked={auto4} onCheckedChange={setAuto4} /><span>四码直上</span></label>
                    <label className="flex cursor-pointer items-center gap-2"><Switch checked={showHint} onCheckedChange={setShowHint} /><span>拆字提示</span></label>
                    <label className="flex cursor-pointer items-center gap-2"><Switch checked={showVkb} onCheckedChange={setShowVkb} /><span>键盘图</span></label>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Embedded Qingjian IME Bar */}
            <Card className="border-primary/30 bg-slate-950 text-slate-100 shadow-lg dark:bg-slate-900">
              <CardContent className="flex flex-col gap-2.5 p-4">
                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    variant={cnMode ? "default" : "secondary"}
                    onClick={() => { setCnMode((c) => !c); setBuf(""); }}
                    className="h-7 rounded-full px-3 text-xs font-bold"
                  >
                    {cnMode ? (scheme === "mingyu" ? "鸣玉·中" : "和鸣·中") : "英文"}
                  </Button>
                  <div className="min-h-6 flex-1 font-mono text-base font-bold tracking-wider">
                    {buf ? (
                      <span className="text-teal-300">
                        {buf}
                        {visibleCands.length === 0 && <span className="ml-1.5 text-xs font-normal text-rose-300">〔空码〕</span>}
                      </span>
                    ) : (
                      <span className="font-sans text-xs font-normal text-slate-400">
                        {cnMode
                          ? "请将系统输入法切至英文直接打字（Space 首选 · ; 选二 · ' 选三 · 单按 Shift 切中英）"
                          : "当前英文直输模式，单按 Shift 切回青简"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex min-h-9 flex-wrap items-center gap-1.5">
                  {!buf ? (
                    <span className="text-xs text-slate-400">等待击键…（点击候选可直接上屏）</span>
                  ) : visibleCands.length === 0 ? (
                    <span className="text-xs text-rose-300">编码 {buf} 无匹配候选（Esc 清空，或开启「空码补全」/ 放开字集）</span>
                  ) : (
                    <>
                      {visibleCands.map((c, i) => {
                        const idxLbl = i === 0 ? "1" : i === 1 ? "2;" : i === 2 ? "3'" : String(i + 1);
                        return (
                          <button
                            key={`${c.text}-${i}`}
                            type="button"
                            onClick={() => selectCand(safePage * perPage + i)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm transition-colors",
                              i === 0
                                ? "bg-teal-500/25 font-bold text-white ring-1 ring-teal-400/50"
                                : "bg-white/8 text-slate-200 hover:bg-white/15",
                            )}
                          >
                            <span className="font-mono text-[11px] text-teal-300">{idxLbl}</span>
                            <span>{c.text}</span>
                            {c.comp && <span className="font-mono text-[11px] text-sky-300">+{c.comp}</span>}
                            <span className="rounded bg-white/10 px-1 text-[10px] text-slate-300">{c.tag}</span>
                          </button>
                        );
                      })}
                      {totalPages > 1 && (
                        <div className="ml-auto flex items-center gap-1 font-mono text-xs text-slate-300">
                          <button type="button" onClick={() => setCandPage((p) => Math.max(0, p - 1))} className="rounded bg-white/10 px-1.5 py-0.5">◀</button>
                          <span>{safePage + 1}/{totalPages}</span>
                          <button type="button" onClick={() => setCandPage((p) => Math.min(totalPages - 1, p + 1))} className="rounded bg-white/10 px-1.5 py-0.5">▶</button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {mode === "type" ? (
              <>
                {/* Live Hint Strip */}
                <Card className="border-border/75 bg-card/85">
                  <CardContent className="flex min-h-14 flex-wrap items-center justify-between gap-2 p-3.5 text-xs">
                    {pos >= targetChars.length ? (
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        🎉 本段跟打完成！速度 {cpm.toFixed(1)} 字/分 · 码长 {ml.toFixed(2)} · 准确率 {acc}%
                      </span>
                    ) : !showHint ? (
                      <span className="text-muted-foreground">盲打模式：拆字提示已隐藏</span>
                    ) : !curCharInfo ? (
                      <span className="text-muted-foreground">当前符号：「{targetChars[pos]}」</span>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-grid size-9 place-items-center rounded-lg bg-primary/12 font-serif text-xl font-extrabold text-foreground">
                            {curCharInfo.ch}
                          </span>
                          {curCharInfo.shortCode && (
                            <Badge variant="secondary" className="font-mono text-primary">
                              {lvName(curCharInfo.shortLv)} {curCharInfo.shortCode}
                            </Badge>
                          )}
                          <Badge className="font-mono">全码 {curCharInfo.full}</Badge>
                          {curCharInfo.roots.map((r, i) => (
                            <span key={`${r.rIdx}-${i}`} className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-foreground">
                              <RootGlyph rIdx={r.rIdx} size={17} />
                              <code className="font-mono text-[11px] text-primary">{r.d}·{r.x1}</code>
                            </span>
                          ))}
                        </div>
                        {wordMatch && (
                          <Badge variant="outline" className="border-amber-500/50 bg-amber-500/10 font-mono text-amber-700 dark:text-amber-300">
                            推荐连打「{wordMatch.w}」 {wordMatch.jc ? `${wordMatch.jc} / ` : ""}{wordMatch.code}
                          </Badge>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Passage Box */}
                <Card className="border-border/80 bg-card/90">
                  <CardContent className="p-5 font-serif text-xl leading-[2.15] tracking-wide select-none sm:text-2xl">
                    {targetChars.map((ch, i) => {
                      const isDone = i < pos;
                      const isOk = isDone && typedChars[i] === ch;
                      const isErr = isDone && typedChars[i] !== ch;
                      const isCur = i === pos;
                      const isWordHl = wordMatch && i > pos && i < pos + wordMatch.len;
                      return (
                        <span
                          key={i}
                          onDoubleClick={() => {
                            const inf = qingjian.lookupChar(ch, scheme);
                            if (inf) setInspectChar(inf);
                          }}
                          title="双击查看该字 612 字根拆解"
                          className={cn(
                            "cursor-pointer rounded px-0.5 transition-colors",
                            isOk && "text-emerald-600/80 dark:text-emerald-400/80",
                            isErr && "bg-destructive/20 text-destructive underline",
                            isCur && "bg-primary text-primary-foreground shadow-sm",
                            isWordHl && "bg-amber-500/20 text-foreground",
                            !isDone && !isCur && !isWordHl && "text-foreground/85",
                          )}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </CardContent>
                </Card>
              </>
            ) : (
              /* Free Typing Sandbox */
              <div className="flex flex-col gap-3">
                <Card className="border-border/80 bg-card/90">
                  <CardContent className="flex flex-col gap-3 p-4">
                    <Textarea
                      ref={freeRef}
                      rows={6}
                      value={freeText}
                      onChange={(e) => setFreeText(e.target.value)}
                      onBeforeInput={(e: React.FormEvent<HTMLTextAreaElement>) => {
                        const ne = e.nativeEvent as InputEvent;
                        if (cnMode && ne.inputType === "insertText" && ne.data && /^[a-zA-Z]$/.test(ne.data)) {
                          e.preventDefault();
                        }
                      }}
                      placeholder="点此聚焦，将系统输入法切至英文即可直接体验青简四码（支持 10.2 万全字集、24 万词库、空三码简词与限 3 重遮罩）…"
                      className="font-serif text-lg leading-relaxed"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>已输入 <strong className="text-foreground">{[...freeText].length}</strong> 字</span>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => commitText("青简输入法：鸣玉简、和鸣繁，零查表音托双璧。")}>
                          <Sparkles data-icon="inline-start" />
                          插入示例
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            await navigator.clipboard?.writeText(freeText);
                            toast.success("已复制文本");
                          }}
                        >
                          <Copy data-icon="inline-start" />
                          复制
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => { setFreeText(""); setFreeLast(""); }}>
                          <Trash2 data-icon="inline-start" />
                          清空
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {freeLastInfo && (
                  <Card className="border-border/75 bg-card/85">
                    <CardContent className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-xs">
                      {freeLastInfo.kind === "word" ? (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-primary/12 px-2.5 py-1 font-serif text-base font-bold">{freeLastInfo.w.word}</span>
                            <Badge className="font-mono">词码 {freeLastInfo.w.code}</Badge>
                            {freeLastInfo.w.jianCi && <Badge variant="secondary" className="font-mono text-primary">三简词 {freeLastInfo.w.jianCi}</Badge>}
                            <span className="text-muted-foreground">{freeLastInfo.w.rule}</span>
                          </div>
                          <Link href={`/search/?q=${encodeURIComponent(freeLastInfo.w.word)}&scheme=${scheme}`} className="font-semibold text-primary hover:underline">
                            查看详解 →
                          </Link>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-grid size-8 place-items-center rounded-lg bg-primary/12 font-serif text-lg font-bold">{freeLastInfo.ch.ch}</span>
                            <Badge className="font-mono">全码 {freeLastInfo.ch.full}</Badge>
                            {freeLastInfo.ch.shortCode && <Badge variant="secondary" className="font-mono text-primary">{lvName(freeLastInfo.ch.shortLv)} {freeLastInfo.ch.shortCode}</Badge>}
                            {freeLastInfo.ch.roots.map((r, i) => (
                              <span key={`${r.rIdx}-${i}`} className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5">
                                <RootGlyph rIdx={r.rIdx} size={16} />
                                <code className="font-mono text-primary">{r.d}·{r.x1}</code>
                              </span>
                            ))}
                          </div>
                          <Link href={`/search/?q=${encodeURIComponent(freeLastInfo.ch.ch)}&scheme=${scheme}`} className="font-semibold text-primary hover:underline">
                            拆解详情 →
                          </Link>
                        </>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Synced Visual Keyboard */}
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
                        const isTarget = k === nextTargetKey;
                        const isPressed = k === pressedKey;
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() => handleImeLetter(k)}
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

            {/* Run History Table */}
            {mode === "type" && (
              <Card className="border-border/75 bg-card/85">
                <CardHeader className="flex flex-row items-center justify-between py-3">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Keyboard className="size-4 text-primary" />
                    跟打历史成绩
                  </CardTitle>
                  {history.length > 0 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setHistory([]);
                        try { localStorage.removeItem("qingjian-type-hist"); } catch {}
                      }}
                    >
                      清空记录
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>时间</TableHead>
                        <TableHead>文段</TableHead>
                        <TableHead>方案</TableHead>
                        <TableHead>速度</TableHead>
                        <TableHead>击键</TableHead>
                        <TableHead>码长</TableHead>
                        <TableHead>准确</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {history.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="py-6 text-center text-xs text-muted-foreground">
                            完成一次跟打后自动记录成绩（双击文段中任意汉字可查拆解）
                          </TableCell>
                        </TableRow>
                      ) : (
                        history.slice(0, 10).map((r, i) => (
                          <TableRow key={`${r.time}-${i}`} className="text-xs">
                            <TableCell>{r.time}</TableCell>
                            <TableCell>{r.title}</TableCell>
                            <TableCell>{r.scheme}</TableCell>
                            <TableCell className="font-mono font-bold text-primary">{r.cpm}</TableCell>
                            <TableCell className="font-mono">{r.kps}</TableCell>
                            <TableCell className="font-mono">{r.ml}</TableCell>
                            <TableCell className="font-mono">{r.acc}%</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Help Modal */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>青简在线练习与试打说明</DialogTitle>
            <DialogDescription>零安装内置 102,389 字 + 24 万词库 + 6,000 空三码简词</DialogDescription>
          </DialogHeader>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li><strong className="text-foreground">基础字根 / 必拆字</strong>：支持间隔重复强化，按错或按 <code>Space / Tab</code> 看提示后会在 3~5 题后自动复现。</li>
            <li><strong className="text-foreground">赛文跟打 / 自由试打</strong>：请先将系统输入法切换至<strong className="text-foreground">英文</strong>，直接击键即享原生四码体验。</li>
            <li>快捷键：<code>Space</code> 首选 · <code>;</code> 选二 · <code>&apos;</code> 选三 · <code>-</code>/<code>=</code> 翻页 · 单按 <code>Shift</code> 切中英。</li>
            <li>跟打区<strong className="text-foreground">双击任意汉字</strong>可即时弹出它的 612 字根拆解详情。</li>
          </ol>
        </DialogContent>
      </Dialog>

      {/* Double-click Char Breakdown Modal */}
      <Dialog open={inspectChar !== null} onOpenChange={(o) => { if (!o) setInspectChar(null); }}>
        <DialogContent className="max-w-md">
          {inspectChar && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <span className="inline-grid size-13 place-items-center rounded-xl bg-primary/12 font-serif text-3xl font-extrabold">
                    {inspectChar.ch}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge className="font-mono text-base">全码 {inspectChar.full}</Badge>
                    {inspectChar.shortCode && (
                      <Badge variant="secondary" className="font-mono text-primary">
                        {lvName(inspectChar.shortLv)} {inspectChar.shortCode}
                      </Badge>
                    )}
                  </div>
                </DialogTitle>
                <DialogDescription>{inspectChar.ruleTag} · {inspectChar.formula}</DialogDescription>
              </DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                {inspectChar.roots.map((r, i) => (
                  <React.Fragment key={`${r.rIdx}-${i}`}>
                    {i > 0 && <span className="text-muted-foreground">+</span>}
                    <span className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/45 px-2.5 py-1 text-sm">
                      <RootGlyph rIdx={r.rIdx} size={20} />
                      <code className="font-mono text-xs font-bold text-primary">{r.d}·{r.x1}</code>
                      <span className="text-xs text-muted-foreground">{(r.root[4] || "").replace(/^随[^:]+:/, "")}</span>
                    </span>
                  </React.Fragment>
                ))}
              </div>
              <div className="text-right">
                <Button size="sm" asChild onClick={() => setInspectChar(null)}>
                  <Link href={`/search/?q=${encodeURIComponent(inspectChar.ch)}&scheme=${scheme}`}>在拆分查询中打开完整页 →</Link>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
