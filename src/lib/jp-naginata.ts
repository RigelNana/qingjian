// 青简日语 · 薙刀式（默认 10.29 亿语料退火 B + 官方薙刀式 v16 双方案切换）前端真实同时打键引擎与 4,973 词反解器
// 逻辑 1:1 严格对齐 rime_jp_pkg/lua/qj_jp_naginata_processor.lua
import {
  SA_1B_KEY_META,
  SA_1B_PUNCT_DISPLAY,
  SA_1B_RULES,
  SA_1B_STATS,
  SA_1B_YOUON_DISPLAY,
} from "./jp-naginata-sa-data";

export { SA_1B_STATS };
export type NaginataVariant = "sa" | "v16";

export type NaginataGroup =
  | "single"
  | "shift"
  | "daku"
  | "handaku"
  | "small"
  | "youon"
  | "gairaigo"
  | "punct"
  | "ctrl";

export interface NaginataRule {
  pre: string[];
  keys: string[];
  kana?: string;
  romaji?: string;
  punct?: string;
  act?: "space" | "bs" | "enter" | "prev" | "next";
  group: NaginataGroup;
}

export interface NaginataKeyMeta {
  key: string;
  hand: "L" | "R";
  row: 0 | 1 | 2;
  single: string;
  singleKind: "kana" | "func" | "small";
  shift: string;
  shiftKind?: "kana" | "punct";
  daku?: { mod: "j" | "f"; kana: string };
  handaku?: { mod: "m" | "v"; kana: string };
  role?: string;
  note: string;
}

export const NAGINATA_ROWS: readonly (readonly string[])[] = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";"],
  ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
];

export const NAGINATA_MASK_SET = new Set<string>([
  "q", "w", "e", "r", "t", "y", "u", "i", "o", "p",
  "a", "s", "d", "f", "g", "h", "j", "k", "l", ";",
  "z", "x", "c", "v", "b", "n", "m", ",", ".", "/",
  " ",
]);

export const SHIFT_TO_BASE: Record<string, string> = {
  Q: "q", W: "w", E: "e", R: "r", T: "t", Y: "y", U: "u", I: "i", O: "o", P: "p",
  A: "a", S: "s", D: "d", F: "f", G: "g", H: "h", J: "j", K: "k", L: "l", ":": ";",
  Z: "z", X: "x", C: "c", V: "v", B: "b", N: "n", M: "m", "<": ",", ">": ".", "?": "/",
};

