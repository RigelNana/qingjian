"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Info,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useQingjian } from "@/components/providers";
import { RootGlyph } from "@/components/root-glyph";
import { FadeIn } from "@/components/motion-primitives";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { qingjian, QWERTY, type RootInfo, type SchemeId } from "@/lib/qingjian-engine";
import { RIME_SHORTCUTS } from "@/lib/qingjian-content";
import { cn } from "@/lib/utils";

const TOC_GROUPS: { label: string; items: { id: string; title: string }[] }[] = [
  {
    label: "一 · 方案总览",
    items: [
      { id: "overview", title: "青简概述与性能" },
      { id: "phonetic", title: "双编码与零查表音托" },
    ],
  },
  {
    label: "二 · 取码与简词",
    items: [
      { id: "char-rules", title: "单字统一四码规则" },
      { id: "word-rules", title: "词组、一二三简与简词" },
    ],
  },
  {
    label: "三 · 拆字规则与辨析",
    items: [
      { id: "division", title: "拆分优先级与笔顺" },
      { id: "prohibition", title: "三大拆分禁手" },
      { id: "intrinsic", title: "易混字根内在属性" },
      { id: "special-parts", title: "常见特殊部件速查" },
    ],
  },
  {
    label: "四 · 归并双璧与实战",
    items: [
      { id: "grouping", title: "字根归并与鸣玉/和鸣" },
      { id: "practice-rime", title: "遮罩、快捷键与小测" },
    ],
  },
];

const QUIZ_ITEMS = [
  { target: "木", type: "char" as const, hint: "1 根成字根：大(e) + 小(m) + 首笔 + 末笔" },
  { target: "清", type: "char" as const, hint: "2 根字 (DDX2X1)：氵(vs) + 青(vq)" },
  { target: "简", type: "char" as const, hint: "3 根字 (DDDX)：⺮(wz) + 门(lm) + 日(zr)" },
  { target: "国", type: "char" as const, hint: "字根最少 3 根：囗(ck) + 王(sw) + 丶(vd)" },
  { target: "为", type: "char" as const, hint: "散件不分割 3 根：丶(vd) + 框(kl) + 丶(vd)" },
  { target: "青简", type: "word" as const, hint: "二字词 (2+2)：青(vqhh) + 简(wlzr)" },
];

const TRAD_PAIRS: [string, string, string][] = [
  ["車", "车", "輕"], ["頁", "页", "題"], ["貝", "贝", "財"], ["糹", "纟", "紅"],
  ["馬", "马", "馳"], ["見", "见", "觀"], ["門", "门", "開"], ["長", "长", "張"],
  ["來", "来", "萊"], ["鳥", "鸟", "鳳"], ["魚", "鱼", "鮮"], ["烏", "乌", "嗚"],
  ["戸", "户", "戸"], ["飛", "飞", "飛"], ["齒", "齿", "齡"],
];

function RootPill({ info }: { info: RootInfo }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-sm text-foreground">
      <RootGlyph rIdx={info.rIdx} size={17} />
      <span className="font-mono text-[11px] font-bold text-primary">
        {info.d}
        {info.x1}
      </span>
    </span>
  );
}

