"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Delete,
  Eye,
  Flame,
  Keyboard,
  Languages,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useQingjian } from "@/components/providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  JP_CAT_FLAG,
  JP_DRILL_CATEGORIES,
  kanaToStdRomaji,
  loadJpWords,
  type JpDrillCategory,
  type JpWordEntry,
} from "@/lib/jp-b2p";
import {
  formatChordKeys,
  getNaginataLessons,
  getNaginataVariantInfo,
  kanaToNaginataStrokes,
  NAGINATA_MASK_SET,
  NAGINATA_ROWS,
  NaginataSession,
  SA_1B_STATS,
  SHIFT_TO_BASE,
  type NaginataSnapshot,
  type NaginataVariant,
} from "@/lib/jp-naginata";
import { qingjian } from "@/lib/qingjian-engine";
import { cn } from "@/lib/utils";

type MapLayer = "dual" | "daku" | "handaku" | "youon" | "punct";

const TOC = [
  { id: "overview", title: "一 · 10 亿退火实测对比" },
  { id: "keymap", title: "二 · 30 键五层键盘图" },
  { id: "rules", title: "三 · 同时打键派生速查" },
  { id: "simulator", title: "四 · 真同时打键模拟器" },
  { id: "lessons", title: "五 · 6 课循序渐进速成" },
  { id: "shape-fusion", title: "六 · 青简形码消歧 (')" },
  { id: "drill", title: "七 · 4,973 词实战特训" },
  { id: "install", title: "八 · 快捷键与安装" },
] as const;

const SIM_PRESETS: { label: string; kana: string; note: string; aux?: string }[] = [
  { label: "東京", kana: "とうきょう", note: "4 击出 5 假名" },
  { label: "学校", kana: "がっこう", note: "浊音 + 促音" },
  { label: "社会", kana: "しゃかい", note: "3 击出 4 假名" },
  { label: "一緒", kana: "いっしょ", note: "促音 + 拗音" },
  { label: "物語", kana: "ものがたり", note: "Space 连续シフト" },
  { label: "出張", kana: "しゅっちょう", note: "4 击出 6 假名!" },
  { label: "パーティー", kana: "ぱーてぃー", note: "半浊音 + 外来音" },
  { label: "ファイル", kana: "ふぁいる", note: "3 键外来音" },
  { label: "考証('pd)", kana: "こうしょう", aux: "pd", note: "' 进青简形码消歧" },
  { label: "関心('lu)", kana: "かんしん", aux: "lu", note: "鸣玉简码消歧" },
];

const BENCH_ROWS: { label: string; v16: string; sa: string; delta: string }[] = [
  { label: "综合手感代价（越低越好）", v16: SA_1B_STATS.v16.score.toFixed(3), sa: SA_1B_STATS.sa.score.toFixed(3), delta: "-30.0%" },
  { label: "単打直出率（不按 Space）", v16: `${SA_1B_STATS.v16.singlePct}%`, sa: `${SA_1B_STATS.sa.singlePct}%`, delta: "+0.9%（单打更高）" },
  { label: "Space 双层占比", v16: `${SA_1B_STATS.v16.spacePct}%`, sa: `${SA_1B_STATS.sa.spacePct}%`, delta: "-0.9%（拇指更轻）" },
  { label: "中排基准行占比", v16: `${SA_1B_STATS.v16.homePct}%`, sa: `${SA_1B_STATS.sa.homePct}%`, delta: "+8.6 个百分点" },
  { label: "相邻拍跨指同指率 (SFB)", v16: `${SA_1B_STATS.v16.sfbPct}%`, sa: `${SA_1B_STATS.sa.sfbPct}%`, delta: "-52.0%（直接砍半）" },
  { label: "同指 2 排大跨跳", v16: `${SA_1B_STATS.v16.jumpPct}%`, sa: `${SA_1B_STATS.sa.jumpPct}%`, delta: "-73.2%（降近 4 倍）" },
  { label: "邻指大剪刀脚", v16: `${SA_1B_STATS.v16.scissorPct}%`, sa: `${SA_1B_STATS.sa.scissorPct}%`, delta: "-42.4%" },
  { label: "滚键撞 2 键和弦率", v16: `${SA_1B_STATS.v16.rolloverPct}%`, sa: `${SA_1B_STATS.sa.rolloverPct}%`, delta: "-50.0%（直接砍半）" },
  { label: "同手内滚アルペジオ", v16: `${SA_1B_STATS.v16.inRollPct}%`, sa: `${SA_1B_STATS.sa.inRollPct}%`, delta: "+3.2%" },
  { label: "左右手负载比例", v16: `${SA_1B_STATS.v16.leftPct}% : ${SA_1B_STATS.v16.rightPct}%`, sa: `${SA_1B_STATS.sa.leftPct}% : ${SA_1B_STATS.sa.rightPct}%`, delta: "失衡 11.8% → 1.0%" },
];

const NAGINATA_SHORTCUTS: [string, string, string][] = [
  ["Ctrl+Shift+N", "随时", "三态循环切换：青简退火 B (10 亿语料) → 官方薙刀 v16 → 标准罗马字"],
  ["Space (双向+键)", "任意时", "センターシフト：按住 Space 出双层假名，也支持反序 键+Space (65ms 容错) 自动升层，连续连打零延迟"],
  ["Space (单独轻按)", "编码中", "轻按 (<380ms) 确认当前首选候选（长按犹豫超过 380ms 松手自动取消不误上屏）"],
  ["Left/Right Shift + 键", "任意时", "零冲突 SandS（含反序 键+Shift）：跨手 Left Shift + k 即可极顺手打出 っ，松开绝不切英文；单点 Shift 仍正常切日/英"],
  ["J / F + 异手键", "同时按", "异手食指浊音（J 配左手假名，F 配右手假名）"],
  ["M / V + 异手键", "同时按", "异手下排半浊音（M 配左手 は行，V 配右手 は行）"],
  ["声母 + 拗音键", "同时按", "2 键清拗音（退火 B 用 U/P/O，v16 用 H/P/I）；同步加 J/M 成 3 键浊/半浊拗音"],
  ["Q + 键", "同时按", "小書き（ぁぃぅぇぉゃゅょゎヵヶ）及零冲突古典假名 q+w=ゐ / q+e=ゑ"],
  ["u / m+v / t·y", "主区键", "u=原子退格（撤整拍假名），m+v=Enter 确认，t/y=候选中上/下移"],
  ["' + 1~4 码", "假名后", "触发 ; 青简形码消歧区（自动切回 QWERTY 透传和鸣/鸣玉双码）"],
  ["` + 青简码", "音节首", "青简直出 103,404 全字集汉字 + 实时反查 12,325 字平假名读音"],
  ["Ctrl+O / Ctrl+J", "编码中", "Ctrl+O 切换 JIS 新/旧字体；Ctrl+J 开关常驻青简形码提示"],
];

const DRILL_TIERS: { value: number; label: string }[] = [
  { value: 300, label: "Top 300" },
  { value: 1000, label: "Top 1,000" },
  { value: 2500, label: "Top 2,500" },
  { value: 0, label: "全部" },
];

const NAGINATA_CAT_LABELS: Record<JpDrillCategory, string> = {
  all: "全部高频",
  basic: "长音与双韵高频",
  pinyin: "しちつじ行高频",
  palatal: "拗音 2/3 键特训",
  geminate: "促音特训",
  katakana: "外来语与长音",
  aux: "同音形码消歧 (')",
  classic: "古典文语",
};

const INSTALL_CMD = `# 1. 一键安装青简日语双方案（小鹤双拼 qingjian_jp + 10 亿退火薙刀 qingjian_naginata）
cd C:\\Users\\RigelShrimp\\.gemini\\antigravity\\scratch\\xingma\\qingjian\\rime_jp_pkg
.\\install_jp_to_rime.ps1

# 2. 重新部署小狼毫（部署后按 F4 选择「青简日语 · 退火薙刀」，Ctrl+Shift+N 可切官方 v16）
& "C:\\Program Files\\Rime\\weasel-0.18.0\\WeaselDeployer.exe" /deploy`;

interface JpAuxInfo {
  hCode: string;
  mCode: string;
  perChar: { ch: string; h: string; m: string }[];
}

const KANJI_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;

