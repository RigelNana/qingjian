// 青简日语 v2.0 · 浏览器端实时 B2-P / AZIK / 罗马字 展开与假名渲染引擎
// 逻辑严格 1:1 复刻 rime_jp_pkg/lua/qj_jp_azik_processor.lua，供官网教学模拟器与 4,973 真实词库特训台驱动
import { assetPath } from "./assets";

export type JpMode = "sp" | "romaji" | "azik";

export interface JpKeyInfo {
  key: string;
  initial?: string;       // 音节首：声母或功能键
  initialKind?: "std" | "pinyin" | "func" | "vowel";
  rime?: string;          // 声母后：复合韵母或拗音韵母
  rimeKind?: "vowel" | "pal";
  examples: string[];
  note: string;
}

export const SP_VOWEL_RIME: Record<string, string> = {
  d: "ai",
  w: "ei",
  z: "ou",
  v: "uu",
  j: "ann",
  b: "inn",
  y: "unn",
  f: "enn",
  l: "onn",
};

export const SP_PAL_RIME: Record<string, string> = {
  x: "ya",
  r: "yu",
  m: "yo",
  n: "you",
  q: "yuu",
};

const SP_CONS = new Set([
  "k", "s", "t", "n", "h", "m", "y", "r", "w", "g", "z", "d", "b", "p", "f", "j",
  "x", "q", "c",
]);

const X_MAP: Record<string, string> = {
  i: "si", a: "sya", u: "syu", o: "syo", e: "sye",
  d: "syai", w: "syei", z: "syou", n: "syou", v: "syuu", q: "syuu",
  j: "syann", b: "sinn", y: "syunn", f: "syenn", l: "syonn",
  r: "syu", m: "syo", x: "xtux",
};

const Q_MAP: Record<string, string> = {
  i: "ti", a: "tya", u: "tyu", o: "tyo", e: "tye",
  d: "tyai", w: "tyei", z: "tyou", n: "tyou", v: "tyuu",
  j: "tyann", b: "tinn", y: "tyunn", f: "tyenn", l: "tyonn",
  x: "tya", r: "tyu", m: "tyo", q: "xtuq",
};

const C_MAP: Record<string, string> = {
  i: "tu", u: "tu", a: "tsa", e: "tse", o: "tso",
  v: "tuu", y: "tunn", d: "tsai", f: "tsenn", c: "xtuc",
};

const AZIK_CODA: Record<string, string> = {
  q: "ai", v: "ei", p: "ou", f: "uu",
  z: "ann", k: "inn", j: "unn", d: "enn", l: "onn",
};
const AZIK_FULL_CONS = new Set(["k", "s", "t", "h", "m", "r", "g", "z", "d", "b", "p", "f", "j", "c"]);
const AZIK_Y_CODA: Record<string, string> = { q: "ai", p: "ou", f: "uu", z: "ann", j: "unn", l: "onn" };
const AZIK_W_CODA: Record<string, string> = { q: "ai", z: "ann" };
const VOWELS = new Set(["a", "i", "u", "e", "o"]);

export interface SimState {
  rawKeys: string;
  expanded: string;
  undoStack: { raw: string; expanded: string }[];
}

export function createSimState(): SimState {
  return { rawKeys: "", expanded: "", undoStack: [] };
}

function spTrailingCons(inp: string): { cons: string | null; prev: string } {
  const len = inp.length;
  if (len === 0) return { cons: null, prev: "" };
  const last = inp[len - 1]!;
  if (last === "n") {
    let cnt = 0;
    let i = len - 1;
    while (i >= 0 && inp[i] === "n") {
      cnt++;
      i--;
    }
    if (cnt % 2 === 1) return { cons: "n", prev: i >= 0 ? inp[i]! : "" };
    return { cons: null, prev: "" };
  }
  if (SP_CONS.has(last)) {
    return { cons: last, prev: len >= 2 ? inp[len - 2]! : "" };
  }
  return { cons: null, prev: "" };
}

