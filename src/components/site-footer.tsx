import Link from "next/link";
import { BrandMark } from "@/components/site-navbar";
import { Separator } from "@/components/ui/separator";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/70 bg-muted/25">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-bold text-foreground">开始</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li><Link href="/tutorial/" className="transition-colors hover:text-primary">完整方案教程（入门必读）</Link></li>
              <li><Link href="/#rules" className="transition-colors hover:text-primary">快速入门与规则</Link></li>
              <li><Link href="/#intro" className="transition-colors hover:text-primary">612 字根与双方案</Link></li>
              <li><Link href="/#benchmark" className="transition-colors hover:text-primary">11.68 亿字实测横评</Link></li>
              <li><Link href="/#ecosystem" className="transition-colors hover:text-primary">全平台安装指南</Link></li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-bold text-foreground">在线练习与查询</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li><Link href="/search/" className="transition-colors hover:text-primary">单字与整句拆分查询</Link></li>
              <li><Link href="/practice/?mode=base" className="transition-colors hover:text-primary">基础 612 字根练习</Link></li>
              <li><Link href="/practice/?mode=split" className="transition-colors hover:text-primary">高频必拆字练习</Link></li>
              <li><Link href="/practice/?mode=type" className="transition-colors hover:text-primary">赛文跟打（冰灯）</Link></li>
              <li><Link href="/practice/?mode=free" className="transition-colors hover:text-primary">零安装自由试打</Link></li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-bold text-foreground">字根与资源</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li><Link href="/roots/" className="transition-colors hover:text-primary">612 字根对照表（A–Z）</Link></li>
              <li><Link href="/roots/?view=keyboard" className="transition-colors hover:text-primary">26 键交互键盘全景</Link></li>
              <li><Link href="/roots/?view=chart" className="transition-colors hover:text-primary">查看高清字根全图</Link></li>
              <li>
                <a target="_blank" rel="noreferrer" href="https://github.com/RigelNana/rime" className="transition-colors hover:text-primary">
                  Rime 跨平台配置库 ↗
                </a>
              </li>
              <li>
                <a target="_blank" rel="noreferrer" href="https://github.com/RigelNana/rime/archive/refs/heads/main.zip" className="transition-colors hover:text-primary">
                  下载最新 ZIP 方案包 ↗
                </a>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-bold text-foreground">开源与致谢</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li><a target="_blank" rel="noreferrer" href="https://github.com/RigelNana/qingjian" className="transition-colors hover:text-primary">青简官网源码 ↗</a></li>
              <li><a target="_blank" rel="noreferrer" href="https://github.com/hanzi-chai/hanzi-chai" className="transition-colors hover:text-primary">hanzi-chai 字形库 ↗</a></li>
              <li><a target="_blank" rel="noreferrer" href="https://github.com/hanzi-chai/libchai" className="transition-colors hover:text-primary">libchai 算码库 ↗</a></li>
              <li><a target="_blank" rel="noreferrer" href="https://rime.im/" className="transition-colors hover:text-primary">Rime 中州韵 ↗</a></li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <BrandMark className="size-6" />
            <span>青简输入法 · Qingjian v2</span>
          </div>
          <div>612 提纯大字根 · 零查表音托四码定长形码方案 · Next.js + shadcn/ui + Motion</div>
        </div>
      </div>
    </footer>
  );
}