export const NAGINATA_RULES: NaginataRule[] = [
  // 控制与单打功能键
  { pre: [], keys: ["u"], act: "bs", group: "ctrl" },
  { pre: [], keys: [" "], act: "space", group: "ctrl" },
  { pre: [], keys: ["m", "v"], act: "enter", group: "ctrl" },
  { pre: [], keys: ["t"], act: "prev", group: "ctrl" },
  { pre: [], keys: ["y"], act: "next", group: "ctrl" },

  // 长音与句读点
  { pre: [], keys: [";"], kana: "ー", romaji: "-", group: "single" },
  { pre: [" "], keys: ["v"], punct: "、", group: "punct" },
  { pre: [" "], keys: ["m"], punct: "。", group: "punct" },

  // 清音 46 假名 + 促音（薙刀式 v16 快速版）
  { pre: [], keys: ["j"], kana: "あ", romaji: "a", group: "single" },
  { pre: [], keys: ["k"], kana: "い", romaji: "i", group: "single" },
  { pre: [], keys: ["l"], kana: "う", romaji: "u", group: "single" },
  { pre: [" "], keys: ["o"], kana: "え", romaji: "e", group: "shift" },
  { pre: [" "], keys: ["n"], kana: "お", romaji: "o", group: "shift" },
  { pre: [], keys: ["f"], kana: "か", romaji: "ka", group: "single" },
  { pre: [], keys: ["w"], kana: "き", romaji: "ki", group: "single" },
  { pre: [], keys: ["h"], kana: "く", romaji: "ku", group: "single" },
  { pre: [], keys: ["s"], kana: "け", romaji: "ke", group: "single" },
  { pre: [], keys: ["v"], kana: "こ", romaji: "ko", group: "single" },
  { pre: [" "], keys: ["u"], kana: "さ", romaji: "sa", group: "shift" },
  { pre: [], keys: ["r"], kana: "し", romaji: "si", group: "single" },
  { pre: [], keys: ["o"], kana: "す", romaji: "su", group: "single" },
  { pre: [" "], keys: ["a"], kana: "せ", romaji: "se", group: "shift" },
  { pre: [], keys: ["b"], kana: "そ", romaji: "so", group: "single" },
  { pre: [], keys: ["n"], kana: "た", romaji: "ta", group: "single" },
  { pre: [" "], keys: ["g"], kana: "ち", romaji: "ti", group: "shift" },
  { pre: [" "], keys: ["l"], kana: "つ", romaji: "tu", group: "shift" },
  { pre: [], keys: ["e"], kana: "て", romaji: "te", group: "single" },
  { pre: [], keys: ["d"], kana: "と", romaji: "to", group: "single" },
  { pre: [], keys: ["m"], kana: "な", romaji: "na", group: "single" },
  { pre: [" "], keys: ["d"], kana: "に", romaji: "ni", group: "shift" },
  { pre: [" "], keys: ["w"], kana: "ぬ", romaji: "nu", group: "shift" },
  { pre: [" "], keys: [","], kana: "ね", romaji: "ne", group: "shift" }, // v16
  { pre: [" "], keys: ["j"], kana: "の", romaji: "no", group: "shift" },
  { pre: [], keys: ["c"], kana: "は", romaji: "ha", group: "single" },
  { pre: [], keys: ["x"], kana: "ひ", romaji: "hi", group: "single" },
  { pre: [" "], keys: ["x"], kana: "ひ", romaji: "hi", group: "shift" },
  { pre: [" "], keys: [";"], kana: "ふ", romaji: "hu", group: "shift" },
  { pre: [], keys: ["p"], kana: "へ", romaji: "he", group: "single" },
  { pre: [], keys: ["z"], kana: "ほ", romaji: "ho", group: "single" },
  { pre: [" "], keys: ["z"], kana: "ほ", romaji: "ho", group: "shift" },
  { pre: [" "], keys: ["f"], kana: "ま", romaji: "ma", group: "shift" },
  { pre: [" "], keys: ["s"], kana: "み", romaji: "mi", group: "shift" }, // v16
  { pre: [" "], keys: ["b"], kana: "む", romaji: "mu", group: "shift" }, // v16
  { pre: [" "], keys: ["r"], kana: "め", romaji: "me", group: "shift" }, // v16
  { pre: [" "], keys: ["k"], kana: "も", romaji: "mo", group: "shift" },
  { pre: [" "], keys: ["h"], kana: "や", romaji: "ya", group: "shift" },
  { pre: [" "], keys: ["p"], kana: "ゆ", romaji: "yu", group: "shift" },
  { pre: [" "], keys: ["i"], kana: "よ", romaji: "yo", group: "shift" },
  { pre: [], keys: ["."], kana: "ら", romaji: "ra", group: "single" },
  { pre: [" "], keys: ["e"], kana: "り", romaji: "ri", group: "shift" },
  { pre: [], keys: ["i"], kana: "る", romaji: "ru", group: "single" },
  { pre: [], keys: ["/"], kana: "れ", romaji: "re", group: "single" },
  { pre: [" "], keys: ["/"], kana: "れ", romaji: "re", group: "shift" },
  { pre: [], keys: ["a"], kana: "ろ", romaji: "ro", group: "single" },
  { pre: [" "], keys: ["."], kana: "わ", romaji: "wa", group: "shift" },
  { pre: [" "], keys: ["c"], kana: "を", romaji: "wo", group: "shift" },
  { pre: [], keys: [","], kana: "ん", romaji: "nn", group: "single" },
  { pre: [], keys: ["g"], kana: "っ", romaji: "xtu", group: "single" },

  // 濁音（异手食指 J / F）
  { pre: [], keys: ["j", "f"], kana: "が", romaji: "ga", group: "daku" },
  { pre: [], keys: ["j", "w"], kana: "ぎ", romaji: "gi", group: "daku" },
  { pre: [], keys: ["f", "h"], kana: "ぐ", romaji: "gu", group: "daku" },
  { pre: [], keys: ["j", "s"], kana: "げ", romaji: "ge", group: "daku" },
  { pre: [], keys: ["j", "v"], kana: "ご", romaji: "go", group: "daku" },
  { pre: [], keys: ["f", "u"], kana: "ざ", romaji: "za", group: "daku" },
  { pre: [], keys: ["j", "r"], kana: "じ", romaji: "zi", group: "daku" },
  { pre: [], keys: ["f", "o"], kana: "ず", romaji: "zu", group: "daku" },
  { pre: [], keys: ["j", "a"], kana: "ぜ", romaji: "ze", group: "daku" },
  { pre: [], keys: ["j", "b"], kana: "ぞ", romaji: "zo", group: "daku" },
  { pre: [], keys: ["f", "n"], kana: "だ", romaji: "da", group: "daku" },
  { pre: [], keys: ["j", "g"], kana: "ぢ", romaji: "di", group: "daku" },
  { pre: [], keys: ["f", "l"], kana: "づ", romaji: "du", group: "daku" },
  { pre: [], keys: ["j", "e"], kana: "で", romaji: "de", group: "daku" },
  { pre: [], keys: ["j", "d"], kana: "ど", romaji: "do", group: "daku" },
  { pre: [], keys: ["j", "c"], kana: "ば", romaji: "ba", group: "daku" },
  { pre: [], keys: ["j", "x"], kana: "び", romaji: "bi", group: "daku" },
  { pre: [], keys: ["f", ";"], kana: "ぶ", romaji: "bu", group: "daku" },
  { pre: [], keys: ["f", "p"], kana: "べ", romaji: "be", group: "daku" },
  { pre: [], keys: ["j", "z"], kana: "ぼ", romaji: "bo", group: "daku" },
  { pre: [], keys: ["f", "l", ";"], kana: "ゔ", romaji: "vu", group: "daku" },

  // 半濁音（异手下排食指 M / V）
  { pre: [], keys: ["m", "c"], kana: "ぱ", romaji: "pa", group: "handaku" },
  { pre: [], keys: ["m", "x"], kana: "ぴ", romaji: "pi", group: "handaku" },
  { pre: [], keys: ["v", ";"], kana: "ぷ", romaji: "pu", group: "handaku" },
  { pre: [], keys: ["v", "p"], kana: "ぺ", romaji: "pe", group: "handaku" },
  { pre: [], keys: ["m", "z"], kana: "ぽ", romaji: "po", group: "handaku" },

  // 小書き（Q + 对应键）+ 古典假名零冲突扩展（Q+W=ゐ, Q+E=ゑ）
  { pre: [], keys: ["q", "h"], kana: "ゃ", romaji: "xya", group: "small" },
  { pre: [], keys: ["q", "p"], kana: "ゅ", romaji: "xyu", group: "small" },
  { pre: [], keys: ["q", "i"], kana: "ょ", romaji: "xyo", group: "small" },
  { pre: [], keys: ["q", "j"], kana: "ぁ", romaji: "xa", group: "small" },
  { pre: [], keys: ["q", "k"], kana: "ぃ", romaji: "xi", group: "small" },
  { pre: [], keys: ["q", "l"], kana: "ぅ", romaji: "xu", group: "small" },
  { pre: [], keys: ["q", "o"], kana: "ぇ", romaji: "xe", group: "small" },
  { pre: [], keys: ["q", "n"], kana: "ぉ", romaji: "xo", group: "small" },
  { pre: [], keys: ["q", "."], kana: "ゎ", romaji: "xwa", group: "small" },
  { pre: [], keys: ["q", "f"], kana: "ヵ", romaji: "xka", group: "small" },
  { pre: [], keys: ["q", "s"], kana: "ヶ", romaji: "xke", group: "small" },
  { pre: [], keys: ["q", "w"], kana: "ゐ", romaji: "wyi", group: "small" },
  { pre: [], keys: ["q", "e"], kana: "ゑ", romaji: "wye", group: "small" },

  // 拗音（2 键清拗 / 3 键浊拗与半浊拗）
  { pre: [], keys: ["r", "h"], kana: "しゃ", romaji: "sya", group: "youon" },
  { pre: [], keys: ["r", "p"], kana: "しゅ", romaji: "syu", group: "youon" },
  { pre: [], keys: ["r", "i"], kana: "しょ", romaji: "syo", group: "youon" },
  { pre: [], keys: ["j", "r", "h"], kana: "じゃ", romaji: "zya", group: "youon" },
  { pre: [], keys: ["j", "r", "p"], kana: "じゅ", romaji: "zyu", group: "youon" },
  { pre: [], keys: ["j", "r", "i"], kana: "じょ", romaji: "zyo", group: "youon" },
  { pre: [], keys: ["w", "h"], kana: "きゃ", romaji: "kya", group: "youon" },
  { pre: [], keys: ["w", "p"], kana: "きゅ", romaji: "kyu", group: "youon" },
  { pre: [], keys: ["w", "i"], kana: "きょ", romaji: "kyo", group: "youon" },
  { pre: [], keys: ["j", "w", "h"], kana: "ぎゃ", romaji: "gya", group: "youon" },
  { pre: [], keys: ["j", "w", "p"], kana: "ぎゅ", romaji: "gyu", group: "youon" },
  { pre: [], keys: ["j", "w", "i"], kana: "ぎょ", romaji: "gyo", group: "youon" },
  { pre: [], keys: ["g", "h"], kana: "ちゃ", romaji: "tya", group: "youon" },
  { pre: [], keys: ["g", "p"], kana: "ちゅ", romaji: "tyu", group: "youon" },
  { pre: [], keys: ["g", "i"], kana: "ちょ", romaji: "tyo", group: "youon" },
  { pre: [], keys: ["j", "g", "h"], kana: "ぢゃ", romaji: "dya", group: "youon" },
  { pre: [], keys: ["j", "g", "p"], kana: "ぢゅ", romaji: "dyu", group: "youon" },
  { pre: [], keys: ["j", "g", "i"], kana: "ぢょ", romaji: "dyo", group: "youon" },
  { pre: [], keys: ["d", "h"], kana: "にゃ", romaji: "nya", group: "youon" },
  { pre: [], keys: ["d", "p"], kana: "にゅ", romaji: "nyu", group: "youon" },
  { pre: [], keys: ["d", "i"], kana: "にょ", romaji: "nyo", group: "youon" },
  { pre: [], keys: ["x", "h"], kana: "ひゃ", romaji: "hya", group: "youon" },
  { pre: [], keys: ["x", "p"], kana: "ひゅ", romaji: "hyu", group: "youon" },
  { pre: [], keys: ["x", "i"], kana: "ひょ", romaji: "hyo", group: "youon" },
  { pre: [], keys: ["j", "x", "h"], kana: "びゃ", romaji: "bya", group: "youon" },
  { pre: [], keys: ["j", "x", "p"], kana: "びゅ", romaji: "byu", group: "youon" },
  { pre: [], keys: ["j", "x", "i"], kana: "びょ", romaji: "byo", group: "youon" },
  { pre: [], keys: ["m", "x", "h"], kana: "ぴゃ", romaji: "pya", group: "youon" },
  { pre: [], keys: ["m", "x", "p"], kana: "ぴゅ", romaji: "pyu", group: "youon" },
  { pre: [], keys: ["m", "x", "i"], kana: "ぴょ", romaji: "pyo", group: "youon" },
  { pre: [], keys: ["s", "h"], kana: "みゃ", romaji: "mya", group: "youon" }, // v16
  { pre: [], keys: ["s", "p"], kana: "みゅ", romaji: "myu", group: "youon" }, // v16
  { pre: [], keys: ["s", "i"], kana: "みょ", romaji: "myo", group: "youon" }, // v16
  { pre: [], keys: ["e", "h"], kana: "りゃ", romaji: "rya", group: "youon" },
  { pre: [], keys: ["e", "p"], kana: "りゅ", romaji: "ryu", group: "youon" },
  { pre: [], keys: ["e", "i"], kana: "りょ", romaji: "ryo", group: "youon" },

  // 外来音 3 键和弦
  { pre: [], keys: ["m", "e", "k"], kana: "てぃ", romaji: "thi", group: "gairaigo" },
  { pre: [], keys: ["m", "e", "p"], kana: "てゅ", romaji: "thu", group: "gairaigo" },
  { pre: [], keys: ["j", "e", "k"], kana: "でぃ", romaji: "dhi", group: "gairaigo" },
  { pre: [], keys: ["j", "e", "p"], kana: "でゅ", romaji: "dhu", group: "gairaigo" },
  { pre: [], keys: ["m", "d", "l"], kana: "とぅ", romaji: "twu", group: "gairaigo" },
  { pre: [], keys: ["j", "d", "l"], kana: "どぅ", romaji: "dwu", group: "gairaigo" },
  { pre: [], keys: ["m", "r", "o"], kana: "しぇ", romaji: "sye", group: "gairaigo" },
  { pre: [], keys: ["m", "g", "o"], kana: "ちぇ", romaji: "tye", group: "gairaigo" },
  { pre: [], keys: ["j", "r", "o"], kana: "じぇ", romaji: "zye", group: "gairaigo" },
  { pre: [], keys: ["j", "g", "o"], kana: "ぢぇ", romaji: "dye", group: "gairaigo" },
  { pre: [], keys: ["v", ";", "j"], kana: "ふぁ", romaji: "fa", group: "gairaigo" },
  { pre: [], keys: ["v", ";", "k"], kana: "ふぃ", romaji: "fi", group: "gairaigo" },
  { pre: [], keys: ["v", ";", "o"], kana: "ふぇ", romaji: "fe", group: "gairaigo" },
  { pre: [], keys: ["v", ";", "n"], kana: "ふぉ", romaji: "fo", group: "gairaigo" },
  { pre: [], keys: ["v", ";", "p"], kana: "ふゅ", romaji: "fyu", group: "gairaigo" },
  { pre: [], keys: ["v", "k", "o"], kana: "いぇ", romaji: "ye", group: "gairaigo" },
  { pre: [], keys: ["v", "l", "k"], kana: "うぃ", romaji: "wi", group: "gairaigo" },
  { pre: [], keys: ["v", "l", "o"], kana: "うぇ", romaji: "we", group: "gairaigo" },
  { pre: [], keys: ["v", "l", "n"], kana: "うぉ", romaji: "who", group: "gairaigo" },
  { pre: [], keys: ["f", "l", "j"], kana: "ゔぁ", romaji: "va", group: "gairaigo" },
  { pre: [], keys: ["f", "l", "k"], kana: "ゔぃ", romaji: "vi", group: "gairaigo" },
  { pre: [], keys: ["f", "l", "o"], kana: "ゔぇ", romaji: "ve", group: "gairaigo" },
  { pre: [], keys: ["f", "l", "n"], kana: "ゔぉ", romaji: "vo", group: "gairaigo" },
  { pre: [], keys: ["f", "l", "p"], kana: "ゔゅ", romaji: "vyu", group: "gairaigo" },
  { pre: [], keys: ["v", "h", "j"], kana: "くぁ", romaji: "qa", group: "gairaigo" },
  { pre: [], keys: ["v", "h", "k"], kana: "くぃ", romaji: "qi", group: "gairaigo" },
  { pre: [], keys: ["v", "h", "o"], kana: "くぇ", romaji: "qe", group: "gairaigo" },
  { pre: [], keys: ["v", "h", "n"], kana: "くぉ", romaji: "qo", group: "gairaigo" },
  { pre: [], keys: ["v", "h", "."], kana: "くゎ", romaji: "kuxwa", group: "gairaigo" },
  { pre: [], keys: ["f", "h", "j"], kana: "ぐぁ", romaji: "gwa", group: "gairaigo" },
  { pre: [], keys: ["f", "h", "k"], kana: "ぐぃ", romaji: "gwi", group: "gairaigo" },
  { pre: [], keys: ["f", "h", "o"], kana: "ぐぇ", romaji: "gwe", group: "gairaigo" },
  { pre: [], keys: ["f", "h", "n"], kana: "ぐぉ", romaji: "gwo", group: "gairaigo" },
  { pre: [], keys: ["f", "h", "."], kana: "ぐゎ", romaji: "guxwa", group: "gairaigo" },
  { pre: [], keys: ["v", "l", "j"], kana: "つぁ", romaji: "tsa", group: "gairaigo" },

  // 文学标点扩展和弦（J+K + 左手，严格对齐官方 v16；保留 j+e+k = でぃ 零冲突）
  { pre: ["j", "k"], keys: ["d"], punct: "？", group: "punct" },
  { pre: ["j", "k"], keys: ["c"], punct: "！", group: "punct" },
  { pre: ["j", "k"], keys: ["t"], punct: "・", group: "punct" },
  { pre: ["j", "k"], keys: ["a"], punct: "……", group: "punct" },
  { pre: ["j", "k"], keys: ["z"], punct: "――", group: "punct" },
  { pre: ["j", "k"], keys: ["w"], punct: "／", group: "punct" },
  { pre: ["j", "k"], keys: ["f"], punct: "「", group: "punct" },
  { pre: ["j", "k"], keys: ["v"], punct: "」", group: "punct" },
  { pre: ["j", "k"], keys: ["s"], punct: "『", group: "punct" },
  { pre: ["j", "k"], keys: ["x"], punct: "』", group: "punct" },
  { pre: ["j", "k"], keys: ["g"], punct: "（", group: "punct" },
  { pre: ["j", "k"], keys: ["b"], punct: "）", group: "punct" },
];