export function stepSim(state: SimState, key: string, mode: JpMode): SimState {
  if (key === "Backspace") {
    if (!state.undoStack.length) {
      return { rawKeys: state.rawKeys.slice(0, -1), expanded: state.expanded.slice(0, -1), undoStack: [] };
    }
    const top = state.undoStack[state.undoStack.length - 1]!;
    return {
      rawKeys: top.raw,
      expanded: top.expanded,
      undoStack: state.undoStack.slice(0, -1),
    };
  }
  if (key.length !== 1) return state;

  const undoStack = [...state.undoStack, { raw: state.rawKeys, expanded: state.expanded }];
  const rawKeys = state.rawKeys + key;
  const inp = state.expanded;

  // 反引号直出、分号辅码区、大写强制片假名、非小写字母：原样透传
  if (inp.startsWith("`") || inp.includes(";") || !/^[a-z]$/.test(key) || mode === "romaji") {
    return { rawKeys, expanded: inp + key, undoStack };
  }

  if (mode === "sp") {
    const { cons, prev } = spTrailingCons(inp);
    if (!cons) {
      if (key === "l") return { rawKeys, expanded: inp + "nn", undoStack };
      if (key === "v") return { rawKeys, expanded: inp + "xtu", undoStack };
      return { rawKeys, expanded: inp + key, undoStack };
    }
    if (cons === "x") {
      const rep = X_MAP[key];
      return { rawKeys, expanded: rep ? inp.slice(0, -1) + rep : inp + key, undoStack };
    }
    if (cons === "q") {
      const rep = Q_MAP[key];
      return { rawKeys, expanded: rep ? inp.slice(0, -1) + rep : inp + key, undoStack };
    }
    if (cons === "c") {
      const rep = C_MAP[key];
      return { rawKeys, expanded: rep ? inp.slice(0, -1) + rep : inp + key, undoStack };
    }
    if (cons === "w" && key === "y") return { rawKeys, expanded: inp + key, undoStack };
    const vr = SP_VOWEL_RIME[key];
    if (vr) return { rawKeys, expanded: inp + vr, undoStack };
    const pr = SP_PAL_RIME[key];
    if (pr) {
      if (cons === "y" || cons === "w") return { rawKeys, expanded: inp + key, undoStack };
      if (cons === "h" && (prev === "s" || prev === "t" || prev === "d" || prev === "w")) {
        return { rawKeys, expanded: inp + key, undoStack };
      }
      if (cons === "s" && prev === "t") return { rawKeys, expanded: inp + key, undoStack };
      return { rawKeys, expanded: inp + pr, undoStack };
    }
    return { rawKeys, expanded: inp + key, undoStack };
  }

  // AZIK
  if (inp.length === 0) return { rawKeys, expanded: key, undoStack };
  const last = inp[inp.length - 1]!;
  const prev2 = inp.length >= 2 ? inp[inp.length - 2]! : "";
  if (key === "q" && VOWELS.has(last)) return { rawKeys, expanded: inp + "nn", undoStack };
  if (key === last) return { rawKeys, expanded: inp + key, undoStack };
  if (last === "n") {
    if (prev2 === "n") return { rawKeys, expanded: inp + key, undoStack };
    if (VOWELS.has(prev2)) {
      return { rawKeys, expanded: key === "q" ? inp + "ai" : inp + key, undoStack };
    }
    if (inp.length === 1 && AZIK_CODA[key]) return { rawKeys, expanded: inp + AZIK_CODA[key], undoStack };
    return { rawKeys, expanded: inp + key, undoStack };
  }
  if (last === "y" && prev2 !== "x" && AZIK_Y_CODA[key]) return { rawKeys, expanded: inp + AZIK_Y_CODA[key], undoStack };
  if (last === "w" && prev2 !== "x" && AZIK_W_CODA[key]) return { rawKeys, expanded: inp + AZIK_W_CODA[key], undoStack };
  if (AZIK_FULL_CONS.has(last) && prev2 !== "x" && AZIK_CODA[key]) {
    return { rawKeys, expanded: inp + AZIK_CODA[key], undoStack };
  }
  return { rawKeys, expanded: inp + key, undoStack };
}

export function runSimString(keys: string, mode: JpMode = "sp"): SimState {
  let st = createSimState();
  for (const ch of keys) st = stepSim(st, ch, mode);
  return st;
}

