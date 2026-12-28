"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Download, RotateCcw, Search } from "lucide-react";
import { useQingjian } from "@/components/providers";
import { RootGlyph } from "@/components/root-glyph";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { assetPath } from "@/lib/assets";
import { RIME_SHORTCUTS } from "@/lib/qingjian-content";
import {
  decodeSplitSeq,
  LEFT_KEYS,
  qingjian,
  QWERTY,
  STROKE_LABELS,
  unpackCode,
  type RootInfo,
  type SchemeId,
} from "@/lib/qingjian-engine";
import { cn } from "@/lib/utils";

type ViewId = "table" | "keyboard" | "chart" | "rules";
type FilterType = "all" | "core" | "pua" | "trad";

const VIEW_META: Record<ViewId, [string, string]> = {
  table: ["青简字根对照表", "同源形近归并 466 组（平均每键 17.9 组），输入任意汉字可高亮其拆出的全部字根。"],
  keyboard: ["26 键交互键盘全景", "蓝色左手 / 青色右手分布，点击任意字根查看同源组与高频例字。"],
  chart: ["高清 613 字根全图", "完整一图流方案图，适合桌面参考与打印。"],
  rules: ["取码与快捷键速查", "四码定长公式、零查表音托小码与 Rime 实机遮罩快捷键。"],
};

