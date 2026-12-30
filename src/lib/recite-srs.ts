import { LEFT_KEYS, type RootInfo, type SchemeId, type SchemeIndex } from "@/lib/qingjian-engine";

export interface RootProgress {
  /** 0=未学, 1=初识(1m), 2=强化(8m), 3=熟悉(1h), 4=巩固(12h), 5=熟练(3d), 6=条件反射(7d) */
  level: number;
  nextDue: number;
  ok: number;
  err: number;
  lapses: number;
  avgMs: number;
  lastAt: number;
}

export interface ReciteStore {
  version: 1;
  scheme: SchemeId;
  records: Record<number, RootProgress>;
  totalSessions: number;
  totalReviews: number;
  bestStreak: number;
  updatedAt: number;
}

export type ReciteScope =
  | "srs"
  | "core"
  | "home"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "weak"
  | "trad"
  | "all"
  | "keys";

export interface KeyMasteryStat {
  key: string;
  total: number;
  learned: number;
  mastered: number;
  reflex: number;
  weak: number;
  due: number;
  avgMs: number;
  pct: number;
}

export const LEVEL_LABELS = [
  "未学",
  "初识",
  "强化",
  "熟悉",
  "巩固",
  "熟练",
  "反射",
] as const;

// 针对形码 3~5 天高强度突击调优的艾宾浩斯间隔（毫秒）
const INTERVALS_MS = [
  0,
  60 * 1000,                  // Lv1: 1 分钟
  8 * 60 * 1000,              // Lv2: 8 分钟
  60 * 60 * 1000,             // Lv3: 1 小时
  12 * 60 * 60 * 1000,        // Lv4: 12 小时
  3 * 24 * 60 * 60 * 1000,    // Lv5: 3 天
  7 * 24 * 60 * 60 * 1000,    // Lv6: 7 天
];

export const ROW_KEYS = {
  top: "qwertyuiop".split(""),
  home: "asdfghjkl".split(""),
  bottom: "zxcvbnm".split(""),
} as const;

export function emptyStore(scheme: SchemeId): ReciteStore {
  return {
    version: 1,
    scheme,
    records: {},
    totalSessions: 0,
    totalReviews: 0,
    bestStreak: 0,
    updatedAt: Date.now(),
  };
}

function storageKey(scheme: SchemeId): string {
  return `qj_recite_v1_${scheme}`;
}

export function loadReciteStore(scheme: SchemeId): ReciteStore {
  if (typeof window === "undefined") return emptyStore(scheme);
  try {
    const raw = window.localStorage.getItem(storageKey(scheme));
    if (!raw) return emptyStore(scheme);
    const parsed = JSON.parse(raw) as Partial<ReciteStore>;
    if (parsed.version !== 1 || !parsed.records || typeof parsed.records !== "object") {
      return emptyStore(scheme);
    }
    return {
      version: 1,
      scheme,
      records: parsed.records,
      totalSessions: Number(parsed.totalSessions) || 0,
      totalReviews: Number(parsed.totalReviews) || 0,
      bestStreak: Number(parsed.bestStreak) || 0,
      updatedAt: Number(parsed.updatedAt) || Date.now(),
    };
  } catch {
    return emptyStore(scheme);
  }
}

export function saveReciteStore(store: ReciteStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(store.scheme), JSON.stringify({ ...store, updatedAt: Date.now() }));
  } catch {
    // 忽略隐私模式或配额异常
  }
}

export function isWeakRecord(rec: RootProgress | undefined): boolean {
  if (!rec) return false;
  if (rec.err > 0 && rec.level <= 2) return true;
  if (rec.lapses >= 2 && rec.level <= 3) return true;
  if (rec.ok + rec.err >= 2 && rec.avgMs > 2400 && rec.level <= 3) return true;
  return false;
}

export function isDueRecord(rec: RootProgress | undefined, now: number): boolean {
  if (!rec || rec.level <= 0) return false;
  return rec.nextDue <= now;
}

export interface GradeOutcome {
  nextStore: ReciteStore;
  prevLevel: number;
  nextLevel: number;
  speedTag: "reflex" | "fast" | "steady" | "slow" | "miss";
}

