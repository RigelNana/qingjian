import { assetPath } from "./assets";

export type SchemeId = "mingyu" | "heming";
export type ShortMode = "cjbcq" | "cjrf" | "keep";
export type CharsetMask = "core" | "basic" | "full_100k";

export type RawRoot = [
  id: string,
  disp: string,
  strokes: string,
  isPua: number,
  reason: string,
  svg: [string, string, string[]] | null,
];

export type RawLayoutRow = [
  rIdx: number,
  d: string,
  x1: string,
  x2: string,
  uses: number,
  grp: string | number,
  isTrad: number,
];

export interface RawScheme {
  id: SchemeId;
  name: string;
  isMix?: boolean;
  layout: RawLayoutRow[];
  s1: string;
  s2: string;
  s3: string;
  jianci?: string;
}

export interface RawQingjianData {
  roots: RawRoot[];
  chars: string;
  charFreqs: number[];
  charMasks: number[];
  sp612: string;
  wordsSimp: string;
  wordsTrad: string;
  schemes: RawScheme[];
}

export interface RootInfo {
  rIdx: number;
  d: string;
  x1: string;
  x2: string;
  x3: string;
  uses: number;
  grp: string | number;
  isTrad: boolean;
  root: RawRoot;
}

export interface CandidateItem {
  text: string;
  isWord: boolean;
  ci: number;
  weight: number;
  tag: string;
  isTrad: boolean;
  comp: string;
}

export interface CharLookupResult {
  ch: string;
  ci: number;
  seq: number[];
  roots: RootInfo[];
  full: string;
  shortLv: number;
  shortCode: string | null;
  mask: number;
  freq: number;
  ruleTag: string;
  formula: string;
  bucket: CandidateItem[];
  unicode: string;
  other: {
    id: SchemeId;
    name: string;
    full: string;
    shortLv: number;
    shortCode: string | null;
  };
}

export interface WordLookupResult {
  word: string;
  code: string;
  jianCi: string | null;
  inDict: { code: string; f: number } | null;
  parts: { ch: string; ci: number; ab: string; take: string }[];
  rule: string;
  bucket: CandidateItem[];
}

export interface SchemeIndex {
  sc: RawScheme;
  rootInfo: Map<number, RootInfo>;
  groupsMap: Map<string | number, number[]>;
  keyRoots: Map<string, RootInfo[]>;
  rootExamples: Map<number, number[]>;
  jian1ByKey: Map<string, string>;
  charA: Uint8Array;
  charB: Uint8Array;
  charFullInt: Uint32Array;
  charFullLen: Uint8Array;
  shortLevelByChar: Uint8Array;
  shortCodeByChar: Map<number, string>;
  shortBuckets: Map<number, number[]>;
  fullBuckets: Map<number, number[]>;
  jianCiBuckets: Map<number, { w: string; c3: string; f: number }[]>;
  jianCiByWord: Map<string, string>;
  wordSet: Map<string, { code: string; f: number }>;
  buildMs: number;
}

export const QWERTY = ["qwertyuiop", "asdfghjkl", "zxcvbnm"] as const;
export const LEFT_KEYS = new Set("qwertasdfgzxcvb".split(""));
export const STROKE_LABELS: Record<string, string> = {
  h: "横(h)",
  s: "竖(s)",
  p: "撇(p)",
  d: "点(d)",
  z: "折(z)",
};
export const CN_PUNCT: Record<string, string> = {
  ",": "，",
  ".": "。",
  "?": "？",
  "!": "！",
  ":": "：",
  ";": "；",
  "\\": "、",
  "(": "（",
  ")": "）",
  "[": "「",
  "]": "」",
};

export const PUA_REMAP: Record<number, number> = {
  0xf000: 0xec05,
  0xf003: 0xec03,
  0xf004: 0xe0d1,
  0xf00a: 0xe1a6,
  0xf00b: 0xe1a7,
};

export const STROKE_CHAR: Record<string, string> = {
  "1": "一",
  "2": "丨",
  "3": "丿",
  "4": "丶",
  "5": "乙",
  "6": "乚",
};