export const NAGINATA_KEY_META: Record<string, NaginataKeyMeta> = {
  q: { key: "q", hand: "L", row: 0, single: "小書", singleKind: "small", shift: "", role: "小書き", note: "小書き同时打键前缀：配母音/ゃゅょ/わ出 ぁぃぅぇぉゃゅょゎヵヶ，配 w/e 出古典 ゐ/ゑ" },
  w: { key: "w", hand: "L", row: 0, single: "き", singleKind: "kana", shift: "ぬ", shiftKind: "kana", daku: { mod: "j", kana: "ぎ" }, note: "き行中枢：j+w=ぎ，配 h/p/i 出 きゃ/きゅ/きょ（加 j 出 ぎゃ/ぎゅ/ぎょ）" },
  e: { key: "e", hand: "L", row: 0, single: "て", singleKind: "kana", shift: "り", shiftKind: "kana", daku: { mod: "j", kana: "で" }, note: "超高频助词 て 单打；Space+e=り；配 h/p/i 出 りゃ/りゅ/りょ；m/j+e+k=てぃ/でぃ" },
  r: { key: "r", hand: "L", row: 0, single: "し", singleKind: "kana", shift: "め", shiftKind: "kana", daku: { mod: "j", kana: "じ" }, note: "し行中枢（v16 将 め 移入 Space+r 减轻左无名指负荷）：配 h/p/i 出 しゃ/しゅ/しょ" },
  t: { key: "t", hand: "L", row: 0, single: "←", singleKind: "func", shift: "", role: "上候选", note: "在 Rime 候选栏中将高亮上移一项（不离主区选词）" },
  y: { key: "y", hand: "R", row: 0, single: "→", singleKind: "func", shift: "", role: "下候选", note: "在 Rime 候选栏中将高亮下移一项（不离主区选词）" },
  u: { key: "u", hand: "R", row: 0, single: "BS", singleKind: "func", shift: "さ", shiftKind: "kana", daku: { mod: "f", kana: "ざ" }, role: "退格", note: "右食指单打即原子退格（撤销一整个假名），Space+u=さ，f+u=ざ" },
  i: { key: "i", hand: "R", row: 0, single: "る", singleKind: "kana", shift: "よ", shiftKind: "kana", role: "拗ょ", note: "高频动词尾 る 单打，Space+i=よ；兼作全部拗音右端 ょ 键（如 w+i=きょ、r+i=しょ）" },
  o: { key: "o", hand: "R", row: 0, single: "す", singleKind: "kana", shift: "え", shiftKind: "kana", daku: { mod: "f", kana: "ず" }, note: "す 单打，Space+o=え，f+o=ず；兼作外来音 ぇ 尾键（m+r+o=しぇ、v+l+o=うぇ）" },
  p: { key: "p", hand: "R", row: 0, single: "へ", singleKind: "kana", shift: "ゆ", shiftKind: "kana", daku: { mod: "f", kana: "べ" }, handaku: { mod: "v", kana: "ぺ" }, role: "拗ゅ", note: "へ 单打，Space+p=ゆ，f+p=べ，v+p=ぺ；兼作全部拗音右端 ゅ 键（w+p=きゅ）" },

  a: { key: "a", hand: "L", row: 1, single: "ろ", singleKind: "kana", shift: "せ", shiftKind: "kana", daku: { mod: "j", kana: "ぜ" }, note: "ろ 单打，Space+a=せ，j+a=ぜ" },
  s: { key: "s", hand: "L", row: 1, single: "け", singleKind: "kana", shift: "み", shiftKind: "kana", daku: { mod: "j", kana: "げ" }, note: "v16 重要改进：み 移至 Space+s，彻底消灭 v15「そく」误化「みゃ」问题（s+h/p/i=みゃ/みゅ/みょ）" },
  d: { key: "d", hand: "L", row: 1, single: "と", singleKind: "kana", shift: "に", shiftKind: "kana", daku: { mod: "j", kana: "ど" }, note: "超高频助词 と/に 同居左中指，j+d=ど，d+h/p/i=にゃ/にゅ/にょ" },
  f: { key: "f", hand: "L", row: 1, single: "か", singleKind: "kana", shift: "ま", shiftKind: "kana", daku: { mod: "j", kana: "が" }, role: "右濁音", note: "左手食指核心：单打 か、Space+f=ま、j+f=が，并作为「全部右手假名」的异手浊音触发键" },
  g: { key: "g", hand: "L", row: 1, single: "っ", singleKind: "kana", shift: "ち", shiftKind: "kana", daku: { mod: "j", kana: "ぢ" }, note: "高频促音 っ 直接 1 键单打！Space+g=ち，j+g=ぢ，g+h/p/i=ちゃ/ちゅ/ちょ" },
  h: { key: "h", hand: "R", row: 1, single: "く", singleKind: "kana", shift: "や", shiftKind: "kana", daku: { mod: "f", kana: "ぐ" }, role: "拗ゃ", note: "く 单打，Space+h=や，f+h=ぐ；兼作全部拗音右端 ゃ 键（w+h=きゃ、r+h=しゃ）" },
  j: { key: "j", hand: "R", row: 1, single: "あ", singleKind: "kana", shift: "の", shiftKind: "kana", role: "左濁音", note: "右手食指核心：单打 あ、Space+j=の，并作为「全部左手假名」的异手浊音触发键；j+k+左手出文学标点" },
  k: { key: "k", hand: "R", row: 1, single: "い", singleKind: "kana", shift: "も", shiftKind: "kana", note: "高频元音 い 与助词 も 同居右中指；与 j 组成 j+k 文学标点前缀（滚键 j→k 仍精准出 あい）" },
  l: { key: "l", hand: "R", row: 1, single: "う", singleKind: "kana", shift: "つ", shiftKind: "kana", daku: { mod: "f", kana: "づ" }, note: "超高频长音尾 う 单打，Space+l=つ，f+l=づ，f+l+;=ゔ（v16）" },
  ";": { key: ";", hand: "R", row: 1, single: "ー", singleKind: "kana", shift: "ふ", shiftKind: "kana", daku: { mod: "f", kana: "ぶ" }, handaku: { mod: "v", kana: "ぷ" }, note: "片假名长音 ー 单打，Space+;=ふ，f+;=ぶ，v+;=ぷ，v+;+j/k/o/n/p=ふぁ..ふゅ" },

  z: { key: "z", hand: "L", row: 2, single: "ほ", singleKind: "kana", shift: "ほ", shiftKind: "kana", daku: { mod: "j", kana: "ぼ" }, handaku: { mod: "m", kana: "ぽ" }, note: "ほ 单打（按住 Space 连续输入时亦容错出 ほ），j+z=ぼ，m+z=ぽ" },
  x: { key: "x", hand: "L", row: 2, single: "ひ", singleKind: "kana", shift: "ひ", shiftKind: "kana", daku: { mod: "j", kana: "び" }, handaku: { mod: "m", kana: "ぴ" }, note: "ひ 单打，j+x=び，m+x=ぴ，配 h/p/i 出 ひゃ/びゃ/ぴゃ 系列" },
  c: { key: "c", hand: "L", row: 2, single: "は", singleKind: "kana", shift: "を", shiftKind: "kana", daku: { mod: "j", kana: "ば" }, handaku: { mod: "m", kana: "ぱ" }, note: "两大宾/主题助词 は 与 を 同键（单打 は，Space+c=を），j+c=ば，m+c=ぱ" },
  v: { key: "v", hand: "L", row: 2, single: "こ", singleKind: "kana", shift: "、", shiftKind: "punct", daku: { mod: "j", kana: "ご" }, role: "右半濁", note: "こ 单打，Space+v=、，j+v=ご；兼作右手半浊音键（v+;=ぷ、v+p=ぺ）及 m+v 确认" },
  b: { key: "b", hand: "L", row: 2, single: "そ", singleKind: "kana", shift: "む", shiftKind: "kana", daku: { mod: "j", kana: "ぞ" }, note: "v16 优化：む 迁至 Space+b，使 そ(b)→く(h) 高速滚键完全无冲突" },
  n: { key: "n", hand: "R", row: 2, single: "た", singleKind: "kana", shift: "お", shiftKind: "kana", daku: { mod: "f", kana: "だ" }, note: "高频过去时 た 单打，Space+n=お，f+n=だ" },
  m: { key: "m", hand: "R", row: 2, single: "な", singleKind: "kana", shift: "。", shiftKind: "punct", role: "左半濁", note: "な 单打，Space+m=。，m+v=确认；兼作左手半浊音键（m+c/x/z=ぱ/ぴ/ぽ）" },
  ",": { key: ",", hand: "R", row: 2, single: "ん", singleKind: "kana", shift: "ね", shiftKind: "kana", note: "拨音 ん 直接 1 键单打！v16 将 ね 移入 Space+, 进一步解放左无名指" },
  ".": { key: ".", hand: "R", row: 2, single: "ら", singleKind: "kana", shift: "わ", shiftKind: "kana", note: "ら 单打，Space+.=わ，q+.=ゎ" },
  "/": { key: "/", hand: "R", row: 2, single: "れ", singleKind: "kana", shift: "れ", shiftKind: "kana", note: "れ 单打（Space 连续シフト中亦容错出 れ）" },
};

