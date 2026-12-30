import type { Metadata } from "next";
import { NaginataClient } from "@/components/naginata-client";

export const metadata: Metadata = {
  title: "退火薙刀 B（10.29 亿语料）同时打键教学与 4,973 词特训 · 青简日语",
  description:
    "青简日语 · 退火薙刀 B（10.29 亿真实日语语料模拟退火 + 官方薙刀式 v16 一键切换）：30 键 1 击 1 假名同时打键，同指率砍半、2 排大跳降 73%、左右手 49.5%:50.5%，联动单引号青简形码消歧与 4,973 词实时特训。",
};

export default function NaginataPage() {
  return <NaginataClient />;
}