export const PASSAGES = [
  {
    title: "经典赛文 · 《冰灯》节选（经典测速）",
    text: "冰灯是流行于中国北方的一种古老的民间艺术形式。因为独特的地域优势，黑龙江可以说是制作冰灯最早的地方。传说在很早以前，每到冬季的夜晚，在松嫩平原上，人们总会看到三五成群的农夫和渔民在悠然自得地喂马和捕鱼，他们所使用的照明工具就是用冰做成的灯笼。这便是最早的冰灯。当时制作冰灯的工艺也很简单，把水放进木桶里冻成冰坨，凿出空心，放个油灯在里面，用以照明，冰罩挡住了凛冽的寒风，黑夜里便有了不灭的灯盏，冰灯成了人们生活中不可缺少的帮手。后来，每逢新春佳节和上元之夜，人们又把它加以装饰，而成为供人观赏的独特的艺术表现形式。",
  },
  {
    title: "字词混输 · 现代科技短文",
    text: "青简输入法以四码定长为基石，兼顾十万大字集与双优精炼词库。前常用单字严格零重码，词组与单字通过分级护栏自然共存，既能行云流水地词组连打，又能随时精准切入生僻古籍与繁体文献。",
  },
  {
    title: "古典文韵 · 兰亭集序节选",
    text: "永和九年，岁在癸丑，暮春之初，会于会稽山阴之兰亭，修禊事也。群贤毕至，少长咸集。此地有崇山峻岭，茂林修竹，又有清流激湍，映带左右，引以为流觞曲水，列坐其次。",
  },
  {
    title: "高频特训 · 一二简核心百字",
    text: "的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展",
  },
  {
    title: "简繁双璧 · 和鸣简繁对照",
    text: "青簡輸入法以和鳴貫通簡繁，與鳴玉百分百共享簡體鍵位，僅增設十五組獨立繁體偏旁。無論是中國傳統典籍、現代電腦編程，抑或頭髮理髮、皇后太后、麵條乾燥、風景如畫，皆可一氣呵成、簡繁同打而無阻。",
  },
  {
    title: "四字成语 · 词组连打特训",
    text: "水落石出 峰回路转 柳暗花明 心旷神怡 循序渐进 精益求精 行云流水 融会贯通 实事求是 与时俱进 博古通今 浑然天成 举重若轻 化繁为简 赏心悦目 游刃有余",
  },
] as const;

export function lvName(lv: number): string {
  return lv === 1 ? "一简" : lv === 2 ? "二简" : "三简";
}

export function decodeSplitSeq(enc: string): number[] {
  const n = enc.length >> 1;
  const out = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    out[i] = ((enc.charCodeAt(i * 2) - 65) << 5) | (enc.charCodeAt(i * 2 + 1) - 65);
  }
  return out;
}

export function packCode(str: string): number {
  let v = 0;
  for (let i = 0; i < str.length; i++) v = (v << 5) | (str.charCodeAt(i) - 96);
  return v;
}

function pack4Chars(a: number, b: number, c: number, d: number): number {
  return (a << 15) | (b << 10) | (c << 5) | d;
}

export function unpackCode(v: number): string {
  let s = "";
  let x = v;
  while (x > 0) {
    s = String.fromCharCode(96 + (x & 31)) + s;
    x >>>= 5;
  }
  return s;
}

export function getGlyphDisplay(root: RawRoot): { text: string; isPua: boolean } {
  const id = root[0];
  if (id === "卄") return { text: "艹", isPua: false };
  if (STROKE_CHAR[id]) return { text: STROKE_CHAR[id], isPua: false };
  const cp = id.codePointAt(0) ?? 0;
  if (cp >= 0xe000 && cp <= 0xf8ff) {
    return { text: String.fromCodePoint(PUA_REMAP[cp] ?? cp), isPua: true };
  }
  return { text: id, isPua: false };
}