// ===== 预构建双套 O(1) 精确索引（与 Rime Lua 瞬发并击 v3 内核 1:1 同构） =====
const sigOf = (keys: readonly string[]) => [...new Set(keys)].sort().join("\0");
const sig2Of = (a: string, b: string) => (a < b ? `${a}\0${b}` : `${b}\0${a}`);
const sig3Of = (a: string, b: string, c: string) => [a, b, c].sort().join("\0");

interface CompiledNaginataTable {
  rules: NaginataRule[];
  singleMap: Map<string, NaginataRule>;
  shiftMap: Map<string, NaginataRule>;
  chord2Map: Map<string, NaginataRule>;
  chord3Map: Map<string, NaginataRule>;
  pair3Prefix: Set<string>;
  jkMap: Map<string, NaginataRule>;
  kanaToRule: Map<string, NaginataRule>;
}

function compileNaginataTable(rules: NaginataRule[]): CompiledNaginataTable {
  const singleMap = new Map<string, NaginataRule>();
  const shiftMap = new Map<string, NaginataRule>();
  const chord2Map = new Map<string, NaginataRule>();
  const chord3Map = new Map<string, NaginataRule>();
  const pair3Prefix = new Set<string>();
  const jkMap = new Map<string, NaginataRule>();
  const kanaToRule = new Map<string, NaginataRule>();

  for (const rule of rules) {
    const pl = rule.pre.length;
    const kl = rule.keys.length;
    if (pl === 0) {
      if (kl === 1) {
        singleMap.set(rule.keys[0]!, rule);
      } else if (kl === 2) {
        chord2Map.set(sigOf(rule.keys), rule);
      } else if (kl === 3) {
        chord3Map.set(sigOf(rule.keys), rule);
        const [a, b, c] = rule.keys;
        pair3Prefix.add(sig2Of(a!, b!));
        pair3Prefix.add(sig2Of(a!, c!));
        pair3Prefix.add(sig2Of(b!, c!));
      }
    } else if (pl === 1 && rule.pre[0] === " " && kl === 1) {
      shiftMap.set(rule.keys[0]!, rule);
    } else if (
      pl === 2 &&
      ((rule.pre[0] === "j" && rule.pre[1] === "k") || (rule.pre[0] === "k" && rule.pre[1] === "j")) &&
      kl === 1
    ) {
      jkMap.set(rule.keys[0]!, rule);
    }
    if (rule.kana && !kanaToRule.has(rule.kana)) {
      kanaToRule.set(rule.kana, rule);
    }
  }
  return { rules, singleMap, shiftMap, chord2Map, chord3Map, pair3Prefix, jkMap, kanaToRule };
}

