/* ==================== QINGJIAN SHARED CHROME & FULL RUNTIME ENGINE ==================== */
(() => {
  const QWERTY = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const LEFT_KEYS = new Set("qwertasdfgzxcvb".split(""));
  const STROKE_LABELS = { h: "横(h)", s: "竖(s)", p: "撇(p)", d: "点(d)", z: "折(z)" };
  const CN_PUNCT = { ",": "，", ".": "。", "?": "？", "!": "！", ":": "：", ";": "；", "\\": "、", "(": "（", ")": "）", "[": "「", "]": "」" };

  const PASSAGES = [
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
  ];

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ==================== FLOATING NAVBAR & THEME CHROME ==================== */
  function renderNavbar(activePage) {
    const isCur = (p) => (activePage === p ? ' aria-current="page"' : "");
    const html = `
      <div class="nav-wrap">
        <div class="nav-shell">
          <div class="nav-bar">
            <a class="nav-logo" href="./index.html" aria-label="青简输入法首页">
              <svg class="nav-logo-mark" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="nav-qj-g" x1="8" y1="56" x2="56" y2="8" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#059669"/>
                    <stop offset="55%" stop-color="#0d9488"/>
                    <stop offset="100%" stop-color="#0284c7"/>
                  </linearGradient>
                </defs>
                <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#nav-qj-g)"/>
                <rect x="17" y="15" width="9" height="34" rx="4.5" fill="#fff"/>
                <rect x="30" y="15" width="9" height="23" rx="4.5" fill="#fff"/>
                <circle cx="34.5" cy="44.5" r="4.5" fill="#a7f3d0"/>
                <rect x="43" y="21" width="6" height="28" rx="3" fill="#fff" fill-opacity="0.65"/>
              </svg>
              <span class="nav-logo-text">青简</span>
            </a>

            <nav class="nav-actions" aria-label="主导航">
              <a class="nav-link" href="./tutorial.html"${isCur("tutorial")}>教程</a>
              <a class="nav-link" href="./roots.html"${isCur("roots")}>字根</a>
              <a class="nav-link" href="./search.html"${isCur("search")}>查询</a>
              <button class="nav-link" type="button" data-trigger="practice" aria-expanded="false" aria-controls="nav-practice"${isCur("practice")}>练习</button>
              <a class="nav-link nav-link-accent" href="./index.html#ecosystem">生态下载</a>
              <button class="nav-menu-btn" type="button" data-trigger="more" aria-label="更多导航与主题" aria-expanded="false" aria-controls="nav-more">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <circle cx="5" cy="12" r="1.75"></circle>
                  <circle cx="12" cy="12" r="1.75"></circle>
                  <circle cx="19" cy="12" r="1.75"></circle>
                </svg>
              </button>
            </nav>
          </div>

          <div id="nav-practice" class="nav-dropdown" data-open="false" aria-hidden="true">
            <div class="nav-panel">
              <section>
                <h2 class="nav-cat-tag">入门练习</h2>
                <div class="nav-panel-list">
                  <a class="nav-panel-link" href="./practice.html?mode=base">
                    <strong>基础字根练习</strong>
                    <span>间隔重复记忆，快速掌握 612 字根大/小码</span>
                  </a>
                  <a class="nav-panel-link" href="./practice.html?mode=split">
                    <strong>必拆字练习</strong>
                    <span>高频核心字拆根特训，四码键槽直觉敲击</span>
                  </a>
                </div>
              </section>
              <section>
                <h2 class="nav-cat-tag violet">跟打与试打</h2>
                <div class="nav-panel-list">
                  <a class="nav-panel-link" href="./practice.html?mode=type">
                    <strong>赛文跟打练习</strong>
                    <span>内置《冰灯》等 6 篇文段，实时速度与拆字提示</span>
                  </a>
                  <a class="nav-panel-link" href="./practice.html?mode=free">
                    <strong>在线自由试打</strong>
                    <span>零安装 10.2 万字 + 20 万词 + Rime 遮罩实测</span>
                  </a>
                </div>
              </section>
            </div>
          </div>

          <div id="nav-more" class="nav-dropdown" data-open="false" aria-hidden="true">
            <div class="nav-panel">
              <section>
                <h2 class="nav-cat-tag">站点与配置</h2>
                <div class="nav-panel-list">
                  <a class="nav-panel-link" href="./index.html">
                    <strong>青简官网首页</strong>
                    <span>方案特性、取码演示与 11.68 亿字横评</span>
                  </a>
                  <a class="nav-panel-link" href="./tutorial.html"${isCur("tutorial")}>
                    <strong>完整方案教程</strong>
                    <span>四码规则、宇浩同源拆分、禁手与 Rime 遮罩</span>
                  </a>
                  <a class="nav-panel-link" target="_blank" rel="noreferrer" href="https://github.com/RigelNana/rime">
                    <strong>Rime 跨平台配置库</strong>
                    <span>小狼毫 / 鼠须管 / 元书 / 同文 / Fcitx5</span>
                    <span class="nav-ext">↗</span>
                  </a>
                  <a class="nav-panel-link" target="_blank" rel="noreferrer" href="https://github.com/RigelNana/rime/archive/refs/heads/main.zip">
                    <strong>下载最新 ZIP 方案包</strong>
                    <span>解压即用，内置 ReverseDb 高速引擎</span>
                    <span class="nav-ext">↗</span>
                  </a>
                </div>
              </section>
              <section>
                <h2 class="nav-cat-tag violet">上游开源生态</h2>
                <div class="nav-panel-list">
                  <a class="nav-panel-link" target="_blank" rel="noreferrer" href="https://github.com/hanzi-chai/hanzi-chai">
                    <strong>hanzi-chai</strong>
                    <span>汉字字形拆分基础数据</span>
                    <span class="nav-ext">↗</span>
                  </a>
                  <a class="nav-panel-link" target="_blank" rel="noreferrer" href="https://github.com/hanzi-chai/libchai">
                    <strong>libchai</strong>
                    <span>开源算码与评测算法库</span>
                    <span class="nav-ext">↗</span>
                  </a>
                  <a class="nav-panel-link" target="_blank" rel="noreferrer" href="https://github.com/RigelNana/qingjian">
                    <strong>青简官网源码</strong>
                    <span>GitHub Pages 仓库</span>
                    <span class="nav-ext">↗</span>
                  </a>
                </div>
              </section>
              <div class="nav-panel-footer">
                <div class="nav-ver-badge">
                  <span class="nav-ver-dot"></span>
                  <span>青简 v2 · 鸣玉简 / 和鸣繁</span>
                </div>
                <div class="theme-picker" title="切换界面外观">
                  <svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4"></circle>
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
                  </svg>
                  <svg class="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
                  </svg>
                  <span id="theme-label">跟随系统</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6"></path>
                  </svg>
                  <select id="theme-select" aria-label="切换主题">
                    <option value="light">浅色</option>
                    <option value="dark">深色</option>
                    <option value="system">跟随系统</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    const slot = document.getElementById("qj-navbar");
    if (slot) slot.innerHTML = html;
    else document.body.insertAdjacentHTML("afterbegin", html);
  }

  function initChrome(activePage) {
    renderNavbar(activePage);

    const triggers = document.querySelectorAll("[data-trigger]");
    const dropdowns = {
      practice: document.getElementById("nav-practice"),
      more: document.getElementById("nav-more"),
    };
    function closeDrops() {
      for (const k of Object.keys(dropdowns)) {
        dropdowns[k]?.setAttribute("data-open", "false");
        dropdowns[k]?.setAttribute("aria-hidden", "true");
      }
      triggers.forEach((b) => b.setAttribute("aria-expanded", "false"));
    }
    triggers.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const k = btn.dataset.trigger;
        const open = dropdowns[k].getAttribute("data-open") === "true";
        closeDrops();
        if (!open) {
          dropdowns[k].setAttribute("data-open", "true");
          dropdowns[k].setAttribute("aria-hidden", "false");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-shell")) closeDrops();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrops();
    });

    // Theme management
    const themeSel = document.getElementById("theme-select");
    const themeLbl = document.getElementById("theme-label");
    const NAMES = { light: "浅色", dark: "深色", system: "跟随系统" };
    function getSavedTheme() {
      try {
        const q = new URLSearchParams(location.search).get("theme");
        if (q === "light" || q === "dark") return q;
        const t = localStorage.getItem("qingjian-theme");
        return t === "light" || t === "dark" ? t : "system";
      } catch { return "system"; }
    }
    function applyTheme(mode, persist = true) {
      const dark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.classList.toggle("dark", dark);
      if (themeSel) themeSel.value = mode;
      if (themeLbl) themeLbl.textContent = NAMES[mode] || "跟随系统";
      if (persist) {
        try {
          if (mode === "system") localStorage.removeItem("qingjian-theme");
          else localStorage.setItem("qingjian-theme", mode);
        } catch {}
      }
    }
    applyTheme(getSavedTheme(), false);
    themeSel?.addEventListener("change", () => applyTheme(themeSel.value, true));
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (getSavedTheme() === "system") applyTheme("system", false);
    });

    // Glass glare pointer tracker
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.addEventListener("pointermove", (e) => {
        const card = e.target.closest?.('.glass-card[data-interactive="true"]');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--glass-x", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        card.style.setProperty("--glass-y", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      });
    }
  }

  /* ==================== QINGJIAN CORE ENGINE (102,389 CHARS + 240K WORDS) ==================== */
  let LOAD_PROMISE = null;
  let DATA = null;
  let CHARS = [];
  const CHAR_IDX = new Map();
  let CHAR_FREQ = null;
  let CHAR_MASK = null;
  let SP612 = [];
  let WORDS_SIMP = [];
  let WORDS_TRAD = [];
  let WORD_C_SIMP = null;
  let WORD_C_TRAD = null;
  const IDX_CACHE = new Map();

  function decodeSplitSeq(enc) {
    const n = enc.length >> 1;
    const out = new Array(n);
    for (let i = 0; i < n; i++) {
      out[i] = ((enc.charCodeAt(i * 2) - 65) << 5) | (enc.charCodeAt(i * 2 + 1) - 65);
    }
    return out;
  }

  function packCode(str) {
    let v = 0;
    for (let i = 0; i < str.length; i++) v = (v << 5) | (str.charCodeAt(i) - 96);
    return v;
  }

  function pack4Chars(a, b, c, d) {
    return (a << 15) | (b << 10) | (c << 5) | d;
  }

  function unpackCode(v) {
    let s = "";
    while (v > 0) {
      s = String.fromCharCode(96 + (v & 31)) + s;
      v >>>= 5;
    }
    return s;
  }

  function lvName(lv) { return lv === 1 ? "一简" : lv === 2 ? "二简" : "三简"; }

  const PUA_REMAP = { 0xf000: 0xec05, 0xf003: 0xec03, 0xf004: 0xe0d1, 0xf00a: 0xe1a6, 0xf00b: 0xe1a7 };
  const STROKE_CHAR = { "1": "一", "2": "丨", "3": "丿", "4": "丶", "5": "乙", "6": "乚" };

  function renderGlyph(rIdx, sizePx = 22, extraClass = "") {
    const r = DATA?.roots[rIdx];
    if (!r) return "";
    const id = r[0];
    if (id === "卄") return `<span class="gch ${extraClass}" style="font-size:${sizePx}px">艹</span>`;
    if (STROKE_CHAR[id]) return `<span class="gch ${extraClass}" style="font-size:${sizePx}px">${STROKE_CHAR[id]}</span>`;
    const cp = id.codePointAt(0);
    if (cp >= 0xe000 && cp <= 0xf8ff) {
      const ch = String.fromCodePoint(PUA_REMAP[cp] || cp);
      return `<span class="gch gch-pua ${extraClass}" style="font-size:${sizePx}px">${ch}</span>`;
    }
    return `<span class="gch ${extraClass}" style="font-size:${sizePx}px">${esc(id)}</span>`;
  }

  async function load() {
    if (DATA) return DATA;
    if (LOAD_PROMISE) return LOAD_PROMISE;
    LOAD_PROMISE = (async () => {
      const res = await fetch("./assets/qingjian-data.bin");
      if (!res.ok) throw new Error(`数据加载失败 (${res.status})`);
      const ds = new DecompressionStream("gzip");
      const text = await new Response(res.body.pipeThrough(ds)).text();
      DATA = JSON.parse(text);

      CHARS = DATA.chars.split("\n");
      CHAR_FREQ = Int32Array.from(DATA.charFreqs);
      CHAR_MASK = Uint8Array.from(DATA.charMasks);
      SP612 = DATA.sp612.split("\n");
      for (let i = 0; i < CHARS.length; i++) CHAR_IDX.set(CHARS[i], i);

      const parseWords = (raw) => {
        const lines = raw ? raw.split("\n") : [];
        const arr = new Array(lines.length);
        const cIdx = new Int32Array(lines.length * 4);
        for (let i = 0; i < lines.length; i++) {
          const l = lines[i];
          const t = l.indexOf("\t");
          const w = l.slice(0, t);
          const f = Number(l.slice(t + 1));
          arr[i] = { w, f };
          const cs = [...w];
          const o = i * 4;
          cIdx[o] = CHAR_IDX.get(cs[0]);
          cIdx[o + 1] = CHAR_IDX.get(cs[1]);
          cIdx[o + 2] = cs.length >= 3 ? CHAR_IDX.get(cs[2]) : -1;
          cIdx[o + 3] = cs.length >= 4 ? CHAR_IDX.get(cs[cs.length - 1]) : -1;
        }
        return [arr, cIdx];
      };
      [WORDS_SIMP, WORD_C_SIMP] = parseWords(DATA.wordsSimp);
      [WORDS_TRAD, WORD_C_TRAD] = parseWords(DATA.wordsTrad);
      return DATA;
    })();
    return LOAD_PROMISE;
  }

  function getWordCodeStr(word, charA, charB) {
    const cs = [...word];
    const ids = cs.map((c) => CHAR_IDX.get(c));
    if (ids.some((x) => x === undefined)) return "";
    const ch = (v) => String.fromCharCode(96 + v);
    if (ids.length === 2) return ch(charA[ids[0]]) + ch(charB[ids[0]]) + ch(charA[ids[1]]) + ch(charB[ids[1]]);
    if (ids.length === 3) return ch(charA[ids[0]]) + ch(charA[ids[1]]) + ch(charA[ids[2]]) + ch(charB[ids[2]]);
    return ch(charA[ids[0]]) + ch(charA[ids[1]]) + ch(charA[ids[2]]) + ch(charA[ids[ids.length - 1]]);
  }

  function getIndex(schemeId = "mingyu") {
    if (IDX_CACHE.has(schemeId)) return IDX_CACHE.get(schemeId);
    const sc = DATA.schemes.find((s) => s.id === schemeId) || DATA.schemes[0];
    const t0 = performance.now();

    const rootD = new Uint8Array(620);
    const rootX1 = new Uint8Array(620);
    const rootX2 = new Uint8Array(620);
    const rootX3 = new Uint8Array(620);
    const strokeKey = (ch) => ({ "1": "h", "2": "s", "3": "p", "4": "d", "5": "z", "6": "z" }[ch] || "h");
    const rootInfo = new Map();
    const groupsMap = new Map();
    const keyRoots = new Map();
    for (const ch of "abcdefghijklmnopqrstuvwxyz") keyRoots.set(ch, []);

    for (const [rIdx, d, x1, x2, uses, grp, isTrad] of sc.layout) {
      const st = (DATA.roots[rIdx]?.[2]) || "1";
      const x3 = strokeKey(st[st.length - 1]);
      rootD[rIdx] = d.charCodeAt(0) - 96;
      rootX1[rIdx] = x1.charCodeAt(0) - 96;
      rootX2[rIdx] = x2.charCodeAt(0) - 96;
      rootX3[rIdx] = x3.charCodeAt(0) - 96;
      const info = { rIdx, d, x1, x2, x3, uses, grp, isTrad, root: DATA.roots[rIdx] };
      rootInfo.set(rIdx, info);
      let g = groupsMap.get(grp);
      if (!g) groupsMap.set(grp, (g = []));
      g.push(rIdx);
      keyRoots.get(d)?.push(info);
    }

    const nChars = CHARS.length;
    const charA = new Uint8Array(nChars);
    const charB = new Uint8Array(nChars);
    const charFullInt = new Uint32Array(nChars);
    const charFullLen = new Uint8Array(nChars);
    const shortBuckets = new Map();
    const fullBuckets = new Map();
    const rootExamples = new Map();

    const pushBucket = (map, key, val) => {
      let arr = map.get(key);
      if (!arr) map.set(key, (arr = []));
      arr.push(val);
    };

    for (let i = 0; i < nChars; i++) {
      const enc = SP612[i];
      const n = enc.length >> 1;
      const r0 = ((enc.charCodeAt(0) - 65) << 5) | (enc.charCodeAt(1) - 65);
      let a, b, c, d, codeInt, clen;
      if (n === 1) {
        a = rootD[r0]; b = rootX1[r0]; c = rootX2[r0]; d = rootX3[r0];
        codeInt = (a << 15) | (b << 10) | (c << 5) | d;
        clen = 4;
        pushBucket(fullBuckets, codeInt, i);
      } else if (n === 2) {
        const r1 = ((enc.charCodeAt(2) - 65) << 5) | (enc.charCodeAt(3) - 65);
        a = rootD[r0]; b = rootD[r1]; c = rootX1[r1]; d = rootX1[r0];
        codeInt = pack4Chars(a, b, c, d);
        clen = 4;
        pushBucket(fullBuckets, codeInt, i);
      } else if (n === 3) {
        const r1 = ((enc.charCodeAt(2) - 65) << 5) | (enc.charCodeAt(3) - 65);
        const r2 = ((enc.charCodeAt(4) - 65) << 5) | (enc.charCodeAt(5) - 65);
        a = rootD[r0]; b = rootD[r1]; c = rootD[r2]; d = rootX1[r2];
        codeInt = pack4Chars(a, b, c, d);
        clen = 4;
        pushBucket(fullBuckets, codeInt, i);
      } else {
        const r1 = ((enc.charCodeAt(2) - 65) << 5) | (enc.charCodeAt(3) - 65);
        const r2 = ((enc.charCodeAt(4) - 65) << 5) | (enc.charCodeAt(5) - 65);
        const rL = ((enc.charCodeAt((n - 1) * 2) - 65) << 5) | (enc.charCodeAt((n - 1) * 2 + 1) - 65);
        a = rootD[r0]; b = rootD[r1]; c = rootD[r2]; d = rootD[rL];
        codeInt = pack4Chars(a, b, c, d);
        clen = 4;
        pushBucket(fullBuckets, codeInt, i);
      }
      charA[i] = a; charB[i] = b; charFullInt[i] = codeInt; charFullLen[i] = clen;

      if (CHAR_MASK[i] & 15) {
        for (let k = 0; k < n; k++) {
          const rk = ((enc.charCodeAt(k * 2) - 65) << 5) | (enc.charCodeAt(k * 2 + 1) - 65);
          let ex = rootExamples.get(rk);
          if (!ex) rootExamples.set(rk, (ex = []));
          if (ex.length < 40) ex.push(i);
        }
      }
    }

    for (const [rk, ex] of rootExamples) {
      ex.sort((a, b) => CHAR_FREQ[b] - CHAR_FREQ[a]);
      if (ex.length > 18) ex.length = 18;
    }

    const shortLevelByChar = new Uint8Array(nChars);
    const shortCodeByChar = new Map();
    const jian1ByKey = new Map();
    for (const [lv, raw] of [[1, sc.s1], [2, sc.s2], [3, sc.s3]]) {
      if (!raw) continue;
      for (const pair of raw.split(",")) {
        const p = pair.indexOf(":");
        const code = pair.slice(0, p);
        const ci = Number(pair.slice(p + 1));
        shortLevelByChar[ci] = lv;
        shortCodeByChar.set(ci, code);
        if (lv === 1) jian1ByKey.set(code, CHARS[ci]);
        pushBucket(shortBuckets, packCode(code), -1 - ci);
      }
    }

    const jianCiBuckets = new Map();
    const jianCiByWord = new Map();
    if (sc.jianci) {
      for (const line of sc.jianci.split("\n")) {
        if (!line) continue;
        const [c3, w, fS] = line.split("\t");
        const p3 = packCode(c3);
        const item = { w, c3, f: Number(fS) || 10 };
        let arr = jianCiBuckets.get(p3);
        if (!arr) jianCiBuckets.set(p3, (arr = []));
        arr.push(item);
        if (!jianCiByWord.has(w)) jianCiByWord.set(w, c3);
      }
    }

    for (let w = 0; w < WORDS_SIMP.length; w++) {
      const o = w * 4;
      const c0 = WORD_C_SIMP[o], c1 = WORD_C_SIMP[o + 1], c2 = WORD_C_SIMP[o + 2], c3 = WORD_C_SIMP[o + 3];
      const codeInt = c2 < 0
        ? pack4Chars(charA[c0], charB[c0], charA[c1], charB[c1])
        : c3 < 0
        ? pack4Chars(charA[c0], charA[c1], charA[c2], charB[c2])
        : pack4Chars(charA[c0], charA[c1], charA[c2], charA[c3]);
      pushBucket(fullBuckets, codeInt, 1000000 + w);
    }
    if (sc.isMix) {
      for (let w = 0; w < WORDS_TRAD.length; w++) {
        const o = w * 4;
        const c0 = WORD_C_TRAD[o], c1 = WORD_C_TRAD[o + 1], c2 = WORD_C_TRAD[o + 2], c3 = WORD_C_TRAD[o + 3];
        const codeInt = c2 < 0
          ? pack4Chars(charA[c0], charB[c0], charA[c1], charB[c1])
          : c3 < 0
          ? pack4Chars(charA[c0], charA[c1], charA[c2], charB[c2])
          : pack4Chars(charA[c0], charA[c1], charA[c2], charA[c3]);
        pushBucket(fullBuckets, codeInt, 2000000 + w);
      }
    }

    const wordSet = new Map();
    for (let w = 0; w < WORDS_SIMP.length; w++) wordSet.set(WORDS_SIMP[w].w, { code: getWordCodeStr(WORDS_SIMP[w].w, charA, charB), f: WORDS_SIMP[w].f });
    if (sc.isMix) {
      for (let w = 0; w < WORDS_TRAD.length; w++) wordSet.set(WORDS_TRAD[w].w, { code: getWordCodeStr(WORDS_TRAD[w].w, charA, charB), f: WORDS_TRAD[w].f });
    }

    const idx = {
      sc, rootInfo, groupsMap, keyRoots, rootExamples, jian1ByKey,
      charA, charB, charFullInt, charFullLen,
      shortLevelByChar, shortCodeByChar,
      shortBuckets, fullBuckets, jianCiBuckets, jianCiByWord, wordSet,
      buildMs: Math.round(performance.now() - t0),
    };
    IDX_CACHE.set(sc.id, idx);
    return idx;
  }

  function queryCandidates(code, schemeId = "mingyu", opts = {}) {
    if (!code) return [];
    const idx = getIndex(schemeId);
    const sc = idx.sc;
    const shortMode = opts.shortMode || "cjbcq";
    const charsetMask = opts.charsetMask || "basic";
    const wordMode = opts.wordMode !== false;
    const jianciMode = !!opts.jianciMode;
    const wantComp = opts.wantComp !== false;
    const len = code.length;
    const pCode = packCode(code);

    const out = [];
    const seenText = new Set();

    const charPassMask = (ci) => {
      if (charsetMask === "full_100k") return true;
      const m = CHAR_MASK[ci];
      if (m & 4) return true;
      if (sc.isMix && (m & 8)) return true;
      if (charsetMask === "basic") {
        const cp = CHARS[ci].codePointAt(0) || 0;
        if (cp >= 0x4E00 && cp <= 0x9FFF) return true;
      }
      return false;
    };

    const charGuardWeight = (ci) => {
      const m = CHAR_MASK[ci];
      const f = CHAR_FREQ[ci];
      if ((m & 1) && (m & 4)) return 100000000 + f;
      if (sc.isMix && (m & 8) && !(m & 4)) return 50000000 + f;
      if (m & 2) return f * 2 + 200;
      if (m & 4) return f + 30;
      return 1 + f * 1e-6;
    };

    if (len <= 3) {
      const raw = idx.shortBuckets.get(pCode) || [];
      for (const item of raw) {
        const isShort = item < 0;
        const ci = isShort ? (-1 - item) : item;
        const txt = CHARS[ci];
        if (seenText.has(txt)) continue;
        if (!isShort && !charPassMask(ci)) continue;
        const slv = idx.shortLevelByChar[ci];
        let w = isShort ? (200000000 + CHAR_FREQ[ci]) : charGuardWeight(ci);
        let tag = isShort ? lvName(len) : "3码全";
        if (!isShort && slv && slv < len) {
          if (shortMode === "cjbcq") continue;
          if (shortMode === "cjrf") { w = 1; tag = "让全"; }
        }
        seenText.add(txt);
        out.push({ text: txt, isWord: false, ci, weight: w, tag, isTrad: !!(CHAR_MASK[ci] & 8) && !(CHAR_MASK[ci] & 4), comp: "" });
      }
      if (len === 3 && wordMode && jianciMode) {
        const jcs = idx.jianCiBuckets.get(pCode) || [];
        for (const jc of jcs) {
          if (seenText.has(jc.w)) continue;
          seenText.add(jc.w);
          out.push({ text: jc.w, isWord: true, ci: -1, weight: jc.f, tag: "三简词", isTrad: false, comp: "" });
        }
      }
      out.sort((a, b) => b.weight - a.weight);

      if (wantComp && len >= 2 && out.length < 5) {
        const comps = [];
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
              const wd = item >= 2000000 ? WORDS_TRAD[item - 2000000] : WORDS_SIMP[item - 1000000];
              if (wd.f < 4000 || seenText.has(wd.w)) continue;
              comps.push({ text: wd.w, isWord: true, ci: -1, weight: wd.f, tag: "词", isTrad: item >= 2000000, comp: unpackCode(base | suf).slice(len) });
            } else {
              if (!charPassMask(item)) continue;
              if (!(CHAR_MASK[item] & 1) && !(sc.isMix && (CHAR_MASK[item] & 8))) continue;
              const txt = CHARS[item];
              if (seenText.has(txt)) continue;
              comps.push({ text: txt, isWord: false, ci: item, weight: CHAR_FREQ[item] * 2, tag: "补全", isTrad: !!(CHAR_MASK[item] & 8) && !(CHAR_MASK[item] & 4), comp: unpackCode(base | suf).slice(len) });
            }
          }
        }
        comps.sort((a, b) => b.weight - a.weight);
        for (const c of comps.slice(0, 6 - out.length)) {
          if (!seenText.has(c.text)) { seenText.add(c.text); out.push(c); }
        }
      }
      return out;
    }

    const raw = idx.fullBuckets.get(pCode) || [];
    for (const item of raw) {
      if (item >= 1000000) {
        if (!wordMode) continue;
        const isTrW = item >= 2000000;
        const wd = isTrW ? WORDS_TRAD[item - 2000000] : WORDS_SIMP[item - 1000000];
        if (seenText.has(wd.w)) continue;
        seenText.add(wd.w);
        out.push({ text: wd.w, isWord: true, ci: -1, weight: wd.f, tag: isTrW ? "繁词" : "词", isTrad: isTrW, comp: "" });
      } else {
        const ci = item;
        if (!charPassMask(ci)) continue;
        const txt = CHARS[ci];
        if (seenText.has(txt)) continue;
        const slv = idx.shortLevelByChar[ci];
        let w = charGuardWeight(ci);
        let tag = (CHAR_MASK[ci] & 4) ? "字" : (CHAR_MASK[ci] & 8) ? "繁" : "僻";
        if (slv && slv < 4) {
          if (shortMode === "cjbcq") continue;
          if (shortMode === "cjrf") { w = 1 + CHAR_FREQ[ci] * 1e-7; tag = "让全"; }
        }
        seenText.add(txt);
        out.push({ text: txt, isWord: false, ci, weight: w, tag, isTrad: !!(CHAR_MASK[ci] & 8) && !(CHAR_MASK[ci] & 4), comp: "" });
      }
    }
    out.sort((a, b) => b.weight - a.weight);
    return out;
  }

  function lookupChar(ch, schemeId = "mingyu") {
    const ci = CHAR_IDX.get(ch);
    if (ci === undefined) return null;
    const idx = getIndex(schemeId);
    const seq = decodeSplitSeq(SP612[ci]);
    const roots = seq.map((rIdx) => idx.rootInfo.get(rIdx));
    const full = unpackCode(idx.charFullInt[ci]);
    const shortLv = idx.shortLevelByChar[ci];
    const shortCode = shortLv ? idx.shortCodeByChar.get(ci) : null;
    const mask = CHAR_MASK[ci];
    const freq = CHAR_FREQ[ci];

    let ruleTag = "";
    let formula = "";
    if (roots.length === 1) {
      const r = roots[0];
      ruleTag = "成字根（一码根）";
      formula = `大码 ${r.d} + 小码 ${r.x1} + 首笔 ${STROKE_LABELS[r.x2] || r.x2} + 末笔 ${STROKE_LABELS[r.x3] || r.x3} = ${full}`;
    } else if (roots.length === 2) {
      const [r0, r1] = roots;
      ruleTag = "两根字 (DDX2X1)";
      formula = `大1(${r0.d}) + 大2(${r1.d}) + 末小(${r1.x1}) + 首小(${r0.x1}) = ${full}`;
    } else if (roots.length === 3) {
      const [r0, r1, r2] = roots;
      ruleTag = "三根字 (DDDX)";
      formula = `大1(${r0.d}) + 大2(${r1.d}) + 大3(${r2.d}) + 末小(${r2.x1}) = ${full}`;
    } else {
      const r0 = roots[0], r1 = roots[1], r2 = roots[2], rL = roots[roots.length - 1];
      ruleTag = `${roots.length}根字 (一二三末)`;
      formula = `大1(${r0.d}) + 大2(${r1.d}) + 大3(${r2.d}) + 末大(${rL.d}) = ${full}`;
    }

    const bucket = queryCandidates(full, schemeId, { shortMode: "keep", charsetMask: "full_100k", wordMode: true, wantComp: false });
    const otherId = schemeId === "mingyu" ? "heming" : "mingyu";
    const otherIdx = getIndex(otherId);
    const otherFull = unpackCode(otherIdx.charFullInt[ci]);
    const otherShortLv = otherIdx.shortLevelByChar[ci];
    const otherShort = otherShortLv ? otherIdx.shortCodeByChar.get(ci) : null;

    return {
      ch, ci, seq, roots, full, shortLv, shortCode, mask, freq,
      ruleTag, formula, bucket,
      unicode: "U+" + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0"),
      other: { id: otherId, name: otherIdx.sc.name, full: otherFull, shortLv: otherShortLv, shortCode: otherShort },
    };
  }

  function lookupWord(word, schemeId = "mingyu") {
    const cs = [...word];
    if (cs.length < 2) return null;
    const idx = getIndex(schemeId);
    const code = getWordCodeStr(word, idx.charA, idx.charB);
    if (!code) return null;
    const inDict = idx.wordSet.get(word) || null;
    const jianCi = idx.jianCiByWord.get(word) || null;
    const parts = cs.map((c, i) => {
      const ci = CHAR_IDX.get(c);
      const a = String.fromCharCode(96 + idx.charA[ci]);
      const b = String.fromCharCode(96 + idx.charB[ci]);
      let take = "";
      if (cs.length === 2) take = a + b;
      else if (cs.length === 3) take = i < 2 ? a : a + b;
      else take = (i < 3 || i === cs.length - 1) ? a : "";
      return { ch: c, ci, ab: a + b, take };
    });
    const rule = cs.length === 2 ? "二字词（2+2）" : cs.length === 3 ? "三字词（1+1+2）" : "多字词（1+1+1+末1）";
    const bucket = queryCandidates(code, schemeId, { shortMode: "keep", charsetMask: "full_100k", wordMode: true, wantComp: false });
    return { word, code, jianCi, inDict, parts, rule, bucket };
  }

  window.QJ = {
    QWERTY, LEFT_KEYS, STROKE_LABELS, CN_PUNCT, PASSAGES,
    esc, lvName, initChrome, load, getIndex, renderGlyph,
    queryCandidates, lookupChar, lookupWord, decodeSplitSeq, packCode, unpackCode,
    get data() { return DATA; },
    get chars() { return CHARS; },
    get charIdx() { return CHAR_IDX; },
    get charFreq() { return CHAR_FREQ; },
    get charMask() { return CHAR_MASK; },
    get sp612() { return SP612; },
    get wordsSimp() { return WORDS_SIMP; },
    get wordsTrad() { return WORDS_TRAD; },
  };
})();
