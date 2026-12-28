"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Grid2x2, Search, X } from "lucide-react";
import { useQingjian } from "@/components/providers";
import { RootGlyph } from "@/components/root-glyph";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { lvName, qingjian, type CharLookupResult, type SchemeId } from "@/lib/qingjian-engine";
import { cn } from "@/lib/utils";

const QUICK_HINTS = ["青简", "清", "商", "恭", "舞", "國", "中国", "bzcs"] as const;

function CharResultCard({
  info,
  scheme,
  onJump,
}: {
  info: CharLookupResult;
  scheme: SchemeId;
  onJump: (q: string) => void;
}) {
  const tags: { label: string; highlight?: boolean }[] = [];
  if (info.mask & 1) tags.push({ label: "前3500 · 0重", highlight: true });
  if (info.mask & 2) tags.push({ label: "GB2312" });
  if (info.mask & 4) tags.push({ label: "通规8105" });
  if ((info.mask & 8) && !(info.mask & 4)) tags.push({ label: "核心繁" });
  tags.push({ label: info.unicode });
  if (info.freq > 0) tags.push({ label: `字频 ${info.freq.toLocaleString()}` });

  const otherDiff = info.other.full !== info.full || info.other.shortCode !== info.shortCode;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <Card className="h-full border-border/75 bg-card/90 shadow-md shadow-foreground/5">
        <CardContent className="flex flex-col gap-4 p-5">
          <div className="flex items-start gap-4">
            <div className="inline-grid size-16 shrink-0 place-items-center rounded-2xl border border-primary/20 bg-primary/10 font-serif text-4xl font-extrabold text-foreground">
              {info.ch}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className="px-3 py-0.5 font-mono text-base font-extrabold">{info.full}</Badge>
                {info.shortCode && (
                  <Badge variant="secondary" className="font-mono text-xs font-bold text-primary">
                    {lvName(info.shortLv)} {info.shortCode}
                  </Badge>
                )}
                <Badge variant="outline" className="font-mono text-xs">
                  {otherDiff
                    ? `${info.other.name}: ${info.other.shortCode ? `${info.other.shortCode} / ` : ""}${info.other.full}`
                    : "鸣玉/和鸣同码"}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1">
                {tags.map((t) => (
                  <span
                    key={t.label}
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[11px] font-medium",
                      t.highlight ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {t.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-xl border border-border/70 bg-muted/35 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {info.roots.map((r, i) => {
                const desc = (r.root[4] || "").replace(/^随[^:]+:/, "");
                return (
                  <React.Fragment key={`${r.rIdx}-${i}`}>
                    {i > 0 && <span className="text-xs font-bold text-muted-foreground">+</span>}
                    <Link
                      href={`/roots/?key=${r.d}&q=${encodeURIComponent(info.ch)}&scheme=${scheme}`}
                      className="flex items-center gap-2 rounded-lg border border-border/80 bg-background px-2.5 py-1.5 transition-colors hover:border-primary"
                    >
                      <RootGlyph rIdx={r.rIdx} size={22} />
                      <div className="flex flex-col leading-tight">
                        <span className="font-mono text-xs font-extrabold text-primary">
                          {r.d}·{r.x1}
                          {info.roots.length === 1 ? `·${r.x2}` : ""}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{desc || "字根"}</span>
                      </div>
                    </Link>
                  </React.Fragment>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-border pt-2 text-xs text-muted-foreground">
              <span>
                <strong className="text-foreground">{info.ruleTag}</strong> · {info.formula}
              </span>
              <Link href={`/roots/?q=${encodeURIComponent(info.ch)}&scheme=${scheme}`} className="font-semibold text-primary hover:underline">
                字根图定位 →
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span>全码 <code className="rounded bg-muted px-1 font-mono text-foreground">{info.full}</code> 同桶：</span>
            {info.bucket.length === 0 ? (
              <span>唯一候选</span>
            ) : (
              info.bucket.slice(0, 10).map((b, i) => (
                <button
                  key={`${b.text}-${i}`}
                  type="button"
                  onClick={() => onJump(b.text)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs transition-colors hover:border-primary hover:text-primary",
                    b.text === info.ch
                      ? "border-primary/40 bg-primary/12 font-bold text-primary"
                      : "border-transparent bg-muted/60 text-foreground",
                  )}
                >
                  <span>{i + 1}. {b.text}</span>
                  <span className="text-[10px] opacity-70">{b.tag}</span>
                </button>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function SearchClient() {
  const { ready, error } = useQingjian();
  const params = useSearchParams();
  const [scheme, setScheme] = React.useState<SchemeId>("mingyu");
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    const q = params.get("q");
    if (q) setQuery(q);
    const sc = params.get("scheme");
    if (sc === "mingyu" || sc === "heming") setScheme(sc);
  }, [params]);

  const trimmed = query.trim();
  const isCodeQuery = /^[a-zA-Z]{1,4}$/.test(trimmed);

  const reverseCands = React.useMemo(() => {
    if (!ready || !isCodeQuery) return [];
    return qingjian.queryCandidates(trimmed.toLowerCase(), scheme, {
      shortMode: "keep",
      charsetMask: "full_100k",
      wordMode: true,
      jianciMode: true,
      wantComp: true,
    });
  }, [ready, isCodeQuery, trimmed, scheme]);

  const hanChars = React.useMemo(() => {
    if (!ready || !trimmed || isCodeQuery) return [];
    return [...trimmed].filter((c) => qingjian.charIdx.has(c));
  }, [ready, trimmed, isCodeQuery]);

  const wordResult = React.useMemo(() => {
    if (!ready || hanChars.length < 2 || hanChars.length > 12) return null;
    return qingjian.lookupWord(hanChars.join(""), scheme);
  }, [ready, hanChars, scheme]);

  const uniqChars = React.useMemo(() => {
    const seen = new Set<string>();
    const out: CharLookupResult[] = [];
    for (const c of hanChars) {
      if (seen.has(c)) continue;
      seen.add(c);
      const r = qingjian.lookupChar(c, scheme);
      if (r) out.push(r);
      if (out.length >= 24) break;
    }
    return out;
  }, [hanChars, scheme]);

  const jumpTo = (val: string) => {
    setQuery(val);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="relative min-h-[calc(100svh-12rem)] pt-28 pb-20">
      <div className="qj-hero-ambient pointer-events-none fixed inset-0 -z-10 opacity-55" />

      <div className="mx-auto flex max-w-5xl flex-col gap-7 px-4 sm:px-6">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">拆分查询</h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            输入任意汉字、整句话或 1~4 位编码，即时查看 612 字根拆解、音托公式与同码候选桶。
          </p>
          <ToggleGroup
            type="single"
            value={scheme}
            onValueChange={(v) => { if (v === "mingyu" || v === "heming") setScheme(v); }}
            variant="outline"
          >
            <ToggleGroupItem value="mingyu" className="px-4 text-xs font-bold">鸣玉简 · 简体旗舰</ToggleGroupItem>
            <ToggleGroupItem value="heming" className="px-4 text-xs font-bold">和鸣繁 · 简繁混打</ToggleGroupItem>
          </ToggleGroup>
        </header>

        {/* Search Pill */}
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center gap-2 rounded-full border border-border/80 bg-card/90 p-1.5 pl-4 shadow-lg shadow-foreground/5 backdrop-blur-md focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
          >
            <Search className="size-4.5 shrink-0 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入汉字、一句话，或编码（如 vvqs / bzcs）…"
              className="border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
            />
            {query && (
              <Button type="button" variant="ghost" size="icon" className="size-8 rounded-full" onClick={() => setQuery("")} aria-label="清空">
                <X className="size-4" />
              </Button>
            )}
            <Button type="submit" className="rounded-full px-5">
              查询
              <ArrowRight data-icon="inline-end" />
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <span>试一试：</span>
            {QUICK_HINTS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setQuery(h)}
                className="rounded-full border border-border/70 bg-card/80 px-2.5 py-0.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {h}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {error ? (
          <Card className="border-destructive/40 bg-destructive/10 p-6 text-center text-sm text-destructive">{error}</Card>
        ) : !ready ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-52 rounded-2xl" />
            <Skeleton className="h-52 rounded-2xl" />
          </div>
        ) : !trimmed ? (
          <Card className="mx-auto w-full max-w-xl border-dashed bg-card/65 py-14 text-center">
            <CardContent className="flex flex-col items-center gap-2">
              <Grid2x2 className="size-9 text-muted-foreground/50" />
              <h2 className="text-base font-bold text-foreground">从一个汉字或编码开始</h2>
              <p className="text-xs text-muted-foreground">覆盖 102,389 Unicode 17 全字集、24 万词库与 1~4 码候选反查。</p>
            </CardContent>
          </Card>
        ) : isCodeQuery ? (
          <div className="flex flex-col gap-4">
            <Card className="bg-card/85">
              <CardContent className="flex flex-wrap items-center gap-3 p-4">
                <Badge className="px-3 py-1 font-mono text-base">{trimmed.toLowerCase()}</Badge>
                <span className="text-sm font-semibold text-foreground">
                  编码反查 · 共 {reverseCands.length} 条候选（点击任意字词查看拆解）
                </span>
              </CardContent>
            </Card>
            {reverseCands.length === 0 ? (
              <Card className="p-10 text-center text-sm text-muted-foreground">编码 {trimmed.toLowerCase()} 暂无匹配候选。</Card>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {reverseCands.slice(0, 60).map((c, idx) => (
                  <button
                    key={`${c.text}-${idx}`}
                    type="button"
                    onClick={() => jumpTo(c.text)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border/75 bg-card/85 p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-primary"
                  >
                    <span className="font-serif text-xl font-extrabold text-foreground">{c.text}</span>
                    <Badge variant={c.isWord ? "default" : "secondary"} className="font-mono text-[11px]">
                      #{idx + 1} {c.tag}
                      {c.comp ? ` +${c.comp}` : ""}
                    </Badge>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : hanChars.length === 0 ? (
          <Card className="p-10 text-center text-sm text-muted-foreground">
            未识别到可拆解的汉字或编码，请输入中文或 1~4 位英文字母。
          </Card>
        ) : (
          <div className="flex flex-col gap-5">
            {wordResult && (
              <Card className="border-primary/25 bg-card/90 shadow-md">
                <CardContent className="flex flex-col gap-3.5 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-2xl font-extrabold text-foreground">{wordResult.word}</span>
                    <Badge className="px-3 py-0.5 font-mono text-base font-extrabold">{wordResult.code}</Badge>
                    {wordResult.jianCi && (
                      <Badge variant="secondary" className="font-mono text-xs text-primary">空三简词 {wordResult.jianCi}</Badge>
                    )}
                    <Badge variant="outline" className="text-xs">
                      {wordResult.inDict ? `词库收录 · 频 ${wordResult.inDict.f.toLocaleString()}` : "按规则合成词码"}
                    </Badge>
                    <Badge variant="outline" className="text-xs">{wordResult.rule}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {wordResult.parts.map((p, i) => (
                      <span
                        key={p.ch + i}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm",
                          p.take ? "border-border bg-muted/45 text-foreground" : "border-dashed opacity-55",
                        )}
                      >
                        <strong>{p.ch}</strong>
                        <span className="text-xs">{p.take ? <>取 <code className="font-mono font-bold text-primary">{p.take}</code></> : "略"}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">({p.ab})</span>
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <span>词码 <code className="rounded bg-muted px-1 font-mono text-foreground">{wordResult.code}</code> 同桶：</span>
                    {wordResult.bucket.length === 0 ? (
                      <span>唯一候选</span>
                    ) : (
                      wordResult.bucket.slice(0, 8).map((b, i) => (
                        <button
                          key={`${b.text}-${i}`}
                          type="button"
                          onClick={() => jumpTo(b.text)}
                          className={cn(
                            "rounded-md px-2 py-0.5 text-xs transition-colors hover:text-primary",
                            b.text === wordResult.word ? "bg-primary/12 font-bold text-primary" : "bg-muted/60 text-foreground",
                          )}
                        >
                          {i + 1}. {b.text}
                        </button>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className={cn("grid gap-4", uniqChars.length === 1 ? "mx-auto w-full max-w-2xl grid-cols-1" : "md:grid-cols-2")}>
              {uniqChars.map((info) => (
                <CharResultCard key={info.ch} info={info} scheme={scheme} onJump={jumpTo} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
