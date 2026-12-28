import type { Metadata } from "next";
import { TutorialClient } from "@/components/tutorial-client";

export const metadata: Metadata = {
  title: "方案完整教程",
  description:
    "青简输入法系统教程：涵盖 26 键四码定长体系、零查表纯音托双编码、统一四码取码规则、宇浩同源拆分优先级与三大禁手、易混字根辨析、鸣玉/和鸣双璧归并、特殊部件速查与 Rime 实战遮罩。",
};

export default function TutorialPage() {
  return <TutorialClient />;
}
