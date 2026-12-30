"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import {
  BookOpen,
  ChevronDown,
  Download,
  ExternalLink,
  Grid2x2,
  Keyboard,
  Languages,
  Menu,
  Monitor,
  Moon,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/tutorial/", label: "教程", match: "/tutorial" },
  { href: "/roots/", label: "字根", match: "/roots" },
  { href: "/search/", label: "查字", match: "/search" },
] as const;

const JP_LINKS = [
  { href: "/japanese/", title: "小鹤日语双拼 (B2-P)", desc: "小鹤韵母 + 拼音直觉声母 x/q/c/j + ; 青简消歧" },
  { href: "/naginata/", title: "退火薙刀 B (10 亿语料)", desc: "30 键 1 击 1 假名同时打键 + 退火B/v16 切换 + ' 消歧" },
] as const;

const PRACTICE_LINKS = [
  { href: "/recite/", title: "字根背诵器（SRS）", desc: "26 键热力地图 + 艾宾浩斯间隔重复 + 错根强化" },
  { href: "/practice/?mode=cards", title: "键位同源速览", desc: "按 466 归并组卡片先看再背，支持遮码自测" },
  { href: "/practice/?mode=split", title: "必拆字实战", desc: "高频核心字与定向键位拆根特训，四码直觉敲击" },
] as const;

export function BrandMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg className={cn("shrink-0", className)} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="qj-brand-grad" x1="8" y1="56" x2="56" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="55%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#qj-brand-grad)" />
      <rect x="17" y="15" width="9" height="34" rx="4.5" fill="#fff" />
      <rect x="30" y="15" width="9" height="23" rx="4.5" fill="#fff" />
      <circle cx="34.5" cy="44.5" r="4.5" fill="#a7f3d0" />
      <rect x="43" y="21" width="6" height="28" rx="3" fill="#fff" fillOpacity="0.65" />
    </svg>
  );
}

export function SiteNavbar() {
  const pathname = usePathname() || "/";
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  const isPractice = pathname.startsWith("/practice") || pathname.startsWith("/recite");
  const isJapanese = pathname.startsWith("/japanese") || pathname.startsWith("/naginata");

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3.5 sm:px-4">
      <div className="pointer-events-auto mx-auto flex h-13.5 max-w-3xl items-center justify-between gap-2 rounded-full border border-border/70 bg-background/72 px-2.5 pl-3.5 shadow-lg shadow-foreground/5 backdrop-blur-xl supports-backdrop-filter:bg-background/65">
        <Link href="/" className="flex items-center gap-2 rounded-full pr-1 transition-opacity hover:opacity-85">
          <BrandMark className="size-7" />
          <span className="text-base font-extrabold tracking-wide text-foreground">青简</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="主导航" className="hidden items-center gap-0.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.match);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-primary/12"
                  />
                )}
                {item.label}
              </Link>
            );
          })}

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "relative inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors outline-none",
                  isJapanese ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {isJapanese && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-primary/12"
                  />
                )}
                <span>日语</span>
                <ChevronDown className="size-3.5 opacity-70" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-72 p-1.5">
              <DropdownMenuLabel className="text-xs text-muted-foreground">青简日语双方案</DropdownMenuLabel>
              <DropdownMenuGroup>
                {JP_LINKS.map((p) => (
                  <DropdownMenuItem key={p.href} asChild className="cursor-pointer rounded-lg p-2.5">
                    <Link href={p.href} className="flex flex-col items-start gap-0.5">
                      <span className="text-sm font-semibold text-foreground">{p.title}</span>
                      <span className="text-xs text-muted-foreground">{p.desc}</span>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "relative inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors outline-none",
                  isPractice ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {isPractice && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-primary/12"
                  />
                )}
                <span>练习</span>
                <ChevronDown className="size-3.5 opacity-70" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-72 p-1.5">
              <DropdownMenuLabel className="text-xs text-muted-foreground">字根与拆字特训</DropdownMenuLabel>
              <DropdownMenuGroup>
                {PRACTICE_LINKS.map((p) => (
                  <DropdownMenuItem key={p.href} asChild className="cursor-pointer rounded-lg p-2.5">
                    <Link href={p.href} className="flex flex-col items-start gap-0.5">
                      <span className="text-sm font-semibold text-foreground">{p.title}</span>
                      <span className="text-xs text-muted-foreground">{p.desc}</span>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            href="/#ecosystem"
            className="rounded-full bg-linear-to-r from-teal-600 to-sky-600 bg-clip-text px-3.5 py-1.5 text-sm font-bold text-transparent transition-opacity hover:opacity-80 dark:from-teal-400 dark:to-sky-400"
          >
            生态下载
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="切换主题与更多资源">
                {mounted && theme === "dark" ? (
                  <Moon className="size-4" />
                ) : mounted && theme === "light" ? (
                  <Sun className="size-4" />
                ) : (
                  <Monitor className="size-4" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>界面外观</DropdownMenuLabel>
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  <Sun />
                  <span>浅色模式</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  <Moon />
                  <span>深色模式</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  <Monitor />
                  <span>跟随系统</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>开源仓库</DropdownMenuLabel>
              <DropdownMenuGroup>
                <DropdownMenuItem asChild>
                  <a href="https://github.com/RigelNana/rime" target="_blank" rel="noreferrer">
                    <Download />
                    <span>Rime 跨平台配置</span>
                    <ExternalLink className="ml-auto size-3.5 opacity-60" />
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href="https://github.com/RigelNana/qingjian" target="_blank" rel="noreferrer">
                    <Sparkles />
                    <span>官网 Next.js 源码</span>
                    <ExternalLink className="ml-auto size-3.5 opacity-60" />
                  </a>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Drawer */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full md:hidden" aria-label="打开菜单">
                <Menu className="size-4.5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <BrandMark className="size-6" />
                  <span>青简输入法</span>
                </SheetTitle>
                <SheetDescription>613 提纯大字根 · 零查表音托四码定长</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-1.5 px-4 pt-2">
                <Link
                  href="/tutorial/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted"
                >
                  <BookOpen className="size-4 text-primary" />
                  <span>方案完整教程</span>
                </Link>
                <Link
                  href="/roots/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted"
                >
                  <Grid2x2 className="size-4 text-primary" />
                  <span>613 字根对照与键盘图</span>
                </Link>
                <Link
                  href="/search/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted"
                >
                  <Search className="size-4 text-primary" />
                  <span>单字拆分查询</span>
                </Link>
                <Link
                  href="/japanese/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted"
                >
                  <Languages className="size-4 text-primary" />
                  <span>青简日语 · 小鹤双拼 B2-P</span>
                </Link>
                <Link
                  href="/naginata/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted"
                >
                  <Keyboard className="size-4 text-primary" />
                  <span>青简日语 · 退火薙刀 B (10 亿语料)</span>
                </Link>
                <Separator className="my-2" />
                <div className="px-3 text-xs font-semibold text-muted-foreground">在线练习</div>
                {PRACTICE_LINKS.map((p) => (
                  <Link
                    key={p.href}
                    href={p.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-muted"
                  >
                    <Keyboard className="size-4 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span className="font-medium">{p.title}</span>
                      <span className="text-xs text-muted-foreground">{p.desc}</span>
                    </div>
                  </Link>
                ))}
                <Separator className="my-2" />
                <Button asChild className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href="/#ecosystem">
                    <Download data-icon="inline-start" />
                    生态下载与部署
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