// 将展开后的标准 jaroomaji 罗马字转成平假名（精确展示输入法预编辑效果）
const ROMAJI_TABLE: [string, string][] = [
  ["xtsu", "っ"], ["xtu", "っ"], ["wyi", "ゐ"], ["wye", "ゑ"],
  ["thi", "てぃ"], ["dhi", "でぃ"], ["texi", "てぃ"], ["dexi", "でぃ"],
  ["sha", "しゃ"], ["shu", "しゅ"], ["sho", "しょ"], ["she", "しぇ"], ["shi", "し"],
  ["cha", "ちゃ"], ["chu", "ちゅ"], ["cho", "ちょ"], ["che", "ちぇ"], ["chi", "ち"],
  ["tsu", "つ"], ["tsa", "つぁ"], ["tse", "つぇ"], ["tso", "つぉ"],
  ["kya", "きゃ"], ["kyu", "きゅ"], ["kyo", "きょ"],
  ["sya", "しゃ"], ["syu", "しゅ"], ["syo", "しょ"], ["sye", "しぇ"],
  ["tya", "ちゃ"], ["tyu", "ちゅ"], ["tyo", "ちょ"], ["tye", "ちぇ"],
  ["nya", "にゃ"], ["nyu", "にゅ"], ["nyo", "にょ"],
  ["hya", "ひゃ"], ["hyu", "ひゅ"], ["hyo", "ひょ"],
  ["mya", "みゃ"], ["myu", "みゅ"], ["myo", "みょ"],
  ["rya", "りゃ"], ["ryu", "りゅ"], ["ryo", "りょ"],
  ["gya", "ぎゃ"], ["gyu", "ぎゅ"], ["gyo", "ぎょ"],
  ["zya", "じゃ"], ["zyu", "じゅ"], ["zyo", "じょ"], ["zye", "じぇ"],
  ["jya", "じゃ"], ["jyu", "じゅ"], ["jyo", "じょ"],
  ["bya", "びゃ"], ["byu", "びゅ"], ["byo", "びょ"],
  ["pya", "ぴゃ"], ["pyu", "ぴゅ"], ["pyo", "ぴょ"],
  ["ja", "じゃ"], ["ju", "じゅ"], ["jo", "じょ"], ["je", "じぇ"], ["ji", "じ"],
  ["fa", "ふぁ"], ["fi", "ふぃ"], ["fu", "ふ"], ["fe", "ふぇ"], ["fo", "ふぉ"],
  ["nn", "ん"],
  ["ka", "か"], ["ki", "き"], ["ku", "く"], ["ke", "け"], ["ko", "こ"],
  ["sa", "さ"], ["si", "し"], ["su", "す"], ["se", "せ"], ["so", "そ"],
  ["ta", "た"], ["ti", "ち"], ["tu", "つ"], ["te", "て"], ["to", "と"],
  ["na", "な"], ["ni", "に"], ["nu", "ぬ"], ["ne", "ね"], ["no", "の"],
  ["ha", "は"], ["hi", "ひ"], ["hu", "ふ"], ["he", "へ"], ["ho", "ほ"],
  ["ma", "ま"], ["mi", "み"], ["mu", "む"], ["me", "め"], ["mo", "も"],
  ["ya", "や"], ["yu", "ゆ"], ["yo", "よ"],
  ["ra", "ら"], ["ri", "り"], ["ru", "る"], ["re", "れ"], ["ro", "ろ"],
  ["wa", "わ"], ["wo", "を"],
  ["ga", "が"], ["gi", "ぎ"], ["gu", "ぐ"], ["ge", "げ"], ["go", "ご"],
  ["za", "ざ"], ["zi", "じ"], ["zu", "ず"], ["ze", "ぜ"], ["zo", "ぞ"],
  ["da", "だ"], ["di", "ぢ"], ["du", "づ"], ["de", "で"], ["do", "ど"],
  ["ba", "ば"], ["bi", "び"], ["bu", "ぶ"], ["be", "べ"], ["bo", "ぼ"],
  ["pa", "ぱ"], ["pi", "ぴ"], ["pu", "ぷ"], ["pe", "ぺ"], ["po", "ぽ"],
  ["a", "あ"], ["i", "い"], ["u", "う"], ["e", "え"], ["o", "お"],
  ["-", "ー"],
];