export function gradeRootAnswer(
  store: ReciteStore,
  rIdx: number,
  ok: boolean,
  peeked: boolean,
  elapsedMs: number,
  currentStreak: number,
): GradeOutcome {
  const now = Date.now();
  const clampedMs = Math.max(120, Math.min(12000, Math.round(elapsedMs)));
  const prev: RootProgress = store.records[rIdx] ?? {
    level: 0,
    nextDue: 0,
    ok: 0,
    err: 0,
    lapses: 0,
    avgMs: 0,
    lastAt: 0,
  };

  let nextLevel = prev.level;
  let nextDue = now;
  let speedTag: GradeOutcome["speedTag"] = "steady";

  if (ok && !peeked) {
    if (clampedMs <= 900) {
      speedTag = "reflex";
      nextLevel = Math.min(6, prev.level === 0 ? 2 : prev.level + 2);
      nextDue = now + INTERVALS_MS[nextLevel]!;
    } else if (clampedMs <= 2100) {
      speedTag = "fast";
      nextLevel = Math.min(6, prev.level + 1);
      nextDue = now + INTERVALS_MS[nextLevel]!;
    } else {
      speedTag = "slow";
      nextLevel = prev.level === 0 ? 1 : prev.level;
      nextDue = now + Math.min(INTERVALS_MS[nextLevel]!, 30 * 60 * 1000);
    }
  } else {
    speedTag = "miss";
    nextLevel = prev.level <= 1 ? 1 : Math.max(1, prev.level - 2);
    nextDue = now + INTERVALS_MS[1]!;
  }

  const prevSamples = prev.ok + prev.err;
  const avgMs =
    prevSamples === 0
      ? clampedMs
      : Math.round(prev.avgMs * 0.65 + clampedMs * 0.35);

  const nextRec: RootProgress = {
    level: nextLevel,
    nextDue,
    ok: prev.ok + (ok && !peeked ? 1 : 0),
    err: prev.err + (ok && !peeked ? 0 : 1),
    lapses: prev.lapses + (ok && !peeked ? 0 : prev.level >= 2 ? 1 : 0),
    avgMs,
    lastAt: now,
  };

  const nextStore: ReciteStore = {
    ...store,
    records: { ...store.records, [rIdx]: nextRec },
    totalReviews: store.totalReviews + 1,
    bestStreak: Math.max(store.bestStreak, ok && !peeked ? currentStreak + 1 : currentStreak),
    updatedAt: now,
  };

  return { nextStore, prevLevel: prev.level, nextLevel, speedTag };
}

export function computeKeyMastery(idx: SchemeIndex, store: ReciteStore, now = Date.now()): Map<string, KeyMasteryStat> {
  const out = new Map<string, KeyMasteryStat>();
  for (const key of "abcdefghijklmnopqrstuvwxyz") {
    const roots = idx.keyRoots.get(key) ?? [];
    let learned = 0, mastered = 0, reflex = 0, weak = 0, due = 0, msSum = 0, msCnt = 0;
    let levelSum = 0;
    for (const r of roots) {
      const rec = store.records[r.rIdx];
      if (!rec || rec.level <= 0) continue;
      learned++;
      levelSum += Math.min(4, rec.level);
      if (rec.level >= 3) mastered++;
      if (rec.level >= 5) reflex++;
      if (isWeakRecord(rec)) weak++;
      if (isDueRecord(rec, now)) due++;
      if (rec.avgMs > 0) {
        msSum += rec.avgMs;
        msCnt++;
      }
    }
    const pct = roots.length ? Math.round((levelSum / (roots.length * 4)) * 100) : 0;
    out.set(key, {
      key,
      total: roots.length,
      learned,
      mastered,
      reflex,
      weak,
      due,
      avgMs: msCnt ? Math.round(msSum / msCnt) : 0,
      pct,
    });
  }
  return out;
}

export function computeOverallMastery(idx: SchemeIndex, store: ReciteStore, now = Date.now()) {
  const roots = [...idx.rootInfo.values()];
  let learned = 0, mastered = 0, reflex = 0, weak = 0, due = 0, msSum = 0, msCnt = 0;
  for (const r of roots) {
    const rec = store.records[r.rIdx];
    if (!rec || rec.level <= 0) continue;
    learned++;
    if (rec.level >= 3) mastered++;
    if (rec.level >= 5) reflex++;
    if (isWeakRecord(rec)) weak++;
    if (isDueRecord(rec, now)) due++;
    if (rec.avgMs > 0) {
      msSum += rec.avgMs;
      msCnt++;
    }
  }
  return {
    total: roots.length,
    learned,
    mastered,
    reflex,
    weak,
    due,
    avgMs: msCnt ? Math.round(msSum / msCnt) : 0,
    pct: roots.length ? Math.round((mastered / roots.length) * 100) : 0,
  };
}

