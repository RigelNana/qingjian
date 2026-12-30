// 自动生成自 10.29 亿真实日语语料退火 B（qingjian_sa_kana_lowspace.json），请勿手改
import type { NaginataKeyMeta, NaginataRule } from "./jp-naginata";

export const SA_1B_STATS = {
  rawJpChars: 1_028_538_013,
  totalMorae: 1_294_874_109,
  totalBigrams: 1_236_179_561,
  v16: {
    score: 3.258, singlePct: 57.1, spacePct: 27.5, homePct: 49.5,
    sfbPct: 13.61, jumpPct: 1.90, scissorPct: 3.42, skipSfbPct: 11.27,
    rolloverPct: 2.84, altPct: 54.2, inRollPct: 13.7, leftPct: 44.1, rightPct: 55.9,
  },
  sa: {
    score: 2.281, singlePct: 58.0, spacePct: 26.6, homePct: 58.1,
    sfbPct: 6.54, jumpPct: 0.51, scissorPct: 1.97, skipSfbPct: 9.96,
    rolloverPct: 1.42, altPct: 54.7, inRollPct: 16.9, leftPct: 49.5, rightPct: 50.5,
  },
} as const;

export const SA_1B_RULES: NaginataRule[] = [
  {
    "pre": [],
    "keys": [
      "u"
    ],
    "act": "bs",
    "group": "ctrl"
  },
  {
    "pre": [],
    "keys": [
      " "
    ],
    "act": "space",
    "group": "ctrl"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "v"
    ],
    "act": "enter",
    "group": "ctrl"
  },
  {
    "pre": [],
    "keys": [
      "t"
    ],
    "act": "prev",
    "group": "ctrl"
  },
  {
    "pre": [],
    "keys": [
      "y"
    ],
    "act": "next",
    "group": "ctrl"
  },
  {
    "pre": [],
    "keys": [
      "j"
    ],
    "kana": "あ",
    "romaji": "a",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "d"
    ],
    "kana": "い",
    "romaji": "i",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "i"
    ],
    "kana": "う",
    "romaji": "u",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "a"
    ],
    "kana": "え",
    "romaji": "e",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "h"
    ],
    "kana": "お",
    "romaji": "o",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "l"
    ],
    "kana": "か",
    "romaji": "ka",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "d"
    ],
    "kana": "き",
    "romaji": "ki",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "e"
    ],
    "kana": "く",
    "romaji": "ku",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "c"
    ],
    "kana": "け",
    "romaji": "ke",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "h"
    ],
    "kana": "こ",
    "romaji": "ko",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "n"
    ],
    "kana": "さ",
    "romaji": "sa",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "s"
    ],
    "kana": "し",
    "romaji": "si",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "w"
    ],
    "kana": "す",
    "romaji": "su",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "v"
    ],
    "kana": "せ",
    "romaji": "se",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "o"
    ],
    "kana": "そ",
    "romaji": "so",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "m"
    ],
    "kana": "た",
    "romaji": "ta",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "x"
    ],
    "kana": "ち",
    "romaji": "ti",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "i"
    ],
    "kana": "つ",
    "romaji": "tu",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "f"
    ],
    "kana": "て",
    "romaji": "te",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "g"
    ],
    "kana": "と",
    "romaji": "to",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "j"
    ],
    "kana": "な",
    "romaji": "na",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "r"
    ],
    "kana": "に",
    "romaji": "ni",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "/"
    ],
    "kana": "ぬ",
    "romaji": "nu",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "b"
    ],
    "kana": "ね",
    "romaji": "ne",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      "a"
    ],
    "kana": "の",
    "romaji": "no",
    "group": "single"
  },
  {
    "pre": [],
    "keys": [
      ";"
    ],
    "kana": "は",
    "romaji": "ha",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "z"
    ],
    "kana": "ひ",
    "romaji": "hi",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "/"
    ],
    "kana": "ふ",
    "romaji": "hu",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "."
    ],
    "kana": "へ",
    "romaji": "he",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "r"
    ],
    "kana": "ほ",
    "romaji": "ho",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "."
    ],
    "kana": "ま",
    "romaji": "ma",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "c"
    ],
    "kana": "み",
    "romaji": "mi",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "n"
    ],
    "kana": "む",
    "romaji": "mu",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      ";"
    ],
    "kana": "め",
    "romaji": "me",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "l"
    ],
    "kana": "も",
    "romaji": "mo",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "u"
    ],
    "kana": "や",
    "romaji": "ya",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "p"
    ],
    "kana": "ゆ",
    "romaji": "yu",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "o"
    ],
    "kana": "よ",
    "romaji": "yo",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "f"
    ],
    "kana": "ら",
    "romaji": "ra",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "e"
    ],
    "kana": "り",
    "romaji": "ri",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      ","
    ],
    "kana": "る",
    "romaji": "ru",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "w"
    ],
    "kana": "れ",
    "romaji": "re",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "z"
    ],
    "kana": "ろ",
    "romaji": "ro",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "m"
    ],
    "kana": "わ",
    "romaji": "wa",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "g"
    ],
    "kana": "を",
    "romaji": "wo",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "k"
    ],
    "kana": "ん",
    "romaji": "nn",
    "group": "single"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "k"
    ],
    "kana": "っ",
    "romaji": "xtu",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      ","
    ],
    "kana": "ー",
    "romaji": "-",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "s"
    ],
    "punct": "、",
    "group": "punct"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "v"
    ],
    "punct": "。",
    "group": "punct"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "p"
    ],
    "kana": "ゆ",
    "romaji": "yu",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "x"
    ],
    "kana": "ち",
    "romaji": "ti",
    "group": "shift"
  },
  {
    "pre": [
      " "
    ],
    "keys": [
      "b"
    ],
    "kana": "ね",
    "romaji": "ne",
    "group": "shift"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "l"
    ],
    "kana": "が",
    "romaji": "ga",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "d"
    ],
    "kana": "ぎ",
    "romaji": "gi",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "e"
    ],
    "kana": "ぐ",
    "romaji": "gu",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "c"
    ],
    "kana": "げ",
    "romaji": "ge",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "h"
    ],
    "kana": "ご",
    "romaji": "go",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "n"
    ],
    "kana": "ざ",
    "romaji": "za",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "s"
    ],
    "kana": "じ",
    "romaji": "zi",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "w"
    ],
    "kana": "ず",
    "romaji": "zu",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "v"
    ],
    "kana": "ぜ",
    "romaji": "ze",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "o"
    ],
    "kana": "ぞ",
    "romaji": "zo",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "m"
    ],
    "kana": "だ",
    "romaji": "da",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "x"
    ],
    "kana": "ぢ",
    "romaji": "di",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "i"
    ],
    "kana": "づ",
    "romaji": "du",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "f"
    ],
    "kana": "で",
    "romaji": "de",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "g"
    ],
    "kana": "ど",
    "romaji": "do",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "f",
      ";"
    ],
    "kana": "ば",
    "romaji": "ba",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "z"
    ],
    "kana": "び",
    "romaji": "bi",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "/"
    ],
    "kana": "ぶ",
    "romaji": "bu",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "."
    ],
    "kana": "べ",
    "romaji": "be",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "r"
    ],
    "kana": "ぼ",
    "romaji": "bo",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "i",
      ","
    ],
    "kana": "ゔ",
    "romaji": "vu",
    "group": "daku"
  },
  {
    "pre": [],
    "keys": [
      "v",
      ";"
    ],
    "kana": "ぱ",
    "romaji": "pa",
    "group": "handaku"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "z"
    ],
    "kana": "ぴ",
    "romaji": "pi",
    "group": "handaku"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "/"
    ],
    "kana": "ぷ",
    "romaji": "pu",
    "group": "handaku"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "."
    ],
    "kana": "ぺ",
    "romaji": "pe",
    "group": "handaku"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "r"
    ],
    "kana": "ぽ",
    "romaji": "po",
    "group": "handaku"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "u"
    ],
    "kana": "ゃ",
    "romaji": "xya",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "p"
    ],
    "kana": "ゅ",
    "romaji": "xyu",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "o"
    ],
    "kana": "ょ",
    "romaji": "xyo",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "j"
    ],
    "kana": "ぁ",
    "romaji": "xa",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "d"
    ],
    "kana": "ぃ",
    "romaji": "xi",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "i"
    ],
    "kana": "ぅ",
    "romaji": "xu",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "a"
    ],
    "kana": "ぇ",
    "romaji": "xe",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "h"
    ],
    "kana": "ぉ",
    "romaji": "xo",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "m"
    ],
    "kana": "ゎ",
    "romaji": "xwa",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "l"
    ],
    "kana": "ヵ",
    "romaji": "xka",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "c"
    ],
    "kana": "ヶ",
    "romaji": "xke",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "w"
    ],
    "kana": "ゐ",
    "romaji": "wyi",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "q",
      "e"
    ],
    "kana": "ゑ",
    "romaji": "wye",
    "group": "small"
  },
  {
    "pre": [],
    "keys": [
      "s",
      "u"
    ],
    "kana": "しゃ",
    "romaji": "sya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "s",
      "p"
    ],
    "kana": "しゅ",
    "romaji": "syu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "s",
      "o"
    ],
    "kana": "しょ",
    "romaji": "syo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "s",
      "u"
    ],
    "kana": "じゃ",
    "romaji": "zya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "s",
      "p"
    ],
    "kana": "じゅ",
    "romaji": "zyu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "s",
      "o"
    ],
    "kana": "じょ",
    "romaji": "zyo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "d",
      "u"
    ],
    "kana": "きゃ",
    "romaji": "kya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "d",
      "p"
    ],
    "kana": "きゅ",
    "romaji": "kyu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "d",
      "o"
    ],
    "kana": "きょ",
    "romaji": "kyo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "d",
      "u"
    ],
    "kana": "ぎゃ",
    "romaji": "gya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "d",
      "p"
    ],
    "kana": "ぎゅ",
    "romaji": "gyu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "d",
      "o"
    ],
    "kana": "ぎょ",
    "romaji": "gyo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "x",
      "u"
    ],
    "kana": "ちゃ",
    "romaji": "tya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "x",
      "p"
    ],
    "kana": "ちゅ",
    "romaji": "tyu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "x",
      "o"
    ],
    "kana": "ちょ",
    "romaji": "tyo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "x",
      "u"
    ],
    "kana": "ぢゃ",
    "romaji": "dya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "x",
      "p"
    ],
    "kana": "ぢゅ",
    "romaji": "dyu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "x",
      "o"
    ],
    "kana": "ぢょ",
    "romaji": "dyo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "r",
      "u"
    ],
    "kana": "にゃ",
    "romaji": "nya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "r",
      "p"
    ],
    "kana": "にゅ",
    "romaji": "nyu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "r",
      "o"
    ],
    "kana": "にょ",
    "romaji": "nyo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "z",
      "u"
    ],
    "kana": "ひゃ",
    "romaji": "hya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "z",
      "p"
    ],
    "kana": "ひゅ",
    "romaji": "hyu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "z",
      "o"
    ],
    "kana": "ひょ",
    "romaji": "hyo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "z",
      "u"
    ],
    "kana": "びゃ",
    "romaji": "bya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "z",
      "p"
    ],
    "kana": "びゅ",
    "romaji": "byu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "z",
      "o"
    ],
    "kana": "びょ",
    "romaji": "byo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "z",
      "u"
    ],
    "kana": "ぴゃ",
    "romaji": "pya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "z",
      "p"
    ],
    "kana": "ぴゅ",
    "romaji": "pyu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "z",
      "o"
    ],
    "kana": "ぴょ",
    "romaji": "pyo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "c",
      "u"
    ],
    "kana": "みゃ",
    "romaji": "mya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "c",
      "p"
    ],
    "kana": "みゅ",
    "romaji": "myu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "c",
      "o"
    ],
    "kana": "みょ",
    "romaji": "myo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "e",
      "u"
    ],
    "kana": "りゃ",
    "romaji": "rya",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "e",
      "p"
    ],
    "kana": "りゅ",
    "romaji": "ryu",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "e",
      "o"
    ],
    "kana": "りょ",
    "romaji": "ryo",
    "group": "youon"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "f",
      "d"
    ],
    "kana": "てぃ",
    "romaji": "thi",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "f",
      "p"
    ],
    "kana": "てゅ",
    "romaji": "thu",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "f",
      "d"
    ],
    "kana": "でぃ",
    "romaji": "dhi",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "f",
      "p"
    ],
    "kana": "でゅ",
    "romaji": "dhu",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "g",
      "i"
    ],
    "kana": "とぅ",
    "romaji": "twu",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "g",
      "i"
    ],
    "kana": "どぅ",
    "romaji": "dwu",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "s",
      "a"
    ],
    "kana": "しぇ",
    "romaji": "sye",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "x",
      "a"
    ],
    "kana": "ちぇ",
    "romaji": "tye",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "s",
      "a"
    ],
    "kana": "じぇ",
    "romaji": "zye",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "j",
      "x",
      "a"
    ],
    "kana": "ぢぇ",
    "romaji": "dye",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "/",
      "j"
    ],
    "kana": "ふぁ",
    "romaji": "fa",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "/",
      "d"
    ],
    "kana": "ふぃ",
    "romaji": "fi",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "/",
      "a"
    ],
    "kana": "ふぇ",
    "romaji": "fe",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "/",
      "h"
    ],
    "kana": "ふぉ",
    "romaji": "fo",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "/",
      "p"
    ],
    "kana": "ふゅ",
    "romaji": "fyu",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "m",
      "d",
      "a"
    ],
    "kana": "いぇ",
    "romaji": "ye",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "i",
      "d"
    ],
    "kana": "うぃ",
    "romaji": "wi",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "i",
      "a"
    ],
    "kana": "うぇ",
    "romaji": "we",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "i",
      "h"
    ],
    "kana": "うぉ",
    "romaji": "who",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "i",
      "j"
    ],
    "kana": "ゔぁ",
    "romaji": "va",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "i",
      "d"
    ],
    "kana": "ゔぃ",
    "romaji": "vi",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "i",
      "a"
    ],
    "kana": "ゔぇ",
    "romaji": "ve",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "i",
      "h"
    ],
    "kana": "ゔぉ",
    "romaji": "vo",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "i",
      "p"
    ],
    "kana": "ゔゅ",
    "romaji": "vyu",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "e",
      "j"
    ],
    "kana": "くぁ",
    "romaji": "qa",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "e",
      "d"
    ],
    "kana": "くぃ",
    "romaji": "qi",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "e",
      "a"
    ],
    "kana": "くぇ",
    "romaji": "qe",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "e",
      "h"
    ],
    "kana": "くぉ",
    "romaji": "qo",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "e",
      "m"
    ],
    "kana": "くゎ",
    "romaji": "kuxwa",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "e",
      "j"
    ],
    "kana": "ぐぁ",
    "romaji": "gwa",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "e",
      "d"
    ],
    "kana": "ぐぃ",
    "romaji": "gwi",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "e",
      "a"
    ],
    "kana": "ぐぇ",
    "romaji": "gwe",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "e",
      "h"
    ],
    "kana": "ぐぉ",
    "romaji": "gwo",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "f",
      "e",
      "m"
    ],
    "kana": "ぐゎ",
    "romaji": "guxwa",
    "group": "gairaigo"
  },
  {
    "pre": [],
    "keys": [
      "v",
      "i",
      "j"
    ],
    "kana": "つぁ",
    "romaji": "tsa",
    "group": "gairaigo"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "d"
    ],
    "punct": "？",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "c"
    ],
    "punct": "！",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "t"
    ],
    "punct": "・",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "a"
    ],
    "punct": "……",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "z"
    ],
    "punct": "――",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "w"
    ],
    "punct": "／",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "f"
    ],
    "punct": "「",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "v"
    ],
    "punct": "」",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "s"
    ],
    "punct": "『",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "x"
    ],
    "punct": "』",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "g"
    ],
    "punct": "（",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "b"
    ],
    "punct": "）",
    "group": "punct"
  },
  {
    "pre": [
      "j",
      "k"
    ],
    "keys": [
      "e"
    ],
    "punct": "《》",
    "group": "punct"
  }
];