const TABLES: Record<NaginataVariant, CompiledNaginataTable> = {
  sa: compileNaginataTable(SA_1B_RULES),
  v16: compileNaginataTable(NAGINATA_RULES),
};

export const V16_YOUON_DISPLAY: Record<string, string> = {
  w: "きゃ/ゅ/ょ", e: "りゃ/ゅ/ょ", r: "しゃ/ゅ/ょ", s: "みゃ/ゅ/ょ",
  d: "にゃ/ゅ/ょ", g: "ちゃ/ゅ/ょ", x: "ひゃ/ゅ/ょ",
  h: "拗ゃ", p: "拗ゅ", i: "拗ょ", q: "小書",
};

export const V16_PUNCT_DISPLAY: Record<string, string> = {
  w: "／", e: "でぃ*", t: "・", a: "……", s: "『", d: "？", f: "「", g: "（",
  z: "――", x: "』", c: "！", v: "」", b: "）", j: "J+K", k: "J+K",
};

export function getNaginataVariantInfo(variant: NaginataVariant) {
  if (variant === "sa") {
    return {
      variant,
      name: "青简退火 B（10.29 亿语料）",
      shortName: "青简退火 B",
      rules: SA_1B_RULES,
      keyMeta: SA_1B_KEY_META,
      youonDisplay: SA_1B_YOUON_DISPLAY,
      punctDisplay: SA_1B_PUNCT_DISPLAY,
      youonModLabel: "U(ゃ) / P(ゅ) / O(ょ)",
      commaKey: "Space+s",
      periodKey: "Space+v",
    };
  }
  return {
    variant,
    name: "官方薙刀式 v16 快速版",
    shortName: "官方 v16",
    rules: NAGINATA_RULES,
    keyMeta: NAGINATA_KEY_META,
    youonDisplay: V16_YOUON_DISPLAY,
    punctDisplay: V16_PUNCT_DISPLAY,
    youonModLabel: "H(ゃ) / P(ゅ) / I(ょ)",
    commaKey: "Space+v",
    periodKey: "Space+m",
  };
}

export function formatChordKeys(keys: readonly string[]): string {
  return keys.map((k) => (k === " " ? "Space" : k)).join("+");
}

export interface NaginataSnapshot {
  kana: string;
  romaji: string;
  aux: string | null;
  pressed: string[];
  pending: string[][];
  lastEvent: string;
  strokes: number;
  spaceTapped: boolean;
}

const CHORD_MS = 72;
const CHORD3_MS = 125;
const REV_SPACE_MS = 65;
const JK_PUNCT_MS = 650;
const SPACE_TAP_MAX = 380;
const CONT_MOD_SET = new Set(["j", "f", "m", "v", "q"]);

interface SpecChord {
  keys: string[];
  firstMs: number;
  beforeLen: number;
  emittedCount: number;
  kind: "single" | "pair2" | "pair_split" | "jk_pair" | "deferred_u" | "q_wait";
  tail?: { key: string; ms: number; beforeLen: number; emittedCount: number };
}

const nowMs = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

/** 零延迟「瞬发并击 v3」状态机（与 Rime Lua 内核 1:1 同步：单键 0ms 瞬出 + 双向 Space/Shift + 滚键防误触） */
export class NaginataSession {
  private variant: NaginataVariant;
  private pressed = new Map<string, number>();
  private chord: SpecChord | null = null;
  private activeMod: string | null = null;
  private spaceDownMs: number | null = null;
  private spaceUsed = false;
  private kanaTokens: { kana: string; romaji: string }[] = [];
  private auxBuf: string | null = null;
  private lastEvent = "";
  private strokes = 0;
  private spaceTapped = false;

  constructor(variant: NaginataVariant = "sa") {
    this.variant = variant;
  }

  setVariant(v: NaginataVariant) {
    if (this.variant !== v) {
      this.variant = v;
      this.reset();
    }
  }

  private tbl(): CompiledNaginataTable {
    return TABLES[this.variant];
  }

  reset() {
    this.pressed.clear();
    this.chord = null;
    this.activeMod = null;
    this.spaceDownMs = null;
    this.spaceUsed = false;
    this.kanaTokens = [];
    this.auxBuf = null;
    this.lastEvent = "";
    this.strokes = 0;
    this.spaceTapped = false;
  }

  clearChordsOnly() {
    this.pressed.clear();
    this.chord = null;
    this.activeMod = null;
    this.spaceDownMs = null;
    this.spaceUsed = false;
  }

  getSnapshot(): NaginataSnapshot {
    return {
      kana: this.kanaTokens.map((t) => t.kana).join(""),
      romaji: this.kanaTokens.map((t) => t.romaji).join(""),
      aux: this.auxBuf,
      pressed: [...this.pressed.keys()],
      pending: this.chord ? [this.chord.keys.slice()] : [],
      lastEvent: this.lastEvent,
      strokes: this.strokes,
      spaceTapped: this.spaceTapped,
    };
  }

  private execRule(r: NaginataRule): number {
    if (r.kana) {
      this.kanaTokens.push({ kana: r.kana, romaji: r.romaji ?? r.kana });
      this.strokes++;
      this.lastEvent = `[${formatChordKeys([...r.pre, ...r.keys])}] → ${r.kana}`;
      return 1;
    }
    if (r.punct) {
      this.kanaTokens.push({ kana: r.punct, romaji: r.punct });
      this.strokes++;
      this.lastEvent = `[${formatChordKeys([...r.pre, ...r.keys])}] → ${r.punct}`;
      return 1;
    }
    if (r.act === "bs") {
      if (this.auxBuf !== null) {
        if (this.auxBuf.length > 0) this.auxBuf = this.auxBuf.slice(0, -1);
        else this.auxBuf = null;
      } else {
        this.kanaTokens.pop();
      }
      this.lastEvent = "[u] → 原子退格";
    } else if (r.act === "space") {
      this.spaceTapped = true;
      this.lastEvent = "[Space] → 单独轻按（确认 / 提示）";
    } else if (r.act === "enter") {
      this.lastEvent = "[m+v] → Enter 确认";
    } else if (r.act === "prev") {
      this.lastEvent = "[t] → 候选上移";
    } else if (r.act === "next") {
      this.lastEvent = "[y] → 候选下移";
    }
    return 0;
  }