export function filterRootsByScope(
  idx: SchemeIndex,
  scope: ReciteScope,
  selectedKeys: Set<string>,
  store: ReciteStore,
): RootInfo[] {
  const all = [...idx.rootInfo.values()];
  if (scope === "keys" && selectedKeys.size > 0) {
    return all.filter((r) => selectedKeys.has(r.d));
  }
  if (scope === "home") return all.filter((r) => ROW_KEYS.home.includes(r.d as (typeof ROW_KEYS.home)[number]));
  if (scope === "top") return all.filter((r) => ROW_KEYS.top.includes(r.d as (typeof ROW_KEYS.top)[number]));
  if (scope === "bottom") return all.filter((r) => ROW_KEYS.bottom.includes(r.d as (typeof ROW_KEYS.bottom)[number]));
  if (scope === "left") return all.filter((r) => LEFT_KEYS.has(r.d));
  if (scope === "right") return all.filter((r) => !LEFT_KEYS.has(r.d));
  if (scope === "core") return all.slice().sort((a, b) => b.uses - a.uses).slice(0, 180);
  if (scope === "trad") {
    const trads = all.filter((r) => r.isTrad);
    return trads.length ? trads : all.slice().sort((a, b) => b.uses - a.uses).slice(0, 120);
  }
  if (scope === "weak") {
    const weaks = all.filter((r) => isWeakRecord(store.records[r.rIdx]));
    return weaks;
  }
  return all;
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

/** 按艾宾浩斯优先级编排一轮背诵队列：错根 > 到期复习 > 高频未学新根 > 巩固复习 */
export function buildReciteQueue(
  pool: RootInfo[],
  store: ReciteStore,
  batchSize: number, // 0 = 全部
  now = Date.now(),
): RootInfo[] {
  if (!pool.length) return [];
  const weak: RootInfo[] = [];
  const due: RootInfo[] = [];
  const unseen: RootInfo[] = [];
  const rest: RootInfo[] = [];

  for (const r of pool) {
    const rec = store.records[r.rIdx];
    if (!rec || rec.level <= 0) {
      unseen.push(r);
    } else if (isWeakRecord(rec)) {
      weak.push(r);
    } else if (isDueRecord(rec, now)) {
      due.push(r);
    } else {
      rest.push(r);
    }
  }

  // 错根按错误次数降序；到期按逾期最久优先；新根按构字频次降序先背核心；其余按掌握度低优先
  weak.sort((a, b) => (store.records[b.rIdx]?.err ?? 0) - (store.records[a.rIdx]?.err ?? 0) || b.uses - a.uses);
  due.sort((a, b) => (store.records[a.rIdx]?.nextDue ?? 0) - (store.records[b.rIdx]?.nextDue ?? 0));
  unseen.sort((a, b) => b.uses - a.uses);
  rest.sort((a, b) => (store.records[a.rIdx]?.level ?? 0) - (store.records[b.rIdx]?.level ?? 0) || b.uses - a.uses);

  const ordered = [...weak, ...due, ...unseen, ...rest];
  const limit = batchSize > 0 ? Math.min(batchSize, ordered.length) : ordered.length;
  const picked = ordered.slice(0, limit);
  // 对本轮抽出的题做适度洗牌（保留前 2 题为高优错根/到期，防止机械背顺序）
  if (picked.length > 4) {
    const head = picked.slice(0, 2);
    const tail = shuffleInPlace(picked.slice(2));
    return [...head, ...tail];
  }
  return shuffleInPlace(picked);
}

// 轻量零依赖 Web Audio 反馈音效
let audioCtx: AudioContext | null = null;
export function playReciteSound(kind: "ok" | "reflex" | "err" | "done"): void {
  if (typeof window === "undefined") return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") void audioCtx.resume();

    const now = audioCtx.currentTime;
    const playNote = (freq: number, start: number, dur: number, vol: number, type: OscillatorType = "sine") => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    if (kind === "ok") {
      playNote(660, now, 0.075, 0.06, "triangle");
    } else if (kind === "reflex") {
      playNote(740, now, 0.065, 0.055, "triangle");
      playNote(987.77, now + 0.045, 0.09, 0.055, "sine");
    } else if (kind === "err") {
      playNote(210, now, 0.12, 0.07, "sawtooth");
    } else if (kind === "done") {
      playNote(523.25, now, 0.1, 0.06, "triangle");
      playNote(659.25, now + 0.08, 0.1, 0.06, "triangle");
      playNote(783.99, now + 0.16, 0.16, 0.07, "sine");
    }
  } catch {
    // 忽略音频策略拦截
  }
}