class QingjianEngine {
  private loadPromise: Promise<RawQingjianData> | null = null;
  data: RawQingjianData | null = null;
  chars: string[] = [];
  charIdx = new Map<string, number>();
  charFreq = new Int32Array(0);
  charMask = new Uint8Array(0);
  sp612: string[] = [];
  wordsSimp: { w: string; f: number }[] = [];
  wordsTrad: { w: string; f: number }[] = [];
  private wordCSimp = new Int32Array(0);
  private wordCTrad = new Int32Array(0);
  private idxCache = new Map<SchemeId, SchemeIndex>();

  async load(): Promise<RawQingjianData> {
    if (this.data) return this.data;
    if (this.loadPromise) return this.loadPromise;
    this.loadPromise = (async () => {
      const res = await fetch(assetPath("/assets/qingjian-data.bin"));
      if (!res.ok) throw new Error(`数据加载失败 (${res.status})`);
      if (!res.body) throw new Error("浏览器不支持流式解压");
      const ds = new DecompressionStream("gzip");
      const text = await new Response(res.body.pipeThrough(ds)).text();
      const parsed = JSON.parse(text) as RawQingjianData;
      this.data = parsed;

      this.chars = parsed.chars.split("\n");
      this.charFreq = new Int32Array(parsed.charFreqs);
      this.charMask = new Uint8Array(parsed.charMasks);
      this.sp612 = parsed.sp612.split("\n");
      this.charIdx.clear();
      for (let i = 0; i < this.chars.length; i++) this.charIdx.set(this.chars[i]!, i);

      const parseWords = (raw: string): [{ w: string; f: number }[], Int32Array<ArrayBuffer>] => {
        const lines = raw ? raw.split("\n") : [];
        const arr = new Array<{ w: string; f: number }>(lines.length);
        const cIdx = new Int32Array(lines.length * 4);
        for (let i = 0; i < lines.length; i++) {
          const l = lines[i]!;
          const t = l.indexOf("\t");
          const w = l.slice(0, t);
          const f = Number(l.slice(t + 1));
          arr[i] = { w, f };
          const cs = [...w];
          const o = i * 4;
          cIdx[o] = this.charIdx.get(cs[0]!) ?? -1;
          cIdx[o + 1] = this.charIdx.get(cs[1]!) ?? -1;
          cIdx[o + 2] = cs.length >= 3 ? (this.charIdx.get(cs[2]!) ?? -1) : -1;
          cIdx[o + 3] = cs.length >= 4 ? (this.charIdx.get(cs[cs.length - 1]!) ?? -1) : -1;
        }
        return [arr, cIdx];
      };
      [this.wordsSimp, this.wordCSimp] = parseWords(parsed.wordsSimp);
      [this.wordsTrad, this.wordCTrad] = parseWords(parsed.wordsTrad);
      return parsed;
    })();
    return this.loadPromise;
  }

  private getWordCodeStr(word: string, charA: Uint8Array, charB: Uint8Array): string {
    const cs = [...word];
    const ids = cs.map((c) => this.charIdx.get(c));
    if (ids.some((x) => x === undefined)) return "";
    const ch = (v: number) => String.fromCharCode(96 + v);
    const i0 = ids[0]!, i1 = ids[1]!;
    if (ids.length === 2) return ch(charA[i0]!) + ch(charB[i0]!) + ch(charA[i1]!) + ch(charB[i1]!);
    const i2 = ids[2]!;
    if (ids.length === 3) return ch(charA[i0]!) + ch(charA[i1]!) + ch(charA[i2]!) + ch(charB[i2]!);
    const iL = ids[ids.length - 1]!;
    return ch(charA[i0]!) + ch(charA[i1]!) + ch(charA[i2]!) + ch(charA[iL]!);
  }