  private undoSpec(beforeLen: number, emittedCount: number): boolean {
    if (emittedCount === 0) return true;
    if (this.kanaTokens.length === beforeLen + emittedCount) {
      this.kanaTokens.length = beforeLen;
      this.strokes = Math.max(0, this.strokes - emittedCount);
      return true;
    }
    return false;
  }

  private flushDeferredU() {
    if (this.chord && this.chord.kind === "deferred_u") {
      this.chord = null;
      this.execRule({ pre: [], keys: ["u"], act: "bs", group: "ctrl" });
    }
  }

  private tryReverseShift(t: number): boolean {
    const ch = this.chord;
    if (!ch || (ch.kind !== "single" && ch.kind !== "deferred_u")) return false;
    const k1 = ch.keys[0]!;
    if (!this.pressed.has(k1) || t - ch.firstMs > REV_SPACE_MS) return false;
    const hit = this.tbl().shiftMap.get(k1);
    if (!hit) return false;
    if (!this.undoSpec(ch.beforeLen, ch.emittedCount)) return false;
    this.execRule(hit);
    this.chord = null;
    return true;
  }

  flushPending() {
    this.flushDeferredU();
    this.chord = null;
  }

  /** 反序 Key+Shift 双向容错（Shift 按下时检测 65ms 内刚落下的单键） */
  handleShiftDown(): NaginataSnapshot {
    this.spaceTapped = false;
    this.tryReverseShift(nowMs());
    return this.getSnapshot();
  }

  /** 进入 `'` 青简形码消歧区，或在区内透传 QWERTY 字母 */
  handleAuxTrigger(): NaginataSnapshot {
    this.spaceTapped = false;
    this.flushPending();
    this.clearChordsOnly();
    if (this.auxBuf === null) {
      this.auxBuf = "";
      this.lastEvent = "['] → 进入青简形码消歧区 (;)";
    }
    return this.getSnapshot();
  }

  handleAuxChar(ch: string): NaginataSnapshot {
    this.spaceTapped = false;
    if (this.auxBuf !== null) {
      this.auxBuf += ch;
      this.strokes++;
      this.lastEvent = `形码 ;${this.auxBuf}`;
    }
    return this.getSnapshot();
  }

  handlePhysicalBackspace(): NaginataSnapshot {
    this.spaceTapped = false;
    this.clearChordsOnly();
    if (this.auxBuf !== null) {
      if (this.auxBuf.length > 0) this.auxBuf = this.auxBuf.slice(0, -1);
      else this.auxBuf = null;
      this.lastEvent = "[BS] → 退形码";
      return this.getSnapshot();
    }
    this.kanaTokens.pop();
    this.lastEvent = "[BS] → 原子退格";
    return this.getSnapshot();
  }

  /** Shift+Key (SandS) 0ms 瞬发 */
  pressShifted(baseKey: string): NaginataSnapshot {
    this.spaceTapped = false;
    this.flushDeferredU();
    this.chord = null;
    const hit = this.tbl().shiftMap.get(baseKey);
    if (hit) this.execRule(hit);
    return this.getSnapshot();
  }

  press(kc: string, timestamp?: number): NaginataSnapshot {
    this.spaceTapped = false;
    if (!NAGINATA_MASK_SET.has(kc)) return this.getSnapshot();
    if (this.pressed.has(kc)) return this.getSnapshot();
    const t = timestamp ?? nowMs();
    this.pressed.set(kc, t);
    const tbl = this.tbl();

    // 1. Space 按下：支持 65ms 内反序 Key+Space 自动升层
    if (kc === " ") {
      this.spaceDownMs = t;
      this.spaceUsed = false;
      if (this.tryReverseShift(t)) {
        this.spaceUsed = true;
        return this.getSnapshot();
      }
      this.flushDeferredU();
      this.chord = null;
      return this.getSnapshot();
    }

    // 2. 按住 Space 期间：0ms 瞬发双层假名（连续シフト）
    if (this.pressed.has(" ")) {
      const hit = tbl.shiftMap.get(kc);
      if (hit) {
        this.spaceUsed = true;
        this.chord = null;
        this.execRule(hit);
        return this.getSnapshot();
      }
    }

    // 3. J+K 连续文学标点
    if (this.activeMod === "jk" && this.pressed.has("j") && this.pressed.has("k")) {
      const hit = tbl.jkMap.get(kc);
      if (hit) {
        this.chord = null;
        this.execRule(hit);
        return this.getSnapshot();
      }
    }

    // 4. 尝试 0ms 升级当前按住的瞬发和弦
    const ch = this.chord;
    if (ch && ch.keys.every((k) => this.pressed.has(k)) && !ch.keys.includes(kc)) {
      const dt = t - ch.firstMs;

      if (ch.kind === "jk_pair" && dt <= JK_PUNCT_MS) {
        const hit = tbl.jkMap.get(kc);
        if (hit && this.undoSpec(ch.beforeLen, ch.emittedCount)) {
          this.execRule(hit);
          this.activeMod = "jk";
          this.chord = null;
          return this.getSnapshot();
        }
      }

      if (ch.kind === "q_wait") {
        const hit = tbl.chord2Map.get(sig2Of("q", kc));
        if (hit) {
          this.execRule(hit);
          this.activeMod = "q";
          this.chord = null;
          return this.getSnapshot();
        }
      }

      if ((ch.kind === "pair2" || ch.kind === "pair_split") && dt <= CHORD3_MS) {
        const hit3 = tbl.chord3Map.get(sig3Of(ch.keys[0]!, ch.keys[1]!, kc));
        if (hit3 && this.undoSpec(ch.beforeLen, ch.emittedCount)) {
          this.execRule(hit3);
          this.chord = null;
          for (const m of [ch.keys[0]!, ch.keys[1]!, kc]) {
            if (CONT_MOD_SET.has(m)) { this.activeMod = m; break; }
          }
          return this.getSnapshot();
        }
        if (ch.kind === "pair_split" && ch.tail && t - ch.tail.ms <= CHORD_MS) {
          const hit2t = tbl.chord2Map.get(sig2Of(ch.tail.key, kc));
          if (hit2t && this.undoSpec(ch.tail.beforeLen, ch.tail.emittedCount)) {
            const cnt = this.execRule(hit2t);
            if (hit2t.act === "enter" || hit2t.punct) {
              this.chord = null;
            } else {
              this.chord = {
                keys: [ch.tail.key, kc],
                firstMs: ch.tail.ms,
                beforeLen: ch.tail.beforeLen,
                emittedCount: cnt,
                kind: "pair2",
              };
              if (CONT_MOD_SET.has(ch.tail.key)) this.activeMod = ch.tail.key;
              else if (CONT_MOD_SET.has(kc)) this.activeMod = kc;
            }
            return this.getSnapshot();
          }
        }
      }

      if ((ch.kind === "single" || ch.kind === "deferred_u") && dt <= CHORD_MS) {
        const k1 = ch.keys[0]!;
        const s2 = sig2Of(k1, kc);
        const hit2 = tbl.chord2Map.get(s2);
        if (hit2 && this.undoSpec(ch.beforeLen, ch.emittedCount)) {
          const cnt = this.execRule(hit2);
          if (hit2.act === "enter" || hit2.punct) {
            this.chord = null;
          } else {
            this.chord = {
              keys: [k1, kc],
              firstMs: ch.firstMs,
              beforeLen: ch.beforeLen,
              emittedCount: cnt,
              kind: "pair2",
            };
            if (CONT_MOD_SET.has(k1)) this.activeMod = k1;
            else if (CONT_MOD_SET.has(kc)) this.activeMod = kc;
          }
          return this.getSnapshot();
        }

        if ((k1 === "j" && kc === "k") || (k1 === "k" && kc === "j")) {
          const sr = tbl.singleMap.get(kc);
          const beforeKc = this.kanaTokens.length;
          const cnt = sr ? this.execRule(sr) : 0;
          this.chord = {
            keys: [k1, kc],
            firstMs: ch.firstMs,
            beforeLen: ch.beforeLen,
            emittedCount: ch.emittedCount + cnt,
            kind: "jk_pair",
            tail: { key: kc, ms: t, beforeLen: beforeKc, emittedCount: cnt },
          };
          return this.getSnapshot();
        }

        if (tbl.pair3Prefix.has(s2) && ch.kind !== "deferred_u" && kc !== "u" && kc !== "q") {
          const sr = tbl.singleMap.get(kc);
          if (sr && sr.kana) {
            const beforeKc = this.kanaTokens.length;
            const cnt = this.execRule(sr);
            this.chord = {
              keys: [k1, kc],
              firstMs: ch.firstMs,
              beforeLen: ch.beforeLen,
              emittedCount: ch.emittedCount + cnt,
              kind: "pair_split",
              tail: { key: kc, ms: t, beforeLen: beforeKc, emittedCount: cnt },
            };
            return this.getSnapshot();
          }
        }
      }
    }

    // 5. 连续シフト（已激活修饰键 j/f/m/v/q 无时间窗限制）
    if (this.activeMod && this.activeMod !== "jk" && this.pressed.has(this.activeMod) && kc !== this.activeMod) {
      const hit2 = tbl.chord2Map.get(sig2Of(this.activeMod, kc));
      if (hit2) {
        this.flushDeferredU();
        const beforeNow = this.kanaTokens.length;
        const cnt = this.execRule(hit2);
        this.chord = hit2.act === "enter" || hit2.punct
          ? null
          : { keys: [this.activeMod, kc], firstMs: t, beforeLen: beforeNow, emittedCount: cnt, kind: "pair2" };
        return this.getSnapshot();
      }
    }

    // 6. 全新单键 0ms 瞬发
    this.flushDeferredU();
    this.chord = null;

    if (kc === "q") {
      this.chord = { keys: ["q"], firstMs: t, beforeLen: this.kanaTokens.length, emittedCount: 0, kind: "q_wait" };
      return this.getSnapshot();
    }

    const sr = tbl.singleMap.get(kc);
    if (!sr) return this.getSnapshot();
    if (sr.act === "bs") {
      this.chord = { keys: [kc], firstMs: t, beforeLen: this.kanaTokens.length, emittedCount: 0, kind: "deferred_u" };
      return this.getSnapshot();
    }
    if (sr.act === "prev" || sr.act === "next") {
      this.execRule(sr);
      return this.getSnapshot();
    }
    if (sr.kana) {
      const beforeNow = this.kanaTokens.length;
      const cnt = this.execRule(sr);
      this.chord = { keys: [kc], firstMs: t, beforeLen: beforeNow, emittedCount: cnt, kind: "single" };
    }
    return this.getSnapshot();
  }