export const SA_1B_KEY_META: Record<string, NaginataKeyMeta> = {
  "q": {
    "key": "q",
    "hand": "L",
    "row": 0,
    "single": "小書",
    "singleKind": "small",
    "shift": "",
    "role": "小書き",
    "note": "小書き同时打键前缀：配母音/ゃゅょ/わ出 ぁぃぅぇぉゃゅょゎヵヶ，q+w/e 出古典 ゐ/ゑ"
  },
  "w": {
    "key": "w",
    "hand": "L",
    "row": 0,
    "single": "す",
    "singleKind": "kana",
    "shift": "れ",
    "shiftKind": "kana",
    "daku": {
      "mod": "j",
      "kana": "ず"
    },
    "note": "10 亿语料退火定位：単打 す，Space+w=れ；J+w=ず"
  },
  "e": {
    "key": "e",
    "hand": "L",
    "row": 0,
    "single": "く",
    "singleKind": "kana",
    "shift": "り",
    "shiftKind": "kana",
    "daku": {
      "mod": "j",
      "kana": "ぐ"
    },
    "note": "10 亿语料退火定位：単打 く，Space+e=り；J+e=ぐ"
  },
  "r": {
    "key": "r",
    "hand": "L",
    "row": 0,
    "single": "に",
    "singleKind": "kana",
    "shift": "ほ",
    "shiftKind": "kana",
    "daku": {
      "mod": "j",
      "kana": "ぼ"
    },
    "handaku": {
      "mod": "m",
      "kana": "ぽ"
    },
    "note": "10 亿语料退火定位：単打 に，Space+r=ほ；J+r=ぼ；M+r=ぽ"
  },
  "t": {
    "key": "t",
    "hand": "L",
    "row": 0,
    "single": "←",
    "singleKind": "func",
    "shift": "",
    "role": "上候选",
    "note": "候选栏上移一项（不离主区选词）"
  },
  "y": {
    "key": "y",
    "hand": "R",
    "row": 0,
    "single": "→",
    "singleKind": "func",
    "shift": "",
    "role": "下候选",
    "note": "候选栏下移一项（不离主区选词）"
  },
  "u": {
    "key": "u",
    "hand": "R",
    "row": 0,
    "single": "BS",
    "singleKind": "func",
    "shift": "や",
    "shiftKind": "kana",
    "role": "退格/拗ゃ",
    "note": "右食指单打即原子退格，Space+u=や；兼作全部拗音右端 ゃ 键"
  },
  "i": {
    "key": "i",
    "hand": "R",
    "row": 0,
    "single": "う",
    "singleKind": "kana",
    "shift": "つ",
    "shiftKind": "kana",
    "daku": {
      "mod": "f",
      "kana": "づ"
    },
    "note": "10 亿语料退火定位：単打 う，Space+i=つ；F+i=づ"
  },
  "o": {
    "key": "o",
    "hand": "R",
    "row": 0,
    "single": "そ",
    "singleKind": "kana",
    "shift": "よ",
    "shiftKind": "kana",
    "daku": {
      "mod": "f",
      "kana": "ぞ"
    },
    "role": "拗ょ",
    "note": "10 亿语料退火定位：単打 そ，Space+o=よ；F+o=ぞ；兼作全部拗音右端 ょ 键"
  },
  "p": {
    "key": "p",
    "hand": "R",
    "row": 0,
    "single": "ゆ",
    "singleKind": "kana",
    "shift": "ゆ",
    "shiftKind": "kana",
    "role": "拗ゅ",
    "note": "10 亿语料退火定位：単打 ゆ，Space+p=ゆ；兼作全部拗音右端 ゅ 键"
  },
  "a": {
    "key": "a",
    "hand": "L",
    "row": 1,
    "single": "の",
    "singleKind": "kana",
    "shift": "え",
    "shiftKind": "kana",
    "note": "10 亿语料退火定位：単打 の，Space+a=え"
  },
  "s": {
    "key": "s",
    "hand": "L",
    "row": 1,
    "single": "し",
    "singleKind": "kana",
    "shift": "、",
    "shiftKind": "punct",
    "daku": {
      "mod": "j",
      "kana": "じ"
    },
    "note": "10 亿语料退火定位：単打 し，Space+s=、；J+s=じ"
  },
  "d": {
    "key": "d",
    "hand": "L",
    "row": 1,
    "single": "い",
    "singleKind": "kana",
    "shift": "き",
    "shiftKind": "kana",
    "daku": {
      "mod": "j",
      "kana": "ぎ"
    },
    "note": "10 亿语料退火定位：単打 い，Space+d=き；J+d=ぎ"
  },
  "f": {
    "key": "f",
    "hand": "L",
    "row": 1,
    "single": "て",
    "singleKind": "kana",
    "shift": "ら",
    "shiftKind": "kana",
    "daku": {
      "mod": "j",
      "kana": "で"
    },
    "role": "右濁音",
    "note": "10 亿语料退火定位：単打 て，Space+f=ら；J+f=で；兼作右手假名的异手浊音触发键"
  },
  "g": {
    "key": "g",
    "hand": "L",
    "row": 1,
    "single": "と",
    "singleKind": "kana",
    "shift": "を",
    "shiftKind": "kana",
    "daku": {
      "mod": "j",
      "kana": "ど"
    },
    "note": "10 亿语料退火定位：単打 と，Space+g=を；J+g=ど"
  },
  "h": {
    "key": "h",
    "hand": "R",
    "row": 1,
    "single": "こ",
    "singleKind": "kana",
    "shift": "お",
    "shiftKind": "kana",
    "daku": {
      "mod": "f",
      "kana": "ご"
    },
    "note": "10 亿语料退火定位：単打 こ，Space+h=お；F+h=ご"
  },
  "j": {
    "key": "j",
    "hand": "R",
    "row": 1,
    "single": "あ",
    "singleKind": "kana",
    "shift": "な",
    "shiftKind": "kana",
    "role": "左濁音",
    "note": "10 亿语料退火定位：単打 あ，Space+j=な；兼作左手假名的异手浊音触发键（与 k 组成 j+k 文学标点）"
  },
  "k": {
    "key": "k",
    "hand": "R",
    "row": 1,
    "single": "ん",
    "singleKind": "kana",
    "shift": "っ",
    "shiftKind": "kana",
    "note": "10 亿语料退火定位：単打 ん，Space+k=っ；黄金配对：拨音 ん 与促音 っ 同居右中指中排，零浊音冲突"
  },
  "l": {
    "key": "l",
    "hand": "R",
    "row": 1,
    "single": "か",
    "singleKind": "kana",
    "shift": "も",
    "shiftKind": "kana",
    "daku": {
      "mod": "f",
      "kana": "が"
    },
    "note": "10 亿语料退火定位：単打 か，Space+l=も；F+l=が"
  },
  ";": {
    "key": ";",
    "hand": "R",
    "row": 1,
    "single": "は",
    "singleKind": "kana",
    "shift": "め",
    "shiftKind": "kana",
    "daku": {
      "mod": "f",
      "kana": "ば"
    },
    "handaku": {
      "mod": "v",
      "kana": "ぱ"
    },
    "note": "10 亿语料退火定位：単打 は，Space+;=め；F+;=ば；V+;=ぱ"
  },
  "z": {
    "key": "z",
    "hand": "L",
    "row": 2,
    "single": "ろ",
    "singleKind": "kana",
    "shift": "ひ",
    "shiftKind": "kana",
    "daku": {
      "mod": "j",
      "kana": "び"
    },
    "handaku": {
      "mod": "m",
      "kana": "ぴ"
    },
    "note": "10 亿语料退火定位：単打 ろ，Space+z=ひ；J+z=び；M+z=ぴ"
  },
  "x": {
    "key": "x",
    "hand": "L",
    "row": 2,
    "single": "ち",
    "singleKind": "kana",
    "shift": "ち",
    "shiftKind": "kana",
    "daku": {
      "mod": "j",
      "kana": "ぢ"
    },
    "note": "10 亿语料退火定位：単打 ち，Space+x=ち；J+x=ぢ"
  },
  "c": {
    "key": "c",
    "hand": "L",
    "row": 2,
    "single": "け",
    "singleKind": "kana",
    "shift": "み",
    "shiftKind": "kana",
    "daku": {
      "mod": "j",
      "kana": "げ"
    },
    "note": "10 亿语料退火定位：単打 け，Space+c=み；J+c=げ"
  },
  "v": {
    "key": "v",
    "hand": "L",
    "row": 2,
    "single": "せ",
    "singleKind": "kana",
    "shift": "。",
    "shiftKind": "punct",
    "daku": {
      "mod": "j",
      "kana": "ぜ"
    },
    "role": "右半濁",
    "note": "10 亿语料退火定位：単打 せ，Space+v=。；J+v=ぜ；兼作右手半浊音键及 m+v 确认"
  },
  "b": {
    "key": "b",
    "hand": "L",
    "row": 2,
    "single": "ね",
    "singleKind": "kana",
    "shift": "ね",
    "shiftKind": "kana",
    "note": "10 亿语料退火定位：単打 ね，Space+b=ね"
  },
  "n": {
    "key": "n",
    "hand": "R",
    "row": 2,
    "single": "さ",
    "singleKind": "kana",
    "shift": "む",
    "shiftKind": "kana",
    "daku": {
      "mod": "f",
      "kana": "ざ"
    },
    "note": "10 亿语料退火定位：単打 さ，Space+n=む；F+n=ざ"
  },
  "m": {
    "key": "m",
    "hand": "R",
    "row": 2,
    "single": "た",
    "singleKind": "kana",
    "shift": "わ",
    "shiftKind": "kana",
    "daku": {
      "mod": "f",
      "kana": "だ"
    },
    "role": "左半濁",
    "note": "10 亿语料退火定位：単打 た，Space+m=わ；F+m=だ；兼作左手半浊音键及 m+v 确认"
  },
  ",": {
    "key": ",",
    "hand": "R",
    "row": 2,
    "single": "る",
    "singleKind": "kana",
    "shift": "ー",
    "shiftKind": "kana",
    "note": "10 亿语料退火定位：単打 る，Space+,=ー"
  },
  ".": {
    "key": ".",
    "hand": "R",
    "row": 2,
    "single": "ま",
    "singleKind": "kana",
    "shift": "へ",
    "shiftKind": "kana",
    "daku": {
      "mod": "f",
      "kana": "べ"
    },
    "handaku": {
      "mod": "v",
      "kana": "ぺ"
    },
    "note": "10 亿语料退火定位：単打 ま，Space+.=へ；F+.=べ；V+.=ぺ"
  },
  "/": {
    "key": "/",
    "hand": "R",
    "row": 2,
    "single": "ふ",
    "singleKind": "kana",
    "shift": "ぬ",
    "shiftKind": "kana",
    "daku": {
      "mod": "f",
      "kana": "ぶ"
    },
    "handaku": {
      "mod": "v",
      "kana": "ぷ"
    },
    "note": "10 亿语料退火定位：単打 ふ，Space+/=ぬ；F+/=ぶ；V+/=ぷ"
  }
};

export const SA_1B_YOUON_DISPLAY: Record<string, string> = {
  d: "きゃ/ゅ/ょ",
  e: "りゃ/ゅ/ょ",
  s: "しゃ/ゅ/ょ",
  c: "みゃ/ゅ/ょ",
  r: "にゃ/ゅ/ょ",
  x: "ちゃ/ゅ/ょ",
  z: "ひゃ/ゅ/ょ",
  u: "拗ゃ",
  p: "拗ゅ",
  o: "拗ょ",
  q: "小書",
};

export const SA_1B_PUNCT_DISPLAY: Record<string, string> = {
  w: "／", e: "《》", t: "・", a: "……", s: "『", d: "？", f: "「", g: "（",
  z: "――", x: "』", c: "！", v: "」", b: "）", j: "J+K", k: "J+K",
};