  getIndex(schemeId: SchemeId = "mingyu"): SchemeIndex {
    const cached = this.idxCache.get(schemeId);
    if (cached) return cached;
    if (!this.data) throw new Error("QingjianEngine 未加载");
    const sc = this.data.schemes.find((s) => s.id === schemeId) ?? this.data.schemes[0]!;
    const t0 = performance.now();

    const rootD = new Uint8Array(620);
    const rootX1 = new Uint8Array(620);
    const rootX2 = new Uint8Array(620);
    const rootX3 = new Uint8Array(620);
    const strokeKey = (ch: string) => ({ "1": "h", "2": "s", "3": "p", "4": "d", "5": "z", "6": "z" }[ch] || "h");

    const rootInfo = new Map<number, RootInfo>();
    const groupsMap = new Map<string | number, number[]>();
    const keyRoots = new Map<string, RootInfo[]>();
    for (const ch of "abcdefghijklmnopqrstuvwxyz") keyRoots.set(ch, []);

    for (const [rIdx, d, x1, x2, uses, grp, isTrad] of sc.layout) {
      const root = this.data.roots[rIdx]!;
      const st = root[2] || "1";
      const x3 = strokeKey(st[st.length - 1]!);
      rootD[rIdx] = d.charCodeAt(0) - 96;
      rootX1[rIdx] = x1.charCodeAt(0) - 96;
      rootX2[rIdx] = x2.charCodeAt(0) - 96;
      rootX3[rIdx] = x3.charCodeAt(0) - 96;
      const info: RootInfo = { rIdx, d, x1, x2, x3, uses, grp, isTrad: !!isTrad, root };
      rootInfo.set(rIdx, info);
      let g = groupsMap.get(grp);
      if (!g) groupsMap.set(grp, (g = []));
      g.push(rIdx);
      keyRoots.get(d)?.push(info);
    }

    const nChars = this.chars.length;
    const charA = new Uint8Array(nChars);
    const charB = new Uint8Array(nChars);
    const charFullInt = new Uint32Array(nChars);
    const charFullLen = new Uint8Array(nChars);
    const shortBuckets = new Map<number, number[]>();
    const fullBuckets = new Map<number, number[]>();
    const rootExamples = new Map<number, number[]>();

    const pushBucket = (map: Map<number, number[]>, key: number, val: number) => {
      let arr = map.get(key);
      if (!arr) map.set(key, (arr = []));
      arr.push(val);
    };

    for (let i = 0; i < nChars; i++) {
      const enc = this.sp612[i]!;
      const n = enc.length >> 1;
      const r0 = ((enc.charCodeAt(0) - 65) << 5) | (enc.charCodeAt(1) - 65);
      let a: number, b: number, c: number, d: number, codeInt: number;
      if (n === 1) {
        a = rootD[r0]!; b = rootX1[r0]!; c = rootX2[r0]!; d = rootX3[r0]!;
        codeInt = pack4Chars(a, b, c, d);
      } else if (n === 2) {
        const r1 = ((enc.charCodeAt(2) - 65) << 5) | (enc.charCodeAt(3) - 65);
        a = rootD[r0]!; b = rootD[r1]!; c = rootX1[r1]!; d = rootX1[r0]!;
        codeInt = pack4Chars(a, b, c, d);
      } else if (n === 3) {
        const r1 = ((enc.charCodeAt(2) - 65) << 5) | (enc.charCodeAt(3) - 65);
        const r2 = ((enc.charCodeAt(4) - 65) << 5) | (enc.charCodeAt(5) - 65);
        a = rootD[r0]!; b = rootD[r1]!; c = rootD[r2]!; d = rootX1[r2]!;
        codeInt = pack4Chars(a, b, c, d);
      } else {
        const r1 = ((enc.charCodeAt(2) - 65) << 5) | (enc.charCodeAt(3) - 65);
        const r2 = ((enc.charCodeAt(4) - 65) << 5) | (enc.charCodeAt(5) - 65);
        const rL = ((enc.charCodeAt((n - 1) * 2) - 65) << 5) | (enc.charCodeAt((n - 1) * 2 + 1) - 65);
        a = rootD[r0]!; b = rootD[r1]!; c = rootD[r2]!; d = rootD[rL]!;
        codeInt = pack4Chars(a, b, c, d);
      }
      pushBucket(fullBuckets, codeInt, i);
      charA[i] = a; charB[i] = b; charFullInt[i] = codeInt; charFullLen[i] = 4;

      if (this.charMask[i]! & 15) {
        for (let k = 0; k < n; k++) {
          const rk = ((enc.charCodeAt(k * 2) - 65) << 5) | (enc.charCodeAt(k * 2 + 1) - 65);
          let ex = rootExamples.get(rk);
          if (!ex) rootExamples.set(rk, (ex = []));
          if (ex.length < 40) ex.push(i);
        }
      }
    }

    for (const ex of rootExamples.values()) {
      ex.sort((a, b) => this.charFreq[b]! - this.charFreq[a]!);
      if (ex.length > 18) ex.length = 18;
    }

    const shortLevelByChar = new Uint8Array(nChars);
    const shortCodeByChar = new Map<number, string>();
    const jian1ByKey = new Map<string, string>();
    for (const [lv, raw] of [[1, sc.s1], [2, sc.s2], [3, sc.s3]] as const) {
      if (!raw) continue;
      for (const pair of raw.split(",")) {
        const p = pair.indexOf(":");
        if (p < 0) continue;
        const code = pair.slice(0, p);
        const ci = Number(pair.slice(p + 1));
        shortLevelByChar[ci] = lv;
        shortCodeByChar.set(ci, code);
        if (lv === 1) jian1ByKey.set(code, this.chars[ci]!);
        pushBucket(shortBuckets, packCode(code), -1 - ci);
      }
    }

    const jianCiBuckets = new Map<number, { w: string; c3: string; f: number }[]>();
    const jianCiByWord = new Map<string, string>();
    if (sc.jianci) {
      for (const line of sc.jianci.split("\n")) {
        if (!line) continue;
        const [c3, w, fS] = line.split("\t");
        if (!c3 || !w) continue;
        const p3 = packCode(c3);
        const item = { w, c3, f: Number(fS) || 10 };
        let arr = jianCiBuckets.get(p3);
        if (!arr) jianCiBuckets.set(p3, (arr = []));
        arr.push(item);
        if (!jianCiByWord.has(w)) jianCiByWord.set(w, c3);
      }
    }

    for (let w = 0; w < this.wordsSimp.length; w++) {
      const o = w * 4;
      const c0 = this.wordCSimp[o]!, c1 = this.wordCSimp[o + 1]!, c2 = this.wordCSimp[o + 2]!, c3 = this.wordCSimp[o + 3]!;
      const codeInt = c2 < 0
        ? pack4Chars(charA[c0]!, charB[c0]!, charA[c1]!, charB[c1]!)
        : c3 < 0
        ? pack4Chars(charA[c0]!, charA[c1]!, charA[c2]!, charB[c2]!)
        : pack4Chars(charA[c0]!, charA[c1]!, charA[c2]!, charA[c3]!);
      pushBucket(fullBuckets, codeInt, 1000000 + w);
    }
    if (sc.isMix) {
      for (let w = 0; w < this.wordsTrad.length; w++) {
        const o = w * 4;
        const c0 = this.wordCTrad[o]!, c1 = this.wordCTrad[o + 1]!, c2 = this.wordCTrad[o + 2]!, c3 = this.wordCTrad[o + 3]!;
        const codeInt = c2 < 0
          ? pack4Chars(charA[c0]!, charB[c0]!, charA[c1]!, charB[c1]!)
          : c3 < 0
          ? pack4Chars(charA[c0]!, charA[c1]!, charA[c2]!, charB[c2]!)
          : pack4Chars(charA[c0]!, charA[c1]!, charA[c2]!, charA[c3]!);
        pushBucket(fullBuckets, codeInt, 2000000 + w);
      }
    }

    const wordSet = new Map<string, { code: string; f: number }>();
    for (let w = 0; w < this.wordsSimp.length; w++) {
      const wd = this.wordsSimp[w]!;
      wordSet.set(wd.w, { code: this.getWordCodeStr(wd.w, charA, charB), f: wd.f });
    }
    if (sc.isMix) {
      for (let w = 0; w < this.wordsTrad.length; w++) {
        const wd = this.wordsTrad[w]!;
        wordSet.set(wd.w, { code: this.getWordCodeStr(wd.w, charA, charB), f: wd.f });
      }
    }

    const idx: SchemeIndex = {
      sc, rootInfo, groupsMap, keyRoots, rootExamples, jian1ByKey,
      charA, charB, charFullInt, charFullLen,
      shortLevelByChar, shortCodeByChar,
      shortBuckets, fullBuckets, jianCiBuckets, jianCiByWord, wordSet,
      buildMs: Math.round(performance.now() - t0),
    };
    this.idxCache.set(sc.id, idx);
    return idx;
  }