  release(kc: string, timestamp?: number): NaginataSnapshot {
    this.spaceTapped = false;
    const downT = this.pressed.get(kc);
    if (downT === undefined) return this.getSnapshot();
    this.pressed.delete(kc);
    const t = timestamp ?? nowMs();

    if (this.activeMod === kc) this.activeMod = null;
    if (this.activeMod === "jk" && (kc === "j" || kc === "k")) this.activeMod = null;

    if (kc === " ") {
      const held = t - (this.spaceDownMs ?? downT);
      if (!this.spaceUsed && held <= SPACE_TAP_MAX) {
        this.execRule({ pre: [], keys: [" "], act: "space", group: "ctrl" });
      }
      this.spaceUsed = false;
      this.spaceDownMs = null;
      return this.getSnapshot();
    }

    const ch = this.chord;
    if (ch && ch.keys.includes(kc)) {
      if (ch.kind === "deferred_u" && kc === "u") {
        this.chord = null;
        this.execRule({ pre: [], keys: ["u"], act: "bs", group: "ctrl" });
      } else if (
        (ch.kind === "pair_split" || ch.kind === "jk_pair") &&
        ch.keys[0] === kc &&
        ch.tail &&
        this.pressed.has(ch.tail.key)
      ) {
        this.chord = {
          keys: [ch.tail.key],
          firstMs: ch.tail.ms,
          beforeLen: ch.tail.beforeLen,
          emittedCount: ch.tail.emittedCount,
          kind: "single",
        };
      } else {
        this.chord = null;
      }
    }
    return this.getSnapshot();
  }

  /** 模拟一次完整同时打键（用于软键盘点击与预设演示） */
  playChord(keys: readonly string[]): NaginataSnapshot {
    const t = nowMs();
    for (const k of keys) this.press(k, t);
    for (let i = keys.length - 1; i >= 0; i--) this.release(keys[i]!, t + 10);
    return this.getSnapshot();
  }
}

// ===== 假名 → 薙刀式 v16 精确拍序列反解器 =====
export interface NaginataStroke {
  kana: string;
  keys: string[];
  label: string;
  group: NaginataGroup;
}

export function kanaToNaginataStrokes(kana: string, variant: NaginataVariant = "sa"): NaginataStroke[] {
  const k2r = TABLES[variant].kanaToRule;
  const out: NaginataStroke[] = [];
  let i = 0;
  while (i < kana.length) {
    if (i + 1 < kana.length) {
      const pair = kana.slice(i, i + 2);
      const r2 = k2r.get(pair);
      if (r2) {
        const keys = [...r2.pre, ...r2.keys];
        out.push({ kana: pair, keys, label: formatChordKeys(keys), group: r2.group });
        i += 2;
        continue;
      }
    }
    const ch = kana[i]!;
    const r1 = k2r.get(ch);
    if (r1) {
      const keys = [...r1.pre, ...r1.keys];
      out.push({ kana: ch, keys, label: formatChordKeys(keys), group: r1.group });
    } else {
      out.push({ kana: ch, keys: [], label: ch, group: "single" });
    }
    i++;
  }
  return out;
}

/** 模拟按反解序列执行真同时打键并返回拼出的假名（供 4,973 词自检与一键演示） */
export function simulateNaginataStrokes(
  strokes: readonly NaginataStroke[],
  variant: NaginataVariant = "sa",
): string {
  const sess = new NaginataSession(variant);
  for (const s of strokes) {
    if (s.keys.length > 0) sess.playChord(s.keys);
  }
  sess.flushPending();
  return sess.getSnapshot().kana;
}

export interface NaginataLesson {
  step: string;
  title: string;
  subtitle: string;
  keys: string[];
  examples: { word: string; kana: string }[];
  tip: string;
}

