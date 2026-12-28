"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Grid2x2,
  Keyboard,
  Laptop,
  Monitor,
  Search,
  Smartphone,
  Sparkles,
  Terminal,
  ZoomIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/motion-primitives";
import { assetPath } from "@/lib/assets";
import { BENCH_DATA, HOME_EXAMPLES, OS_GUIDES, S1_KEYS } from "@/lib/qingjian-content";
import { cn } from "@/lib/utils";

const OS_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  windows: Monitor,
  macos: Laptop,
  ios: Smartphone,
  android: Smartphone,
  linux: Terminal,
};

export function HomeClient() {
  const [exIdx, setExIdx] = React.useState(0);
  const [chartScheme, setChartScheme] = React.useState<"mingyu" | "heming">("mingyu");
  const [osId, setOsId] = React.useState<string>("windows");
  const [copied, setCopied] = React.useState(false);

  const curEx = HOME_EXAMPLES[exIdx]!;
  const curOs = OS_GUIDES.find((o) => o.id === osId) ?? OS_GUIDES[0]!;
  const chartUrl = assetPath(
    chartScheme === "heming" ? "/assets/qingjian_v2_heming_chart.png" : "/assets/qingjian_v2_mingyu_chart.png",
  );
  const chartName = chartScheme === "heming" ? "qingjian_v2_heming_chart.png" : "qingjian_v2_mingyu_chart.png";
  const chartLabel = chartScheme === "heming" ? "青简·和鸣繁 v2（482 组 · 橙色标注 15 组独立繁旁）" : "青简·鸣玉简 v2（466 组归并主根）";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(curOs.cmd);
      setCopied(true);
      toast.success("已复制部署命令");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("复制失败，请手动选中复制");
    }
  };

  return (
    <main className="relative">
      {/* ==================== HERO ==================== */}
      <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-24">
        <div className="qj-hero-ambient pointer-events-none absolute inset-0 -z-20" />
        <div className="qj-grid-mask pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-b from-transparent to-background" />

        <div className="mx-auto flex max-w-5xl flex-col items-center px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <Badge variant="secondary" className="gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3.5 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" />
              <span>青简 v2 · 鸣玉简 / 和鸣繁 · 11.68 亿字官方 Rime 实测 1.982</span>
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl"
          >
            大字根 · 零查表音托
            <span className="mt-2 block bg-linear-to-r from-teal-600 via-cyan-600 to-sky-600 bg-clip-text text-transparent dark:from-teal-300 dark:via-cyan-300 dark:to-sky-300">
              新一代四码定长中文形码
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            26 键全覆盖 · <strong className="font-semibold text-foreground">612 提纯大字根（466 组）</strong> · 前 3,500 常用字
            <strong className="font-semibold text-foreground">严格 0 重码</strong> · 支持 Unicode 17{" "}
            <strong className="font-semibold text-foreground">102,389 全字集</strong>与百万大词库。
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Button size="lg" asChild className="rounded-full px-6 shadow-lg shadow-primary/20">
              <Link href="/practice/?mode=base">
                <Keyboard data-icon="inline-start" />
                开始字根练习
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="rounded-full bg-background/75 px-5 backdrop-blur-sm">
              <Link href="/tutorial/">
                <BookOpen data-icon="inline-start" />
                方案完整教程
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="rounded-full bg-background/75 px-5 backdrop-blur-sm">
              <Link href="/roots/">
                <Grid2x2 data-icon="inline-start" />
                612 字根表
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="rounded-full bg-background/75 px-5 backdrop-blur-sm">
              <Link href="/search/">
                <Search data-icon="inline-start" />
                单字查询
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ==================== SECTION 1: ZERO-TABLE PHONETIC RULES ==================== */}
      <section id="rules" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-14">
        <FadeIn className="max-w-3xl">
          <Badge variant="outline" className="mb-3 rounded-full text-primary">零查表纯音托</Badge>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            拆得少、记得快，全单字统一四码
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            612 个提纯大字根覆盖绝大部分高频偏旁，行文平均每字仅拆 <strong className="text-foreground">1.89 根</strong>。
            <strong className="text-foreground">92.8%（按使用频次达 96.3%）</strong>的小码直接取读音/俗称首字母，其余纯形散件统一按首笔（<code>横h 竖s 撇p 点d 折z</code>）兜底，零例外规则，无需死背小码对照表。
          </p>
        </FadeIn>

        <FadeIn delay={0.08} className="mt-8">
          <Card className="overflow-hidden border-border/75 bg-card/85 shadow-xl shadow-foreground/5 backdrop-blur-sm">
            <CardContent className="flex flex-col gap-6 p-6">
              {/* Formula strip */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { k: "成字根（1 根）", v: "大码 · 小码 · 首笔 · 末笔" },
                  { k: "两根字（DDX2X1）", v: "大1 · 大2 · 末小 · 首小" },
                  { k: "三根字（DDDX）", v: "大1 · 大2 · 大3 · 末小" },
                  { k: "四根及以上", v: "大1 · 大2 · 大3 · 末大" },
                ].map((f) => (
                  <div key={f.k} className="rounded-xl border border-border/70 bg-muted/45 px-3.5 py-2.5">
                    <div className="text-xs font-semibold text-muted-foreground">{f.k}</div>
                    <div className="mt-1 font-mono text-sm font-bold text-foreground">{f.v}</div>
                  </div>
                ))}
              </div>

              {/* Example switcher pills */}
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="取码示例切换">
                {HOME_EXAMPLES.map((ex, i) => {
                  const active = i === exIdx;
                  return (
                    <button
                      key={ex.label}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setExIdx(i)}
                      className={cn(
                        "relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                        active ? "text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="home-ex-pill"
                          transition={{ type: "spring", stiffness: 450, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-full bg-primary"
                        />
                      )}
                      {ex.label}
                    </button>
                  );
                })}
              </div>

              {/* Animated example stage */}
              <div className="min-h-36 rounded-2xl border border-border/70 bg-muted/30 p-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={curEx.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col justify-between gap-5 md:flex-row md:items-center"
                  >
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex min-w-20 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 font-sans text-4xl font-extrabold text-foreground">
                        {curEx.glyph}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {curEx.roots.map((r, ri) => (
                          <React.Fragment key={r.g + ri}>
                            {ri > 0 && <span className="text-sm font-bold text-muted-foreground">+</span>}
                            <div className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-background px-3 py-2">
                              <span className="text-xl font-bold text-foreground">{r.g}</span>
                              <div className="flex flex-col">
                                <span className="font-mono text-xs font-extrabold text-primary">{r.code}</span>
                                <span className="text-[11px] text-muted-foreground">{r.note}</span>
                              </div>
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-2 md:items-end">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="px-3 py-1 font-mono text-sm font-extrabold">{curEx.full}</Badge>
                        <Badge variant="secondary" className="px-3 py-1 font-mono text-xs font-bold text-primary">
                          {curEx.short}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground md:text-right">
                        {curEx.rule} ·{" "}
                        <Link href={`/search/?q=${encodeURIComponent(curEx.q)}`} className="font-semibold text-primary underline underline-offset-4">
                          {[...curEx.q].length > 1 ? "逐字拆解 →" : "查看详解 →"}
                        </Link>
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* 26 1-short strip */}
              <div className="flex flex-col gap-3 border-t border-border/60 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    <strong className="text-foreground">26 一简高频键位</strong>（单键即出，覆盖 <strong className="text-foreground">58.5%</strong> 日常用字频；前 3,500 字 <strong className="text-foreground">91.8%</strong> 只需 ≤3 码）
                  </span>
                  <div className="flex items-center gap-4">
                    <Link href="/tutorial/" className="font-semibold text-primary hover:underline">阅读完整教程 →</Link>
                    <Link href="/search/" className="font-semibold text-primary hover:underline">单字查询 →</Link>
                  </div>
                </div>
                <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-13">
                  {S1_KEYS.map(([k, ch]) => (
                    <Link
                      key={k}
                      href={`/search/?q=${encodeURIComponent(ch)}`}
                      className="flex flex-col items-center rounded-lg border border-border/60 bg-background/80 py-1.5 transition-all hover:-translate-y-0.5 hover:border-primary"
                    >
                      <code className="font-mono text-[10px] font-extrabold uppercase text-primary">{k}</code>
                      <span className="text-sm font-bold text-foreground">{ch}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeIn>
      </section>

      {/* ==================== SECTION 2: SCHEME INTRO + 612 HD CHART ==================== */}
      <section id="intro" className="relative scroll-mt-24 py-16">
        <div className="qj-hero-ambient pointer-events-none absolute inset-0 -z-10 opacity-60" />
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6">
          <FadeIn className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <Badge variant="outline" className="mb-3 rounded-full text-primary">一系双璧 · 612 大字根</Badge>
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                高清字根全图与鸣玉 / 和鸣双方案
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                612 个提纯字根按同源形近归并为 <strong className="text-foreground">466 组（鸣玉简）</strong> / <strong className="text-foreground">482 组（和鸣繁）</strong>，全部采用思源黑体 + 开源 <code>ChaiSans</code> 矢量字形排布。点击下方切换或放大下载原图。
              </p>
            </div>
            <ToggleGroup
              type="single"
              value={chartScheme}
              onValueChange={(v) => { if (v === "mingyu" || v === "heming") setChartScheme(v); }}
              variant="outline"
            >
              <ToggleGroupItem value="mingyu" className="px-3.5 text-xs font-bold">鸣玉简字根图</ToggleGroupItem>
              <ToggleGroupItem value="heming" className="px-3.5 text-xs font-bold">和鸣繁字根图</ToggleGroupItem>
            </ToggleGroup>
          </FadeIn>

          <FadeIn delay={0.06}>
            <Dialog>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="group relative w-full overflow-hidden rounded-2xl border border-border/80 bg-white p-3 shadow-xl shadow-foreground/6 transition-all hover:border-primary/60 dark:bg-card"
                >
                  <img
                    src={chartUrl}
                    alt={chartLabel}
                    className="w-full rounded-xl transition-transform duration-300 group-hover:scale-[1.008]"
                  />
                  <span className="absolute right-5 bottom-5 inline-flex items-center gap-1.5 rounded-full bg-foreground/85 px-3.5 py-1.5 text-xs font-semibold text-background shadow-md backdrop-blur-sm">
                    <ZoomIn className="size-3.5" />
                    点击放大高清全图
                  </span>
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-6xl p-4 sm:p-6">
                <DialogHeader>
                  <DialogTitle>{chartLabel}</DialogTitle>
                  <DialogDescription>支持下载高清 PNG 原图，或切换鸣玉简 / 和鸣繁查看 15 组独立繁旁排布。</DialogDescription>
                </DialogHeader>
                <div className="max-h-[72vh] overflow-auto rounded-xl border bg-white p-2">
                  <img src={chartUrl} alt={chartLabel} className="w-full" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <ToggleGroup
                    type="single"
                    value={chartScheme}
                    onValueChange={(v) => { if (v === "mingyu" || v === "heming") setChartScheme(v); }}
                    variant="outline"
                  >
                    <ToggleGroupItem value="mingyu" className="text-xs font-bold">鸣玉简</ToggleGroupItem>
                    <ToggleGroupItem value="heming" className="text-xs font-bold">和鸣繁</ToggleGroupItem>
                  </ToggleGroup>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" asChild>
                      <a href={chartUrl} download={chartName}>
                        <Download data-icon="inline-start" />
                        下载高清 PNG 原图
                      </a>
                    </Button>
                    <Button asChild>
                      <Link href="/roots/">
                        打开交互字根对照表
                        <ArrowRight data-icon="inline-end" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </FadeIn>

          <StaggerContainer className="grid gap-5 md:grid-cols-2">
            <StaggerItem>
              <Card className="h-full border-border/75 bg-card/85 transition-all hover:-translate-y-0.5 hover:border-primary/50">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg">青简·鸣玉简 <span className="font-mono text-xs font-medium text-muted-foreground">mingyu</span></CardTitle>
                    <Badge className="rounded-full">简体旗舰 · 默认推荐</Badge>
                  </div>
                  <CardDescription>466 组同源归并主根 · 20 万双优简体词库</CardDescription>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-muted-foreground">
                  前 3,500 常用字严格 <strong className="text-foreground">0 重码</strong>、国标 6,763 单字仅 <strong className="text-foreground">8 重</strong>、通规 8,105 仅 <strong className="text-foreground">29 重</strong>、20 万词重仅 <strong className="text-foreground">5.81%</strong>；默认开启 6,000 条零冲突空三码简词，支持一键切 108 万大词库与可选限 3 重遮罩。
                </CardContent>
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Card className="h-full border-border/75 bg-card/85 transition-all hover:-translate-y-0.5 hover:border-primary/50">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg">青简·和鸣繁 <span className="font-mono text-xs font-medium text-muted-foreground">heming</span></CardTitle>
                    <Badge variant="secondary" className="rounded-full">简繁同打 · 零迁移</Badge>
                  </div>
                  <CardDescription>482 组主根 · 100% 共享鸣玉简体键位 + 15 独立繁旁</CardDescription>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-muted-foreground">
                  仅在空余键位独立 15 组高频繁体偏旁（<code>車頁貝糹馬見門長來鳥魚烏戸飛齒</code>），额外集成 <strong className="text-foreground">4 万独立繁词</strong>（合计 24 万词），Rime 中 <kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">Ctrl+Shift+M</kbd> 零延迟热切。
                </CardContent>
              </Card>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* ==================== SECTION 3: 11.68亿 BENCHMARK ==================== */}
      <section id="benchmark" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
        <FadeIn className="max-w-3xl">
          <Badge variant="outline" className="mb-3 rounded-full text-primary">11.68 亿字 × 9 大领域实测</Badge>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            60 套真实输入法官方 Rime 横评全面领先
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            涵盖综合网页、百科、网文、新闻、财经、政务、法律、知乎与专利共 <strong className="text-foreground">11.68 亿字</strong>语料，无论官方实机混输还是统一白霜 16 万词纯布局横评，青简在码长、选重、当量与差指法上均稳居第一梯队。
          </p>
        </FadeIn>

        <StaggerContainer className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { v: "0 重码", l: "前 3,500 常用字", s: "91.8% 常用字 ≤3 码" },
            { v: "1.982", l: "11.68 亿字实测码长", s: "纯四码 2.004 · 大词库 1.840" },
            { v: "2.745", l: "16 万词统一当量", s: "选重 20.6/千字 · 差指 16.0%" },
            { v: "8.1 ms", l: "Rime 方案切换", s: "C++ mmap ReverseDb 内核" },
          ].map((k) => (
            <StaggerItem key={k.l}>
              <Card className="border-border/75 bg-card/85">
                <CardContent className="flex flex-col gap-1 p-5">
                  <div className="font-mono text-2xl font-extrabold text-primary sm:text-3xl">{k.v}</div>
                  <div className="text-sm font-bold text-foreground">{k.l}</div>
                  <div className="text-xs text-muted-foreground">{k.s}</div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <FadeIn delay={0.08} className="mt-6">
          <Card className="border-border/75 bg-card/85">
            <CardContent className="p-5 sm:p-6">
              <Tabs defaultValue="real" className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <TabsList>
                    <TabsTrigger value="real">官方 Rime 实机横评（11.68 亿字）</TabsTrigger>
                    <TabsTrigger value="ctrl">同白霜 16 万词纯布局对比</TabsTrigger>
                  </TabsList>
                </div>

                {(["real", "ctrl"] as const).map((tabKey) => {
                  const ds = BENCH_DATA[tabKey];
                  return (
                    <TabsContent key={tabKey} value={tabKey} className="mt-0 flex flex-col gap-3">
                      <p className="text-xs text-muted-foreground">{ds.note}</p>
                      <div className="flex flex-col gap-2.5">
                        {ds.rows.map((r, i) => {
                          const pct = Math.max(16, Math.min(100, ((r.ml - ds.min) / (ds.max - ds.min)) * 84 + 16));
                          return (
                            <div
                              key={r.name}
                              className={cn(
                                "grid grid-cols-[minmax(8.5rem,12rem)_1fr_auto] items-center gap-3 rounded-xl px-3 py-2 text-xs sm:text-sm",
                                r.hl ? "bg-primary/8 font-semibold" : "bg-muted/35",
                              )}
                            >
                              <div className={cn("truncate", r.hl ? "font-bold text-primary" : "text-foreground")} title={r.name}>
                                {r.name}
                              </div>
                              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                                <motion.div
                                  initial={{ width: 0 }}
                                  whileInView={{ width: `${pct.toFixed(1)}%` }}
                                  viewport={{ once: true }}
                                  transition={{ duration: 0.55, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                                  className={cn(
                                    "h-full rounded-full",
                                    r.hl ? "bg-linear-to-r from-teal-500 to-sky-500" : "bg-muted-foreground/35",
                                  )}
                                />
                              </div>
                              <div className="flex items-center gap-2.5 font-mono text-xs">
                                <span className={cn("font-extrabold", r.hl ? "text-primary" : "text-foreground")}>
                                  {r.ml.toFixed(3)}
                                </span>
                                <span className="hidden text-muted-foreground sm:inline">重 {r.dup}</span>
                                <span className="hidden text-muted-foreground md:inline">差 {r.bad}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>
                  );
                })}
              </Tabs>
            </CardContent>
          </Card>
        </FadeIn>
      </section>

      {/* ==================== SECTION 4: CROSS-PLATFORM ECOSYSTEM ==================== */}
      <section id="ecosystem" className="relative scroll-mt-24 py-16">
        <div className="qj-hero-ambient pointer-events-none absolute inset-0 -z-10 opacity-55" />
        <div className="mx-auto flex max-w-6xl flex-col gap-7 px-6">
          <FadeIn className="max-w-3xl">
            <Badge variant="outline" className="mb-3 rounded-full text-primary">全平台 Rime 原生支持</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              跨平台、开箱即用的生态
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              原生构建于开源 <strong className="text-foreground">Rime（中州韵）</strong>引擎，内置四重智能遮罩与原生二进制 <code>ReverseDb</code>：支持 <kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">Ctrl+H</kbd> 字集三档、<kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">Ctrl+Shift+L</kbd> 限 3 重遮罩、<kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">Ctrl+Shift+B</kbd> 百万大词库与 <code>`</code> 拼音反查。
            </p>
          </FadeIn>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5" role="tablist" aria-label="选择操作系统">
            {OS_GUIDES.map((os) => {
              const Icon = OS_ICONS[os.id] ?? Monitor;
              const active = os.id === osId;
              return (
                <button
                  key={os.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setOsId(os.id)}
                  className={cn(
                    "relative flex flex-col items-center gap-1.5 rounded-2xl border p-4 text-center transition-all",
                    active
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border/75 bg-card/80 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  <Icon className="size-5" />
                  <span className="text-sm font-bold text-foreground">{os.label}</span>
                  <span className="text-[11px] text-muted-foreground">{os.engine}</span>
                </button>
              );
            })}
          </div>

          <Card className="border-border/75 bg-card/90 shadow-lg shadow-foreground/5">
            <CardContent className="flex flex-col gap-4 p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={curOs.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col gap-4"
                >
                  <div>
                    <h3 className="text-lg font-extrabold text-foreground">{curOs.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{curOs.sub}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/60 px-4 py-3">
                    <code className="overflow-x-auto font-mono text-xs text-foreground sm:text-sm">{curOs.cmd}</code>
                    <Button size="sm" variant="secondary" onClick={handleCopy} className="shrink-0">
                      {copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
                      {copied ? "已复制" : "复制"}
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
                    <span>{curOs.tip}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button size="sm" asChild>
                        <a href="https://github.com/RigelNana/rime/archive/refs/heads/main.zip" target="_blank" rel="noreferrer">
                          <Download data-icon="inline-start" />
                          下载 ZIP 包
                        </a>
                      </Button>
                      <Button size="sm" variant="outline" asChild>
                        <Link href="/practice/?mode=base">练习 612 字根 →</Link>
                      </Button>
                      <Button size="sm" variant="ghost" asChild>
                        <a href="https://github.com/RigelNana/rime" target="_blank" rel="noreferrer">
                          GitHub 仓库
                          <ExternalLink data-icon="inline-end" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