function computeJpAux(word: string, engineReady: boolean): JpAuxInfo | null {
  if (!engineReady) return null;
  const chars: string[] = [];
  for (const ch of word) {
    if (ch === "々" && chars.length > 0) chars.push(chars[chars.length - 1]!);
    else if (KANJI_RE.test(ch)) chars.push(ch);
  }
  if (chars.length === 0) return null;
  const perChar: { ch: string; h: string; m: string }[] = [];
  for (const ch of chars) {
    const h = qingjian.lookupChar(ch, "heming")?.full ?? "";
    const m = qingjian.lookupChar(ch, "mingyu")?.full ?? "";
    const fh = h || m;
    const fm = m || h;
    if (!fh || fh.length < 2) return null;
    perChar.push({ ch, h: fh, m: fm });
  }
  const tag = (pick: "h" | "m") =>
    perChar.length === 1
      ? perChar[0]![pick].slice(0, 2)
      : perChar[0]![pick][0]! + perChar[1]![pick][0]!;
  return { hCode: tag("h"), mCode: tag("m"), perChar };
}

function shuffleArray<T>(src: readonly T[]): T[] {
  const arr = src.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

export function NaginataClient() {
  const { ready } = useQingjian();
  const [variant, setVariant] = React.useState<NaginataVariant>("sa");
  const [mapLayer, setMapLayer] = React.useState<MapLayer>("dual");
  const [activeKey, setActiveKey] = React.useState<string>("d");
  const [copied, setCopied] = React.useState(false);

  const vInfo = React.useMemo(() => getNaginataVariantInfo(variant), [variant]);

  // ===== Live Real-Chord Simulator =====
  const simSessionRef = React.useRef<NaginataSession | null>(null);
  if (!simSessionRef.current) simSessionRef.current = new NaginataSession("sa");
  const [simSnap, setSimSnap] = React.useState<NaginataSnapshot>(() => {
    const s = new NaginataSession("sa");
    for (const st of kanaToNaginataStrokes("とうきょう", "sa")) s.playChord(st.keys);
    simSessionRef.current = s;
    return s.getSnapshot();
  });
  const simInputRef = React.useRef<HTMLInputElement>(null);

  // ===== 4,973-Word Real-Corpus Naginata Drill =====
  const [jpWords, setJpWords] = React.useState<JpWordEntry[]>([]);
  const [wordsLoading, setWordsLoading] = React.useState(true);
  const [wordsError, setWordsError] = React.useState<string | null>(null);
  const [drillCat, setDrillCat] = React.useState<JpDrillCategory>("all");
  const [drillTier, setDrillTier] = React.useState<number>(300);
  const [drillShuffle, setDrillShuffle] = React.useState<boolean>(true);
  const [showGuide, setShowGuide] = React.useState<boolean>(true);
  const [shuffleSeed, setShuffleSeed] = React.useState<number>(0);
  const [drillPos, setDrillPos] = React.useState<number>(0);
  const [drillPeek, setDrillPeek] = React.useState<boolean>(false);
  const [drillFlash, setDrillFlash] = React.useState<"" | "ok">("");
  const [drillStats, setDrillStats] = React.useState({
    done: 0,
    streak: 0,
    totalMs: 0,
    totalKana: 0,
    totalStrokes: 0,
  });

  const drillSessionRef = React.useRef<NaginataSession | null>(null);
  if (!drillSessionRef.current) drillSessionRef.current = new NaginataSession("sa");
  const [drillSnap, setDrillSnap] = React.useState<NaginataSnapshot>(() =>
    drillSessionRef.current!.getSnapshot(),
  );
  const drillInputRef = React.useRef<HTMLInputElement>(null);
  const wordStartRef = React.useRef<number | null>(null);
  const flashTimerRef = React.useRef<number | null>(null);

  const handleVariantChange = React.useCallback((next: NaginataVariant) => {
    setVariant(next);
    simSessionRef.current!.setVariant(next);
    for (const st of kanaToNaginataStrokes("とうきょう", next)) {
      simSessionRef.current!.playChord(st.keys);
    }
    setSimSnap(simSessionRef.current!.getSnapshot());
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    drillSessionRef.current!.setVariant(next);
    setDrillSnap(drillSessionRef.current!.getSnapshot());
    setDrillFlash("");
    setDrillPeek(false);
    wordStartRef.current = null;
  }, []);

  React.useEffect(() => {
    let alive = true;
    loadJpWords()
      .then((list) => {
        if (!alive) return;
        setJpWords(list);
        setWordsLoading(false);
      })
      .catch((err) => {
        if (!alive) return;
        setWordsError(err instanceof Error ? err.message : "日语词库加载失败");
        setWordsLoading(false);
      });
    return () => {
      alive = false;
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  // Derived Key Inspector Data
  const curKeyMeta = vInfo.keyMeta[activeKey] ?? vInfo.keyMeta.d!;
  const curKeyChords = React.useMemo(() => {
    return vInfo.rules.filter(
      (r) =>
        (r.kana || r.punct) &&
        (r.pre.includes(activeKey) || r.keys.includes(activeKey)),
    );
  }, [activeKey, vInfo.rules]);

  // Derived Drill Corpus Data
  const catCounts = React.useMemo(() => {
    const counts: Record<JpDrillCategory, number> = {
      all: jpWords.length,
      basic: 0,
      pinyin: 0,
      palatal: 0,
      geminate: 0,
      katakana: 0,
      aux: 0,
      classic: 0,
    };
    for (const w of jpWords) {
      if (w.flags & JP_CAT_FLAG.basic) counts.basic++;
      if (w.flags & JP_CAT_FLAG.pinyin) counts.pinyin++;
      if (w.flags & JP_CAT_FLAG.palatal) counts.palatal++;
      if (w.flags & JP_CAT_FLAG.geminate) counts.geminate++;
      if (w.flags & JP_CAT_FLAG.katakana) counts.katakana++;
      if (w.flags & JP_CAT_FLAG.aux) counts.aux++;
      if (w.flags & JP_CAT_FLAG.classic) counts.classic++;
    }
    return counts;
  }, [jpWords]);

  const homophonesByKana = React.useMemo(() => {
    const map = new Map<string, string[]>();
    for (const w of jpWords) {
      if (!KANJI_RE.test(w.text)) continue;
      let arr = map.get(w.kana);
      if (!arr) {
        arr = [];
        map.set(w.kana, arr);
      }
      arr.push(w.text);
    }
    return map;
  }, [jpWords]);

  const drillPool = React.useMemo(() => {
    if (jpWords.length === 0) return [];
    const filtered =
      drillCat === "all"
        ? jpWords
        : jpWords.filter((w) => (w.flags & JP_CAT_FLAG[drillCat]) !== 0);
    const sliced = drillTier > 0 ? filtered.slice(0, drillTier) : filtered;
    void shuffleSeed;
    return drillShuffle ? shuffleArray(sliced) : sliced;
  }, [jpWords, drillCat, drillTier, drillShuffle, shuffleSeed]);

  const safePos = drillPool.length > 0 ? drillPos % drillPool.length : 0;
  const curWord = drillPool[safePos] ?? null;
  const curStrokes = React.useMemo(
    () => (curWord ? kanaToNaginataStrokes(curWord.kana, variant) : []),
    [curWord, variant],
  );
  const curStdRomaji = React.useMemo(
    () => (curWord ? kanaToStdRomaji(curWord.kana) : ""),
    [curWord],
  );
  const curAux = React.useMemo(
    () => (curWord ? computeJpAux(curWord.text, ready) : null),
    [curWord, ready],
  );
  const needAux = drillCat === "aux" && curAux !== null;
  const curHomophones = React.useMemo(() => {
    if (!curWord) return [];
    return (homophonesByKana.get(curWord.kana) ?? [])
      .filter((t) => t !== curWord.text)
      .slice(0, 6);
  }, [curWord, homophonesByKana]);

  // Compute how many leading strokes are already matched by user's current kana
  const matchedStrokes = React.useMemo(() => {
    let acc = "";
    let count = 0;
    for (const s of curStrokes) {
      if (drillSnap.kana.startsWith(acc + s.kana)) {
        acc += s.kana;
        count++;
      } else {
        break;
      }
    }
    return count;
  }, [curStrokes, drillSnap.kana]);

  // Live Aux Samples synchronized with local Qingjian dictionary
  const auxSamples = React.useMemo(() => {
    const base = [
      { word: "考証", kana: "こうしょう", hCode: "pd", mCode: "py" },
      { word: "高尚", kana: "こうしょう", hCode: "eq", mCode: "eq" },
      { word: "交渉", kana: "こうしょう", hCode: "mv", mCode: "mv" },
      { word: "関心", kana: "かんしん", hCode: "au", mCode: "lu" },
      { word: "橋", kana: "はし", hCode: "et", mCode: "et" },
      { word: "箸", kana: "はし", hCode: "wp", mCode: "wp" },
    ];
    return base.map((it) => {
      const aux = computeJpAux(it.word, ready);
      const strokes = kanaToNaginataStrokes(it.kana, variant);
      return {
        ...it,
        hCode: aux?.hCode ?? it.hCode,
        mCode: aux?.mCode ?? it.mCode,
        strokes,
      };
    });
  }, [ready, variant]);

  // ===== Simulator Key Handlers =====
  const handleSimKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    const sess = simSessionRef.current!;
    if (e.repeat) {
      e.preventDefault();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      sess.reset();
      setSimSnap(sess.getSnapshot());
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      setSimSnap(sess.handlePhysicalBackspace());
      return;
    }
    if (e.key === "'") {
      e.preventDefault();
      setSimSnap(sess.handleAuxTrigger());
      return;
    }
    if (sess.getSnapshot().aux !== null) {
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        setSimSnap(sess.handleAuxChar(e.key.toLowerCase()));
      }
      return;
    }
    if (e.key === "Shift") {
      setSimSnap(sess.handleShiftDown());
      return;
    }
    if (SHIFT_TO_BASE[e.key]) {
      e.preventDefault();
      setSimSnap(sess.pressShifted(SHIFT_TO_BASE[e.key]!));
      return;
    }
    const low = e.key === " " ? " " : e.key.toLowerCase();
    if (NAGINATA_MASK_SET.has(low)) {
      e.preventDefault();
      setSimSnap(sess.press(low));
    }
  };

  const handleSimKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const sess = simSessionRef.current!;
    if (sess.getSnapshot().aux !== null) return;
    const low = e.key === " " ? " " : (SHIFT_TO_BASE[e.key] ?? e.key.toLowerCase());
    if (NAGINATA_MASK_SET.has(low)) {
      e.preventDefault();
      setSimSnap(sess.release(low));
    }
  };

  const runSimPreset = (preset: (typeof SIM_PRESETS)[number]) => {
    const sess = simSessionRef.current!;
    sess.reset();
    for (const st of kanaToNaginataStrokes(preset.kana, variant)) {
      sess.playChord(st.keys);
    }
    if (preset.aux) {
      sess.handleAuxTrigger();
      for (const ch of preset.aux) sess.handleAuxChar(ch);
    }
    setSimSnap(sess.getSnapshot());
    simInputRef.current?.focus();
  };

  // ===== Drill Key Handlers & Pass Logic =====
  const resetDrillCurrent = React.useCallback(() => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    drillSessionRef.current!.reset();
    setDrillSnap(drillSessionRef.current!.getSnapshot());
    setDrillFlash("");
    setDrillPeek(false);
    wordStartRef.current = null;
  }, []);

  const jumpToPos = React.useCallback(
    (nextPos: number, focus = true) => {
      resetDrillCurrent();
      setDrillPos(
        drillPool.length > 0 ? ((nextPos % drillPool.length) + drillPool.length) % drillPool.length : 0,
      );
      if (focus) drillInputRef.current?.focus();
    },
    [drillPool.length, resetDrillCurrent],
  );

  const checkDrillPass = React.useCallback(
    (snap: NaginataSnapshot) => {
      if (!curWord || drillFlash === "ok") return;
      const kanaOk = snap.kana === curWord.kana;
      const auxOk =
        !needAux ||
        (snap.aux !== null && curAux !== null && (snap.aux === curAux.hCode || snap.aux === curAux.mCode));
      if (!kanaOk || !auxOk) return;

      const elapsed = Math.max(
        120,
        Math.min(20000, Math.round(performance.now() - (wordStartRef.current ?? performance.now()))),
      );
      const kanaLen = [...curWord.kana].length;
      const actualStrokes = Math.max(1, snap.strokes - (needAux ? 2 : 0));
      setDrillFlash("ok");
      setDrillStats((s) => ({
        done: s.done + 1,
        streak: s.streak + 1,
        totalMs: s.totalMs + elapsed,
        totalKana: s.totalKana + kanaLen,
        totalStrokes: s.totalStrokes + actualStrokes,
      }));
      flashTimerRef.current = window.setTimeout(() => {
        flashTimerRef.current = null;
        drillSessionRef.current!.reset();
        setDrillSnap(drillSessionRef.current!.getSnapshot());
        setDrillFlash("");
        setDrillPeek(false);
        wordStartRef.current = null;
        setDrillPos((p) => (drillPool.length > 0 ? (p + 1) % drillPool.length : 0));
      }, 180);
    },
    [curWord, drillFlash, needAux, curAux, drillPool.length],
  );

  const handleDrillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    if (!curWord || drillFlash === "ok") return;
    const sess = drillSessionRef.current!;
    if (e.repeat) {
      e.preventDefault();
      return;
    }
    if (e.key === "Shift") {
      const next = sess.handleShiftDown();
      setDrillSnap(next);
      checkDrillPass(next);
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      resetDrillCurrent();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      setDrillPeek(true);
      return;
    }
    if (e.key === "ArrowRight" && drillSnap.kana.length === 0 && drillSnap.aux === null) {
      e.preventDefault();
      setDrillStats((s) => ({ ...s, streak: 0 }));
      jumpToPos(safePos + 1);
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = sess.handlePhysicalBackspace();
      setDrillSnap(next);
      return;
    }
    if (e.key === "'") {
      e.preventDefault();
      if (wordStartRef.current === null) wordStartRef.current = performance.now();
      const next = sess.handleAuxTrigger();
      setDrillSnap(next);
      checkDrillPass(next);
      return;
    }
    if (sess.getSnapshot().aux !== null) {
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        if (wordStartRef.current === null) wordStartRef.current = performance.now();
        const next = sess.handleAuxChar(e.key.toLowerCase());
        setDrillSnap(next);
        checkDrillPass(next);
      }
      return;
    }
    if (e.key === "Shift") {
      setSimSnap(sess.handleShiftDown());
      return;
    }
    if (SHIFT_TO_BASE[e.key]) {
      e.preventDefault();
      if (wordStartRef.current === null) wordStartRef.current = performance.now();
      const next = sess.pressShifted(SHIFT_TO_BASE[e.key]!);
      setDrillSnap(next);
      checkDrillPass(next);
      return;
    }
    const low = e.key === " " ? " " : e.key.toLowerCase();
    if (NAGINATA_MASK_SET.has(low)) {
      e.preventDefault();
      if (wordStartRef.current === null) wordStartRef.current = performance.now();
      const next = sess.press(low);
      setDrillSnap(next);
      checkDrillPass(next);
    }
  };

  const handleDrillKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const sess = drillSessionRef.current!;
    if (sess.getSnapshot().aux !== null) return;
    const low = e.key === " " ? " " : (SHIFT_TO_BASE[e.key] ?? e.key.toLowerCase());
    if (NAGINATA_MASK_SET.has(low)) {
      e.preventDefault();
      const next = sess.release(low);
      setDrillSnap(next);
      checkDrillPass(next);
    }
  };

  const copyInstall = () => {
    void navigator.clipboard.writeText(INSTALL_CMD);
    setCopied(true);
    toast.success("安装命令已复制到剪贴板");
    window.setTimeout(() => setCopied(false), 1800);
  };

  const avgStrokePerKana =
    drillStats.totalKana > 0 ? (drillStats.totalStrokes / drillStats.totalKana).toFixed(2) : "—";

  return (
    <main className="relative pt-24 pb-24">
      <div className="qj-hero-ambient pointer-events-none fixed inset-0 -z-10 opacity-50" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Hero */}
        <header className="mb-10 flex flex-col gap-4 rounded-3xl border border-border/80 bg-card/85 p-6 shadow-sm backdrop-blur-md sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="gap-1 font-semibold">
                <Keyboard className="size-3.5" />
                qingjian_naginata v2.0
              </Badge>
              <Badge variant="secondary">10.29 亿真实语料退火 B</Badge>
              <Badge variant="outline">30 键 1 击 1 假名 · 拍均 0.96</Badge>
              <Badge variant="outline">单引号 &apos; 青简形码消歧</Badge>
            </div>
            <ToggleGroup
              type="single"
              value={variant}
              onValueChange={(v) => v && handleVariantChange(v as NaginataVariant)}
              variant="outline"
              size="sm"
            >
              <ToggleGroupItem value="sa" className="text-xs font-semibold">青简退火 B (推荐)</ToggleGroupItem>
              <ToggleGroupItem value="v16" className="text-xs">官方薙刀 v16</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            青简日语 · {vInfo.name} 同时打键手册与特训台
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            保留日本经典「薙刀式」的 <strong>30 键同时打键 + Space センターシフト + 异手食指浊/半浊 + 2/3 键拗音</strong> 零死记机制，
            采用 <strong>10.29 亿真实日语字符</strong>（C4 网页 + FineWeb-2 + 日语维基 + 青空文库，合计 12.95 亿假名音拍）20 线程模拟退火重排键位：
            在 <strong>Space 占比更低、単打更高</strong> 的前提下，跨指同指率暴降 <strong>-52%</strong>、2 排大跨跳降 <strong>-73%</strong>、左右手拉平至 <strong>49.5% : 50.5%</strong>。
            敲完假名按 <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">&apos;</code> 秒切青简双形码零翻页锁词，Rime 中按 <code>Ctrl+Shift+N</code> 可随时在退火 B / 官方 v16 / 罗马字间切换。
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button asChild size="sm">
              <a href="#simulator">
                <Zap data-icon="inline-start" />
                体验真同时打键模拟器
              </a>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <a href="#drill">
                <Sparkles data-icon="inline-start" />
                4,973 词实战特训
              </a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/japanese/">
                <Languages data-icon="inline-start" />
                对比：小鹤日语双拼
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/recite/">
                <BookOpen data-icon="inline-start" />
                去背青简字根
              </Link>
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[220px_minmax(0,1fr)]">
          {/* Sticky Left TOC */}
          <aside className="hidden xl:block">
            <nav
              aria-label="薙刀式手册目录"
              className="sticky top-24 flex flex-col gap-1 rounded-2xl border border-border/75 bg-card/80 p-3 backdrop-blur-md"
            >
              <div className="px-2.5 py-1 text-xs font-bold text-muted-foreground">手册目录</div>
              {TOC.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.title}
                </a>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <div className="flex min-w-0 flex-col gap-10">
            {/* ==================== 1. 1B CORPUS SA COMPARISON ==================== */}
            <section id="overview" className="scroll-mt-24">
              <h2 className="mb-3 text-2xl font-extrabold text-foreground">一 · 10.29 亿真实日语语料模拟退火实测</h2>
              <p className="mb-4 text-xs text-muted-foreground">
                语料构成：<strong>C4-JA + FineWeb-2 现代网页（4.57 亿字）</strong> + <strong>日语维基百科（3.52 亿字）</strong> +{" "}
                <strong>青空文庫文学全集（2.19 亿字）</strong> = <strong>1,028,538,013</strong> 原始日语字符 → UniDic 全量形态素假名化{" "}
                <strong>12.95 亿音拍 / 12.36 亿真实二元转移</strong>：
              </p>

              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { k: "跨指同指率 (SFB)", v: "6.54%", sub: "较 v16 (13.61%) -52%" },
                  { k: "同指 2 排大跳", v: "0.51%", sub: "较 v16 (1.90%) -73%" },
                  { k: "中排基准行占比", v: "58.1%", sub: "较 v16 (49.5%) +8.6%" },
                  { k: "左右手负载均衡", v: "49.5 : 50.5", sub: "v16 为 44.1 : 55.9" },
                ].map((m) => (
                  <Card key={m.k} className="border-primary/30 bg-card/90">
                    <CardContent className="p-4">
                      <div className="text-[11px] font-medium text-muted-foreground">{m.k}</div>
                      <div className="mt-1 font-mono text-2xl font-extrabold text-primary">{m.v}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">{m.sub}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="border-border/80 bg-card/90">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">同口径硬核对比：青简退火 B vs 官方薙刀式 v16</CardTitle>
                  <CardDescription className="text-xs">
                    严格锁定全部 26 单打主位且硬限 Space 占比低于原版 v16，全维度无短板帕累托占优
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>指标（12.95 亿音拍实测）</TableHead>
                        <TableHead className="w-32 font-mono">官方薙刀 v16</TableHead>
                        <TableHead className="w-36 font-mono text-primary">青简退火 B</TableHead>
                        <TableHead className="w-40">相对提升</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {BENCH_ROWS.map((r) => (
                        <TableRow key={r.label}>
                          <TableCell className="text-xs font-medium text-foreground">{r.label}</TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">{r.v16}</TableCell>
                          <TableCell className="font-mono text-xs font-bold text-primary">{r.sa}</TableCell>
                          <TableCell className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{r.delta}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </section>

            {/* ==================== 2. INTERACTIVE 30-KEY KEYMAP ==================== */}
            <section id="keymap" className="scroll-mt-24">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold text-foreground">二 · 30 键五层交互键盘图（{vInfo.shortName}）</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    切换下方 5 个图层查看単打 / Space 双层 / 浊音 / 半浊音 / 拗音与文学标点，点击任意键查看全族派生和弦：
                  </p>
                </div>
                <ToggleGroup
                  type="single"
                  value={mapLayer}
                  onValueChange={(v) => v && setMapLayer(v as MapLayer)}
                  variant="outline"
                  size="sm"
                >
                  <ToggleGroupItem value="dual" className="text-xs">単打 + Space</ToggleGroupItem>
                  <ToggleGroupItem value="daku" className="text-xs">濁音 J/F</ToggleGroupItem>
                  <ToggleGroupItem value="handaku" className="text-xs">半濁音 M/V</ToggleGroupItem>
                  <ToggleGroupItem value="youon" className="text-xs">拗音/小書</ToggleGroupItem>
                  <ToggleGroupItem value="punct" className="text-xs">标点 J+K</ToggleGroupItem>
                </ToggleGroup>
              </div>

              <Card className="border-border/80 bg-card/90 shadow-sm">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-2 overflow-x-auto pb-1">
                    {NAGINATA_ROWS.map((row, ri) => (
                      <div
                        key={ri}
                        className="flex min-w-[600px] justify-center gap-1.5"
                        style={{ paddingLeft: ri === 1 ? 16 : ri === 2 ? 36 : 0 }}
                      >
                        {row.map((k) => {
                          const meta = vInfo.keyMeta[k]!;
                          const selected = activeKey === k;
                          const isLeft = meta.hand === "L";

                          let centerText = meta.single;
                          let cornerText = meta.shift;
                          let isModKey = false;
                          let dimKey = false;

                          if (mapLayer === "daku") {
                            isModKey = k === "j" || k === "f";
                            centerText = isModKey ? (k === "j" ? "左濁J" : "右濁F") : (meta.daku?.kana ?? "");
                            cornerText = meta.daku ? `${meta.daku.mod.toUpperCase()}+` : "";
                            dimKey = !isModKey && !meta.daku;
                          } else if (mapLayer === "handaku") {
                            isModKey = k === "m" || k === "v";
                            centerText = isModKey ? (k === "m" ? "左半M" : "右半V") : (meta.handaku?.kana ?? "");
                            cornerText = meta.handaku ? `${meta.handaku.mod.toUpperCase()}+` : "";
                            dimKey = !isModKey && !meta.handaku;
                          } else if (mapLayer === "youon") {
                            const yModKeys = variant === "sa" ? ["u", "p", "o", "q"] : ["h", "p", "i", "q"];
                            isModKey = yModKeys.includes(k);
                            centerText = vInfo.youonDisplay[k] ?? "";
                            cornerText = isModKey ? "修饰" : vInfo.youonDisplay[k] ? (variant === "sa" ? "+U/P/O" : "+H/P/I") : "";
                            dimKey = !vInfo.youonDisplay[k];
                          } else if (mapLayer === "punct") {
                            isModKey = k === "j" || k === "k";
                            centerText = vInfo.punctDisplay[k] ?? "";
                            cornerText = !isModKey && vInfo.punctDisplay[k] ? "JK+" : "";
                            dimKey = !vInfo.punctDisplay[k];
                          }

                          return (
                            <button
                              key={k}
                              type="button"
                              onClick={() => setActiveKey(k)}
                              className={cn(
                                "group relative flex h-16 w-[56px] shrink-0 flex-col justify-between rounded-xl border p-1.5 text-left transition-all",
                                isLeft
                                  ? "border-emerald-500/25 bg-background/85"
                                  : "border-sky-500/25 bg-background/85",
                                isModKey && "border-amber-500/70 bg-amber-500/12",
                                dimKey && "opacity-35",
                                selected
                                  ? "scale-[1.03] border-primary bg-primary/12 shadow-sm ring-2 ring-primary/35 opacity-100"
                                  : "hover:border-primary/50 hover:opacity-100",
                              )}
                            >
                              <div className="flex items-center justify-between gap-0.5 leading-none">
                                <span className="font-mono text-[11px] font-bold uppercase text-muted-foreground">
                                  {k}
                                </span>
                                {cornerText && (
                                  <span
                                    className={cn(
                                      "rounded px-1 py-0.2 text-[10px] font-bold leading-tight",
                                      mapLayer === "dual"
                                        ? "bg-primary/12 text-primary"
                                        : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                                    )}
                                  >
                                    {cornerText}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-end justify-between">
                                <span
                                  className={cn(
                                    "font-extrabold leading-none text-foreground",
                                    centerText.length >= 4 ? "text-[11px]" : centerText.length >= 2 ? "text-xs" : "text-lg",
                                    meta.singleKind === "func" && mapLayer === "dual" && "text-xs font-mono text-amber-600 dark:text-amber-400",
                                  )}
                                >
                                  {centerText || "·"}
                                </span>
                                {mapLayer === "dual" && meta.role && (
                                  <span className="text-[9px] font-semibold text-muted-foreground">
                                    {meta.role}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ))}

                    {/* Centered Space Bar */}
                    <div className="mt-1 flex min-w-[600px] justify-center">
                      <div className="flex h-10 w-80 items-center justify-center gap-2 rounded-xl border border-primary/45 bg-primary/8 px-4 text-xs font-semibold text-primary">
                        <Layers className="size-3.5" />
                        <span>Space · センターシフト（按住出右上角双层假名 · 单独轻按确认）</span>
                      </div>
                    </div>
                  </div>

                  {/* Selected Key Detail Inspector */}
                  <div className="mt-4 flex flex-col gap-3 rounded-2xl border bg-muted/35 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-grid size-9 place-items-center rounded-xl bg-primary font-mono text-lg font-extrabold uppercase text-primary-foreground">
                        {curKeyMeta.key}
                      </span>
                      <Badge variant="outline">
                        {curKeyMeta.hand === "L" ? "左手区（浊音配 J / 半浊配 M）" : "右手区（浊音配 F / 半浊配 V）"}
                      </Badge>
                      <Badge variant="secondary">単打：{curKeyMeta.single}</Badge>
                      {curKeyMeta.shift && <Badge variant="secondary">Space+{curKeyMeta.key}：{curKeyMeta.shift}</Badge>}
                      {curKeyMeta.daku && (
                        <Badge className="bg-amber-500/15 text-amber-800 hover:bg-amber-500/20 dark:text-amber-300">
                          浊音 {curKeyMeta.daku.mod.toUpperCase()}+{curKeyMeta.key} → {curKeyMeta.daku.kana}
                        </Badge>
                      )}
                      {curKeyMeta.handaku && (
                        <Badge className="bg-rose-500/15 text-rose-800 hover:bg-rose-500/20 dark:text-rose-300">
                          半浊音 {curKeyMeta.handaku.mod.toUpperCase()}+{curKeyMeta.key} → {curKeyMeta.handaku.kana}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">{curKeyMeta.note}</p>
                    {curKeyChords.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {curKeyChords.slice(0, 18).map((r, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-0.5 font-mono text-xs"
                          >
                            <span className="text-muted-foreground">{formatChordKeys([...r.pre, ...r.keys])}</span>
                            <span className="text-primary">→</span>
                            <strong className="font-sans text-foreground">{r.kana ?? r.punct}</strong>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* ==================== 3. CHORD DERIVATION SUMMARY ==================== */}
            <section id="rules" className="scroll-mt-24">
              <h2 className="mb-3 text-2xl font-extrabold text-foreground">三 · 同时打键派生规律（{vInfo.shortName} · 4 条口诀管全盘）</h2>
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {(variant === "sa"
                  ? [
                      {
                        badge: "濁音 / 半濁音",
                        title: "异手食指规则（零同手扭曲）",
                        lines: [
                          "左手假名 + 右手食指 J → 浊音（j+s=じ · j+d=ぎ · j+f=で · j+g=ど · j+e=ぐ）",
                          "右手假名 + 左手食指 F → 浊音（f+l=が · f+n=ざ · f+m=だ · f+;=ば · f+i+,=ゔ）",
                          "食指下移一排成半浊音：M + 左手 (m+z=ぴ · m+r=ぽ) · V + 右手 (v+;=ぱ · v+/=ぷ · v+.=ぺ)",
                        ],
                      },
                      {
                        badge: "2 / 3 键拗音",
                        title: "左手声母 + 右手上排 U(ゃ) / P(ゅ) / O(ょ)",
                        lines: [
                          "2 键清拗：d+u/p/o=きゃきゅきょ · s+u/p/o=しゃしゅしょ · x+u/p/o=ちゃちゅちょ",
                          "全部 7 组拗音声母在左手、3 组拗音母音齐聚右手上排 U/P/O，跨手零交叉",
                          "再同步按下 J 或 M 即成 3 键浊/半浊拗：j+s+o=じょ · j+d+o=ぎょ · m+z+p=ぴゅ",
                        ],
                      },
                      {
                        badge: "小書き与外来音",
                        title: "Q 小書き + 3 键外来音零冲突直出",
                        lines: [
                          "小書き：q+j/d/i/a/h=ぁぃぅぇぉ · q+u/p/o=ゃゅょ · q+m=ゎ · q+l/c=ヵヶ",
                          "青简古典零冲突扩展：q+w=ゐ (wyi) · q+e=ゑ (wye)",
                          "高频外来音：m+f+d=てぃ · j+f+d=でぃ · m+s+a=しぇ · v+/+j/d/a/h/p=ふぁ..ふゅ · v+i+d/a/h=うぃ/うぇ/うぉ",
                        ],
                      },
                      {
                        badge: "文学标点与效率",
                        title: "J+K 全套标点零冲突 + k[ん/っ] 黄金配对",
                        lines: [
                          "效率键：u=原子退格 · m+v=Enter 确认 · t/y=候选上/下移 · Space+s=、 · Space+v=。",
                          "文学标点 (J+K+左手)：d=？ c=！ f=「 v=」 s=『 x=』 g=（ b=） e=《》 a=…… z=―― t=・ w=／",
                          "防误触设计：高速滚键 j→k 仍精准出「あん」，全套 181 条规则零碰撞",
                        ],
                      },
                    ]
                  : [
                      {
                        badge: "濁音 / 半濁音",
                        title: "异手食指规则（零同手扭曲）",
                        lines: [
                          "左手假名 + 右手食指 J → 浊音（j+f=が · j+r=じ · j+e=で · j+c=ば）",
                          "右手假名 + 左手食指 F → 浊音（f+u=ざ · f+n=だ · f+h=ぐ · f+;=ぶ · f+l+;=ゔ）",
                          "食指下移一排成半浊音：M + 左手 (m+c/x/z=ぱぴぽ) · V + 右手 (v+;/p=ぷぺ)",
                        ],
                      },
                      {
                        badge: "2 / 3 键拗音",
                        title: "左手声母 + 右手 H(ゃ) / P(ゅ) / I(ょ)",
                        lines: [
                          "2 键清拗：w+h/p/i=きゃきゅきょ · r+h/p/i=しゃしゅしょ · g+h/p/i=ちゃちゅちょ",
                          "v16 み行拗音移至 s 键：s+h/p/i=みゃみゅみょ（彻底解放 b 键 そ）",
                          "再同步按下 J 或 M 即成 3 键浊/半浊拗：j+r+i=じょ · j+w+i=ぎょ · m+x+p=ぴゅ",
                        ],
                      },
                      {
                        badge: "小書き与外来音",
                        title: "Q 小書き + 3 键外来音一击直出",
                        lines: [
                          "小書き：q+j/k/l/o/n=ぁぃぅぇぉ · q+h/p/i=ゃゅょ · q+.=ゎ · q+f/s=ヵヶ",
                          "青简古典零冲突扩展：q+w=ゐ (wyi) · q+e=ゑ (wye)",
                          "高频外来音：m+e+k=てぃ · j+e+k=でぃ · m+r+o=しぇ · v+;+j/k/o/n/p=ふぁ..ふゅ · v+l+k/o/n=うぃ/うぇ/うぉ",
                        ],
                      },
                      {
                        badge: "文学标点与效率",
                        title: "J+K 标点扩展 + 主区退格确认",
                        lines: [
                          "效率四键：u=原子退格 · m+v=Enter 确认 · t/y=候选上/下移 · Space+v/m=、/。",
                          "文学标点 (J+K+左手)：d=？ c=！ f=「 v=」 s=『 x=』 g=（ b=） a=…… z=―― t=・ w=／",
                          "防误触设计：高速滚键 j→k 仍精准出「あい」，且保留 j+k+e =「でぃ」零冲突",
                        ],
                      },
                    ]
                ).map((c) => (
                  <Card key={c.title} className="border-border/80 bg-card/90">
                    <CardHeader className="pb-2">
                      <Badge variant="secondary" className="w-fit">{c.badge}</Badge>
                      <CardTitle className="mt-1.5 text-base">{c.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-1.5 text-xs leading-relaxed text-muted-foreground">
                      {c.lines.map((l) => (
                        <div key={l}>• {l}</div>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* ==================== 4. LIVE PHYSICAL CHORD SIMULATOR ==================== */}
            <section id="simulator" className="scroll-mt-24">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold text-foreground">四 · 真同时打键实时模拟器（1:1 复刻 Rime 内核）</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    点进输入框用<strong>真实物理键盘同时按下多键</strong>（{variant === "sa" ? <>如按住 <code>Space</code> 连打 <code>d f l</code>，或同时按 <code>d+o</code> 出 <code>きょ</code></> : <>如按住 <code>Space</code> 连打 <code>u d j</code>，或同时按 <code>w+i</code> 出 <code>きょ</code></>}，按 <code>&apos;</code> 进青简形码区）：
                  </p>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  {simSnap.lastEvent || "等待敲击…"}
                </Badge>
              </div>

              <Card className="border-primary/35 bg-card/92 shadow-md">
                <CardContent className="flex flex-col gap-4 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={simInputRef}
                      type="text"
                      value={simSnap.kana + (simSnap.aux !== null ? `;${simSnap.aux}` : "")}
                      onChange={() => {}}
                      onKeyDown={handleSimKeyDown}
                      onKeyUp={handleSimKeyUp}
                      onBlur={() => {
                        simSessionRef.current!.clearChordsOnly();
                        setSimSnap(simSessionRef.current!.getSnapshot());
                      }}
                      placeholder="英文状态下直接敲薙刀式和弦（Space=双层, u=退格, '=形码）…"
                      className="h-11 min-w-0 flex-1 rounded-xl border-2 border-input bg-background px-4 font-sans text-base font-bold outline-none focus:border-primary"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSimSnap(simSessionRef.current!.handlePhysicalBackspace());
                        simInputRef.current?.focus();
                      }}
                    >
                      <Delete data-icon="inline-start" />
                      退格 (u)
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        simSessionRef.current!.reset();
                        setSimSnap(simSessionRef.current!.getSnapshot());
                        simInputRef.current?.focus();
                      }}
                    >
                      <RotateCcw data-icon="inline-start" />
                      清空
                    </Button>
                  </div>

                  {/* Live State Readout */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="rounded-xl border bg-background/85 p-3">
                      <div className="text-[11px] font-semibold text-muted-foreground">当前按住的物理键</div>
                      <div className="mt-1.5 flex min-h-7 flex-wrap items-center gap-1 font-mono text-xs">
                        {simSnap.pressed.length > 0 ? (
                          simSnap.pressed.map((k) => (
                            <Badge key={k} className="font-mono">
                              {k === " " ? "Space" : k.toUpperCase()}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-muted-foreground">（松开状态）</span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border bg-background/85 p-3">
                      <div className="text-[11px] font-semibold text-muted-foreground">
                        底层推入 Rime (jaroomaji)
                      </div>
                      <div className="mt-1.5 min-h-7 break-all font-mono text-sm font-bold text-foreground">
                        {simSnap.romaji || "—"}
                        {simSnap.aux !== null && (
                          <span className="ml-1 text-primary">;{simSnap.aux}</span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-primary/35 bg-primary/5 p-3">
                      <div className="text-[11px] font-semibold text-primary">
                        实时输出假名（{simSnap.strokes} 击）
                      </div>
                      <div className="mt-1.5 flex min-h-7 flex-wrap items-center gap-1.5 text-lg font-extrabold text-foreground">
                        <span>{simSnap.kana || "—"}</span>
                        {simSnap.aux !== null && (
                          <Badge className="font-mono text-xs">青简 ;{simSnap.aux || "…"}</Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Mini Real-Time Keypress Visualizer */}
                  <div className="rounded-2xl border bg-muted/30 p-3">
                    <div className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>实时物理键位亮灯监控（点虚拟键可单键体验，真键盘支持 2/3 键同时按下）</span>
                      <span className="font-mono">
                        {simSnap.aux !== null ? "QWERTY 青简形码透传中" : `${vInfo.shortName} 和弦引擎就绪`}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 overflow-x-auto">
                      {NAGINATA_ROWS.map((row, ri) => (
                        <div key={ri} className="flex gap-1" style={{ paddingLeft: ri === 1 ? 10 : ri === 2 ? 22 : 0 }}>
                          {row.map((k) => {
                            const down = simSnap.pressed.includes(k);
                            const meta = vInfo.keyMeta[k]!;
                            return (
                              <button
                                key={k}
                                type="button"
                                onClick={() => {
                                  const sess = simSessionRef.current!;
                                  if (sess.getSnapshot().aux !== null && /^[a-z]$/.test(k)) {
                                    setSimSnap(sess.handleAuxChar(k));
                                  } else {
                                    setSimSnap(sess.playChord([k]));
                                  }
                                  simInputRef.current?.focus();
                                }}
                                className={cn(
                                  "flex h-9 w-11 flex-col items-center justify-center rounded-lg border text-[10px] transition-all",
                                  down
                                    ? "scale-95 border-primary bg-primary text-primary-foreground shadow-sm"
                                    : "border-border/75 bg-background/90 text-foreground hover:border-primary/45",
                                )}
                              >
                                <span className="font-mono text-[9px] uppercase opacity-65">{k}</span>
                                <span className="font-bold leading-none">{meta.single}</span>
                              </button>
                            );
                          })}
                        </div>
                      ))}
                      <div
                        className={cn(
                          "mt-0.5 flex h-7 w-56 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold transition-all",
                          simSnap.pressed.includes(" ")
                            ? "scale-98 border-primary bg-primary text-primary-foreground"
                            : "border-border/75 bg-background/90 text-muted-foreground",
                        )}
                      >
                        Space (センターシフト)
                      </div>
                    </div>
                  </div>

                  {/* 1-Click Demo Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-xs font-semibold text-muted-foreground">一键演示和弦：</span>
                    {SIM_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => runSimPreset(p)}
                        title={p.note}
                        className="inline-flex items-center gap-1 rounded-lg border bg-background px-2.5 py-1 text-xs transition-colors hover:border-primary/50 hover:bg-primary/5"
                      >
                        <span className="font-semibold text-foreground">{p.label}</span>
                        <span className="text-[11px] text-muted-foreground">{p.note}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* ==================== 5. 6-LESSON PROGRESSIVE COURSE ==================== */}
            <section id="lessons" className="scroll-mt-24">
              <h2 className="mb-3 text-2xl font-extrabold text-foreground">五 · 6 课循序渐进速成路线</h2>
              <p className="mb-4 text-xs text-muted-foreground">
                每个例词的按键和弦均由当前 <strong>{vInfo.shortName}</strong> 引擎实时反解，每天练 1 课、约 1 周即可自然盲打现代日语：
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {getNaginataLessons(variant).map((lesson) => (
                  <Card key={lesson.step} className="border-border/80 bg-card/90">
                    <CardHeader className="pb-2">
                      <Badge variant="secondary" className="w-fit font-mono">{lesson.step}</Badge>
                      <CardTitle className="mt-1.5 text-base">{lesson.title}</CardTitle>
                      <CardDescription className="text-xs">{lesson.subtitle}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                      <div className="flex flex-col gap-1.5">
                        {lesson.examples.map((ex) => {
                          const strokes = kanaToNaginataStrokes(ex.kana, variant);
                          return (
                            <div
                              key={ex.word}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background/80 px-2.5 py-1.5 text-xs"
                            >
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-foreground">{ex.word}</span>
                                <span className="text-muted-foreground">{ex.kana}</span>
                              </div>
                              <div className="flex flex-wrap items-center gap-1 font-mono">
                                {strokes.map((st, idx) => (
                                  <span
                                    key={idx}
                                    className="rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary"
                                  >
                                    {st.label}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">{lesson.tip}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* ==================== 6. QINGJIAN AUX FUSION ==================== */}
            <section id="shape-fusion" className="scroll-mt-24">
              <h2 className="mb-3 text-2xl font-extrabold text-foreground">六 · 单引号 &apos; 青简形码消歧与反查读音</h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">为什么改用单引号 <code>&apos;</code> 触发消歧？</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2 text-xs leading-relaxed text-muted-foreground">
                    <div>• 薙刀式中分号 <code className="text-foreground">;</code> 已担任高频长音 <code>ー</code> 与 <code>ふ / ぶ / ぷ</code>，因此本方案自动把青简消歧键顺移至右侧紧邻的<strong className="text-foreground">单引号 <code>&apos;</code></strong>。</div>
                    <div>• 按下 <code>&apos;</code> 后底层自动推入 <code>;</code> 并<strong>瞬时暂停薙刀式和弦、切回标准 QWERTY 透传</strong>，直接敲青简和鸣或鸣玉二码（如 <code>&apos;pd</code>）即可精准锁死候选，零肌肉冲突。</div>
                  </CardContent>
                </Card>

                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">反引号 <code>`</code> 直出 103,404 字 + 12,325 字读音反查</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2 text-xs leading-relaxed text-muted-foreground">
                    <div>• 音节首按 <code>`</code> 同样自动切回 QWERTY 青简码透传，直出 Unicode 18.0 全字集汉字并在候选右侧展示 <code>kanjidic2</code> 音读/训读。</div>
                    <div>• 编码中按 <code>Ctrl+O</code> 即时切换 JIS 新/旧字体，按 <code>Ctrl+J</code> 开关常驻青简形码提示，按 <code>Ctrl+Shift+N</code> 随时切回罗马字。</div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-4 border-border/80 bg-card/90">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">真实同音词薙刀式 + 青简消歧示例（实时同步本机青简拆表）</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {auxSamples.map((s) => (
                      <div
                        key={s.word}
                        className="flex items-center justify-between gap-2 rounded-xl border bg-background/85 px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="text-base font-bold text-foreground">{s.word}</span>
                          <span className="ml-1.5 text-muted-foreground">{s.kana}</span>
                        </div>
                        <div className="flex items-center gap-1 font-mono">
                          <span className="text-[11px] text-muted-foreground">
                            {s.strokes.map((st) => st.label).join(" ")}
                          </span>
                          <Badge variant="secondary" className="text-primary">
                            &apos;{s.hCode}
                          </Badge>
                          {s.mCode !== s.hCode && (
                            <Badge variant="outline" className="text-[10px]">/{s.mCode}</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* ==================== 7. 4,973-WORD REAL-CORPUS DRILL ==================== */}
            <section id="drill" className="scroll-mt-24">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold text-foreground">
                    七 · 真实词库{vInfo.shortName}特训台（{jpWords.length > 0 ? jpWords.length.toLocaleString() : "4,973"} 词）
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    动态加载真实 <strong>Mozc × JMdict × 古典文语</strong> 词库（零硬编码，4,973/4,973 词已验证 100% 薙刀式可打）：逐拍高亮和弦引导，原生支持真同时打键与 <code>&apos;</code> 青简形码消歧。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline" className="font-mono">
                    词池 {drillPool.length.toLocaleString()} 词
                  </Badge>
                  <Badge variant="secondary" className="font-mono">
                    已完成 {drillStats.done}
                  </Badge>
                </div>
              </div>

              <Card className="border-border/80 bg-card/92 shadow-md">
                <CardContent className="flex flex-col gap-5 p-5 sm:p-6">
                  {/* 8 Dynamic Category Filter Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {JP_DRILL_CATEGORIES.map((cat) => {
                      const active = drillCat === cat.id;
                      const cnt = catCounts[cat.id];
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setDrillCat(cat.id);
                            setDrillPos(0);
                            resetDrillCurrent();
                            drillInputRef.current?.focus();
                          }}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-all",
                            active
                              ? "border-primary bg-primary text-primary-foreground shadow-xs"
                              : "border-border/80 bg-background/80 text-muted-foreground hover:border-primary/45 hover:text-foreground",
                          )}
                        >
                          <span>{NAGINATA_CAT_LABELS[cat.id]}</span>
                          <span
                            className={cn(
                              "rounded-md px-1 py-0.2 font-mono text-[10px]",
                              active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground",
                            )}
                          >
                            {wordsLoading ? "…" : cnt.toLocaleString()}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Toolbar: Tiers, Guide Switch, Shuffle, Live Stats */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/35 px-3.5 py-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="flex items-center gap-1">
                        {DRILL_TIERS.map((t) => (
                          <button
                            key={t.value}
                            type="button"
                            onClick={() => {
                              setDrillTier(t.value);
                              setDrillPos(0);
                              resetDrillCurrent();
                              drillInputRef.current?.focus();
                            }}
                            className={cn(
                              "rounded-lg px-2 py-1 font-mono text-[11px] font-semibold transition-colors",
                              drillTier === t.value
                                ? "bg-foreground text-background"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground",
                            )}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      <Separator orientation="vertical" className="hidden h-4 sm:block" />

                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-muted-foreground">
                        <Switch
                          size="sm"
                          checked={showGuide}
                          onCheckedChange={setShowGuide}
                        />
                        <span>和弦引导</span>
                      </label>

                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-muted-foreground">
                        <Switch
                          size="sm"
                          checked={drillShuffle}
                          onCheckedChange={(v) => {
                            setDrillShuffle(v);
                            setDrillPos(0);
                            resetDrillCurrent();
                          }}
                        />
                        <span>乱序</span>
                      </label>

                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => {
                          setDrillShuffle(true);
                          setShuffleSeed((s) => s + 1);
                          setDrillPos(0);
                          resetDrillCurrent();
                          drillInputRef.current?.focus();
                        }}
                      >
                        <Shuffle className="size-3.5" data-icon="inline-start" />
                        洗牌
                      </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Flame className={cn("size-3.5", drillStats.streak >= 3 ? "text-amber-500" : "text-muted-foreground")} />
                        连击 <strong className="text-foreground">{drillStats.streak}</strong>
                      </span>
                      <span>
                        均速 <strong className="text-foreground">
                          {drillStats.done > 0 ? Math.round(drillStats.totalMs / drillStats.done) : "—"}
                        </strong> ms
                      </span>
                      <span>
                        拍均 <strong className="text-emerald-600 dark:text-emerald-400">{avgStrokePerKana}</strong> 击/假名
                      </span>
                    </div>
                  </div>

                  {/* Main Fixed-Height Practice Stage */}
                  {wordsLoading ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
                      <Skeleton className="h-10 w-40 rounded-xl" />
                      <Skeleton className="h-5 w-56 rounded-lg" />
                      <Skeleton className="h-12 w-full max-w-md rounded-xl" />
                      <span className="text-xs text-muted-foreground">正在流式加载 4,973 条真实日语词库…</span>
                    </div>
                  ) : wordsError || !curWord ? (
                    <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                      <span>{wordsError ?? "当前筛选条件下暂无词条"}</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4 py-1">
                      {/* Meta & Ratio Badges */}
                      <div className="flex min-h-6 flex-wrap items-center justify-center gap-1.5">
                        <Badge variant="outline" className="font-mono text-[11px]">
                          #{safePos + 1} / {drillPool.length}
                        </Badge>
                        <Badge variant="secondary" className="font-mono text-[11px]">
                          罗马字 {curStdRomaji.length} 键 → 薙刀式 {curStrokes.length} 击
                        </Badge>
                        {drillSnap.pressed.length > 0 && (
                          <Badge className="font-mono text-[11px]">
                            按住 {formatChordKeys(drillSnap.pressed)}
                          </Badge>
                        )}
                      </div>

                      {/* Target Word */}
                      <motion.div
                        key={`${curWord.text}-${curWord.kana}-${safePos}`}
                        initial={{ scale: 0.96, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.14 }}
                        className="flex min-h-[108px] flex-col items-center justify-center gap-1 text-center"
                      >
                        <div className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                          {curWord.text}
                        </div>
                        <div className="text-lg font-semibold text-primary">{curWord.kana}</div>
                        <div className="text-xs text-muted-foreground">
                          {needAux
                            ? "同音汉字消歧：请先用薙刀式拼出假名，再按单引号 ' + 青简二码（和鸣/鸣玉双兼容）"
                            : `标准罗马字 ${curStdRomaji}（${curStdRomaji.length} 键）→ 薙刀式仅需 ${curStrokes.length} 次同时打键`}
                        </div>
                      </motion.div>

                      {/* Competing Homophones Strip (fixed height) */}
                      <div className="flex min-h-7 flex-wrap items-center justify-center gap-1.5 text-xs">
                        {curHomophones.length > 0 ? (
                          <>
                            <span className="text-muted-foreground">同音词库竞争：</span>
                            {curHomophones.map((peer) => (
                              <span
                                key={peer}
                                className="rounded-md border border-border/70 bg-muted/45 px-1.5 py-0.5 text-foreground"
                              >
                                {peer}
                              </span>
                            ))}
                          </>
                        ) : (
                          <span className="text-muted-foreground/75">
                            Space 按住触发センターシフト · 亦支持 Shift+键 · u 原子退格
                          </span>
                        )}
                      </div>

                      {/* Live Stroke-by-Stroke Chord Progress Guide (fixed min-height) */}
                      <div className="flex min-h-11 flex-wrap items-center justify-center gap-1.5">
                        {showGuide || drillPeek ? (
                          <>
                            {curStrokes.map((st, idx) => {
                              const done = idx < matchedStrokes;
                              const active = idx === matchedStrokes;
                              return (
                                <span
                                  key={idx}
                                  className={cn(
                                    "inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-xs transition-all",
                                    done && "border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
                                    active && "scale-105 border-primary bg-primary text-primary-foreground font-bold shadow-xs",
                                    !done && !active && "border-border/75 bg-background text-muted-foreground",
                                  )}
                                >
                                  <span>{st.label}</span>
                                  <span className="font-sans text-[11px] opacity-85">{st.kana}</span>
                                </span>
                              );
                            })}
                            {needAux && curAux && (
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-xs font-bold",
                                  matchedStrokes >= curStrokes.length
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-amber-500/45 bg-amber-500/12 text-amber-700 dark:text-amber-300",
                                )}
                              >
                                &apos;{curAux.hCode}
                                {curAux.mCode !== curAux.hCode && `/${curAux.mCode}`}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            盲打模式：按 <kbd className="rounded border px-1 font-mono">Tab</kbd> 临时看本词和弦拆解，或开启上方「和弦引导」
                          </span>
                        )}
                      </div>

                      {/* Real Simultaneous-Chord Input */}
                      <div className="flex w-full max-w-md items-center gap-2">
                        <input
                          ref={drillInputRef}
                          type="text"
                          value={drillSnap.kana + (drillSnap.aux !== null ? `;${drillSnap.aux}` : "")}
                          onChange={() => {}}
                          onKeyDown={handleDrillKeyDown}
                          onKeyUp={handleDrillKeyUp}
                          onBlur={() => {
                            drillSessionRef.current!.clearChordsOnly();
                            setDrillSnap(drillSessionRef.current!.getSnapshot());
                          }}
                          placeholder={
                            needAux
                              ? "真同时打键拼出假名 + ' + 青简二码…"
                              : "英文状态下直接用薙刀式同时打键…"
                          }
                          className={cn(
                            "h-12 min-w-0 flex-1 rounded-xl border-2 bg-background px-4 text-center font-sans text-lg font-bold outline-none transition-colors",
                            drillFlash === "ok"
                              ? "border-emerald-500 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                              : "border-input focus:border-primary",
                          )}
                        />
                      </div>

                      {/* Live Status Feedback (fixed min-height) */}
                      <div className="flex min-h-8 flex-wrap items-center justify-center gap-2.5 text-sm">
                        <span className="text-muted-foreground">当前拼出：</span>
                        <span className="font-bold text-foreground">{drillSnap.kana || "—"}</span>
                        {drillSnap.aux !== null && (
                          <Badge variant="outline" className="font-mono text-xs text-primary">
                            ;{drillSnap.aux || "…"}
                          </Badge>
                        )}
                        {drillFlash === "ok" ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-4" /> 正确！
                          </span>
                        ) : needAux && drillSnap.kana === curWord.kana && drillSnap.aux === null ? (
                          <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                            假名已就绪 → 请按 <code>&apos;</code> + 青简二码
                          </span>
                        ) : needAux &&
                          drillSnap.kana === curWord.kana &&
                          (drillSnap.aux?.length ?? 0) >= 2 &&
                          curAux &&
                          drillSnap.aux !== curAux.hCode &&
                          drillSnap.aux !== curAux.mCode ? (
                          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                            形码不匹配（Backspace 重试或按 Tab 看提示）
                          </span>
                        ) : drillSnap.lastEvent ? (
                          <span className="font-mono text-xs text-muted-foreground">{drillSnap.lastEvent}</span>
                        ) : null}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDrillPeek(true);
                            drillInputRef.current?.focus();
                          }}
                        >
                          <Eye data-icon="inline-start" />
                          看和弦提示 (Tab)
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDrillStats((s) => ({ ...s, streak: 0 }));
                            jumpToPos(safePos + 1);
                          }}
                        >
                          跳过下一词 (→)
                          <ArrowRight data-icon="inline-end" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDrillStats({ done: 0, streak: 0, totalMs: 0, totalKana: 0, totalStrokes: 0 });
                            resetDrillCurrent();
                            drillInputRef.current?.focus();
                          }}
                        >
                          <RotateCcw data-icon="inline-start" />
                          重置统计
                        </Button>
                      </div>

                      {/* Upcoming Real-Corpus Queue */}
                      <div className="flex w-full flex-wrap items-center justify-center gap-1.5 border-t pt-3.5">
                        <span className="mr-1 text-[11px] font-medium text-muted-foreground">后续词列：</span>
                        {Array.from({ length: Math.min(8, drillPool.length) }, (_, offset) => {
                          const idx = (safePos + offset) % drillPool.length;
                          const item = drillPool[idx]!;
                          return (
                            <button
                              key={`${item.text}-${item.kana}-${idx}`}
                              type="button"
                              onClick={() => jumpToPos(idx)}
                              title={`${item.text}（${item.kana}）`}
                              className={cn(
                                "rounded-lg border px-2 py-1 text-xs transition-colors",
                                offset === 0
                                  ? "border-primary bg-primary font-bold text-primary-foreground"
                                  : "bg-muted/40 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                              )}
                            >
                              {item.text}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* ==================== 8. SHORTCUTS & INSTALL ==================== */}
            <section id="install" className="scroll-mt-24">
              <h2 className="mb-4 text-2xl font-extrabold text-foreground">八 · 快捷键速查与小狼毫一键部署</h2>

              <Card className="mb-4 border-border/80 bg-card/90">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Keyboard className="size-4 text-primary" />
                    青简退火薙刀（v2.0）全部快捷键与和弦
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-40">按键 / 和弦</TableHead>
                        <TableHead className="w-24">时机</TableHead>
                        <TableHead>作用</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {NAGINATA_SHORTCUTS.map(([k, w, d]) => (
                        <TableRow key={k}>
                          <TableCell className="font-mono text-xs font-bold text-primary">{k}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{w}</TableCell>
                          <TableCell className="text-xs text-foreground">{d}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card className="border-border/80 bg-card/90">
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Terminal className="size-4 text-primary" />
                      本机安装与 Rime 部署
                    </CardTitle>
                    <CardDescription>与小鹤日语双拼（qingjian_jp）完全独立共存，按 F4 自由切换</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={copyInstall}>
                    {copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
                    {copied ? "已复制" : "复制命令"}
                  </Button>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <pre className="overflow-x-auto rounded-xl border bg-muted/50 p-3.5 font-mono text-xs leading-relaxed text-foreground">
                    {INSTALL_CMD}
                  </pre>
                  <Separator />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    部署完成后按 <kbd className="rounded border px-1 font-mono text-foreground">F4</kbd> 即可选择{" "}
                    <strong className="text-foreground">「青简日语 · 退火薙刀」</strong>（默认 10 亿退火 B，按 <code>Ctrl+Shift+N</code> 可切官方 v16 / 罗马字；离线手册位于{" "}
                    <code>rime_jp_pkg/README_naginata.md</code>）。
                  </p>
                </CardContent>
              </Card>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
