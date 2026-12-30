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
  createSimState,
  JP_CAT_FLAG,
  JP_DRILL_CATEGORIES,
  JP_KEY_MAP,
  kanaToStdRomaji,
  loadJpWords,
  romajiToHiragana,
  runSimString,
  stepSim,
  type JpDrillCategory,
  type JpMode,
  type JpWordEntry,
  type SimState,
} from "@/lib/jp-b2p";
import { LEFT_KEYS, qingjian, QWERTY } from "@/lib/qingjian-engine";
import { cn } from "@/lib/utils";

const TOC = [
  { id: "overview", title: "一 · 方案与三态模式" },
  { id: "keymap", title: "二 · 26 键交互键盘图" },
  { id: "rimes", title: "三 · 小鹤韵母与拗音" },
  { id: "initials", title: "四 · 四组拼音直觉声母" },
  { id: "special", title: "五 · 拨音、促音与退格" },
  { id: "simulator", title: "六 · 实时双拼模拟器" },
  { id: "shape-fusion", title: "七 · 青简形码消歧反查" },
  { id: "classic", title: "八 · 古典文语与旧字体" },
  { id: "quiz", title: "九 · 真实词库实战特训" },
  { id: "install", title: "十 · 快捷键与安装" },
] as const;

const VOWEL_RIMES: [string, string, string, string][] = [
  ["d", "ai（あい）", "小鹤 d = ai", "kd=かい · sd=さい · xakd=社会"],
  ["w", "ei（えい）", "小鹤 w = ei", "sw=せい · kw=けい · tw=てい"],
  ["z", "ou（おう）", "小鹤 z = ou", "kz=こう · tz=とう · xz=しょう"],
  ["v", "uu（うう）", "避促音长 uu", "cv=つう · kv=くう · qv=ちゅう"],
  ["j", "an（あん）", "小鹤 j = an", "kj=かん · sj=さん · tj=たん"],
  ["b", "in（いん）", "小鹤 b = in", "xb=しん · jb=じん · kb=きん"],
  ["y", "un（うん）", "小鹤 y = un", "by=ぶん · ky=くん · cy=つん"],
  ["f", "en（えん）", "小鹤 f = en", "sf=せん · kf=けん · ra-mf=ラーメン"],
  ["l", "on（おん）", "声母后 l = on", "hl=ほん · kl=こん · nippl=日本"],
];

const PAL_RIMES: [string, string, string][] = [
  ["x", "ya（ゃ）", "kx=きゃ · hx=ひゃ · rx=りゃ"],
  ["r", "yu（ゅ）", "kr=きゅ · nr=にゅ · rr=りゅ"],
  ["m", "yo（ょ）", "km=きょ · rm=りょ · hm=ひょ"],
  ["n", "you（ょう）", "kn=きょう · rn=りょう · qn=ちょう"],
  ["q", "yuu（ゅう）", "kq=きゅう · rq=りゅう · nq=にゅう"],
];

const SIM_PRESETS: { label: string; keys: string; reading: string; note: string }[] = [
  { label: "東京", keys: "tzkn", reading: "とうきょう", note: "7 键变 4 键" },
  { label: "出張", keys: "xuqqn", reading: "しゅっちょう", note: "8 键变 5 键" },
  { label: "一緒", keys: "ixxo", reading: "いっしょ", note: "双击 xx 促音" },
  { label: "安心", keys: "alxb", reading: "あんしん", note: "音节首 l=ん" },
  { label: "学校", keys: "gakkz", reading: "がっこう", note: "kk 促音 + z=ou" },
  { label: "抹茶", keys: "maqqa", reading: "まっちゃ", note: "双击 qq 促音" },
  { label: "三つ", keys: "micci", reading: "みっつ", note: "ci/cu 互为别名" },
  { label: "ベッド", keys: "bevdo", reading: "べっど", note: "外来语 v=っ" },
  { label: "ラーメン", keys: "ra-mf", reading: "らーめん", note: "长音 - + f=en" },
  { label: "関心(辅码)", keys: "kjxb;au", reading: "かんしん", note: ";au 和鸣消歧" },
];

const DRILL_TIERS: { value: number; label: string }[] = [
  { value: 300, label: "Top 300" },
  { value: 1000, label: "Top 1,000" },
  { value: 2500, label: "Top 2,500" },
  { value: 0, label: "全部" },
];

const FLAG_TAGS: [number, string][] = [
  [1, "复韵"],
  [2, "拼音声母"],
  [4, "拗音"],
  [8, "促音"],
  [16, "外来语"],
  [32, "同音消歧"],
  [64, "古典"],
];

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
    if (ch === "々" && chars.length > 0) {
      chars.push(chars[chars.length - 1]!);
    } else if (KANJI_RE.test(ch)) {
      chars.push(ch);
    }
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

const JP_SHORTCUTS: [string, string, string][] = [
  ["Ctrl+Shift+A", "随时", "三态循环切换：小鹤双拼 (B2-P) → 标准罗马字 → 轻量 AZIK"],
  ["Ctrl+O", "编码中", "即时切换 JIS 新字体 ↔ 旧字体（内置 300+ 对新旧字表）"],
  ["Ctrl+J", "编码中", "开关常驻青简形码提示（形码隐 ↔ 形码显）"],
  ["; + 1~4码", "假名后", "青简双形码尾码消歧（和鸣繁 / 鸣玉简同权匹配，扫描前 400 候选）"],
  ["` + 青简码", "音节首", "直出 103,404 全字集汉字，并自动反查显示 12,325 字平假名读音"],
  ["BackSpace", "编码中", "原子退格：1 键撤销 1 次物理击键，v/l/tz/xa/ixxo 绝不残留碎片"],
  ["Shift + 字母", "编码中", "大写字母原样透传强制片假名，不触发双拼展开"],
  ["← / →", "候选栏", "上下移动高亮候选；翻页中按 - 向前翻页，编码中按 - 打长音 ー"],
];