export function romajiToHiragana(expanded: string): { kana: string; aux: string | null } {
  const semi = expanded.indexOf(";");
  const main = semi >= 0 ? expanded.slice(0, semi) : expanded;
  const aux = semi >= 0 ? expanded.slice(semi + 1) : null;
  let out = "";
  let i = 0;
  while (i < main.length) {
    // 双写辅音促音（kk / ss / tt / pp / gg / zz / bb / dd / rr 等，排除 nn）
    if (
      i + 1 < main.length &&
      main[i] === main[i + 1] &&
      /[bcdfghjkmpqrstvwxz]/.test(main[i]!)
    ) {
      out += "っ";
      i++;
      continue;
    }
    let matched = false;
    for (const [rom, kana] of ROMAJI_TABLE) {
      if (main.startsWith(rom, i)) {
        out += kana;
        i += rom.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += main[i]!;
      i++;
    }
  }
  return { kana: out, aux };
}

export const JP_KEY_MAP: Record<string, JpKeyInfo> = {
  q: { key: "q", initial: "ち行", initialKind: "pinyin", rime: "yuu (ゅう)", rimeKind: "pal", examples: ["qi=ち", "qv=ちゅう", "kq=きゅう", "maqqa=抹茶"], note: "拼音直觉声母 q=ち行（双击 qq→っち）；声母后作拗长音 yuu" },
  w: { key: "w", initial: "わ行", initialKind: "std", rime: "ei (えい)", rimeKind: "vowel", examples: ["sw=せい", "kw=けい", "wyi=ゐ", "wye=ゑ"], note: "小鹤原位 w=ei；声母 w 保护古典假名 wyi/wye" },
  e: { key: "e", initial: "え", initialKind: "vowel", rime: "e", rimeKind: "vowel", examples: ["eki=駅", "se=せ"], note: "基础单元音 e" },
  r: { key: "r", initial: "ら行", initialKind: "std", rime: "yu (ゅ)", rimeKind: "pal", examples: ["kr=きゅ", "nr=にゅ", "rr=りゅ"], note: "声母 r=ら行；声母后作拗音 yu" },
  t: { key: "t", initial: "た行", initialKind: "std", examples: ["tzkn=東京", "matte=待って", "ti=ち"], note: "标准た行声母，100% 兼容训令式 ti/tu；双击 tt→っと" },
  y: { key: "y", initial: "や行", initialKind: "std", rime: "un (うん)", rimeKind: "vowel", examples: ["by=ぶん", "xy=しゅん", "cy=つん"], note: "小鹤原位 y=un；音节首作や行声母" },
  u: { key: "u", initial: "う", initialKind: "vowel", rime: "u", rimeKind: "vowel", examples: ["umi=海", "ku=く"], note: "基础单元音 u" },
  i: { key: "i", initial: "い", initialKind: "vowel", rime: "i", rimeKind: "vowel", examples: ["ixxo=一緒", "xi=し", "qi=ち"], note: "基础单元音 i" },
  o: { key: "o", initial: "お", initialKind: "vowel", rime: "o", rimeKind: "vowel", examples: ["olgaku=音楽", "xo=しょ"], note: "基础单元音 o" },
  p: { key: "p", initial: "ぱ行", initialKind: "std", examples: ["nippl=日本", "pa-ti-=パーティー"], note: "标准ぱ行声母；双击 pp→っぷ促音" },
  a: { key: "a", initial: "あ", initialKind: "vowel", rime: "a", rimeKind: "vowel", examples: ["alxb=安心", "xa=しゃ", "qa=ちゃ"], note: "基础单元音 a" },
  s: { key: "s", initial: "さ行", initialKind: "std", examples: ["sw=せい", "si=し", "kissa=喫茶"], note: "标准さ行声母，100% 兼容训令式 si；双击 ss→っす" },
  d: { key: "d", initial: "だ行", initialKind: "std", rime: "ai (あい)", rimeKind: "vowel", examples: ["kd=かい", "sd=さい", "xakd=社会"], note: "小鹤原位 d=ai；音节首作だ行声母" },
  f: { key: "f", initial: "ふ行", initialKind: "std", rime: "en (えん)", rimeKind: "vowel", examples: ["sf=せん", "kf=けん", "ra-mf=ラーメン"], note: "小鹤原位 f=en；音节首作ふ行声母（fa/fi/fu/fe/fo）" },
  g: { key: "g", initial: "が行", initialKind: "std", examples: ["gakkz=学校", "gn=ぎょう"], note: "标准が行声母；双击 gg→っぐ促音" },
  h: { key: "h", initial: "は行", initialKind: "std", examples: ["haxxb=発信", "hl=ほん", "hz=ほう"], note: "标准は行声母；同时容错 sh/th/dh/wh" },
  j: { key: "j", initial: "じ行", initialKind: "pinyin", rime: "an (あん)", rimeKind: "vowel", examples: ["kjji=漢字", "jb=じん", "jz=じょう"], note: "小鹤原位 j=an；音节首作拼音直觉じ行声母" },
  k: { key: "k", initial: "か行", initialKind: "std", examples: ["kjxb=関心", "kzxz=考証", "gakkz=学校"], note: "标准か行声母；双击 kk→っく促音" },
  l: { key: "l", initial: "ん(拨音)", initialKind: "func", rime: "on (おん)", rimeKind: "vowel", examples: ["alxb=安心", "olgaku=音楽", "nippl=日本"], note: "双身份神键：音节首=单键拨音 ん(nn)，声母后=复合韵 on" },
  z: { key: "z", initial: "ざ行", initialKind: "std", rime: "ou (おう)", rimeKind: "vowel", examples: ["kz=こう", "tz=とう", "xz=しょう"], note: "小鹤原位 z=ou；音节首作ざ行声母（兼容 zi=じ）" },
  x: { key: "x", initial: "し行", initialKind: "pinyin", rime: "ya (ゃ)", rimeKind: "pal", examples: ["xi=し", "xa=しゃ", "xb=しん", "ixxo=一緒"], note: "拼音直觉声母 x=し行（双击 xx→っし）；声母后作拗音 ya" },
  c: { key: "c", initial: "つ行", initialKind: "pinyin", examples: ["ci/cu=つ", "cv=つう", "cy=つん", "micci=三つ"], note: "拼音直觉声母 c=つ行（ci 与 cu 零冲突互为别名，双击 cc→っつ）" },
  v: { key: "v", initial: "っ(促音)", initialKind: "func", rime: "uu (うう)", rimeKind: "vowel", examples: ["bevdo=ベッド", "kivzu=キッズ", "cv=つう"], note: "双身份神键：音节首=外来语单键促音 っ(xtu)，声母后=长韵 uu" },
  b: { key: "b", initial: "ば行", initialKind: "std", rime: "in (いん)", rimeKind: "vowel", examples: ["xb=しん", "jb=じん", "by=ぶん"], note: "小鹤原位 b=in；音节首作ば行声母" },
  n: { key: "n", initial: "な行", initialKind: "std", rime: "you (ょう)", rimeKind: "pal", examples: ["kn=きょう", "rn=りょう", "qn=ちょう"], note: "声母 n=な行；声母后作超高频拗长音 you(ょう)" },
  m: { key: "m", initial: "ま行", initialKind: "std", rime: "yo (ょ)", rimeKind: "pal", examples: ["km=きょ", "rm=りょ", "maqqa=抹茶"], note: "声母 m=ま行；声母后作拗音 yo" },
};

export type JpDrillCategory =
  | "all"
  | "basic"
  | "pinyin"
  | "palatal"
  | "geminate"
  | "katakana"
  | "aux"
  | "classic";

export interface JpWordEntry {
  text: string;
  kana: string;
  sp: string;
  flags: number; // 1=复韵, 2=拼音声母, 4=拗音, 8=促音, 16=外来语长音, 32=同音形码消歧, 64=古典文语
  freq: number;
}

export const JP_CAT_FLAG: Record<Exclude<JpDrillCategory, "all">, number> = {
  basic: 1,
  pinyin: 2,
  palatal: 4,
  geminate: 8,
  katakana: 16,
  aux: 32,
  classic: 64,
};

export const JP_DRILL_CATEGORIES: { id: JpDrillCategory; label: string }[] = [
  { id: "all", label: "全部高频" },
  { id: "basic", label: "小鹤复韵" },
  { id: "pinyin", label: "拼音声母 x/q/c/j" },
  { id: "palatal", label: "拗音 n/q/x/r/m" },
  { id: "geminate", label: "促音特训" },
  { id: "katakana", label: "外来语与长音" },
  { id: "aux", label: "同音形码消歧 (;)" },
  { id: "classic", label: "古典文语" },
];

let jpWordsCache: JpWordEntry[] | null = null;
let jpWordsPromise: Promise<JpWordEntry[]> | null = null;

const KANA2_STD_ROMAJI: Record<string, string> = {
  きゃ: "kya", きゅ: "kyu", きょ: "kyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho", しぇ: "she",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho", ちぇ: "che",
  にゃ: "nya", にゅ: "nyu", にょ: "nyo",
  ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo",
  りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  じゃ: "ja", じゅ: "ju", じょ: "jo", じぇ: "je",
  びゃ: "bya", びゅ: "byu", びょ: "byo",
  ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
  てぃ: "thi", でぃ: "dhi",
  ふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo",
  つぁ: "tsa", つぇ: "tse", つぉ: "tso",
};

const KANA1_STD_ROMAJI: Record<string, string> = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", ゐ: "wyi", ゑ: "wye", を: "wo",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "di", づ: "du", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
  ー: "-",
};