function CharExampleCard({ ch, note, scheme }: { ch: string; note?: string; scheme: SchemeId }) {
  const info = qingjian.lookupChar(ch, scheme);
  if (!info) return null;
  return (
    <Link
      href={`/search/?q=${encodeURIComponent(ch)}&scheme=${scheme}`}
      className="group flex flex-col gap-2 rounded-xl border border-border/75 bg-card/85 p-3.5 transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-sans text-2xl font-bold text-foreground">{ch}</span>
        <div className="flex flex-wrap items-center justify-end gap-1">
          {info.shortCode && (
            <Badge variant="secondary" className="font-mono text-[11px] text-primary">
              简{info.shortLv} {info.shortCode}
            </Badge>
          )}
          <Badge className="font-mono text-xs">{info.full}</Badge>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {info.roots.map((r, i) => (
          <React.Fragment key={`${r.rIdx}-${i}`}>
            {i > 0 && <span className="text-xs text-muted-foreground">+</span>}
            <RootPill info={r} />
          </React.Fragment>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{note || info.formula}</p>
    </Link>
  );
}

function WordExampleCard({ word, note, scheme }: { word: string; note?: string; scheme: SchemeId }) {
  const info = qingjian.lookupWord(word, scheme);
  if (!info) return null;
  return (
    <Link
      href={`/search/?q=${encodeURIComponent(word)}&scheme=${scheme}`}
      className="flex flex-col gap-2 rounded-xl border border-border/75 bg-card/85 p-3.5 transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-lg font-bold text-foreground">{word}</span>
        <div className="flex flex-wrap items-center gap-1">
          {info.jianCi && (
            <Badge variant="secondary" className="font-mono text-[11px] text-primary">
              三简词 {info.jianCi}
            </Badge>
          )}
          <Badge className="font-mono text-xs">{info.code}</Badge>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {info.parts.map((p, i) => (
          <React.Fragment key={p.ch + i}>
            {i > 0 && <span className="text-xs text-muted-foreground">+</span>}
            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-sm">
              <span>{p.ch}</span>
              <span className={cn("font-mono text-[11px] font-bold", p.take ? "text-primary" : "text-muted-foreground")}>
                {p.take || "略"}
              </span>
            </span>
          </React.Fragment>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {info.rule}
        {note ? ` · ${note}` : ""}
      </p>
    </Link>
  );
}

function CompareSplitCard({
  ch,
  rule,
  wrongText,
  why,
  scheme,
}: {
  ch: string;
  rule: string;
  wrongText: string;
  why: string;
  scheme: SchemeId;
}) {
  const info = qingjian.lookupChar(ch, scheme);
  if (!info) return null;
  return (
    <Card className="border-border/75 bg-card/85">
      <CardContent className="flex flex-col gap-2.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link href={`/search/?q=${encodeURIComponent(ch)}&scheme=${scheme}`} className="font-sans text-2xl font-bold text-foreground hover:text-primary">
              {ch}
            </Link>
            <Badge variant="outline" className="rounded-full text-[11px]">{rule}</Badge>
          </div>
          <Badge className="font-mono text-xs">{info.full}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-emerald-500/12 px-2.5 py-1.5 text-sm">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="size-3.5" /> 正确
          </span>
          {info.roots.map((r, i) => (
            <React.Fragment key={`${r.rIdx}-${i}`}>
              {i > 0 && <span className="text-xs text-muted-foreground">+</span>}
              <RootPill info={r} />
            </React.Fragment>
          ))}
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-xs">
          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-destructive">
            <XCircle className="size-3.5" /> 淘汰
          </span>
          <span className="text-muted-foreground line-through decoration-destructive/50">{wrongText}</span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{why}</p>
      </CardContent>
    </Card>
  );
}

export function TutorialClient() {
  const { ready, error } = useQingjian();
  const [scheme, setScheme] = React.useState<SchemeId>("mingyu");
  const [activeSec, setActiveSec] = React.useState("overview");
  const [mobileTocOpen, setMobileTocOpen] = React.useState(false);
  const [quizVals, setQuizVals] = React.useState<Record<number, string>>({});

  React.useEffect(() => {
    const ids = TOC_GROUPS.flatMap((g) => g.items.map((x) => x.id));
    const onScroll = () => {
      const y = window.scrollY + 130;
      let cur: string = ids[0]!;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) cur = id;
      }
      setActiveSec(cur);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const idx = ready ? qingjian.getIndex(scheme) : null;
  const myIdx = ready ? qingjian.getIndex("mingyu") : null;
  const hmIdx = ready ? qingjian.getIndex("heming") : null;

  const topGroups = React.useMemo(() => {
    if (!idx) return [];
    const list: { gid: string | number; infos: RootInfo[]; totalUses: number }[] = [];
    for (const [gid, arr] of idx.groupsMap) {
      if (arr.length < 2) continue;
      const infos = arr
        .map((ri) => idx.rootInfo.get(ri)!)
        .filter(Boolean)
        .sort((a, b) => a.root[3] - b.root[3] || b.uses - a.uses);
      const totalUses = infos.reduce((s, x) => s + x.uses, 0);
      list.push({ gid, infos, totalUses });
    }
    list.sort((a, b) => b.totalUses - a.totalUses);
    return list.slice(0, 14);
  }, [idx]);

  const quizAnswers = React.useMemo(() => {
    if (!ready) return QUIZ_ITEMS.map(() => "");
    return QUIZ_ITEMS.map((q) =>
      q.type === "char"
        ? qingjian.lookupChar(q.target, scheme)?.full ?? ""
        : qingjian.lookupWord(q.target, scheme)?.code ?? "",
    );
  }, [ready, scheme]);

  const revealAllQuiz = () => {
    const next: Record<number, string> = {};
    quizAnswers.forEach((a, i) => { next[i] = a; });
    setQuizVals(next);
    toast.info("已展开全部 6 题标准四码");
  };

  const renderCharRef = (c: string) => {
    if (!ready) return c;
    const inf = qingjian.lookupChar(c, scheme);
    return (
      <span className="inline-flex items-baseline gap-1">
        <Link href={`/search/?q=${encodeURIComponent(c)}&scheme=${scheme}`} className="font-semibold text-primary underline underline-offset-2">
          {c}
        </Link>
        <code className="rounded bg-muted px-1 font-mono text-[11px]">{inf?.full}</code>
      </span>
    );
  };

  const renderRootTag = (id: string) => {
    const r = ready ? qingjian.findRoot(id, scheme) : null;
    if (!r) return <Badge variant="secondary">{id}</Badge>;
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary/12 px-2 py-0.5 text-sm font-bold text-foreground">
        <RootGlyph rIdx={r.rIdx} size={18} />
        <code className="font-mono text-xs text-primary">{r.d}{r.x1}</code>
      </span>
    );
  };

  return (
    <div className="relative pt-24 pb-20">
      <div className="qj-hero-ambient pointer-events-none fixed inset-0 -z-10 opacity-45" />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        {/* Left Sticky Sidebar */}
        <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto pr-2 lg:flex lg:flex-col lg:gap-5" aria-label="教程章节导航">
          {TOC_GROUPS.map((grp) => (
            <div key={grp.label} className="flex flex-col gap-1.5">
              <p className="text-xs font-extrabold tracking-wide text-foreground">{grp.label}</p>
              <ul className="flex flex-col border-l border-border">
                {grp.items.map((item) => {
                  const active = activeSec === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={cn(
                          "-ml-px block border-l-2 py-1.5 pl-3.5 text-sm transition-colors",
                          active
                            ? "border-primary font-bold text-primary"
                            : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                        )}
                      >
                        {item.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <Separator />
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <Link href="/roots/" className="rounded-md px-2 py-1 hover:bg-muted hover:text-foreground">613 字根对照表 ↗</Link>
            <Link href="/search/" className="rounded-md px-2 py-1 hover:bg-muted hover:text-foreground">单字拆分查询 ↗</Link>
            <Link href="/practice/?mode=base" className="rounded-md px-2 py-1 hover:bg-muted hover:text-foreground">基础字根练习 ↗</Link>
            <Link href="/practice/?mode=split" className="rounded-md px-2 py-1 hover:bg-muted hover:text-foreground">高频必拆字练习 ↗</Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex min-w-0 max-w-4xl flex-col gap-10">
          {/* Mobile TOC */}
          <Collapsible open={mobileTocOpen} onOpenChange={setMobileTocOpen} className="rounded-xl border bg-card/85 p-3.5 lg:hidden">
            <CollapsibleTrigger className="flex w-full items-center justify-between text-sm font-bold text-foreground">
              <span className="inline-flex items-center gap-2"><BookOpen className="size-4 text-primary" /> 教程目录（10 章）</span>
              <ChevronDown className={cn("size-4 transition-transform", mobileTocOpen && "rotate-180")} />
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-3 flex flex-wrap gap-1.5 border-t pt-3">
              {TOC_GROUPS.flatMap((g) => g.items).map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMobileTocOpen(false)}
                  className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground"
                >
                  {item.title}
                </a>
              ))}
            </CollapsibleContent>
          </Collapsible>

          {/* Page Header */}
          <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold tracking-wide text-primary">青简 v2 系统入门与进阶手册 · 虎码直觉 × 宇浩严密规范</span>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">青简输入法方案教程</h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                从零掌握 26 键四码定长、零查表纯音托、全单字统一四码、宇浩同源拆分规则与 Rime 实战遮罩。本页全部例字与拆解均由实时字库校验生成，点击任意例字直达详情页。
              </p>
            </div>
            <div className="flex flex-col items-start gap-1.5 sm:items-end">
              <ToggleGroup
                type="single"
                value={scheme}
                onValueChange={(v) => { if (v === "mingyu" || v === "heming") setScheme(v); }}
                variant="outline"
              >
                <ToggleGroupItem value="mingyu" className="px-3.5 text-xs font-bold">鸣玉简</ToggleGroupItem>
                <ToggleGroupItem value="heming" className="px-3.5 text-xs font-bold">和鸣繁</ToggleGroupItem>
              </ToggleGroup>
              <span className="text-xs text-muted-foreground">
                {scheme === "mingyu" ? "当前实时示例：鸣玉简（466 组归并主根）" : "当前实时示例：和鸣繁（482 组 · +15 独立繁旁）"}
              </span>
            </div>
          </header>

          {error && (
            <Alert variant="destructive">
              <AlertTriangle />
              <AlertTitle>字库加载失败</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* ==================== 01 OVERVIEW ==================== */}
          <FadeIn>
            <section id="overview" className="flex scroll-mt-24 flex-col gap-4">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">01 · 方案总览</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">青简概述：什么是乱序、性能与手感？</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                青简输入法（<strong className="text-foreground">鸣玉简 / 和鸣繁</strong>）是一套面向现代中文与全字集输入的高性能形码方案。它吸取了<strong className="text-foreground">大字根音托派系</strong>（如虎码）的直观拆分与低记忆成本，底层基于 <code>hanzi-chai</code> 引入与<strong className="text-foreground">宇浩拆字</strong>同源的严格优先级，并将全单字升级为<strong className="text-foreground">统一四码</strong>与<strong className="text-foreground">一系双璧</strong>。
              </p>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { t: "26 键四码定长", d: "充分利用 A–Z 全 26 键（五笔仅 25 键无 Z），任意字词最长 4 码，唯一自动上屏。" },
                  { t: "乱序退火排布", d: "字根由模拟退火在十亿语料上联合寻优，不强行分区，换取极致低重与手感。" },
                  { t: "613 大字根 · 466 组", d: "拆分不细碎，行文平均每字仅拆 1.89 根；同源归并后实际仅记 466 组主根。" },
                  { t: "Unicode 18 全字集", d: "覆盖 103,404 字（基本区至扩展 J 区 + 扩 D 新字 + 兼容/兼补），配 20 万双优词库与可选 108 万大词库。" },
                ].map((c) => (
                  <Card key={c.t} className="border-border/75 bg-card/85">
                    <CardContent className="flex flex-col gap-1.5 p-4">
                      <strong className="text-sm font-bold text-foreground">{c.t}</strong>
                      <span className="text-xs leading-relaxed text-muted-foreground">{c.d}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <h3 className="mt-2 text-lg font-bold text-foreground">为什么要采用「乱序方案」？</h3>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-7 text-muted-foreground">
                <li><strong className="text-foreground">选重率</strong>：敲完编码后，目标字词不在首选位、需要按 <kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">;</kbd>（选二）或 <kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">&apos;</kbd>（选三）来选择的概率。</li>
                <li><strong className="text-foreground">平均码长</strong>：打出一个字平均需要敲击的键数（<strong className="text-foreground">空格也算 1 键</strong>，四码唯一自动上屏无需空格）。</li>
                <li><strong className="text-foreground">击键手感</strong>：避免同指跨排（如 <code>L-P-O</code>、<code>Y-M-N-U</code>），提升左右手互击与中排占比。</li>
              </ul>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { v: "0 重", d: "前 3,500 字零重码，国标 8 重，通规 29 重" },
                  { v: "91.8%", d: "前 3,500 字 ≤3 码覆盖（一简占 58.5%）" },
                  { v: "1.982", d: "11.68 亿字实测码长（大词库 1.840）" },
                  { v: "2.745", d: "16 万统一词当量 · 差指 16.0%" },
                ].map((k) => (
                  <div key={k.v} className="rounded-xl border border-primary/20 bg-primary/6 p-3.5">
                    <div className="font-mono text-xl font-extrabold text-primary">{k.v}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{k.d}</div>
                  </div>
                ))}
              </div>
            </section>
          </FadeIn>

          <Separator />

          {/* ==================== 02 PHONETIC ==================== */}
          <FadeIn>
            <section id="phonetic" className="flex scroll-mt-24 flex-col gap-4">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">02 · 双编码体系</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">双编码与青简的「零查表纯音托」</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                不同于五笔这类单编码方案，青简每个字根拥有<strong className="text-foreground">大码（键位）+ 小码（音托补码）</strong>两个字母。
              </p>

              <div className="overflow-hidden rounded-xl border bg-card/85">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>小码来源</TableHead>
                      <TableHead>占比</TableHead>
                      <TableHead>规则说明</TableHead>
                      <TableHead>青简示例</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-semibold">读音 / 俗称首字母</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono text-primary">569 / 613 (92.8%)</Badge>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">按使用频次达 96.3%</div>
                      </TableCell>
                      <TableCell className="text-xs leading-relaxed text-muted-foreground">
                        直取普通话拼音或惯用俗称首字母。<strong className="text-foreground">不设</strong> <code>z→韵母</code>、<code>yi/wu/yu→i/u/v</code> 等例外。
                      </TableCell>
                      <TableCell className="font-mono text-xs">人 jr · 木 em · 氵 vs · 艹 hc · 囗 ck · 彐 jx</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">首笔五笔画兜底</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">44 / 613 (7.2%)</Badge>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">按使用频次仅 3.7%</div>
                      </TableCell>
                      <TableCell className="text-xs leading-relaxed text-muted-foreground">
                        无固定读音的纯形散件统一按首笔五笔画声母取小码：<code>横h 竖s 撇p 点d 折z</code>。
                      </TableCell>
                      <TableCell className="font-mono text-xs">㐄 kh(横) · 反字框 yp(撇) · 叚右角 nz(折)</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              <Alert className="border-primary/30 bg-primary/6">
                <Info />
                <AlertTitle>关于音托的实战记忆心法（防内耗建议）</AlertTitle>
                <AlertDescription className="text-xs leading-relaxed">
                  完全可以把字根当成「两个英文字母」直接形成肌肉记忆，不必为生僻散件的读音纠结查字典。<strong>音托最大的价值，是当你临时想不起小码时，靠读音首字母一秒「抢救」出来。</strong>
                </AlertDescription>
              </Alert>
            </section>
          </FadeIn>

          <Separator />

          {/* ==================== 03 CHAR RULES ==================== */}
          <FadeIn>
            <section id="char-rules" className="flex scroll-mt-24 flex-col gap-5">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">03 · 单字编码</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">单字取码规则：全单字统一四码</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                青简连单个成字根也统一补满四码（彻底消除 3 码成字根卡住高频四码字与回头码负担），两根字采用信息熵更高的 <strong className="text-foreground">DDX2X1（先末小后首小）</strong>。
              </p>

              <div className="overflow-hidden rounded-xl border bg-card/85">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>字根数</TableHead>
                      <TableHead>编码公式</TableHead>
                      <TableHead>一句话口诀</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-semibold">1 根（成字根）</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">大1 + 小1 + 首笔 + 末笔</TableCell>
                      <TableCell className="text-xs text-muted-foreground">双编打完补首笔 + 末笔（h/s/p/d/z）</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">2 根字</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">大1 + 大2 + 小2 + 小1</TableCell>
                      <TableCell className="text-xs text-muted-foreground">两大在前，先末小、后首小（DDX2X1）</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">3 根字</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">大1 + 大2 + 大3 + 小3</TableCell>
                      <TableCell className="text-xs text-muted-foreground">三大在前，补末根小码（DDDX）</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">4 根字</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">大1 + 大2 + 大3 + 大4</TableCell>
                      <TableCell className="text-xs text-muted-foreground">依次取四根大码（ABCD）</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">≥5 根字</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">大1 + 大2 + 大3 + 末大</TableCell>
                      <TableCell className="text-xs text-muted-foreground">前三根大码 + 最末根大码（ABCZ）</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              {!ready ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  <div>
                    <h3 className="mb-2.5 text-base font-bold text-foreground">① 成字根（1 根）：大码 + 小码 + 首笔 + 末笔</h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ["高", "大 e + 小 g + 首笔点 d + 末笔横 h"],
                        ["九", "大 u + 小 j + 首笔撇 p + 末笔折 z"],
                        ["木", "大 e + 小 m + 首笔横 h + 末笔点(捺) d"],
                        ["王", "大 s + 小 w + 首笔横 h + 末笔横 h"],
                        ["水", "大 l + 小 s + 首笔竖 s + 末笔点(捺) d"],
                        ["果", "整字大字根，无需再拆日 + 木"],
                      ].map(([c, n]) => <CharExampleCard key={c} ch={c!} note={n} scheme={scheme} />)}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2.5 text-base font-bold text-foreground">② 两根字：大1 + 大2 + 末小 + 首小（DDX2X1）</h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ["清", "大1(v) + 大2(v) + 末小(q) + 首小(s)"],
                        ["明", "大1(z) + 大2(j) + 末小(y) + 首小(r)"],
                        ["秃", "大1(d) + 大2(a) + 末小(j) + 首小(h)"],
                        ["难", "大1(l) + 大2(t) + 末小(z) + 首小(y)"],
                        ["华", "大字根「化」+「十」，两根直出"],
                        ["产", "立 + 丿（字根最少 + 顺笔顺）"],
                      ].map(([c, n]) => <CharExampleCard key={c} ch={c!} note={n} scheme={scheme} />)}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2.5 text-base font-bold text-foreground">③ 三根字：大1 + 大2 + 大3 + 末小（DDDX）</h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ["简", "竹头(w) + 门(l) + 日(z) + 末小(r)"],
                        ["博", "十(f) + 甫(b) + 寸(h) + 末小(c)"],
                        ["国", "囗(c) + 王(s) + 丶(v) + 末小(d)"],
                        ["画", "一(r) + 田(u) + 凵(c) + 末小(k)"],
                        ["周", "周字框(f) + 土(o) + 口(n) + 末小(k)"],
                        ["栽", "十(f) + 戈(i) + 木(e) + 末小(m)"],
                      ].map(([c, n]) => <CharExampleCard key={c} ch={c!} note={n} scheme={scheme} />)}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2.5 text-base font-bold text-foreground">④ 四根与五根及以上：前三根大码 + 末根大码</h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ["赝", "四根：厂 + 亻 + 隹 + 贝"],
                        ["颦", "四根：止 + 步底 + 页 + 卑"],
                        ["國", "四根：囗 + 戈 + 口 + 一"],
                        ["僵", "六根：取前三(亻一田) + 末根(一)"],
                        ["商", "五根：取前三(亠丷冂) + 末根(口)"],
                        ["假", "五根：取前三(亻叚旁二) + 末根(又)"],
                      ].map(([c, n]) => <CharExampleCard key={c} ch={c!} note={n} scheme={scheme} />)}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </FadeIn>

          <Separator />

          {/* ==================== 04 WORDS & SHORTS ==================== */}
          <FadeIn>
            <section id="word-rules" className="flex scroll-mt-24 flex-col gap-5">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">04 · 词组与简码</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">词组取码、一二三简与空三码简词</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                词组全码统一四码：二字词 <code>2+2</code>、三字词 <code>1+1+2</code>、四字词 <code>1+1+1+1</code>、五字及以上 <code>1+1+1+末1</code>。
              </p>

              {ready && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      ["青简", "二字词各取前两码"],
                      ["输入法", "前二字首码 + 末字前两码"],
                      ["人工智能", "四字各自首码"],
                      ["行云流水", "四字成语直取四首码"],
                      ["中华人民共和国", "前 3 字首码 + 末字首码"],
                      ["三国群英传", "五字词（大词库收录）"],
                    ].map(([w, n]) => <WordExampleCard key={w} word={w!} note={n} scheme={scheme} />)}
                  </div>

                  <div>
                    <h3 className="mb-2.5 text-base font-bold text-foreground">26 键一简全景（覆盖 58.5% 现代汉语）</h3>
                    <div className="flex flex-col gap-1.5">
                      {QWERTY.map((row, ri) => (
                        <div
                          key={row}
                          className={cn(
                            "grid gap-1.5",
                            ri === 0 && "grid-cols-5 sm:grid-cols-10",
                            ri === 1 && "grid-cols-5 sm:grid-cols-9 sm:px-5",
                            ri === 2 && "grid-cols-4 sm:grid-cols-7 sm:px-14",
                          )}
                        >
                          {row.split("").map((k) => {
                            const ch = idx?.jian1ByKey.get(k) ?? "";
                            return (
                              <Link
                                key={k}
                                href={`/search/?q=${encodeURIComponent(ch)}&scheme=${scheme}`}
                                className="flex flex-col items-center rounded-lg border border-border/75 bg-card/85 py-2 transition-all hover:-translate-y-0.5 hover:border-primary"
                              >
                                <span className="font-mono text-[11px] font-extrabold uppercase text-primary">{k}</span>
                                <span className="font-sans text-lg font-bold text-foreground">{ch}</span>
                              </Link>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-base font-bold text-foreground">6,000 空三码零冲突简词（默认开启）</h3>
                    <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
                      仅利用单字完全用不到的空三码位，与全部单字 100% 零冲突；Rime 默认开启「简词不出全」（解放四码撞车词为首选），按 <kbd className="rounded border px-1 font-mono">Ctrl+Shift+C</kbd> 可在「简词不出全 → 简词关 → 简词出全」间三态切换。
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {["就是", "一个", "但是", "所以", "我们", "因为", "还是", "宝宝"].map((w) => {
                        const c3 = idx?.jianCiByWord.get(w) ?? "";
                        const full = qingjian.lookupWord(w, scheme)?.code ?? "";
                        return (
                          <Link
                            key={w}
                            href={`/search/?q=${encodeURIComponent(w)}&scheme=${scheme}`}
                            className="flex flex-col gap-1 rounded-xl border border-border/75 bg-card/85 p-3 hover:border-primary"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-foreground">{w}</span>
                              <Badge variant="secondary" className="font-mono text-xs text-primary">{c3}</Badge>
                            </div>
                            <span className="text-[11px] text-muted-foreground">四码 <code>{full}</code></span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              <Alert className="border-amber-500/40 bg-amber-500/8">
                <AlertTriangle className="text-amber-600 dark:text-amber-400" />
                <AlertTitle>给新手的建议：先单后词，勿硬背简词</AlertTitle>
                <AlertDescription className="text-xs leading-relaxed">
                  入门前几周可按 <code>Ctrl+Shift+D</code> 切纯单字把字根打熟；简词绝不需要硬背，熟了以后打高频口水词自然成习惯即可。
                </AlertDescription>
              </Alert>
            </section>
          </FadeIn>

          <Separator />

          {/* ==================== 05 DIVISION ==================== */}
          <FadeIn>
            <section id="division" className="flex scroll-mt-24 flex-col gap-5">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">05 · 拆字核心</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">拆分基础与优先级：少 · 整 · 顺 · 散 · 连 · 交 · 断</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                青简底层基于 <code>hanzi-chai</code> 采用与宇浩同源的严格优先级排除法。当一个字有多种拆法时，按以下 7 级顺序从高到低淘汰，得到唯一标准拆分：
              </p>

              <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card/85 p-4">
                {["字根最少", "结构完整", "符合笔顺", "能散不连", "能连不交", "能交不断", "保持原形 · 向前取大"].map((step, i) => (
                  <React.Fragment key={step}>
                    {i > 0 && <span className="text-muted-foreground">→</span>}
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold text-foreground">
                      <span className="inline-grid size-4.5 place-items-center rounded-full bg-primary font-mono text-[10px] text-primary-foreground">
                        {i + 1}
                      </span>
                      {step}
                    </span>
                  </React.Fragment>
                ))}
              </div>

              {ready && (
                <div className="grid gap-3.5 md:grid-cols-2">
                  {[
                    { ch: "国", rule: "① 字根最少", wrongText: "冂 + 王 + 丶 + 一（4 根）", why: "用全包围「囗」只需 3 根，优于按笔顺拆成 4 根。" },
                    { ch: "國", rule: "① 字根最少", wrongText: "冂 + 一 + 口 + 一 + 𠄌 + 丿 + 丶 + 一（8 根）", why: "囗 + 戈 + 口 + 一仅 4 根，大幅少于顺笔拆散。" },
                    { ch: "匹", rule: "② 结构完整", wrongText: "兀 + 乚（拆散半包围 匚）", why: "半包围框 匚 保持完整，同类字「医/匠/匡」一致。" },
                    { ch: "商", rule: "② 结构完整", wrongText: "立 + 丨 + 丨 + 八 + 口（砍断 冂 顶横）", why: "中间横属于同字框 冂 顶盖，不可拿去拼「立」，故拆 亠+丷+冂+八+口。" },
                    { ch: "过", rule: "③ 符合笔顺", wrongText: "辶 + 寸（先外后内）", why: "走之底 辶 与建之底 廴（廷 = 壬+廴）按国标笔顺后写。" },
                    { ch: "栽", rule: "⑥ 能交不断", wrongText: "土 + 戈 + 木（把横画切断）", why: "「十」与「戈」相交不断横，优于切断横画。" },
                  ].map((item) => <CompareSplitCard key={item.ch} {...item} scheme={scheme} />)}
                </div>
              )}
            </section>
          </FadeIn>

          <Separator />

          {/* ==================== 06 PROHIBITION ==================== */}
          <FadeIn>
            <section id="prohibition" className="flex scroll-mt-24 flex-col gap-5">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">06 · 拆字红线</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">三大拆分禁手（一票否决）</h2>
              <Alert variant="destructive" className="bg-destructive/6">
                <Ban />
                <AlertTitle>禁手高于「字根最少」等一切规则</AlertTitle>
                <AlertDescription className="text-xs leading-relaxed">
                  <strong>① 散件不分割</strong>（被框隔开的非连续笔画不强并） · <strong>② 竖向不包夹</strong>（横向可包夹，纵向严禁包夹） · <strong>③ 横间不穿心</strong>（含一体写就字根与对称不挤压）。
                </AlertDescription>
              </Alert>

              {ready && (
                <div className="grid gap-3.5 md:grid-cols-2">
                  {[
                    { ch: "为", rule: "禁手一 · 散件不分割", wrongText: "两点(⺀) + 为字框", why: "两点非连续写成且被半包围框隔开，严禁合并。" },
                    { ch: "卵", rule: "禁手一 · 散件不分割", wrongText: "卯 + 两点(⺀)", why: "左右两点被「卯」两侧分隔，必须拆为 卯 + 丶 + 丶。" },
                    { ch: "僵", rule: "禁手二 · 竖向不包夹", wrongText: "亻 + 三 + 田 + 田", why: "横向可包夹（卿/胤），但纵向严禁三横夹两田。" },
                    { ch: "禹", rule: "禁手三 · 横间不穿心", wrongText: "丿 + 虫 + 冂", why: "虫字横间不被框穿插，拆为 丿 + 口 + 冂 + 虫无口。" },
                    { ch: "命", rule: "对称不挤压", wrongText: "合 + 卩", why: "对称根「合」不可被右侧 卩 挤偏，须散拆为 人字头 + 一 + 口 + 卩。" },
                    { ch: "夔", rule: "一体写就字根", wrongText: "丷 + 頁 + 止 + 巳 + 夂", why: "「頁 / 貝 / 見」须一体写就，被中间部件打断后不再作頁根。" },
                  ].map((item) => <CompareSplitCard key={item.ch} {...item} scheme={scheme} />)}
                </div>
              )}
            </section>
          </FadeIn>

          <Separator />

          {/* ==================== 07 INTRINSIC ==================== */}
          <FadeIn>
            <section id="intrinsic" className="flex scroll-mt-24 flex-col gap-5">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">07 · 内在属性</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">易混字根内在属性辨析</h2>

              {ready && (
                <div className="grid gap-3.5 md:grid-cols-2">
                  {[
                    {
                      title: "口 vs 囗（框内有无完整笔画）",
                      rows: [
                        [renderRootTag("口"), <>框内无完整笔画用「口」：{renderCharRef("叫")}、{renderCharRef("喊")}、{renderCharRef("鄙")}。</>],
                        [renderRootTag("囗"), <>框内有完整笔画用「囗」：{renderCharRef("国")}、{renderCharRef("圆")}、{renderCharRef("固")}。注：{renderCharRef("中")}、{renderCharRef("回")} 整字成根。</>],
                      ],
                    },
                    {
                      title: "冂 vs 匚（三包围开口方向）",
                      rows: [
                        [renderRootTag("冂"), <>开口朝上/下归「冂」：{renderCharRef("冉")}、{renderCharRef("商")}、{renderCharRef("典")}。</>],
                        [renderRootTag("匚"), <>开口朝左/右归「匚」：{renderCharRef("匡")}、{renderCharRef("匹")}、{renderCharRef("医")}、{renderCharRef("匠")}。</>],
                      ],
                    },
                    {
                      title: "日 vs 曰（实用主义严格对立）",
                      rows: [
                        [renderRootTag("日"), <>绝大多数日常部件统一归「日」：{renderCharRef("明")}、{renderCharRef("暴")}、{renderCharRef("曹")}、{renderCharRef("汨")}。</>],
                        [renderRootTag("曰"), <>仅严格字形对立时用「曰」：{renderCharRef("曰")}、{renderCharRef("汩")}。</>],
                      ],
                    },
                    {
                      title: "夂 vs 攵（出头与位置）",
                      rows: [
                        [renderRootTag("夂"), <>右上不出头，多居上下：{renderCharRef("冬")}、{renderCharRef("务")}、{renderCharRef("夔")}。</>],
                        [renderRootTag("攵"), <>右上出头（反文旁），多居右部：{renderCharRef("效")}、{renderCharRef("政")}、{renderCharRef("故")}。</>],
                      ],
                    },
                    {
                      title: "人 / 八 / 入（撇捺高低与离合）",
                      rows: [
                        [renderRootTag("人"), <>左高右低或作字头：{renderCharRef("全")}、{renderCharRef("会")}、{renderCharRef("众")}。</>],
                        [renderRootTag("八"), <>左右分离或中间夹物：{renderCharRef("朱")}、{renderCharRef("典")}、{renderCharRef("商")}。</>],
                        [renderRootTag("入"), <>左低右高且相接：{renderCharRef("入")}。</>],
                      ],
                    },
                    {
                      title: "含点字根 & 恭字底 vs 水底",
                      rows: [
                        [renderRootTag("小"), <>4 笔竖心底 ⺗ 拆为 <code>小 + 丶</code>：{renderCharRef("恭")}、{renderCharRef("慕")}、{renderCharRef("添")}。</>],
                        [renderRootTag("氺"), <>5 笔水底 氺 归并到「水」：{renderCharRef("暴")}、{renderCharRef("泰")}、{renderCharRef("录")}。</>],
                      ],
                    },
                  ].map((card) => (
                    <Card key={card.title} className="border-border/75 bg-card/85">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-extrabold">{card.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-2.5 text-xs leading-relaxed text-muted-foreground">
                        {card.rows.map(([badge, desc], ri) => (
                          <div key={ri} className="flex items-start gap-2.5">
                            {badge}
                            <div className="pt-0.5">{desc}</div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </FadeIn>

          <Separator />

          {/* ==================== 08 SPECIAL PARTS ==================== */}
          <FadeIn>
            <section id="special-parts" className="flex scroll-mt-24 flex-col gap-4">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">08 · 难点速查</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">24 个常见特殊部件与易错字速查</h2>
              {ready && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ["段", "段二 + 三 + 殳"], ["假", "亻 + 叚旁无二 + 二 + 右角 + 又"], ["衡", "彳 + 鱼 + 人 + 亍"],
                    ["商", "亠 + 丷 + 冂 + 八 + 口"], ["帝", "亠 + 丷 + 冖 + 巾"], ["育", "亠 + 厶 + 月"],
                    ["印", "卬字旁 + 一 + 卩"], ["凹", "凹无横(归冂) + 一"], ["凸", "五笔顺序：丨一丨乙一"],
                    ["畅", "申 + 乙 + 横两撇"], ["永", "丶 + 永无点(归水)"], ["恭", "共 + 小(恭底无丶) + 丶"],
                    ["慕", "莫 + 小(恭底无丶) + 丶"], ["丝", "丝左角 + 丝左角 + 一"], ["惠", "惠字头 + 心"],
                    ["哀", "享字头 + 衣省"], ["街", "彳 + 圭 + 亍"], ["鄙", "口 + 十 + 回 + 阝"],
                    ["會", "人字头 + 一 + 曾头无丷 + 日"], ["贯", "毌二 + 毌无框(归十) + 贝"], ["鬯", "鬯头无凵(归乂) + 凵 + 匕"],
                    ["胤", "儿 + 幺 + 月"], ["齑", "齐 + 非 + 一"], ["卿", "卯 + 即字旁（横向包夹）"],
                  ].map(([c, n]) => <CharExampleCard key={c} ch={c!} note={n} scheme={scheme} />)}
                </div>
              )}
            </section>
          </FadeIn>

          <Separator />

          {/* ==================== 09 GROUPING & DUAL SCHEMES ==================== */}
          <FadeIn>
            <section id="grouping" className="flex scroll-mt-24 flex-col gap-5">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">09 · 归并与双璧</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">字根归并变体与「鸣玉简 × 和鸣繁」</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                613 个字根按同源形近归并到 <strong className="text-foreground">466 组主根</strong>下共享大码与小码；同时以一系双璧优雅化解「繁简归并 vs 繁简分离」的两难。
              </p>

              {ready && (
                <>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {topGroups.map((g) => {
                      const lead = g.infos[0]!;
                      return (
                        <div key={String(g.gid)} className="flex items-center justify-between gap-3 rounded-xl border border-border/75 bg-card/85 px-3.5 py-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <RootGlyph rIdx={lead.rIdx} size={24} className="font-bold text-foreground" />
                            {g.infos.slice(1).map((v) => (
                              <span key={v.rIdx} className="rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground" title={v.root[1]}>
                                <RootGlyph rIdx={v.rIdx} size={18} />
                              </span>
                            ))}
                          </div>
                          <Badge variant="secondary" className="font-mono text-xs font-bold text-primary">
                            {lead.d}{lead.x1}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>

                  <h3 className="mt-2 text-base font-bold text-foreground">和鸣繁独立 15 组繁体偏旁实时对照</h3>
                  <div className="overflow-hidden rounded-xl border bg-card/85">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>繁体偏旁</TableHead>
                          <TableHead>对应简体</TableHead>
                          <TableHead>鸣玉简（归并）</TableHead>
                          <TableHead>和鸣繁（独立）</TableHead>
                          <TableHead>代表字对比（鸣玉 → 和鸣）</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {TRAD_PAIRS.map(([tr, sp, sample]) => {
                          const rM = myIdx ? qingjian.findRoot(tr, "mingyu") : null;
                          const rH = hmIdx ? qingjian.findRoot(tr, "heming") : null;
                          const sM = qingjian.lookupChar(sample, "mingyu");
                          const sH = qingjian.lookupChar(sample, "heming");
                          return (
                            <TableRow key={tr}>
                              <TableCell className="text-lg font-bold">
                                {rH ? <RootGlyph rIdx={rH.rIdx} size={21} /> : tr}
                              </TableCell>
                              <TableCell className="text-base">{sp}</TableCell>
                              <TableCell><Badge variant="outline" className="font-mono">{rM ? `${rM.d}${rM.x1}` : "—"}</Badge></TableCell>
                              <TableCell><Badge variant="secondary" className="font-mono text-primary">{rH ? `${rH.d}${rH.x1}` : "—"}</Badge></TableCell>
                              <TableCell className="text-xs">
                                <Link href={`/search/?q=${encodeURIComponent(sample)}&scheme=heming`} className="font-semibold text-primary underline underline-offset-2">
                                  {sample}
                                </Link>
                                ：<code className="rounded bg-muted px-1 font-mono">{sM?.full}</code> → <code className="rounded bg-primary/12 px-1 font-mono text-primary">{sH?.full}</code>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </section>
          </FadeIn>

          <Separator />

          {/* ==================== 10 RIME SHORTCUTS & QUIZ ==================== */}
          <FadeIn>
            <section id="practice-rime" className="flex scroll-mt-24 flex-col gap-5">
              <Badge variant="secondary" className="w-fit rounded-full text-primary">10 · 实战进阶</Badge>
              <h2 className="text-2xl font-extrabold text-foreground">Rime 全部选项快捷键、大字集定位与随堂小测</h2>

              <div className="overflow-hidden rounded-xl border bg-card/85">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>选项 / 功能</TableHead>
                      <TableHead>快捷键</TableHead>
                      <TableHead>默认状态与档位</TableHead>
                      <TableHead>作用说明</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {RIME_SHORTCUTS.map((r) => (
                      <TableRow key={r.name}>
                        <TableCell className="font-semibold whitespace-nowrap">{r.name}</TableCell>
                        <TableCell>
                          <kbd className="rounded-md border bg-muted px-2 py-0.5 font-mono text-xs font-bold whitespace-nowrap">{r.key}</kbd>
                        </TableCell>
                        <TableCell className="text-xs text-foreground">{r.state}</TableCell>
                        <TableCell className="text-xs leading-relaxed text-muted-foreground">{r.desc}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Card className="border-primary/25 bg-primary/5">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Sparkles className="size-4 text-primary" />
                      随堂小测：6 题检验四码取码规则
                    </CardTitle>
                    <CardDescription>输入对应字词的 4 位全码（不区分大小写，输满 4 位即时判题）</CardDescription>
                  </div>
                  <Button size="sm" variant="outline" onClick={revealAllQuiz}>显示全部答案</Button>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {QUIZ_ITEMS.map((q, i) => {
                    const ans = quizAnswers[i] ?? "";
                    const val = (quizVals[i] ?? "").trim().toLowerCase();
                    const isOk = Boolean(ans && val === ans);
                    const isErr = Boolean(ans && val.length >= 4 && val !== ans);
                    return (
                      <motion.div
                        key={q.target}
                        animate={isOk ? { scale: [1, 1.02, 1] } : {}}
                        transition={{ duration: 0.25 }}
                        className="flex flex-col gap-2 rounded-xl border bg-background p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-sans text-xl font-extrabold text-foreground">{q.target}</span>
                          <span className="text-[11px] text-muted-foreground">{q.hint}</span>
                        </div>
                        <div className="flex gap-2">
                          <Input
                            maxLength={4}
                            value={quizVals[i] ?? ""}
                            onChange={(e) => setQuizVals((p) => ({ ...p, [i]: e.target.value }))}
                            placeholder="输入 4 位编码…"
                            className={cn(
                              "font-mono font-bold",
                              isOk && "border-emerald-500 bg-emerald-500/10",
                              isErr && "border-destructive bg-destructive/10",
                            )}
                          />
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setQuizVals((p) => ({ ...p, [i]: ans }))}
                          >
                            答案
                          </Button>
                        </div>
                        <div className={cn("min-h-4 text-xs", isOk ? "font-semibold text-emerald-600 dark:text-emerald-400" : isErr ? "text-destructive" : "text-muted-foreground")}>
                          {isOk ? `✓ 完全正确！（${ans}）` : isErr ? "✗ 再核对一下键槽顺序，或点击「答案」" : val ? `已输入 ${val.length}/4 码…` : ""}
                        </div>
                      </motion.div>
                    );
                  })}
                </CardContent>
              </Card>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { href: "/roots/", t: "613 字根对照表", d: "A–Z 检索 466 组主根变体与交互键盘图" },
                  { href: "/practice/?mode=base", t: "基础字根练习", d: "间隔重复助你快速建立肌肉记忆" },
                  { href: "/practice/?mode=split", t: "高频必拆字特训", d: "实战巩固单字四码槽位直觉" },
                  { href: "/search/", t: "在线单字查询", d: "输入任意汉字或编码查拆解与同码单字" },
                ].map((c) => (
                  <Link
                    key={c.href}
                    href={c.href}
                    className="group flex flex-col justify-between gap-2 rounded-xl border border-border/75 bg-card/85 p-4 transition-all hover:-translate-y-0.5 hover:border-primary"
                  >
                    <div className="flex items-center justify-between font-bold text-foreground">
                      <span className="text-sm">{c.t}</span>
                      <ArrowRight className="size-4 text-primary transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <span className="text-xs text-muted-foreground">{c.d}</span>
                  </Link>
                ))}
              </div>
            </section>
          </FadeIn>
        </main>
      </div>
    </div>
  );
}