  queryCandidates(
    code: string,
    schemeId: SchemeId = "mingyu",
    opts: {
      shortMode?: ShortMode;
      charsetMask?: CharsetMask;
      wordMode?: boolean;
      jianciMode?: boolean;
      wantComp?: boolean;
      maxDup?: number;
    } = {},
  ): CandidateItem[] {
    if (!code || !this.data) return [];
    const idx = this.getIndex(schemeId);
    const sc = idx.sc;
    const shortMode = opts.shortMode ?? "cjbcq";
    const charsetMask = opts.charsetMask ?? "core";
    const wordMode = opts.wordMode !== false;
    const jianciMode = opts.jianciMode !== false;
    const wantComp = !!opts.wantComp;
    const maxDup = opts.maxDup ?? 0;
    const len = code.length;
    const pCode = packCode(code);

    const out: CandidateItem[] = [];
    const seenText = new Set<string>();

    const charPassMask = (ci: number) => {
      if (charsetMask === "full_100k") return true;
      const m = this.charMask[ci]!;
      if (m & 4) return true;
      if (sc.isMix && (m & 8)) return true;
      if (charsetMask === "basic") {
        const cp = this.chars[ci]!.codePointAt(0) ?? 0;
        if (cp >= 0x4e00 && cp <= 0x9fff) return true;
      }
      return false;
    };

    const charGuardWeight = (ci: number) => {
      const m = this.charMask[ci]!;
      const f = this.charFreq[ci]!;
      if ((m & 1) && (m & 4)) return 100000000 + f;
      if (sc.isMix && (m & 8) && !(m & 4)) return 50000000 + f;
      if (m & 2) return f * 2 + 200;
      if (m & 4) return f + 30;
      return 1 + f * 1e-6;
    };

    if (len <= 3) {
      const raw = idx.shortBuckets.get(pCode) ?? [];
      for (const item of raw) {
        const isShort = item < 0;
        const ci = isShort ? -1 - item : item;
        const txt = this.chars[ci]!;
        if (seenText.has(txt)) continue;
        if (!isShort && !charPassMask(ci)) continue;
        const slv = idx.shortLevelByChar[ci]!;
        let w = isShort ? 200000000 + this.charFreq[ci]! : charGuardWeight(ci);
        let tag = isShort ? lvName(len) : "3码全";
        if (!isShort && slv && slv < len) {
          if (shortMode === "cjbcq") continue;
          if (shortMode === "cjrf") { w = 1; tag = "让全"; }
        }
        seenText.add(txt);
        out.push({ text: txt, isWord: false, ci, weight: w, tag, isTrad: !!(this.charMask[ci]! & 8) && !(this.charMask[ci]! & 4), comp: "" });
      }
      if (len === 3 && wordMode && jianciMode) {
        const jcs = idx.jianCiBuckets.get(pCode) ?? [];
        for (const jc of jcs) {
          if (seenText.has(jc.w)) continue;
          seenText.add(jc.w);
          out.push({ text: jc.w, isWord: true, ci: -1, weight: jc.f, tag: "三简词", isTrad: false, comp: "" });
        }
      }
      out.sort((a, b) => b.weight - a.weight);
      if (maxDup > 0 && out.length > maxDup) out.length = maxDup;

      if (wantComp && len >= 2 && out.length === 0) {
        const comps: CandidateItem[] = [];
        const prefixShift = (4 - len) * 5;
        const base = pCode << prefixShift;
        const maxScan = len === 3 ? 26 : 858;
        const limit = len === 3 ? 26 : 140;
        let checked = 0;
        for (let suf = 1; suf <= maxScan && checked < limit; suf++) {
          if (len === 2) {
            const lo = suf & 31, hi = suf >> 5;
            if (lo < 1 || lo > 26 || hi < 1 || hi > 26) continue;
          } else if (suf > 26) break;
          const b = idx.fullBuckets.get(base | suf);
          if (!b) continue;
          checked++;
          for (const item of b) {
            if (item >= 1000000) {
              if (!wordMode) continue;
              const wd = item >= 2000000 ? this.wordsTrad[item - 2000000]! : this.wordsSimp[item - 1000000]!;
              if (wd.f < 4000 || seenText.has(wd.w)) continue;
              comps.push({ text: wd.w, isWord: true, ci: -1, weight: wd.f, tag: "词", isTrad: item >= 2000000, comp: unpackCode(base | suf).slice(len) });
            } else {
              if (!charPassMask(item)) continue;
              if (!(this.charMask[item]! & 1) && !(sc.isMix && (this.charMask[item]! & 8))) continue;
              const txt = this.chars[item]!;
              if (seenText.has(txt)) continue;
              comps.push({ text: txt, isWord: false, ci: item, weight: this.charFreq[item]! * 2, tag: "补全", isTrad: !!(this.charMask[item]! & 8) && !(this.charMask[item]! & 4), comp: unpackCode(base | suf).slice(len) });
            }
          }
        }
        comps.sort((a, b) => b.weight - a.weight);
        for (const c of comps.slice(0, 6)) {
          if (!seenText.has(c.text)) { seenText.add(c.text); out.push(c); }
        }
      }
      return out;
    }

    const raw = idx.fullBuckets.get(pCode) ?? [];
    for (const item of raw) {
      if (item >= 1000000) {
        if (!wordMode) continue;
        const isTrW = item >= 2000000;
        const wd = isTrW ? this.wordsTrad[item - 2000000]! : this.wordsSimp[item - 1000000]!;
        if (seenText.has(wd.w)) continue;
        seenText.add(wd.w);
        out.push({ text: wd.w, isWord: true, ci: -1, weight: wd.f, tag: isTrW ? "繁词" : "词", isTrad: isTrW, comp: "" });
      } else {
        const ci = item;
        if (!charPassMask(ci)) continue;
        const txt = this.chars[ci]!;
        if (seenText.has(txt)) continue;
        const slv = idx.shortLevelByChar[ci]!;
        let w = charGuardWeight(ci);
        let tag = (this.charMask[ci]! & 4) ? "字" : (this.charMask[ci]! & 8) ? "繁" : "僻";
        if (slv && slv < 4) {
          if (shortMode === "cjbcq") continue;
          if (shortMode === "cjrf") { w = 1 + this.charFreq[ci]! * 1e-7; tag = "让全"; }
        }
        seenText.add(txt);
        out.push({ text: txt, isWord: false, ci, weight: w, tag, isTrad: !!(this.charMask[ci]! & 8) && !(this.charMask[ci]! & 4), comp: "" });
      }
    }
    out.sort((a, b) => b.weight - a.weight);
    if (maxDup > 0 && out.length > maxDup) out.length = maxDup;
    return out;
  }