function PhoneticHighlight({ desc, x1 }: { desc: string; x1: string }) {
  const clean = (desc || "").replace(/^随[^:]+:/, "");
  if (!clean) return <span className="text-muted-foreground">小码 {x1}</span>;
  if (clean[0]?.toLowerCase() === x1.toLowerCase()) {
    return (
      <span>
        <span className="font-extrabold text-primary underline decoration-primary/40 underline-offset-2">{clean[0]}</span>
        {clean.slice(1)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5">
      <span>{clean}</span>
      <Badge variant="outline" className="font-mono text-[10px]">小码 {x1}</Badge>
    </span>
  );
}

export function RootsClient() {
  const { ready, error } = useQingjian();
  const params = useSearchParams();
  const searchRef = React.useRef<HTMLInputElement>(null);

  const [scheme, setScheme] = React.useState<SchemeId>("mingyu");
  const [view, setView] = React.useState<ViewId>("table");
  const [filterType, setFilterType] = React.useState<FilterType>("all");
  const [filterKey, setFilterKey] = React.useState<string>("");
  const [query, setQuery] = React.useState<string>("");
  const [modalRootIdx, setModalRootIdx] = React.useState<number | null>(null);

  React.useEffect(() => {
    const k = params.get("key");
    if (k && /^[a-z]$/i.test(k)) setFilterKey(k.toLowerCase());
    const q = params.get("q");
    if (q) setQuery(q);
    const v = params.get("view") as ViewId | null;
    if (v && VIEW_META[v]) setView(v);
    const sc = params.get("scheme");
    if (sc === "mingyu" || sc === "heming") setScheme(sc);
  }, [params]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const idx = ready ? qingjian.getIndex(scheme) : null;

  const { hitRoots, matchedChars } = React.useMemo(() => {
    const set = new Set<number>();
    const chars: string[] = [];
    if (!ready || !query.trim()) return { hitRoots: set, matchedChars: chars };
    for (const ch of [...query.trim()]) {
      const ci = qingjian.charIdx.get(ch);
      if (ci !== undefined) {
        chars.push(ch);
        for (const r of decodeSplitSeq(qingjian.sp612[ci]!)) set.add(r);
      }
    }
    return { hitRoots: set, matchedChars: chars };
  }, [ready, query]);

  const groupedRows = React.useMemo(() => {
    if (!idx) return [];
    const q = query.trim().toLowerCase();
    const out: { main: RootInfo; members: RootInfo[]; anyHit: boolean; anyTrad: boolean; maxUses: number }[] = [];
    const seen = new Set<string | number>();

    for (const [rIdx, info] of idx.rootInfo) {
      if (seen.has(info.grp)) continue;
      seen.add(info.grp);
      const members = (idx.groupsMap.get(info.grp) ?? [rIdx])
        .map((m) => idx.rootInfo.get(m)!)
        .filter(Boolean)
        .sort((a, b) => (a.root[4]?.startsWith("随") ? 1 : 0) - (b.root[4]?.startsWith("随") ? 1 : 0) || b.uses - a.uses);
      const main = members[0]!;
      const maxUses = Math.max(...members.map((m) => m.uses));
      const anyPua = members.some((m) => m.root[3] === 1 || !!m.root[5]);
      const anyTrad = members.some((m) => m.isTrad);
      const anyHit = members.some((m) => hitRoots.has(m.rIdx));

      if (filterKey && main.d !== filterKey) continue;
      if (filterType === "core" && maxUses < 80) continue;
      if (filterType === "pua" && !anyPua) continue;
      if (filterType === "trad" && !anyTrad) continue;

      if (q) {
        if (matchedChars.length) {
          const direct = members.some((m) => query.includes(m.root[1]) || (m.root[4] || "").includes(query.trim()));
          if (!anyHit && !direct) continue;
        } else {
          const code2 = (main.d + main.x1).toLowerCase();
          const code3 = (main.d + main.x1 + main.x2).toLowerCase();
          const descAll = members.map((m) => (m.root[4] || "").toLowerCase()).join(" ");
          if (!code2.includes(q) && !code3.includes(q) && !descAll.includes(q)) continue;
        }
      }
      out.push({ main, members, anyHit, anyTrad, maxUses });
    }
    out.sort((a, b) => a.main.d.localeCompare(b.main.d) || a.main.x1.localeCompare(b.main.x1) || b.maxUses - a.maxUses);
    return out;
  }, [idx, filterKey, filterType, query, hitRoots, matchedChars]);

  const modalInfo = idx && modalRootIdx !== null ? idx.rootInfo.get(modalRootIdx) ?? null : null;
  const modalMembers =
    idx && modalInfo
      ? (idx.groupsMap.get(modalInfo.grp) ?? [modalInfo.rIdx]).map((m) => idx.rootInfo.get(m)!).filter(Boolean)
      : [];
  const modalExamples = idx && modalInfo ? idx.rootExamples.get(modalInfo.rIdx) ?? [] : [];

  const hasFilter = Boolean(filterKey || filterType !== "all" || query.trim());
  const chartUrl = assetPath(
    scheme === "heming" ? "/assets/qingjian_v2_heming_chart.png" : "/assets/qingjian_v2_mingyu_chart.png",
  );
  const chartFileName = scheme === "heming" ? "qingjian_v2_heming_chart.png" : "qingjian_v2_mingyu_chart.png";

  return (
    <div className="relative pt-24 pb-20">
      <div className="qj-hero-ambient pointer-events-none fixed inset-0 -z-10 opacity-45" />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        {/* Left Sidebar */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:pr-1">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (view !== "table" && view !== "keyboard") setView("table");
              }}
              placeholder="搜汉字 / 字根 / 编码…"
              className="pl-9 pr-14"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              Ctrl K
            </kbd>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-extrabold text-foreground">视图切换</p>
            <div className="flex flex-col border-l border-border">
              {(["table", "keyboard", "chart", "rules"] as ViewId[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className={cn(
                    "-ml-px border-l-2 py-1.5 pl-3.5 text-left text-sm transition-colors",
                    view === v
                      ? "border-primary font-bold text-primary"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                  )}
                >
                  {v === "table" ? "字根对照表（A–Z）" : v === "keyboard" ? "26 键键盘全景" : v === "chart" ? "高清字根全图" : "取码与快捷键速查"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-extrabold text-foreground">按大码键位筛选（再点取消）</p>
            <div className="grid grid-cols-9 gap-1 lg:grid-cols-6">
              {"abcdefghijklmnopqrstuvwxyz".split("").map((k) => {
                const active = filterKey === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setFilterKey(active ? "" : k)}
                    className={cn(
                      "rounded-md border py-1 font-mono text-xs font-bold uppercase transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card/75 text-foreground hover:border-primary hover:text-primary",
                    )}
                  >
                    {k}
                  </button>
                );
              })}
            </div>
          </div>

          <Separator />
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <Link href="/tutorial/" className="rounded-md px-2 py-1 hover:bg-muted hover:text-foreground">完整方案教程 ↗</Link>
            <Link href="/search/" className="rounded-md px-2 py-1 hover:bg-muted hover:text-foreground">单字拆分查询 ↗</Link>
            <Link href="/practice/?mode=base" className="rounded-md px-2 py-1 hover:bg-muted hover:text-foreground">基础字根练习 ↗</Link>
          </div>
        </aside>

        {/* Main Column */}
        <main className="flex min-w-0 flex-col gap-5">
          <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
            <div>
              <p className="text-xs font-bold text-primary">613 提纯大字根 · 零查表音托体系</p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {VIEW_META[view][0]}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{VIEW_META[view][1]}</p>
            </div>
            <ToggleGroup
              type="single"
              value={scheme}
              onValueChange={(v) => {
                if (v === "mingyu" || v === "heming") {
                  setScheme(v);
                  if (v !== "heming" && filterType === "trad") setFilterType("all");
                }
              }}
              variant="outline"
            >
              <ToggleGroupItem value="mingyu" className="px-3.5 text-xs font-bold">鸣玉简</ToggleGroupItem>
              <ToggleGroupItem value="heming" className="px-3.5 text-xs font-bold">和鸣繁</ToggleGroupItem>
            </ToggleGroup>
          </header>

          {(view === "table" || view === "keyboard") && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <ToggleGroup
                  type="single"
                  value={filterType}
                  onValueChange={(v) => { if (v) setFilterType(v as FilterType); }}
                  variant="outline"
                >
                  <ToggleGroupItem value="all" className="text-xs">全部字根</ToggleGroupItem>
                  <ToggleGroupItem value="core" className="text-xs">核心高频</ToggleGroupItem>
                  <ToggleGroupItem value="pua" className="text-xs">散件笔画</ToggleGroupItem>
                  {scheme === "heming" && <ToggleGroupItem value="trad" className="text-xs">★ 独立繁旁</ToggleGroupItem>}
                </ToggleGroup>
                {hasFilter && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => { setFilterKey(""); setFilterType("all"); setQuery(""); }}
                  >
                    <RotateCcw data-icon="inline-start" />
                    重置筛选
                  </Button>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {ready
                  ? `显示 ${groupedRows.length} 组字根（共 ${groupedRows.reduce((s, g) => s + g.members.length, 0)} 个）`
                  : "正在加载 613 字根…"}
              </span>
            </div>
          )}

          {matchedChars.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary">
              <span>已高亮「{matchedChars.join("")}」拆出的 {hitRoots.size} 个字根</span>
              <Link href={`/search/?q=${encodeURIComponent(matchedChars.join(""))}&scheme=${scheme}`} className="underline">
                去单字查询查看完整公式 →
              </Link>
            </div>
          )}

          {error && <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>}

          {!ready && (view === "table" || view === "keyboard") ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
            </div>
          ) : view === "table" ? (
            <div className="overflow-hidden rounded-xl border bg-card/85 shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[30%]">主根 + 变体</TableHead>
                    <TableHead className="w-[15%]">编码</TableHead>
                    <TableHead className="w-[28%]">音托读音 / 助记</TableHead>
                    <TableHead className="w-[27%]">高频例字</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groupedRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="py-12 text-center text-muted-foreground">
                        未找到匹配的字根，可尝试重置筛选。
                      </TableCell>
                    </TableRow>
                  ) : (
                    (() => {
                      const rows: React.ReactNode[] = [];
                      let lastKey = "";
                      for (const g of groupedRows) {
                        const m = g.main;
                        if (m.d !== lastKey) {
                          lastKey = m.d;
                          const j1 = idx?.jian1ByKey.get(m.d) ?? "";
                          const hand = LEFT_KEYS.has(m.d) ? "左手" : "右手";
                          rows.push(
                            <TableRow key={`hdr-${m.d}`} className="bg-muted/60 hover:bg-muted/60">
                              <TableCell colSpan={4} className="py-2 text-xs font-bold">
                                <span className="mr-2 inline-grid size-6 place-items-center rounded-md bg-primary font-mono text-xs font-extrabold uppercase text-primary-foreground">
                                  {m.d}
                                </span>
                                {m.d.toUpperCase()} 键 · {hand}
                                {j1 ? ` · 一简「${j1}」` : ""}
                              </TableCell>
                            </TableRow>,
                          );
                        }
                        const exIds = idx?.rootExamples.get(m.rIdx) ?? [];
                        rows.push(
                          <TableRow
                            key={`r-${m.rIdx}`}
                            onClick={() => setModalRootIdx(m.rIdx)}
                            className={cn("cursor-pointer", g.anyHit && "bg-primary/10")}
                          >
                            <TableCell>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {g.members.map((mem, i) => (
                                  <span
                                    key={mem.rIdx}
                                    className={cn(
                                      "inline-flex items-center justify-center rounded-md",
                                      i === 0 ? "font-bold text-foreground" : "bg-muted px-1 py-0.5 text-muted-foreground",
                                    )}
                                  >
                                    <RootGlyph rIdx={mem.rIdx} size={i === 0 ? 22 : 17} />
                                  </span>
                                ))}
                                {g.anyTrad && <Badge variant="secondary" className="text-[10px]">繁旁</Badge>}
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-sm font-extrabold">
                              <span className="text-primary">{m.d}</span>
                              <span>{m.x1}</span>
                              <span className="text-xs font-normal text-muted-foreground">·{m.x2}</span>
                            </TableCell>
                            <TableCell className="text-xs">
                              <PhoneticHighlight desc={m.root[4]} x1={m.x1} />
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1.5">
                                {exIds.slice(0, 6).map((ci) => {
                                  const ch = qingjian.chars[ci]!;
                                  return (
                                    <Link
                                      key={ci}
                                      href={`/search/?q=${encodeURIComponent(ch)}&scheme=${scheme}`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="rounded border border-border/70 bg-background px-1.5 py-0.5 text-xs font-medium hover:border-primary hover:text-primary"
                                    >
                                      {ch}
                                    </Link>
                                  );
                                })}
                              </div>
                            </TableCell>
                          </TableRow>,
                        );
                      }
                      return rows;
                    })()
                  )}
                </TableBody>
              </Table>
            </div>
          ) : view === "keyboard" ? (
            <div className="flex flex-col gap-3">
              {QWERTY.map((row) => (
                <div key={row} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {[...row]
                    .filter((k) => !filterKey || filterKey === k)
                    .map((k) => {
                      const q = query.trim().toLowerCase();
                      const roots = (idx?.keyRoots.get(k) ?? [])
                        .slice()
                        .sort((a, b) => b.uses - a.uses)
                        .filter((r) => {
                          if (filterType === "core" && r.uses < 80) return false;
                          if (filterType === "pua" && !(r.root[3] === 1 || !!r.root[5])) return false;
                          if (filterType === "trad" && !r.isTrad) return false;
                          if (q && !hitRoots.size) {
                            const desc = (r.root[4] || "").toLowerCase();
                            if (!(r.d + r.x1).includes(q) && !desc.includes(q)) return false;
                          }
                          return true;
                        });
                      const isLeft = LEFT_KEYS.has(k);
                      const j1 = idx?.jian1ByKey.get(k) ?? "";
                      const hasHit = roots.some((r) => hitRoots.has(r.rIdx));
                      return (
                        <motion.div
                          key={k}
                          layout
                          className={cn(
                            "flex flex-col gap-2 rounded-xl border bg-card/85 p-3",
                            isLeft ? "border-t-2 border-t-sky-500/70" : "border-t-2 border-t-teal-500/70",
                            hasHit && "ring-2 ring-primary/50",
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-base font-extrabold uppercase text-foreground">{k}</span>
                            {j1 && <Badge variant="secondary" className="text-[11px]">一简 {j1}</Badge>}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {roots.map((r) => {
                              const hit = hitRoots.has(r.rIdx);
                              return (
                                <button
                                  key={r.rIdx}
                                  type="button"
                                  onClick={() => setModalRootIdx(r.rIdx)}
                                  title={`${r.root[4] || ""} (${r.d}${r.x1})`}
                                  className={cn(
                                    "inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-xs transition-colors hover:border-primary",
                                    hit ? "border-primary bg-primary/15 text-primary" : "border-border/60 bg-muted/45 text-foreground",
                                  )}
                                >
                                  <RootGlyph rIdx={r.rIdx} size={15} />
                                  <span className="font-mono text-[10px] text-primary">{r.x1}</span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      );
                    })}
                </div>
              ))}
            </div>
          ) : view === "chart" ? (
            <Card className="border-border/80 bg-card/85">
              <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
                <div className="overflow-hidden rounded-xl border bg-white p-2">
                  <img src={chartUrl} alt={scheme === "heming" ? "青简·和鸣繁 613 高清字根全图" : "青简·鸣玉简 613 高清字根全图"} className="w-full" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-muted-foreground">
                    {scheme === "heming"
                      ? "和鸣繁高清 PNG 原图（橙色标示 15 组独立繁旁，其余与鸣玉 100% 同键）"
                      : "鸣玉简高清 PNG 原图（思源黑体 + ChaiSans 开源字形，适合桌面参考与打印）"}
                  </span>
                  <div className="flex gap-2">
                    <Button asChild size="sm">
                      <a href={chartUrl} download={chartFileName}>
                        <Download data-icon="inline-start" />
                        下载高清原图
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link href="/practice/?mode=base">去练基础字根 →</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="border-border/75 bg-card/85">
                  <CardHeader>
                    <CardTitle className="text-base">单字取码公式（全统一四码）</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="flex list-disc flex-col gap-1.5 pl-4 text-xs leading-6 text-muted-foreground">
                      <li><strong className="text-foreground">成字根（1 根）</strong>：<code>大 + 小 + 首笔 + 末笔</code>（如 我 <code>ewpd</code> 一简 <code>e</code>）</li>
                      <li><strong className="text-foreground">两根字（DDX2X1）</strong>：<code>大1 + 大2 + 末小 + 首小</code>（如 清 <code>vvqs</code> 二简 <code>vv</code>）</li>
                      <li><strong className="text-foreground">三根字（DDDX）</strong>：<code>大1 + 大2 + 大3 + 末小</code>（如 简 <code>wlzr</code> 三简 <code>wlz</code>）</li>
                      <li><strong className="text-foreground">四根及以上</strong>：<code>大1 + 大2 + 大3 + 末大</code>（如 舞 <code>wwro</code> 二简 <code>ww</code>）</li>
                    </ul>
                  </CardContent>
                </Card>
                <Card className="border-border/75 bg-card/85">
                  <CardHeader>
                    <CardTitle className="text-base">词组与简词规则</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="flex list-disc flex-col gap-1.5 pl-4 text-xs leading-6 text-muted-foreground">
                      <li><strong className="text-foreground">二字词（2+2）</strong>：每字前两码（中国 <code>bzcs</code>）</li>
                      <li><strong className="text-foreground">三字词（1+1+2）</strong>：前两字首码 + 末字前两码（输入法 <code>cpvi</code>）</li>
                      <li><strong className="text-foreground">四字及以上</strong>：一二三末首码（中华人民共和国 <code>bajc</code>）</li>
                      <li><strong className="text-foreground">6,000 空三码简词</strong>：默认「简词不出全」，按 <code>Ctrl+Shift+C</code> 可三态切换「简词不出全 → 简词关 → 简词出全」（但是 <code>iou</code>、一个 <code>rhj</code>、宝宝 <code>gsg</code>）。</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
              <div className="overflow-hidden rounded-xl border bg-card/85">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>选项 / 功能</TableHead>
                      <TableHead>快捷键</TableHead>
                      <TableHead>默认状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {RIME_SHORTCUTS.map((r) => (
                      <TableRow key={r.name}>
                        <TableCell className="font-semibold">{r.name}</TableCell>
                        <TableCell><kbd className="rounded border bg-muted px-2 py-0.5 font-mono text-xs font-bold">{r.key}</kbd></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.state}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Root Detail Modal */}
      <Dialog open={modalRootIdx !== null} onOpenChange={(o) => { if (!o) setModalRootIdx(null); }}>
        <DialogContent className="max-w-lg">
          {modalInfo && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <span className="inline-grid size-12 place-items-center rounded-xl bg-primary/12 text-foreground">
                    <RootGlyph rIdx={modalInfo.rIdx} size={32} />
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge className="font-mono text-sm">大码 {modalInfo.d.toUpperCase()}</Badge>
                    <Badge variant="secondary" className="font-mono text-sm text-primary">小码 {modalInfo.x1}</Badge>
                    <Badge variant="outline" className="font-mono text-xs">首笔 {STROKE_LABELS[modalInfo.x2] || modalInfo.x2}</Badge>
                    <Badge variant="outline" className="font-mono text-xs">末笔 {STROKE_LABELS[modalInfo.x3] || modalInfo.x3}</Badge>
                  </div>
                </DialogTitle>
                <DialogDescription>
                  助记：{(modalInfo.root[4] || "字根").replace(/^随[^:]+:/, "")} · 全集构字 {modalInfo.uses} 次
                </DialogDescription>
              </DialogHeader>

              {modalMembers.length > 1 && (
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold text-muted-foreground">
                    同源归并组（共 {modalMembers.length} 项共享 {modalInfo.d.toUpperCase()}{modalInfo.x1}）
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {modalMembers.map((m) => (
                      <span key={m.rIdx} className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-2 py-1 text-sm">
                        <RootGlyph rIdx={m.rIdx} size={18} />
                        <span className="font-mono text-xs text-primary">{m.d}{m.x1}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-muted-foreground">高频例字（点击跳转拆分查询）</span>
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                  {modalExamples.map((ci) => {
                    const ch = qingjian.chars[ci]!;
                    const full = unpackCode(idx!.charFullInt[ci]!);
                    const sh = idx!.shortCodeByChar.get(ci);
                    return (
                      <Link
                        key={ci}
                        href={`/search/?q=${encodeURIComponent(ch)}&scheme=${scheme}`}
                        onClick={() => setModalRootIdx(null)}
                        className="flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-sm hover:border-primary"
                      >
                        <strong className="font-sans text-base">{ch}</strong>
                        <code className="font-mono text-[11px] text-muted-foreground">{sh || full}</code>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