/** 将平假名读音转为保守口径的标准赫本式罗马字（用于与 B2-P 精确对比键数） */
export function kanaToStdRomaji(kana: string): string {
  const chunks: string[] = [];
  let i = 0;
  while (i < kana.length) {
    const ch = kana[i]!;
    if (ch === "っ" || ch === "ん") {
      chunks.push(ch);
      i++;
      continue;
    }
    const pair = kana.slice(i, i + 2);
    if (pair.length === 2 && KANA2_STD_ROMAJI[pair]) {
      chunks.push(KANA2_STD_ROMAJI[pair]!);
      i += 2;
      continue;
    }
    chunks.push(KANA1_STD_ROMAJI[ch] ?? ch);
    i++;
  }
  let out = "";
  for (let idx = 0; idx < chunks.length; idx++) {
    const cur = chunks[idx]!;
    const next = chunks[idx + 1] ?? "";
    if (cur === "っ") {
      const first = next[0] ?? "";
      out += /[bcdfghjkmpqrstvwz]/.test(first) ? first : "xtu";
    } else if (cur === "ん") {
      const first = next[0] ?? "";
      out += /^[aiueoy]/.test(first) ? "nn" : "n";
    } else {
      out += cur;
    }
  }
  return out;
}

/** 流式解压加载 4,973 条真实 Mozc × JMdict × 古典文语词库（76 KB gzip，零硬编码） */
export async function loadJpWords(): Promise<JpWordEntry[]> {
  if (jpWordsCache) return jpWordsCache;
  if (jpWordsPromise) return jpWordsPromise;
  jpWordsPromise = (async () => {
    const res = await fetch(assetPath("/assets/jp-words.bin"));
    if (!res.ok) throw new Error(`日语词库加载失败 (${res.status})`);
    if (!res.body) throw new Error("浏览器不支持流式解压");
    const ds = new DecompressionStream("gzip");
    const text = await new Response(res.body.pipeThrough(ds)).text();
    const out: JpWordEntry[] = [];
    for (const line of text.split("\n")) {
      if (!line) continue;
      const p = line.split("\t");
      if (p.length < 5) continue;
      out.push({
        text: p[0]!,
        kana: p[1]!,
        sp: p[2]!,
        flags: Number(p[3]) || 0,
        freq: Number(p[4]) || 0,
      });
    }
    jpWordsCache = out;
    return out;
  })();
  return jpWordsPromise;
}