const KYUJI_SAMPLES: [string, string][] = [
  ["学", "學"], ["国", "國"], ["桜", "櫻"], ["沢", "澤"], ["鉄", "鐵"],
  ["剣", "劍"], ["竜", "龍"], ["変", "變"], ["気", "氣"], ["駅", "驛"],
  ["広", "廣"], ["売", "賣"], ["読", "讀"], ["薬", "藥"], ["楽", "樂"], ["亜", "亞"],
];

const INSTALL_CMD = `# 1. 进入日语包目录并一键安装到本机小狼毫 (Weasel)
cd C:\\Users\\RigelShrimp\\.gemini\\antigravity\\scratch\\xingma\\qingjian\\rime_jp_pkg
.\\install_jp_to_rime.ps1

# 2. 重新部署小狼毫（部署后按 F4 即可切换到「青简日语」）
& "C:\\Program Files\\Rime\\weasel-0.18.0\\WeaselDeployer.exe" /deploy`;

export function JapaneseClient() {
  const { ready } = useQingjian();
  const [activeKey, setActiveKey] = React.useState<string>("x");
  const [simMode, setSimMode] = React.useState<JpMode>("sp");
  const [sim, setSim] = React.useState<SimState>(() => runSimString("xuqqn", "sp"));
  const [copied, setCopied] = React.useState(false);

  // Dynamic Real-Corpus Word Drill State (loaded from /assets/jp-words.bin, 0 hardcoded words)
  const [jpWords, setJpWords] = React.useState<JpWordEntry[]>([]);
  const [wordsLoading, setWordsLoading] = React.useState(true);
  const [wordsError, setWordsError] = React.useState<string | null>(null);
  const [drillCat, setDrillCat] = React.useState<JpDrillCategory>("all");
  const [drillTier, setDrillTier] = React.useState<number>(300);
  const [drillShuffle, setDrillShuffle] = React.useState<boolean>(true);
  const [shuffleSeed, setShuffleSeed] = React.useState<number>(0);
  const [drillPos, setDrillPos] = React.useState<number>(0);
  const [quizSim, setQuizSim] = React.useState<SimState>(() => createSimState());
  const [quizPeek, setQuizPeek] = React.useState(false);
  const [quizFlash, setQuizFlash] = React.useState<"" | "ok">("");
  const [drillStats, setDrillStats] = React.useState({
    done: 0,
    streak: 0,
    bestStreak: 0,
    totalMs: 0,
    savedKeys: 0,
  });
  const quizInputRef = React.useRef<HTMLInputElement>(null);
  const wordStartRef = React.useRef<number | null>(null);
  const flashTimerRef = React.useRef<number | null>(null);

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

  const curKeyInfo = JP_KEY_MAP[activeKey] ?? JP_KEY_MAP.x!;
  const simRendered = React.useMemo(() => romajiToHiragana(sim.expanded), [sim.expanded]);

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
    // shuffleSeed intentionally triggers fresh Fisher-Yates order on demand
    void shuffleSeed;
    return drillShuffle ? shuffleArray(sliced) : sliced;
  }, [jpWords, drillCat, drillTier, drillShuffle, shuffleSeed]);

  const safePos = drillPool.length > 0 ? drillPos % drillPool.length : 0;
  const curWord = drillPool[safePos] ?? null;
  const quizRendered = React.useMemo(() => romajiToHiragana(quizSim.expanded), [quizSim.expanded]);
  const curAux = React.useMemo(
    () => (curWord ? computeJpAux(curWord.text, ready) : null),
    [curWord, ready],
  );
  const needAux = drillCat === "aux" && curAux !== null;
  const curStdRomaji = React.useMemo(
    () => (curWord ? kanaToStdRomaji(curWord.kana) : ""),
    [curWord],
  );
  const curHomophones = React.useMemo(() => {
    if (!curWord) return [];
    const peers = homophonesByKana.get(curWord.kana) ?? [];
    return peers.filter((t) => t !== curWord.text).slice(0, 6);
  }, [curWord, homophonesByKana]);

  const resetCurrentInput = React.useCallback(() => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    setQuizFlash("");
    setQuizPeek(false);
    setQuizSim(createSimState());
    wordStartRef.current = null;
  }, []);

  const jumpToPos = React.useCallback(
    (nextPos: number, focus = true) => {
      resetCurrentInput();
      setDrillPos(drillPool.length > 0 ? ((nextPos % drillPool.length) + drillPool.length) % drillPool.length : 0);
      if (focus) quizInputRef.current?.focus();
    },
    [drillPool.length, resetCurrentInput],
  );

  const handleSimKey = (k: string) => {
    setSim((prev) => stepSim(prev, k, simMode));
  };

  const handleQuizKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    if (!curWord || quizFlash === "ok") return;
    if (e.key === "Backspace") {
      e.preventDefault();
      setQuizSim((prev) => stepSim(prev, "Backspace", "sp"));
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      resetCurrentInput();
      return;
    }
    if (e.key === " ") {
      e.preventDefault();
      setQuizPeek(true);
      return;
    }
    if (e.key === "ArrowRight" && quizSim.rawKeys.length === 0) {
      e.preventDefault();
      setDrillStats((s) => ({ ...s, streak: 0 }));
      jumpToPos(safePos + 1);
      return;
    }
    if (/^[a-zA-Z;\-]$/.test(e.key)) {
      e.preventDefault();
      if (wordStartRef.current === null) wordStartRef.current = performance.now();
      const next = stepSim(quizSim, e.key.toLowerCase(), "sp");
      setQuizSim(next);
      const { kana, aux } = romajiToHiragana(next.expanded);
      const kanaOk = kana === curWord.kana;
      const auxOk =
        !needAux ||
        (aux !== null && curAux !== null && (aux === curAux.hCode || aux === curAux.mCode));
      if (kanaOk && auxOk) {
        const elapsed = Math.max(
          120,
          Math.min(15000, Math.round(performance.now() - (wordStartRef.current ?? performance.now()))),
        );
        const saved = Math.max(0, curStdRomaji.length - curWord.sp.length);
        setQuizFlash("ok");
        setDrillStats((s) => {
          const nextStreak = s.streak + 1;
          return {
            done: s.done + 1,
            streak: nextStreak,
            bestStreak: Math.max(s.bestStreak, nextStreak),
            totalMs: s.totalMs + elapsed,
            savedKeys: s.savedKeys + saved,
          };
        });
        flashTimerRef.current = window.setTimeout(() => {
          flashTimerRef.current = null;
          setQuizFlash("");
          setQuizPeek(false);
          setQuizSim(createSimState());
          wordStartRef.current = null;
          setDrillPos((p) => (drillPool.length > 0 ? (p + 1) % drillPool.length : 0));
        }, 360);
      }
    }
  };

  const copyInstall = () => {
    void navigator.clipboard.writeText(INSTALL_CMD);
    setCopied(true);
    toast.success("安装命令已复制到剪贴板");
    window.setTimeout(() => setCopied(false), 1800);
  };

  // Real-time Qingjian shape codes for Japanese Kanji examples (if engine loaded)
  const auxSamples = React.useMemo(() => {
    const list: { word: string; kana: string; sp: string; hCode: string; mCode: string }[] = [
      { word: "橋", kana: "はし", sp: "haxi", hCode: "et", mCode: "et" },
      { word: "箸", kana: "はし", sp: "haxi", hCode: "wp", mCode: "wp" },
      { word: "端", kana: "はし", sp: "haxi", hCode: "md", mCode: "md" },
      { word: "考証", kana: "こうしょう", sp: "kzxz", hCode: "pd", mCode: "py" },
      { word: "関心", kana: "かんしん", sp: "kjxb", hCode: "au", mCode: "lu" },
      { word: "時間", kana: "じかん", sp: "jikj", hCode: "zl", mCode: "zl" },
    ];
    if (!ready) return list;
    return list.map((it) => {
      const cs = [...it.word];
      const hArr = cs.map((c) => qingjian.lookupChar(c, "heming")?.full ?? "");
      const mArr = cs.map((c) => qingjian.lookupChar(c, "mingyu")?.full ?? "");
      if (hArr.some((x) => !x) || mArr.some((x) => !x)) return it;
      const tag = (arr: string[]) => (arr.length === 1 ? arr[0]!.slice(0, 2) : arr.map((x) => x[0]).join(""));
      return { ...it, hCode: tag(hArr), mCode: tag(mArr) };
    });
  }, [ready]);

  return (
    <main className="relative pt-24 pb-24">
      <div className="qj-hero-ambient pointer-events-none fixed inset-0 -z-10 opacity-50" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Hero */}
        <header className="mb-10 flex flex-col gap-4 rounded-3xl border border-border/80 bg-card/85 p-6 shadow-sm backdrop-blur-md sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="gap-1 font-semibold">
              <Languages className="size-3.5" />
              qingjian_jp v2.0
            </Badge>
            <Badge variant="secondary">小鹤日语双拼 B2-P</Badge>
            <Badge variant="outline">和鸣 / 鸣玉双形码消歧</Badge>
            <Badge variant="outline">12,325 汉字读音反查</Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            青简日语输入法 · 完整手册与交互教学
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            把中文<strong>小鹤双拼肌肉记忆</strong>与<strong>青简形码</strong>无缝搬进日语输入：
            默认开启 <strong>B2-P 拼音直觉全开版</strong>（<code>x=し / q=ち / c=つ / j=じ</code>，同时 100% 兼容训令式），
            打完假名按 <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">;</code> 直接用青简形码零翻页筛汉字，
            不会读的字按 <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">`</code> 形码直出并反查平假名读音。
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button asChild size="sm">
              <a href="#simulator">
                <Zap data-icon="inline-start" />
                立刻体验双拼模拟器
              </a>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <a href="#quiz">
                <Sparkles data-icon="inline-start" />
                词库实战特训 ({jpWords.length > 0 ? jpWords.length.toLocaleString() : "4,973"} 词)
              </a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/naginata/">
                <Keyboard data-icon="inline-start" />
                退火薙刀 B (10 亿语料)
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
            <nav aria-label="日语手册目录" className="sticky top-24 flex flex-col gap-1 rounded-2xl border border-border/75 bg-card/80 p-3 backdrop-blur-md">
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
            {/* ==================== 1. OVERVIEW ==================== */}
            <section id="overview" className="scroll-mt-24">
              <h2 className="mb-4 text-2xl font-extrabold text-foreground">一 · 三态引擎与核心设计</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Card className="border-primary/40 bg-card/90">
                  <CardHeader className="pb-2">
                    <Badge className="w-fit">默认开启</Badge>
                    <CardTitle className="mt-2 text-lg">小鹤日语双拼 B2-P</CardTitle>
                    <CardDescription>击键直降 25%–35%，零学习曲线</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs leading-relaxed text-muted-foreground">
                    10 组小鹤核心韵母原位迁移 + 5 拗音键 + 4 组中文拼音直觉声母（<code>x/q/c/j</code>），
                    同时 100% 兼容 <code>si/ti/tu/zi</code> 与原子退格。
                  </CardContent>
                </Card>

                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <Badge variant="secondary" className="w-fit">Ctrl+Shift+A 切换</Badge>
                    <CardTitle className="mt-2 text-lg">标准罗马字</CardTitle>
                    <CardDescription>完全兼容 jaroomaji / Mozc</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs leading-relaxed text-muted-foreground">
                    零展开原样透传，适合临时给他人使用或输入罕见外来语拼写；同样保留 <code>;</code> 青简形码消歧与 <code>`</code> 直出反查。
                  </CardContent>
                </Card>

                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <Badge variant="outline" className="w-fit">Ctrl+Shift+A 切换</Badge>
                    <CardTitle className="mt-2 text-lg">轻量零冲突 AZIK</CardTitle>
                    <CardDescription>日式经典双键连打扩展</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs leading-relaxed text-muted-foreground">
                    内置无冲突子集（<code>q=ai/尾音ん</code>、<code>v=ei</code>、<code>p=ou</code>、<code>f=uu</code>、<code>z=an</code>、<code>k=in</code>、<code>j=un</code>、<code>d=en</code>、<code>l=on</code>），支持原子退格。
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* ==================== 2. INTERACTIVE 26-KEY KEYMAP ==================== */}
            <section id="keymap" className="scroll-mt-24">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold text-foreground">二 · B2-P 26 键交互全景键盘图</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    遵循「<strong>音节首＝声母/功能</strong>，<strong>声母后＝韵母</strong>」状态机，点击任意按键查看完整用法与例词。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-full bg-sky-500" />拼音声母</span>
                  <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-full bg-emerald-500" />小鹤韵母</span>
                  <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-full bg-amber-500" />拗音韵母</span>
                  <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-full bg-purple-500" />音节首功能</span>
                </div>
              </div>

              <Card className="border-border/80 bg-card/90 shadow-sm">
                <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
                  <div className="flex flex-col gap-1.5 overflow-x-auto pb-1">
                    {QWERTY.map((row, ri) => (
                      <div
                        key={row}
                        className={cn(
                          "grid min-w-[600px] gap-1.5",
                          ri === 0 && "grid-cols-10",
                          ri === 1 && "grid-cols-9 px-5",
                          ri === 2 && "grid-cols-7 px-14",
                        )}
                      >
                        {[...row].map((k) => {
                          const info = JP_KEY_MAP[k]!;
                          const active = k === activeKey;
                          const isLeft = LEFT_KEYS.has(k);
                          return (
                            <button
                              key={k}
                              type="button"
                              onClick={() => setActiveKey(k)}
                              className={cn(
                                "flex flex-col justify-between gap-1 rounded-xl border p-2 text-left transition-all",
                                isLeft ? "border-t-2 border-t-sky-500/60" : "border-t-2 border-t-teal-500/60",
                                active
                                  ? "border-primary bg-primary/14 ring-2 ring-primary/40"
                                  : "bg-background/85 hover:border-primary/45",
                              )}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-mono text-sm font-extrabold uppercase text-foreground">{k}</span>
                                {info.initial && (
                                  <span
                                    className={cn(
                                      "rounded px-1 py-0.5 text-[10px] font-bold leading-none",
                                      info.initialKind === "pinyin" && "bg-sky-500/15 text-sky-700 dark:text-sky-300",
                                      info.initialKind === "func" && "bg-purple-500/15 text-purple-700 dark:text-purple-300",
                                      info.initialKind === "vowel" && "bg-muted text-foreground",
                                      info.initialKind === "std" && "text-muted-foreground",
                                    )}
                                  >
                                    {info.initial}
                                  </span>
                                )}
                              </div>
                              <div className="min-h-4 truncate font-mono text-[11px] font-bold">
                                {info.rime ? (
                                  <span
                                    className={cn(
                                      info.rimeKind === "pal"
                                        ? "text-amber-600 dark:text-amber-400"
                                        : info.initialKind === "vowel"
                                          ? "text-muted-foreground"
                                          : "text-emerald-600 dark:text-emerald-400",
                                    )}
                                  >
                                    {info.rime.split(" ")[0]}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-muted-foreground/60">双写促音</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Selected Key Inspector */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/6 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-grid size-11 place-items-center rounded-xl bg-primary font-mono text-xl font-extrabold uppercase text-primary-foreground">
                        {curKeyInfo.key}
                      </span>
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {curKeyInfo.initial && (
                            <Badge variant="secondary">音节首：{curKeyInfo.initial}</Badge>
                          )}
                          {curKeyInfo.rime && (
                            <Badge variant="outline" className="font-mono text-primary">
                              声母后：-{curKeyInfo.rime}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{curKeyInfo.note}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {curKeyInfo.examples.map((ex) => (
                        <Badge key={ex} variant="outline" className="bg-background font-mono text-xs">
                          {ex}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* ==================== 3. RIMES ==================== */}
            <section id="rimes" className="scroll-mt-24">
              <h2 className="mb-3 text-2xl font-extrabold text-foreground">三 · 小鹤 9 复合韵 + 5 拗音韵</h2>
              <div className="mb-4 rounded-xl border border-primary/25 bg-primary/6 px-4 py-2.5 text-xs font-medium text-foreground">
                <strong>记忆口诀</strong>：基础元音 <code>a i u e o</code>；长复韵{" "}
                <code className="font-mono text-primary">ai-d / ei-w / ou-z / uu-v</code>；拨音五韵{" "}
                <code className="font-mono text-primary">an-j / in-b / un-y / en-f / on-l</code>；拗音五键{" "}
                <code className="font-mono text-amber-600 dark:text-amber-400">ya-x / yu-r / yo-m / you-n / yuu-q</code>。
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">小鹤 9 复合韵（与中文双拼几乎全同位）</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">键</TableHead>
                          <TableHead>展开</TableHead>
                          <TableHead>例词</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {VOWEL_RIMES.map(([k, exp, , ex]) => (
                          <TableRow key={k}>
                            <TableCell className="font-mono font-extrabold text-primary uppercase">{k}</TableCell>
                            <TableCell className="font-mono text-xs">{exp}</TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">{ex}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">5 个拗音 / 拗长音韵母（2 键出 3~4 音）</CardTitle>
                    <CardDescription>仅在普通声母后展开，自动避开 y/w 与 sh/th/ts</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">键</TableHead>
                          <TableHead>展开</TableHead>
                          <TableHead>2 键直出示例</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {PAL_RIMES.map(([k, exp, ex]) => (
                          <TableRow key={k}>
                            <TableCell className="font-mono font-extrabold text-amber-600 uppercase dark:text-amber-400">{k}</TableCell>
                            <TableCell className="font-mono text-xs">{exp}</TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">{ex}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <div className="rounded-lg border bg-muted/35 p-3 text-xs leading-relaxed text-muted-foreground">
                      <strong className="text-foreground">高频收益最大的是 <code>n = you(ょう)</code> 与 <code>q = yuu(ゅう)</code></strong>：
                      例如 <code>東京 (とうきょう)</code> 只需 <strong><code>tzkn</code></strong>（4 键替代 7 键），
                      <code>料理 (りょうり)</code> 只需 <strong><code>rnri</code></strong>（4 键替代 6 键），
                      <code>留学 (りゅうがく)</code> 只需 <strong><code>rqgaku</code></strong>！
                    </div>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* ==================== 4. PINYIN INITIALS ==================== */}
            <section id="initials" className="scroll-mt-24">
              <h2 className="mb-3 text-2xl font-extrabold text-foreground">四 · 四组中文拼音直觉声母（100% 兼容训令式）</h2>
              <p className="mb-4 text-xs text-muted-foreground">
                彻底告别 <code>shi / chi / tsu</code> 敲到手抽筋，按中文拼音第一直觉敲单键，同时保留 <code>si / ti / tu / zi</code> 不冲突：
              </p>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {[
                  {
                    key: "X", title: "し行（shi / sha / shu / sho）",
                    rows: "xi=し · xa=しゃ · xu/xr=しゅ · xo/xm=しょ · xe=しぇ",
                    ext: "xb=しん · xz/xn=しょう · xv/xq=しゅう · xy=しゅん · xj=しゃん · xl=しょん",
                    gem: "xx = っし（一緒 ixxo · 雑誌 zaxxi · 発信 haxxb）",
                  },
                  {
                    key: "Q", title: "ち行（chi / cha / chu / cho）",
                    rows: "qi=ち · qa/qx=ちゃ · qu/qr=ちゅ · qo/qm=ちょ · qe=ちぇ",
                    ext: "qb=ちん · qz/qn=ちょう · qv=ちゅう · qy=ちゅん · qj=ちゃん · ql=ちょん",
                    gem: "qq = っち（抹茶 maqqa · 出張 xuqqn · 一致 iqqi）",
                  },
                  {
                    key: "C", title: "つ行（tsu · ci / cu 零冲突互为别名！）",
                    rows: "ci / cu = つ · ca=つぁ · ce=つぇ · co=つぉ",
                    ext: "cv=つう（通信 cvxb） · cy=つん · cd=つぁい · cf=つぇん",
                    gem: "cc = っつ（三つ micci / miccu · 四つ yocci）",
                  },
                  {
                    key: "J", title: "じ行（ji / ja / ju / jo）",
                    rows: "ji=じ · ja=じゃ · ju=じゅ · jo=じょ · je=じぇ",
                    ext: "jb=じん · jz/jn=じょう（情報 jzhz） · jv/jq=じゅう · jy=じゅん · jj=じゃん",
                    gem: "兼作声母后韵母 j = an（漢字 kjji · 簡単 kjtl）",
                  },
                ].map((c) => (
                  <Card key={c.key} className="border-border/80 bg-card/90">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-grid size-8 place-items-center rounded-lg bg-sky-500/15 font-mono text-base font-extrabold text-sky-700 dark:text-sky-300">
                          {c.key}
                        </span>
                        <CardTitle className="text-sm">{c.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-1.5 font-mono text-xs text-muted-foreground">
                      <div className="text-foreground">{c.rows}</div>
                      <div>{c.ext}</div>
                      <div className="rounded-md bg-muted/50 px-2 py-1 font-sans text-foreground">{c.gem}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* ==================== 5. SPECIAL RULES ==================== */}
            <section id="special" className="scroll-mt-24">
              <h2 className="mb-4 text-2xl font-extrabold text-foreground">五 · 拨音、促音、长音与原子退格</h2>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-1.5">
                    <CardTitle className="text-base">音节首 <code>l</code> = 拨音 <code>ん</code></CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs leading-relaxed text-muted-foreground">
                    在音节开头（或完整元音后）敲 <code>l</code> 直接展开为 <code>nn</code>（ん），无需连敲两次 <code>n</code>。
                    例：<code className="text-foreground">alxb</code>（安心）、<code className="text-foreground">olgaku</code>（音楽）、<code className="text-foreground">alnd</code>（案内）。
                  </CardContent>
                </Card>

                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-1.5">
                    <CardTitle className="text-base">本土促音双击 · 外来语促音 <code>v</code></CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs leading-relaxed text-muted-foreground">
                    本土词直接双击 <code>kk/ss/tt/pp/gg/xx/qq/cc</code>（如 <code>gakkz</code> 学校、<code>ixxo</code> 一緒）；
                    外来语浊音/特殊促音（如 ベッド）在音节首敲 <code>v</code> 展开 <code>xtu</code>（<code className="text-foreground">bevdo</code>、<code>kivzu</code>、<code>sutavfu</code>）。
                  </CardContent>
                </Card>

                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-1.5">
                    <CardTitle className="text-base">长音 <code>-</code> 与大写片假名</CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs leading-relaxed text-muted-foreground">
                    减号 <code>-</code> 直接出长音 <code>ー</code>（<code>ra-mf</code> → ラーメン、<code>ko-hi-</code> → コーヒー）；
                    按住 <code>Shift</code> 输入大写字母原样透传为片假名，不触发双拼展开。
                  </CardContent>
                </Card>

                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-1.5">
                    <CardTitle className="text-base">原子退格栈（1 键退 1 键）</CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs leading-relaxed text-muted-foreground">
                    Lua 处理器实时记录每次展开前后的精确边界：按 <code>v</code>（展开 <code>xtu</code>）后按 1 次 <code>BackSpace</code> 直接清空，
                    绝不会残留 <code>xt</code>；<code>al / tz / xa / ixxo</code> 全部精准按物理击键回退。
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* ==================== 6. LIVE SIMULATOR ==================== */}
            <section id="simulator" className="scroll-mt-24">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold text-foreground">六 · 实时双拼展开模拟器</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    与本机 <code>qj_jp_azik_processor.lua</code> 100% 同源算法，点选例词或直接输入键码感受展开与原子退格：
                  </p>
                </div>
                <ToggleGroup
                  type="single"
                  value={simMode}
                  onValueChange={(v) => {
                    if (v === "sp" || v === "romaji" || v === "azik") {
                      setSimMode(v);
                      setSim(runSimString(sim.rawKeys, v));
                    }
                  }}
                  variant="outline"
                >
                  <ToggleGroupItem value="sp" className="h-7 px-2.5 text-xs font-bold">小鹤双拼</ToggleGroupItem>
                  <ToggleGroupItem value="romaji" className="h-7 px-2.5 text-xs">罗马字</ToggleGroupItem>
                  <ToggleGroupItem value="azik" className="h-7 px-2.5 text-xs">AZIK</ToggleGroupItem>
                </ToggleGroup>
              </div>

              <Card className="border-primary/30 bg-card/92 shadow-md">
                <CardContent className="flex flex-col gap-4 p-5">
                  <div className="flex flex-wrap gap-1.5">
                    {SIM_PRESETS.map((p) => (
                      <button
                        key={p.keys}
                        type="button"
                        onClick={() => setSim(runSimString(p.keys, simMode))}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/85 px-3 py-1 text-xs transition-colors hover:border-primary hover:text-primary"
                      >
                        <span className="font-bold text-foreground">{p.label}</span>
                        <code className="font-mono text-primary">{p.keys}</code>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={sim.rawKeys}
                      onChange={() => {}}
                      onKeyDown={(e) => {
                        if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
                        if (e.key === "Backspace") {
                          e.preventDefault();
                          handleSimKey("Backspace");
                        } else if (e.key.length === 1 && /^[a-zA-Z;\-`]$/.test(e.key)) {
                          e.preventDefault();
                          handleSimKey(e.key);
                        }
                      }}
                      placeholder="在这里直接敲击英文键（如 xuqqn / alxb / bevdo / kjxb;au）…"
                      className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-background px-3.5 font-mono text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                    />
                    <Button variant="outline" size="sm" onClick={() => handleSimKey("Backspace")}>
                      <Delete data-icon="inline-start" />
                      原子退格
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setSim(createSimState())}>
                      <RotateCcw data-icon="inline-start" />
                      清空
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border bg-muted/35 p-3">
                      <div className="text-[11px] text-muted-foreground">物理击键 ({sim.rawKeys.length} 键)</div>
                      <div className="mt-1 min-h-7 break-all font-mono text-lg font-bold text-foreground">
                        {sim.rawKeys || "—"}
                      </div>
                    </div>
                    <div className="rounded-xl border bg-muted/35 p-3">
                      <div className="text-[11px] text-muted-foreground">展开后罗马字</div>
                      <div className="mt-1 min-h-7 break-all font-mono text-lg font-bold text-primary">
                        {sim.expanded || "—"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-primary/25 bg-primary/8 p-3">
                      <div className="text-[11px] text-muted-foreground">实时假名预编辑</div>
                      <div className="mt-1 flex min-h-7 flex-wrap items-center gap-2 text-lg font-extrabold text-foreground">
                        <span>{simRendered.kana || "—"}</span>
                        {simRendered.aux !== null && (
                          <Badge className="font-mono text-xs">形:{simRendered.aux || "提示"}</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* ==================== 7. SHAPE FUSION ==================== */}
            <section id="shape-fusion" className="scroll-mt-24">
              <h2 className="mb-3 text-2xl font-extrabold text-foreground">七 · 青简形码融合：<code>;</code> 尾码消歧与 <code>`</code> 直出反查</h2>
              <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                日语同音汉字词动辄二三十重。青简日语直接挂载本机编译的青简全集拆表（<code>qj_cf.reverse.bin</code>），
                <strong>和鸣繁与鸣玉简同权第一梯队命中</strong>，同时完整保留 Mozc 高频词序。
              </p>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">分号 <code>;</code> 尾码形码消歧规则</CardTitle>
                    <CardDescription>扫描前 400 个 Mozc 候选，一键捞出生僻同音词</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2 text-xs leading-relaxed text-muted-foreground">
                    <div>• <strong className="text-foreground">只按 <code>;</code></strong>：不筛词，立刻为所有候选展开 <code>[和鸣/鸣玉]</code> 提示（两码相同时只显示一份）。</div>
                    <div>• <strong className="text-foreground"><code>;</code> + 1 位</strong>：精准匹配首字首码（如 <code>haxi;e</code>→橋、<code>haxi;w</code>→箸）。</div>
                    <div>• <strong className="text-foreground"><code>;</code> + 2 位（最常用）</strong>：双字及以上词取「<strong>字1首码 + 字2首码</strong>」；单汉字取前 2 码；亦支持按第 2 字前 2 码追筛。</div>
                    <div>• <strong className="text-foreground"><code>;</code> + 3~4 位</strong>：匹配单字全码或青简标准词组码（<code>2+2</code> / <code>1+1+2</code> / <code>1+1+1+末1</code>），自动处理叠字 <code>々</code>。</div>
                  </CardContent>
                </Card>

                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">反引号 <code>`</code> 直出 10 万汉字 + 反查日语读音</CardTitle>
                    <CardDescription>不会念日文汉字？直接用青简打出来顺便学读音</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2 text-xs leading-relaxed text-muted-foreground">
                    <div>• 音节首输入 <code className="font-mono text-foreground">`</code> + 青简编码（<strong>和鸣繁 & 鸣玉简双兼容</strong>），直接上屏 Unicode 18.0 全字集 103,404 汉字。</div>
                    <div>• 候选右侧自动挂载 <code>build/qj_jp_yomi.reverse.bin</code>（基于 <code>kanjidic2</code>），显示 <strong>12,325 个汉字的平假名音读与训读</strong>（如 <code>〔しん・こころ〕</code>）。</div>
                    <div>• 输入中按 <code className="font-mono text-foreground">Ctrl+J</code> 可常驻显示全部候选的青简辅码，边打日语边顺手记形码。</div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-4 border-border/80 bg-card/90">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">真实同音词消歧示例（实时同步本机青简拆表）</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {auxSamples.map((s) => (
                      <div key={s.word} className="flex items-center justify-between rounded-xl border bg-background/85 px-3 py-2 text-xs">
                        <div>
                          <span className="text-base font-bold text-foreground">{s.word}</span>
                          <span className="ml-1.5 text-muted-foreground">{s.kana}</span>
                        </div>
                        <div className="flex items-center gap-1 font-mono">
                          <Badge variant="secondary" className="text-primary">
                            {s.sp};{s.hCode}
                          </Badge>
                          {s.mCode !== s.hCode && (
                            <Badge variant="outline" className="text-[11px]">/{s.mCode}</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* ==================== 8. CLASSIC & KYUJITAI ==================== */}
            <section id="classic" className="scroll-mt-24">
              <h2 className="mb-4 text-2xl font-extrabold text-foreground">八 · 古典文语、历史假名遣い与 JIS 旧字体</h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">古典文语增补词表（<code>qj_jp_classic</code>）</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2 text-xs leading-relaxed text-muted-foreground">
                    <div>• 内置 190+ 经典文语高频词，原生保护古假名 <code>wyi → ゐ</code>、<code>wye → ゑ</code>、<code>WYI → ヰ</code>、<code>WYE → ヱ</code>，绝不被 B2-P 误展开。</div>
                    <div>• 常用历史假名遣い直出：<code>給ふ / 給ひけり / 候ふ / 侍り / 宣ふ / 思ふ / 言ふ / 曰く / 用ゐる / 率ゐる / 植ゑる</code>。</div>
                  </CardContent>
                </Card>

                <Card className="border-border/80 bg-card/90">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">JIS 新字体 ↔ 旧字体实时切换（<code>Ctrl+O</code>）</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {KYUJI_SAMPLES.map(([s, k]) => (
                        <span key={s} className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 text-xs">
                          <span className="text-muted-foreground">{s}</span>
                          <span className="text-[10px] text-primary">→</span>
                          <span className="font-bold text-foreground">{k}</span>
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* ==================== 9. DYNAMIC CORPUS WORD DRILL ==================== */}
            <section id="quiz" className="scroll-mt-24">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold text-foreground">
                    九 · 真实词库实战特训（{jpWords.length > 0 ? jpWords.length.toLocaleString() : "4,973"} 词）
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    动态加载真实 <strong>Mozc × JMdict × 古典文语</strong> 高频词表（零硬编码）：支持 8 大专项分流、词频分级与 <code>;</code> 青简双形码实时消歧。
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
                  {/* Category Filter Pills */}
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
                            resetCurrentInput();
                            quizInputRef.current?.focus();
                          }}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-all",
                            active
                              ? "border-primary bg-primary text-primary-foreground shadow-xs"
                              : "border-border/80 bg-background/80 text-muted-foreground hover:border-primary/45 hover:text-foreground",
                          )}
                        >
                          <span>{cat.label}</span>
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

                  {/* Tier, Shuffle & Live Metrics Toolbar */}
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
                              resetCurrentInput();
                              quizInputRef.current?.focus();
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
                          checked={drillShuffle}
                          onCheckedChange={(v) => {
                            setDrillShuffle(v);
                            setDrillPos(0);
                            resetCurrentInput();
                          }}
                        />
                        <span>随机乱序</span>
                      </label>

                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => {
                          setDrillShuffle(true);
                          setShuffleSeed((s) => s + 1);
                          setDrillPos(0);
                          resetCurrentInput();
                          quizInputRef.current?.focus();
                        }}
                      >
                        <Shuffle className="size-3.5" data-icon="inline-start" />
                        重新洗牌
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
                        省键 <strong className="text-emerald-600 dark:text-emerald-400">+{drillStats.savedKeys}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Main Fixed-Height Practice Stage */}
                  {wordsLoading ? (
                    <div className="flex min-h-[280px] flex-col items-center justify-center gap-3">
                      <Skeleton className="h-10 w-40 rounded-xl" />
                      <Skeleton className="h-5 w-52 rounded-lg" />
                      <Skeleton className="h-11 w-full max-w-md rounded-xl" />
                      <span className="text-xs text-muted-foreground">正在流式解压加载 4,973 条真实日语词库…</span>
                    </div>
                  ) : wordsError || !curWord ? (
                    <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                      <span>{wordsError ?? "当前筛选条件下暂无词条"}</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4 py-1">
                      {/* Meta & Feature Badges (Fixed min-height) */}
                      <div className="flex min-h-6 flex-wrap items-center justify-center gap-1.5">
                        <Badge variant="outline" className="font-mono text-[11px]">
                          #{safePos + 1} / {drillPool.length}
                        </Badge>
                        {FLAG_TAGS.filter(([bit]) => (curWord.flags & bit) !== 0).map(([bit, label]) => (
                          <Badge key={bit} variant="secondary" className="text-[11px]">
                            {label}
                          </Badge>
                        ))}
                      </div>

                      {/* Target Word Display */}
                      <motion.div
                        key={`${curWord.text}-${curWord.kana}-${safePos}`}
                        initial={{ scale: 0.96, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.14 }}
                        className="flex min-h-[112px] flex-col items-center justify-center gap-1 text-center"
                      >
                        <div className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                          {curWord.text}
                        </div>
                        <div className="text-lg font-semibold text-primary">{curWord.kana}</div>
                        <div className="text-xs text-muted-foreground">
                          {needAux ? (
                            <span>
                              同音汉字消歧：请拼出假名 + <code className="font-mono text-foreground">;</code> + 青简二码（和鸣 / 鸣玉双兼容）
                            </span>
                          ) : (
                            <>
                              标准罗马字 <code className="font-mono text-foreground">{curStdRomaji}</code>（{curStdRomaji.length} 键）
                              → B2-P 只需 <strong className="text-foreground">{curWord.sp.length} 键</strong>
                              {curStdRomaji.length > curWord.sp.length && (
                                <span className="ml-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                                  省 {curStdRomaji.length - curWord.sp.length} 键
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </motion.div>

                      {/* Competing Homophones Strip (fixed height, avoids vertical shift) */}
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
                            Mozc 词频分 {curWord.freq.toLocaleString()} · 实时 B2-P 模拟校验
                          </span>
                        )}
                      </div>

                      {/* Input Field */}
                      <div className="flex w-full max-w-md items-center gap-2">
                        <input
                          ref={quizInputRef}
                          type="text"
                          value={quizSim.rawKeys}
                          onChange={() => {}}
                          onKeyDown={handleQuizKeyDown}
                          placeholder={
                            needAux
                              ? "敲 B2-P 假名 + ; + 青简二码（如 kjxb;au）…"
                              : "英文状态直接敲 B2-P 键码…"
                          }
                          className={cn(
                            "h-12 min-w-0 flex-1 rounded-xl border-2 bg-background px-4 text-center font-mono text-lg font-bold outline-none transition-colors",
                            quizFlash === "ok"
                              ? "border-emerald-500 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                              : "border-input focus:border-primary",
                          )}
                        />
                      </div>

                      {/* Live Kana + Aux Feedback (fixed height) */}
                      <div className="flex min-h-8 flex-wrap items-center justify-center gap-2.5 text-sm">
                        <span className="text-muted-foreground">当前拼出：</span>
                        <span className="font-bold text-foreground">{quizRendered.kana || "—"}</span>
                        {quizRendered.aux !== null && (
                          <Badge variant="outline" className="font-mono text-xs text-primary">
                            ;{quizRendered.aux || "…"}
                          </Badge>
                        )}
                        {quizFlash === "ok" ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-4" /> 正确！
                          </span>
                        ) : needAux && quizRendered.kana === curWord.kana && quizRendered.aux === null ? (
                          <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                            假名已就绪 → 请继续敲 <code>;</code> + 青简二码
                          </span>
                        ) : needAux &&
                          quizRendered.kana === curWord.kana &&
                          (quizRendered.aux?.length ?? 0) >= 2 &&
                          curAux &&
                          quizRendered.aux !== curAux.hCode &&
                          quizRendered.aux !== curAux.mCode ? (
                          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                            形码不匹配（Backspace 重试或按 Space 看提示）
                          </span>
                        ) : null}
                      </div>

                      {/* Hint Slot (fixed min-height) */}
                      <div className="flex min-h-10 flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                        {quizPeek ? (
                          <>
                            <Badge className="font-mono">
                              推荐打法 {needAux && curAux ? `${curWord.sp};${curAux.hCode}` : curWord.sp}
                            </Badge>
                            {needAux && curAux && curAux.mCode !== curAux.hCode && (
                              <Badge variant="outline" className="font-mono">
                                鸣玉 ;{curAux.mCode}
                              </Badge>
                            )}
                            {needAux && curAux ? (
                              <span className="font-mono">
                                {curAux.perChar
                                  .slice(0, 2)
                                  .map((c) => `${c.ch}(${c.h.slice(0, 2)}${c.m !== c.h ? `/${c.m.slice(0, 2)}` : ""})`)
                                  .join(" + ")}
                              </span>
                            ) : (
                              <span className="font-mono">展开 {runSimString(curWord.sp, "sp").expanded}</span>
                            )}
                          </>
                        ) : (
                          <span>
                            按 <kbd className="rounded border px-1 font-mono">Space</kbd> 看推荐打法 ·{" "}
                            <kbd className="rounded border px-1 font-mono">→</kbd> 跳过 ·{" "}
                            <kbd className="rounded border px-1 font-mono">Esc</kbd> 清空
                          </span>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setQuizPeek(true);
                            quizInputRef.current?.focus();
                          }}
                        >
                          <Eye data-icon="inline-start" />
                          看答案 (Space)
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDrillStats((s) => ({ ...s, streak: 0 }));
                            jumpToPos(safePos + 1);
                          }}
                        >
                          跳过下一词
                          <ArrowRight data-icon="inline-end" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDrillStats({ done: 0, streak: 0, bestStreak: 0, totalMs: 0, savedKeys: 0 });
                            resetCurrentInput();
                            quizInputRef.current?.focus();
                          }}
                        >
                          <RotateCcw data-icon="inline-start" />
                          重置统计
                        </Button>
                      </div>

                      {/* Upcoming Real-Corpus Queue Preview */}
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

            {/* ==================== 10. SHORTCUTS & INSTALL ==================== */}
            <section id="install" className="scroll-mt-24">
              <h2 className="mb-4 text-2xl font-extrabold text-foreground">十 · 快捷键速查与安装部署</h2>

              <Card className="mb-4 border-border/80 bg-card/90">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Keyboard className="size-4 text-primary" />
                    青简日语全部快捷键
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-36">快捷键</TableHead>
                        <TableHead className="w-24">时机</TableHead>
                        <TableHead>作用</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {JP_SHORTCUTS.map(([k, w, d]) => (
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
                    <CardDescription>需已安装 jaroomaji（Mozc 词库）与青简中文主方案</CardDescription>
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
                    部署完成后按 <kbd className="rounded border px-1 font-mono text-foreground">F4</kbd> 选择
                    <strong className="text-foreground">「青简日语 (双拼+青简形码)」</strong>即可开始使用。
                    若需离线 Markdown 版本手册，可直接阅读包内 <code>rime_jp_pkg/README.md</code>。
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
