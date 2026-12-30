import * as React from "react";
import type { Metadata } from "next";
import { JapaneseClient } from "@/components/japanese-client";

export const metadata: Metadata = {
  title: "青简日语手册与教学",
  description:
    "青简日语 v2.0（qingjian_jp）完整手册与交互教学：小鹤日语双拼 B2-P、26 键交互键盘图、实时展开模拟器、青简和鸣/鸣玉双形码尾码消歧、反引号直出汉字反查日语读音与古典文语旧字体。",
};

export default function JapanesePage() {
  return <JapaneseClient />;
}