export function getNaginataLessons(variant: NaginataVariant = "sa"): NaginataLesson[] {
  if (variant === "sa") {
    return [
      {
        step: "第 1 课",
        title: "高频単打 26 键（10 亿语料中排主力）",
        subtitle: "左手基准行独占 の・し・い・て・と，右手基准行独占 こ・あ・ん・か・は，単打直出 58.0%",
        keys: ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";"],
        examples: [
          { word: "愛", kana: "あい" },
          { word: "書く", kana: "かく" },
          { word: "時計", kana: "とけい" },
          { word: "学校", kana: "がっこう" },
        ],
        tip: "先记基准十键：左手 a=の s=し d=い f=て g=と，右手 h=こ j=あ k=ん l=か ;=は，一上来中排就能覆盖 58.1% 击键。",
      },
      {
        step: "第 2 课",
        title: "Space センターシフト（仅占 26.6% 更轻巧）",
        subtitle: "双拇指自然搭在空格键上：先按住 Space 再敲目标键，支持按住 Space 连续连打",
        keys: [" ", "d", "f", "g", "j", "k", "l", ";", "a", "h"],
        examples: [
          { word: "日本", kana: "にほん" },
          { word: "世界", kana: "せかい" },
          { word: "時間", kana: "じかん" },
          { word: "物語", kana: "ものがたり" },
        ],
        tip: "黄金配对：右中指 k 单打是拨音 ん、Space+k 是促音 っ；左中指 d 单打 い、Space+d 是 き；也支持直接用 Shift 替代 Space。",
      },
      {
        step: "第 3 课",
        title: "异手食指濁音 (J/F) 与半濁音 (M/V)",
        subtitle: "左手假名配右手食指 J 变浊音（M 变半浊音），右手假名配左手食指 F 变浊音（V 变半浊音）",
        keys: ["j", "f", "m", "v"],
        examples: [
          { word: "日本語", kana: "にほんご" },
          { word: "大学", kana: "だいがく" },
          { word: "パソコン", kana: "ぱそこん" },
          { word: "文学", kana: "ぶんがく" },
        ],
        tip: "规律零死记：左手键加浊点同时按 J（j+s=じ j+f=で j+g=ど），右手键加浊点同时按 F（f+l=が f+m=だ f+;=ば）；食指下移一排即 M/V 半浊音！",
      },
      {
        step: "第 4 课",
        title: "拗音 2/3 键一击直出（U=ゃ · P=ゅ · O=ょ）",
        subtitle: "把原本 3~4 键罗马字（kya/shuu/chou/gyou）压成 1 次跨手同时打键！",
        keys: ["u", "p", "o", "d", "s", "x", "r", "z", "c", "e"],
        examples: [
          { word: "東京", kana: "とうきょう" },
          { word: "社会", kana: "しゃかい" },
          { word: "出張", kana: "しゅっちょう" },
          { word: "情報", kana: "じょうほう" },
        ],
        tip: "左手出声母（d=き / s=し / x=ち / r=に / z=ひ / c=み / e=り），右手上排同步按 u(ゃ) / p(ゅ) / o(ょ)，再加食指 J/M 即得浊/半浊拗音。",
      },
      {
        step: "第 5 课",
        title: "小書き (Q)、外来音 3 键与文学标点 (J+K)",
        subtitle: "Q 键配母音出 ぁぃぅぇぉゃゅょゎ，3 键直出 てぃ/ふぁ/うぃ/ゔぁ，J+K+左手出全套标点（含 e=《》）",
        keys: ["q", "j", "k", "m", "v"],
        examples: [
          { word: "パーティー", kana: "ぱーてぃー" },
          { word: "ファイル", kana: "ふぁいる" },
          { word: "コーヒー", kana: "こーひー" },
          { word: "ウィンドウ", kana: "うぃんどう" },
        ],
        tip: "u 单打原子退格、m+v 同时按确认、Space+s=、Space+v=。，181 条规则零碰撞，滚键冲突比原版 v16 直降一半。",
      },
      {
        step: "第 6 课",
        title: "联动青简形码消歧 (') 与 10 万汉字反查 (`)",
        subtitle: "分号 ; 已作 は/め 键，故用右侧紧邻的单引号 ' 触发青简双形码零翻页锁词",
        keys: ["'", "`"],
        examples: [
          { word: "考証", kana: "こうしょう" },
          { word: "関心", kana: "かんしん" },
          { word: "橋", kana: "はし" },
          { word: "箸", kana: "はし" },
        ],
        tip: "敲完假名按一下单引号 ' 立刻切回 QWERTY 青简字母直通（和鸣繁 / 鸣玉简同权匹配），如 h i s+o i 'pd 秒锁「考証」！",
      },
    ];
  }
  return NAGINATA_LESSONS;
}

export const NAGINATA_LESSONS: NaginataLesson[] = [
  {
    step: "第 1 课",
    title: "高频単打 27 键（零组合直出）",
    subtitle: "日语最高频的元音、助词、促音 っ(g)、拨音 ん(,) 与长音 ー(;) 全部 1 键直出",
    keys: ["j", "k", "l", "f", "w", "h", "s", "v", "r", "o", "b", "n", "e", "d", "m", "c", "g", ",", ";"],
    examples: [
      { word: "愛", kana: "あい" },
      { word: "書く", kana: "かく" },
      { word: "時計", kana: "とけい" },
      { word: "学校", kana: "がっこう" },
    ],
    tip: "先熟记右手主行 j=あ k=い l=う ;=ー 与左手主行 a=ろ s=け d=と f=か g=っ，单靠単打就能覆盖 55%+ 日语日常文本。",
  },
  {
    step: "第 2 课",
    title: "Space センターシフト（居中拇指双层）",
    subtitle: "双拇指自然搭在空格键上：先按住 Space 再敲目标键，支持按住 Space 连续输入多个假名",
    keys: [" ", "u", "d", "j", "k", "l", "g", "o", "n", "f", "s", "r", "b", ",", "e", "."],
    examples: [
      { word: "日本", kana: "にほん" },
      { word: "世界", kana: "せかい" },
      { word: "時間", kana: "じかん" },
      { word: "物語", kana: "ものがたり" },
    ],
    tip: "记住 v16 快速版四键定位：み=Space+s、む=Space+b、め=Space+r、ね=Space+,（彻底消灭「そく」滚键误化「みゃ」）；也支持直接用 Shift 替代 Space。",
  },
  {
    step: "第 3 课",
    title: "异手食指濁音 (J/F) 与半濁音 (M/V)",
    subtitle: "左手假名配右手食指 J 变浊音（M 变半浊音），右手假名配左手食指 F 变浊音（V 变半浊音）",
    keys: ["j", "f", "m", "v"],
    examples: [
      { word: "日本語", kana: "にほんご" },
      { word: "大学", kana: "だいがく" },
      { word: "パソコン", kana: "ぱそこん" },
      { word: "文学", kana: "ぶんがく" },
    ],
    tip: "规律零死记：想给左手键加浊点就同时按下右手食指 J，给右手键加浊点就同时按下左手食指 F；半浊音把食指往下挪一排变成 M / V！",
  },
  {
    step: "第 4 课",
    title: "拗音 2/3 键一击直出（H=ゃ · P=ゅ · I=ょ）",
    subtitle: "把原本 3~4 键罗马字（kya/shuu/chou/gyou）压成 1 次同时打键！",
    keys: ["h", "p", "i", "w", "r", "g", "d", "x", "s", "e"],
    examples: [
      { word: "東京", kana: "とうきょう" },
      { word: "社会", kana: "しゃかい" },
      { word: "出張", kana: "しゅっちょう" },
      { word: "情報", kana: "じょうほう" },
    ],
    tip: "左手出声母（w=き / r=し / g=ち / d=に / x=ひ / s=み / e=り），右手同步按 h(ゃ) / p(ゅ) / i(ょ)，再加食指 J/M 即得浊/半浊拗音。",
  },
  {
    step: "第 5 课",
    title: "小書き (Q)、外来音 3 键与文学标点 (J+K)",
    subtitle: "Q 键配母音出 ぁぃぅぇぉゃゅょゎ，3 键同时打键直出 てぃ/ふぁ/うぃ/ゔぁ，J+K+左手出小说全套标点",
    keys: ["q", "j", "k", "m", "v"],
    examples: [
      { word: "パーティー", kana: "ぱーてぃー" },
      { word: "ファイル", kana: "ふぁいる" },
      { word: "コーヒー", kana: "こーひー" },
      { word: "ウィンドウ", kana: "うぃんどう" },
    ],
    tip: "u 键单打是右食指原子退格，m+v 同时按是 Enter 确认，Space+v=、，Space+m=。，写长文手掌几乎不需要离开基准行。",
  },
  {
    step: "第 6 课",
    title: "联动青简形码消歧 (') 与 10 万汉字反查 (`)",
    subtitle: "因分号 ; 已作薙刀式 ー/ふ 键，故用紧邻的单引号 ' 触发青简双形码零翻页锁词",
    keys: ["'", "`"],
    examples: [
      { word: "考証", kana: "こうしょう" },
      { word: "関心", kana: "かんしん" },
      { word: "橋", kana: "はし" },
      { word: "箸", kana: "はし" },
    ],
    tip: "敲完假名按一下单引号 ' 立刻切回 QWERTY 青简字母直通（和鸣繁 / 鸣玉简同权匹配），如 こうしょう + 'pd 秒锁「考証」，零翻页不打断思路！",
  },
];