  lookupChar(ch: string, schemeId: SchemeId = "mingyu"): CharLookupResult | null {
    const ci = this.charIdx.get(ch);
    if (ci === undefined || !this.data) return null;
    const idx = this.getIndex(schemeId);
    const seq = decodeSplitSeq(this.sp612[ci]!);
    const roots = seq.map((rIdx) => idx.rootInfo.get(rIdx)!).filter(Boolean);
    const full = unpackCode(idx.charFullInt[ci]!);
    const shortLv = idx.shortLevelByChar[ci]!;
    const shortCode = shortLv ? (idx.shortCodeByChar.get(ci) ?? null) : null;
    const mask = this.charMask[ci]!;
    const freq = this.charFreq[ci]!;

    let ruleTag = "";
    let formula = "";
    if (roots.length === 1) {
      const r = roots[0]!;
      ruleTag = "成字根（一码根）";
      formula = `大码 ${r.d} + 小码 ${r.x1} + 首笔 ${STROKE_LABELS[r.x2] || r.x2} + 末笔 ${STROKE_LABELS[r.x3] || r.x3} = ${full}`;
    } else if (roots.length === 2) {
      const [r0, r1] = [roots[0]!, roots[1]!];
      ruleTag = "两根字 (DDX2X1)";
      formula = `大1(${r0.d}) + 大2(${r1.d}) + 末小(${r1.x1}) + 首小(${r0.x1}) = ${full}`;
    } else if (roots.length === 3) {
      const [r0, r1, r2] = [roots[0]!, roots[1]!, roots[2]!];
      ruleTag = "三根字 (DDDX)";
      formula = `大1(${r0.d}) + 大2(${r1.d}) + 大3(${r2.d}) + 末小(${r2.x1}) = ${full}`;
    } else {
      const r0 = roots[0]!, r1 = roots[1]!, r2 = roots[2]!, rL = roots[roots.length - 1]!;
      ruleTag = `${roots.length}根字 (一二三末)`;
      formula = `大1(${r0.d}) + 大2(${r1.d}) + 大3(${r2.d}) + 末大(${rL.d}) = ${full}`;
    }

    const bucket = this.queryCandidates(full, schemeId, {
      shortMode: "keep",
      charsetMask: "full_100k",
      wordMode: false,
      jianciMode: false,
      wantComp: false,
    });
    const otherId: SchemeId = schemeId === "mingyu" ? "heming" : "mingyu";
    const otherIdx = this.getIndex(otherId);
    const otherFull = unpackCode(otherIdx.charFullInt[ci]!);
    const otherShortLv = otherIdx.shortLevelByChar[ci]!;
    const otherShort = otherShortLv ? (otherIdx.shortCodeByChar.get(ci) ?? null) : null;

    return {
      ch, ci, seq, roots, full, shortLv, shortCode, mask, freq,
      ruleTag, formula, bucket,
      unicode: "U+" + (ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0"),
      other: { id: otherId, name: otherIdx.sc.name, full: otherFull, shortLv: otherShortLv, shortCode: otherShort },
    };
  }

  lookupWord(word: string, schemeId: SchemeId = "mingyu"): WordLookupResult | null {
    const cs = [...word];
    if (cs.length < 2 || !this.data) return null;
    const idx = this.getIndex(schemeId);
    const code = this.getWordCodeStr(word, idx.charA, idx.charB);
    if (!code) return null;
    const inDict = idx.wordSet.get(word) ?? null;
    const jianCi = idx.jianCiByWord.get(word) ?? null;
    const parts = cs.map((c, i) => {
      const ci = this.charIdx.get(c)!;
      const a = String.fromCharCode(96 + idx.charA[ci]!);
      const b = String.fromCharCode(96 + idx.charB[ci]!);
      let take = "";
      if (cs.length === 2) take = a + b;
      else if (cs.length === 3) take = i < 2 ? a : a + b;
      else take = i < 3 || i === cs.length - 1 ? a : "";
      return { ch: c, ci, ab: a + b, take };
    });
    const rule = cs.length === 2 ? "二字词（2+2）" : cs.length === 3 ? "三字词（1+1+2）" : "多字词（1+1+1+末1）";
    const bucket = this.queryCandidates(code, schemeId, {
      shortMode: "keep",
      charsetMask: "full_100k",
      wordMode: true,
      wantComp: false,
    });
    return { word, code, jianCi, inDict, parts, rule, bucket };
  }

  findRoot(idOrDisp: string, schemeId: SchemeId = "mingyu"): RootInfo | null {
    if (!this.data) return null;
    const idx = this.getIndex(schemeId);
    for (const info of idx.rootInfo.values()) {
      if (info.root[0] === idOrDisp || info.root[1] === idOrDisp) return info;
    }
    return null;
  }
}

export const qingjian = new QingjianEngine();
