'use strict';
/* 影库 VidLib v0.1 — 苹果CMS V10 聚合播放器（WebView + 原生抓取桥，无 CORS 限制）
   功能：多源聚合搜索 / 分类浏览 / 收藏 / 历史续播 / 倍速 / 清晰度与线路切换 / 源管理（手动添加 + TVBox 配置导入） */
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420"><rect width="300" height="420" fill="#23262e"/><text x="150" y="215" font-size="42" fill="#5a6274" text-anchor="middle">影库</text></svg>');

/* ---------------- 数据 ---------------- */
const DEFAULT_SOURCES = [
  { name: '如意资源', api: 'https://cj.rycjapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '无尽资源', api: 'https://api.wujinapi.me/api.php/provide/vod', enabled: true, core: true },
  { name: '墨斗资源', api: 'https://www.mdzyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '百度资源', api: 'https://api.apibdzy.com/api.php/provide/vod', enabled: true, core: true },
  { name: '360资源', api: 'https://360zyzz.com/api.php/provide/vod', enabled: true, core: true },
  { name: 'ikun资源', api: 'https://ikunzyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '森林资源', api: 'https://slapibf.com/api.php/provide/vod', enabled: true, adult: true },
  { name: '大众资源', api: 'https://cdn.dzzyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '巨量资源', api: 'https://api.juliang.live/api/provide/vod', enabled: true, core: true },
  { name: '嘿嘿资源', api: 'https://api.heiapi.cc/api.php/provide/vod', enabled: true },
  { name: '滴滴资源', api: 'https://api.ddapi.cc/api.php/provide/vod', enabled: true },
  { name: '155资源', api: 'https://155api.com/api.php/provide/vod', enabled: true },
  { name: '沙鱼资源', api: 'https://shayuapi.com/api.php/provide/vod', enabled: true },
  { name: '猫眼资源', api: 'https://maoyanzy.com/api.php/provide/vod', enabled: true },
  { name: '19资源', api: 'https://19q.cc/api.php/provide/vod', enabled: true, adult: true },
  { name: '杏吧资源', api: 'https://xingba222.com/api.php/provide/vod', enabled: true, adult: true },
  { name: '极品资源', api: 'https://jipinvip.com/api.php/provide/vod', enabled: true, adult: true },
  { name: '桃花资源', api: 'https://thzy1.me/api.php/provide/vod', enabled: true, adult: true },
  { name: '番茄资源', api: 'https://fqzy.me/api.php/provide/vod', enabled: true, adult: true },
  { name: '精品资源', api: 'https://www.jingpinx.com/api.php/provide/vod', enabled: true, adult: true },
  { name: '老色逼资源', api: 'https://apilsbzy1.com/api.php/provide/vod', enabled: true, adult: true },
  { name: '360TV', api: 'https://360zy.tv/api.php/provide/vod', enabled: true, core: true },
  { name: '魔都资源', api: 'https://caiji.moduapi.cc/api.php/provide/vod', enabled: true, core: true },
  { name: '红牛资源', api: 'https://www.hongniuzy2.com/api.php/provide/vod', enabled: true, core: true },
  { name: '爱奇艺资源', api: 'https://iqiyizyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '电影天堂资源', api: 'http://caiji.dyttzyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '量子资源', api: 'https://cj.lziapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '非凡资源', api: 'https://cj.ffzyapi.com/api.php/provide/vod', enabled: true, core: true },
  /* 2026-12-07 补充：GitHub 维护中的源表里挑的主流大源，逐个串行实测存活（total 见 source_research.md），做失效冗余 */
  { name: '暴风资源', api: 'https://bfzyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '茅台资源', api: 'https://caiji.maotaizy.cc/api.php/provide/vod', enabled: true, core: true },
  { name: '索尼资源', api: 'https://suoniapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '闪电资源', api: 'https://xsd.sdzyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '最大资源', api: 'https://api.zuidapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '鸭鸭资源', api: 'https://cj.yayazy.net/api.php/provide/vod', enabled: true, core: true },
  { name: '光速资源', api: 'https://api.guangsuapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '虎牙资源', api: 'https://www.huyaapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '天涯资源', api: 'https://tyyszyapi.com/api.php/provide/vod', enabled: true, core: true },
  /* 2026-12-07 第二轮扩容：约 90 个候选逐个串行实测 + vod_id 级去镜像后留下的独立大源（见 source_research2.md） */
  { name: '龙马资源', api: 'http://jhysj.jiaheyy.top/api.php/provide/vod', enabled: true, core: true },
  { name: 'HG资源', api: 'https://hong.hgyx.vip/api.php/provide/vod', enabled: true, core: true },
  { name: '新浪资源', api: 'https://api.xinlangapi.com/xinlangapi.php/provide/vod', enabled: true, core: true },
  { name: '金鹰资源', api: 'https://jyzyapi.com/provide/vod/from/jinyingyun/at/json', enabled: true, core: true },
  { name: '速播资源', api: 'https://subocaiji.com/api.php/provide/vod', enabled: true, core: true },
  { name: '豪华资源', api: 'https://hhzyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '极速资源', api: 'https://jszyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: '优质资源', api: 'https://api.yzzy-api.com/inc/apijson.php', enabled: true, core: true },
  { name: '樱花资源', api: 'https://m3u8.apiyhzy.com/api.php/provide/vod', enabled: true, core: true },
  { name: '西瓜资源', api: 'https://caiji.xgzyapi.com/api.php/provide/vod', enabled: true, core: true },
  { name: 'U酷资源', api: 'https://api.ukuapi88.com/api.php/provide/vod', enabled: true, core: true },
  { name: '秒播资源', api: 'https://api.zeqaht.com/api.php/provide/vod', enabled: true, core: true },
  { name: '分享迷你', api: 'http://qp.69mini.com/api.php/provide/vod', enabled: true, core: true },
  { name: '乐播资源', api: 'https://lbapi9.com/api.php/provide/vod', enabled: true, adult: true },
  { name: '大地资源', api: 'https://dadizy11.com/api.php/provide/vod', enabled: true, adult: true },
  { name: '番号资源', api: 'http://fhapi9.com/api.php/provide/vod', enabled: true, adult: true },
  { name: '蝙蝠资源', api: 'http://api.11bat.com/api.php/provide/vod', enabled: true, adult: true },
];
let DB = { sources: null, favs: [], hist: [] };
let FRESH_INSTALL = false;
try { const raw = localStorage.getItem('vidlib'); if (raw) DB = Object.assign(DB, JSON.parse(raw)); else FRESH_INSTALL = true; } catch (e) {}
if (!Array.isArray(DB.sources) || !DB.sources.length) DB.sources = DEFAULT_SOURCES.slice();
if (!DB.speed) DB.speed = {};
for (const k of Object.keys(DB.speed)) if (!(DB.speed[k] > 0)) delete DB.speed[k];   // 清掉旧版存下的 -1「失效」标记：测不通=不写，不留负数
const ADULT_APIS = ['https://19q.cc/api.php/provide/vod', 'https://xingba222.com/api.php/provide/vod', 'https://jipinvip.com/api.php/provide/vod', 'https://thzy1.me/api.php/provide/vod', 'https://fqzy.me/api.php/provide/vod', 'https://www.jingpinx.com/api.php/provide/vod', 'https://apilsbzy1.com/api.php/provide/vod', 'https://slapibf.com/api.php/provide/vod', 'https://lbapi9.com/api.php/provide/vod', 'https://dadizy11.com/api.php/provide/vod', 'http://fhapi9.com/api.php/provide/vod', 'http://api.11bat.com/api.php/provide/vod'];
let unlocked = false;   // 仅本次打开有效，关掉 App 自动重新锁定
const isAdultSrc = s => !!(s && s.adult);
const visSources = () => {
  const en = DB.sources.filter(s => s.enabled);
  if (unlocked) return en;
  const core = en.filter(s => s.core && !s.adult);
  return core.length ? core : en.filter(s => !s.adult);
};
/* 展示用源 = 全部可见源（2026-12-07 Mane 定）：源一律展示，测速只标延迟、测不通就不标，
   绝不因测速结果隐藏任何源——实测 28/28 个源都活着，旧版「失效就隐藏」纯属误判 */
const liveSources = () => visSources();
/* 源管理列表用：只按锁定类别过滤，不看启用状态——停用的源必须留在列表里能再启用 */
const mgrSources = () => {
  if (unlocked) return DB.sources;
  const core = DB.sources.filter(s => s.core && !s.adult);
  return core.length ? core : DB.sources.filter(s => !s.adult);
};
/* ---- 源健康评分：接口延迟 + 实测播放带宽 + 卡顿率，决定默认源与展示顺序 ---- */
if (!DB.srcStat) DB.srcStat = {};
if (!Array.isArray(DB.downloads)) DB.downloads = [];
if (!Array.isArray(DB.dlFolders)) DB.dlFolders = [];
const statFor = api => DB.srcStat[api] || (DB.srcStat[api] = { plays: 0, stalls: 0, bw: 0 });
function srcScore(api) {
  let sc = 100;
  const sp = DB.speed[api];
  if (sp != null) sc -= Math.min(55, sp / 90);
  const st = DB.srcStat[api];
  if (st && st.plays > 0) {
    sc -= Math.min(35, (st.stalls / Math.max(1, st.plays)) * 8);
    if (st.bw > 0) sc += Math.min(15, st.bw / 1000000);
  }
  return sc;
}
const rankSources = list => [...list].sort((a, b) => (srcScore(b.api) - srcScore(a.api)) || bySpeed(a, b));
/* ================= v0.14 性能升级（P0–P5） ================= */
/* ---- P0 播放 QoE 埋点：分段耗时/卡顿/换源，只存本地聚合值（求和+计数，不存明细、不上传） ---- */
if (!DB.qoe) DB.qoe = {};
const qoeFor = api => DB.qoe[api] || (DB.qoe[api] = { n: 0, ttfp: 0, parse: 0, parseN: 0, mani: 0, frag: 0, stalls: 0, stallMs: 0, fails: 0, swaps: 0, shaka: 0, cStalls: 0, pen: 0, repStalls: 0, fragSwaps: 0, earlySwaps: 0 });
function qoeRecord(api, r) {
  if (!api || !api.startsWith('http')) return;
  const q = qoeFor(api);
  if (r.ttfp != null || r.fail) q.n++;
  if (r.ttfp > 0) q.ttfp += r.ttfp;
  if (r.parse >= 0 && r.parse != null) { q.parse += r.parse; q.parseN++; }
  if (r.mani > 0) q.mani += r.mani;
  if (r.frag > 0) q.frag += r.frag;
  if (r.stalls) q.stalls += r.stalls;
  if (r.stallMs) q.stallMs += r.stallMs;
  if (r.fail) q.fails++;
  if (r.swaps) q.swaps += r.swaps;
  if (r.shaka) q.shaka++;
  /* v0.14.2 卡顿分类与措施计数：cStalls=C 类（缺陷流）卡顿 / pen=惩罚触发 / repStalls=180s 内重复卡顿 / fragSwaps=分片级转移 / earlySwaps=低水位提前换线 */
  if (r.cStalls) q.cStalls = (q.cStalls || 0) + r.cStalls;
  if (r.pen) q.pen = (q.pen || 0) + r.pen;
  if (r.repStalls) q.repStalls = (q.repStalls || 0) + r.repStalls;
  if (r.fragSwaps) q.fragSwaps = (q.fragSwaps || 0) + r.fragSwaps;
  if (r.earlySwaps) q.earlySwaps = (q.earlySwaps || 0) + r.earlySwaps;
  const keys = Object.keys(DB.qoe);           /* 防膨胀：最多留 80 个源的聚合 */
  if (keys.length > 80) delete DB.qoe[keys[0]];
  saveSoon();
}
/* ---- P1 线路评分：EWMA 解析耗时 + 成败计数，按「源|线路名」持久化，
        搜索验活排序与播放选线共用这一份（srcScore 管源级，这里管线路级） ---- */
if (!DB.lineStat) DB.lineStat = {};
const lineKey = (api, from) => api + '|' + from;
function lineStatFor(api, from) { const k = lineKey(api, from); return DB.lineStat[k] || (DB.lineStat[k] = { ok: 0, fail: 0, ms: 0 }); }
function lineResolved(api, from, ms, ok) {
  const st = lineStatFor(api, from);
  if (ok) { st.ok++; st.ms = st.ms ? Math.round(st.ms * 0.7 + ms * 0.3) : Math.round(ms); }
  else st.fail++;
  const keys = Object.keys(DB.lineStat);
  if (keys.length > 300) delete DB.lineStat[keys[0]];
  saveSoon();
}
/* 线路综合分：成功率优先，其次解析耗时（越小越好）；无数据给中性分 */
function lineScoreVal(api, from) {
  const st = DB.lineStat[lineKey(api, from)];
  let sc = 0;
  if (st && (st.ok || st.fail)) {
    const rate = st.ok / Math.max(1, st.ok + st.fail);
    sc = rate * 1000 - Math.min(600, st.ms || 0);
  }
  if (DB.optPenalty) sc -= Math.round(linePenaltyFactor(api, from) * 1500);   /* S3：受罚线路临时压低（线性衰减） */
  return sc;
}
/* ---- S3 卡顿惩罚期（Havik 数据：卡顿后 3 分钟内重复卡顿占总卡顿时长 55–65%） ----
   线路级：penalizeLine 后 PEN_MS 内该线路评分被压低（lineScoreVal 里线性衰减，到期自动放回），会话级不落盘；
   档位级：hls.js 1.7.4 官方旋钮 errorPenaltyExpireMs（见 hlsConfig）管「出错档位」的惩罚过期，
   本函数的 applyLevelPenalty（playEpisode 内）管「卡顿档位」——卡顿未必伴随加载错误，官方旋钮覆盖不到，
   故用 autoLevelCapping 临时封顶到受罚档的下一档、到期恢复，与官方旋钮同为 3 分钟。 */
const PEN_MS = 3 * 60 * 1000;
const linePenalties = new Map();   /* lineKey -> 解禁时间戳 */
function penalizeLine(api, from) {
  if (!DB.optPenalty) return false;
  const k = lineKey(api, from), now = Date.now();
  const fresh = !((linePenalties.get(k) || 0) > now);
  linePenalties.set(k, now + PEN_MS);
  return fresh;
}
function linePenaltyFactor(api, from) {
  const k = lineKey(api, from);
  const u = linePenalties.get(k);
  if (!u) return 0;
  const left = u - Date.now();
  if (left <= 0) { linePenalties.delete(k); return 0; }
  return left / PEN_MS;
}
/* ---- S1 分片并行 loader + S4 分片级故障转移（共用同一个 fLoader 拦截层） ----
   背景：hls.js 默认串行逐片下载，每片独付 RTT+慢启动；CMS 免费 CDN 普遍按单连接限速。
   做法：fLoader 只拦截 fragment 请求——命中内存缓存直接给；未命中才走内核默认 loader（单例内嵌），
   同时由 playEpisode 的 FRAG_LOADING 钩子把播放头前方 K=3 片并行预取进同一缓存（独立连接流水线）。
   与 P3 预取池（pfPool）的分工：pfPool 管「跨集预热」（首集/下一集分片，fetch 只暖 HTTP 缓存、不留 body、并发 8）；
   本层管「本集播放流水线」（ArrayBuffer 内存缓存、K=3、按会话失效）。两者目标不同故池子独立，
   但共用同一条纪律：遇 403 立即降并发（pfPool 减半、本层 K 降到 1，成功后逐步恢复）。
   串台防护（最高风险点）：缓存按 fragLC.session 代际隔离，playEpisode 每次起播/换线先 fragSessionReset()，
   旧代际的预取结果一律丢弃；且缓存键=完整 URL（不同线路/集数 URL 天然不同）。 */
const FRAG_K = 3;
const fragLC = { session: 0, cache: new Map(), bytes: 0, inflight: new Map(), active: 0, k: FRAG_K, okRun: 0, altPl: new Map() };
window.__fragLC = fragLC;
function fragCacheLimit() { return DB.bufMode === 'save' ? 20 * 1000 * 1000 : DB.bufMode === 'smooth' ? 48 * 1000 * 1000 : 32 * 1000 * 1000; }
function fragKey(url, rs, re) { return url + '|' + (rs || 0) + '|' + (re || 0); }
function fragSessionReset() { fragLC.session++; fragLC.cache.clear(); fragLC.bytes = 0; fragLC.inflight.clear(); fragLC.altPl.clear(); fragLC.active = 0; }
function fragCacheGet(key) {
  const e = fragLC.cache.get(key);
  if (!e) return null;
  fragLC.cache.delete(key); fragLC.cache.set(key, e);   /* LRU：命中挪到最新 */
  return e.data;
}
function fragCachePut(key, data) {
  if (!data || !data.byteLength || data.byteLength > 16 * 1000 * 1000) return;
  const old = fragLC.cache.get(key);
  if (old) { fragLC.bytes -= old.size; fragLC.cache.delete(key); }
  const copy = data.slice(0);   /* 必须拷贝：原 buffer 会被 transmux worker transfer 走（neutering） */
  fragLC.cache.set(key, { data: copy, size: copy.byteLength });
  fragLC.bytes += copy.byteLength;
  const lim = fragCacheLimit();
  while (fragLC.bytes > lim && fragLC.cache.size > 1) {
    const k0 = fragLC.cache.keys().next().value;
    fragLC.bytes -= fragLC.cache.get(k0).size; fragLC.cache.delete(k0);
  }
}
function fragFetchBuf(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const to = timeoutMs ? setTimeout(() => { try { ctl && ctl.abort(); } catch (e) {} reject(new Error('timeout')); }, timeoutMs) : 0;
    fetch(url, ctl ? { signal: ctl.signal } : undefined).then(r => {
      if (r.status === 403) { fragLC.k = 1; fragLC.okRun = 0; }
      if (!r.ok) throw new Error('http ' + r.status);
      return r.arrayBuffer();
    }).then(buf => { clearTimeout(to); resolve(buf); }, e => { clearTimeout(to); reject(e); });
  });
}
/* 预取一片（去重+并发门+代际校验）；成功攒够 10 次且 K 被 403 压低过，恢复一档 */
function prefetchFrag(url) {
  if (!DB.optParLoader || !url) return;
  const key = fragKey(url, 0, 0);
  if (fragLC.cache.has(key) || fragLC.inflight.has(key)) return;
  if (fragLC.active >= fragLC.k) return;
  const session = fragLC.session;
  fragLC.active++;
  const p = fragFetchBuf(url, 15000)
    .then(buf => {
      if (session === fragLC.session) {
        fragCachePut(key, buf);
        if (fragLC.k < FRAG_K && ++fragLC.okRun >= 10) { fragLC.k++; fragLC.okRun = 0; }
      }
      return buf;
    })
    .finally(() => { fragLC.active--; if (fragLC.inflight.get(key) === p) fragLC.inflight.delete(key); });
  fragLC.inflight.set(key, p);
  p.catch(() => {});
}
/* S4：备选线路的媒体分片表（解析并缓存 5 分钟）；master 清单自动下钻一层 */
async function altPlaylistSegs(plUrl) {
  const c = fragLC.altPl.get(plUrl);
  if (c && Date.now() - c.ts < 5 * 60 * 1000) return c.segs;
  const txt = await fetchText(plUrl).catch(() => '');
  if (!txt) return null;
  if (txt.includes('#EXT-X-STREAM-INF')) {
    const v = txt.split('\n').map(x => x.trim()).find(x => x && !x.startsWith('#'));
    if (!v) return null;
    let vu; try { vu = new URL(v, plUrl).href; } catch (e) { return null; }
    return altPlaylistSegs(vu);
  }
  const segs = txt.split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'))
    .map(s => { try { return new URL(s, plUrl).href; } catch (e) { return ''; } })
    .filter(u => u && !/\.m3u8(\?|$)/i.test(u));
  if (!segs.length) return null;
  fragLC.altPl.set(plUrl, { segs, ts: Date.now() });
  return segs;
}
/* S4：当前分片在其他线路的同一序号分片顶替。序号对齐以各 playlist 分片列表下标为准；
   备选线路分片数与当前线路差 >20% 不参与（防错位）；网页型线路只用已缓存的解析结果，不在 loader 里新起嗅探 */
async function tryFragSwap(context) {
  if (!DB.optFragSwap || !window.__hls || !detailCtx || !playCtx) return null;
  const h = window.__hls, frag = context.frag;
  const det = h.levels && h.levels[frag.level] && h.levels[frag.level].details;
  if (!det || !det.fragments) return null;
  const idx = det.fragments.indexOf(frag);
  if (idx < 0) return null;
  const total = det.fragments.length;
  const lines = detailCtx.lines || [];
  const order = lines.map((l, i) => i).filter(i => i !== detailCtx.lineIdx)
    .sort((a, b) => lineScoreVal(detailCtx.api, lines[b].from) - lineScoreVal(detailCtx.api, lines[a].from));
  for (const li of order) {
    const lep = lines[li].eps[Math.min(playCtx.epIdx, lines[li].eps.length - 1)];
    if (!lep) continue;
    let plUrl = lep.url;
    if (!/\.m3u8(\?|$)/i.test(plUrl)) { plUrl = parseCacheGet(lep.url); if (!plUrl) continue; }
    const segs = await altPlaylistSegs(plUrl).catch(() => null);
    if (!segs) continue;
    if (Math.abs(segs.length - total) / total > 0.2) continue;
    const altUrl = segs[idx];
    if (!altUrl || altUrl === context.url) continue;
    try {
      const buf = await fragFetchBuf(altUrl, 4000);
      if (buf && buf.byteLength) { qoeRecord(detailCtx.api, { fragSwaps: 1 }); return buf; }
    } catch (e) {}
  }
  return null;
}
const __mcCache = new Map();   /* S6：MediaCapabilities 探测结果缓存（编码签名 -> 是否流畅解码） */
let __fragLoaderClass = null;
function getFragLoaderClass() {
  if (__fragLoaderClass) return __fragLoaderClass;
  const Base = (typeof window !== 'undefined' && window.Hls && Hls.DefaultConfig) ? Hls.DefaultConfig.loader : null;
  if (!Base) return null;
  __fragLoaderClass = class VidFragLoader extends Base {
    constructor(config) { super(config); this.__net = new Base(config); this.__aborted = false; }
    destroy() { this.__aborted = true; try { this.__net.destroy(); } catch (e) {} try { super.destroy(); } catch (e) {} }
    abort() { this.__aborted = true; try { this.__net.abort(); } catch (e) {} try { super.abort(); } catch (e) {} }
    __serve(data, context, callbacks) {
      /* 就地改写本 loader 的 stats（frag.stats 引用的是同一对象，不能换对象）：
         模拟 ~25MB/s 本地处理耗时，避免 0 时长样本污染 ABR 带宽估计 */
      const now = performance.now(), st = this.stats;
      const procMs = Math.max(1, data.byteLength / 25000);
      st.aborted = false; st.loaded = data.byteLength; st.total = data.byteLength; st.chunkCount = 1;
      st.loading.start = now; st.loading.first = now; st.loading.end = now + 1;
      st.parsing.start = now; st.parsing.end = now + procMs;
      st.buffering.start = now; st.buffering.first = now; st.buffering.end = now + 1;
      callbacks.onSuccess({ url: context.url, data: data.slice(0) }, st, context, undefined);
    }
    __copyStats(src, keepRetry) {
      const d = this.stats, s = src;
      if (!s) return;
      d.aborted = !!s.aborted; d.loaded = s.loaded; d.total = s.total; d.chunkCount = s.chunkCount; d.bwEstimate = s.bwEstimate;
      if (s.loading) { d.loading.start = s.loading.start; d.loading.first = s.loading.first; d.loading.end = s.loading.end; }
      if (s.parsing) { d.parsing.start = s.parsing.start; d.parsing.end = s.parsing.end; }
      if (s.buffering) { d.buffering.start = s.buffering.start; d.buffering.first = s.buffering.first; d.buffering.end = s.buffering.end; }
      d.retry = keepRetry;
    }
    load(context, config, callbacks) {
      const frag = context.frag;
      /* 1.7.4 的 context：type 恒为 'media-fragment'、rangeStart/rangeEnd 恒为 0（非 null）——
         只拦截「无 part、无字节范围、sn 为数字」的普通媒体分片；init 段（sn='initSegment'）/LL part/加密字节范围一律放行 */
      const plain = !DB.optParLoader || !frag || typeof frag.sn !== 'number' || !!context.part || context.rangeStart > 0 || context.rangeEnd > 0;
      if (plain) {   /* 非媒体分片（init 段/LL part/字节范围）不拦截，走内核默认路径（仅同步 stats，frag.stats 指向本实例） */
        const keepRetry0 = this.stats ? this.stats.retry : 0;
        this.__net.load(context, config, {
          onSuccess: (resp, stats, ctx, nd) => { this.__copyStats(stats, keepRetry0); callbacks.onSuccess(resp, this.stats, ctx, nd); },
          onError: (err, ctx, nd, stats) => callbacks.onError(err, ctx, nd, stats),
          onTimeout: (stats, ctx, nd) => callbacks.onTimeout(stats, ctx, nd),
          onProgress: (stats, ctx, nd, resp) => { if (callbacks.onProgress) callbacks.onProgress(stats, ctx, nd, resp); },
        });
        return;
      }
      const key = fragKey(context.url, 0, 0);
      const session = fragLC.session;
      const hit = fragCacheGet(key);
      if (hit) { this.__serve(hit, context, callbacks); return; }
      const inflight = fragLC.inflight.get(key);
      if (inflight) {
        inflight.then(buf => { if (!this.__aborted && session === fragLC.session) this.__serve(buf, context, callbacks); },
          () => { if (!this.__aborted) this.__netLoad(context, config, callbacks, key); });
        return;
      }
      this.__netLoad(context, config, callbacks, key);
    }
    __netLoad(context, config, callbacks, key) {
      let settled = false, superseded = false, swapTried = false, timer = 0;
      const keepRetry = this.stats ? this.stats.retry : 0;
      const serveSwap = buf => { settled = true; clearTimeout(timer); fragCachePut(key, buf); this.__serve(buf, context, callbacks); };
      const attemptSwap = fallback => {
        if (swapTried || !DB.optFragSwap) { fallback(); return; }
        swapTried = true;
        tryFragSwap(context).then(buf => {
          if (this.__aborted || settled) return;
          if (buf) serveSwap(buf); else fallback();
        }).catch(() => { if (!this.__aborted && !settled) fallback(); });
      };
      const wrapped = {
        onSuccess: (resp, stats, ctx, nd) => {
          if (settled || superseded || this.__aborted) return;
          settled = true; clearTimeout(timer);
          this.__copyStats(stats, keepRetry);
          if (resp && resp.data) fragCachePut(key, resp.data);
          callbacks.onSuccess(resp, this.stats, ctx, nd);
        },
        onError: (err, ctx, nd, stats) => {
          if (settled || superseded || this.__aborted) return;
          clearTimeout(timer);
          attemptSwap(() => { if (!settled) { settled = true; callbacks.onError(err, context, nd, stats); } });
        },
        onTimeout: (stats, ctx, nd) => {
          if (settled || superseded || this.__aborted) return;
          clearTimeout(timer);
          attemptSwap(() => { if (!settled) { settled = true; callbacks.onTimeout(stats, context, nd); } });
        },
        onProgress: (stats, ctx, nd, resp) => { if (callbacks.onProgress) callbacks.onProgress(stats, ctx, nd, resp); },
      };
      /* 看门狗：主请求 5 秒未落定先试分片转移（不等 6s TTFB+重试走完）；转移失败再按超时上报，交 hls 按策略重试 */
      timer = setTimeout(() => {
        if (settled || !DB.optFragSwap) return;
        superseded = true;
        try { this.__net.abort(); } catch (e) {}
        attemptSwap(() => { if (!settled) { settled = true; callbacks.onTimeout(this.stats, context, null); } });
      }, 5000);
      this.__net.load(context, config, wrapped);
    }
  };
  return __fragLoaderClass;
}
/* ---- P1 解析结果持久缓存：网页地址 → 真实流地址，TTL 15 分钟；实播失败立即作废 ---- */
if (!DB.parseCache) DB.parseCache = {};
const PARSE_TTL = 15 * 60 * 1000;
function parseCacheGet(pageUrl) {
  const c = DB.parseCache[pageUrl];
  if (!c) return '';
  if (Date.now() - c.ts > PARSE_TTL) { delete DB.parseCache[pageUrl]; return ''; }
  return c.url || '';
}
function parseCachePut(pageUrl, url) {
  if (!pageUrl || !url) return;
  DB.parseCache[pageUrl] = { url, ts: Date.now() };
  const keys = Object.keys(DB.parseCache);
  if (keys.length > 200) { for (const k of keys.slice(0, keys.length - 200)) delete DB.parseCache[k]; }
  saveSoon();
}
function parseCacheDel(pageUrl) { if (pageUrl && DB.parseCache[pageUrl]) { delete DB.parseCache[pageUrl]; saveSoon(); } }
/* ---- 播放偏好（P2/P4/设置精细化共用，全部持久化） ---- */
if (DB.abrMode == null) DB.abrMode = 'hd';        /* hd=高清优先（默认） smooth=流畅优先 */
if (DB.bufMode == null) DB.bufMode = 'bal';       /* save=省流 bal=均衡 smooth=流畅 */
if (DB.preloadNext == null) DB.preloadNext = true;
if (DB.pVolume == null) DB.pVolume = 1;
if (DB.pBright == null) DB.pBright = 1;
if (DB.pFit == null) DB.pFit = 'contain';
/* ---- v0.14.2 卡顿专项开关（S1–S6 每项独立、默认开，出问题可单独关；设置表「卡顿优化」区可切换） ---- */
if (DB.optHoleFix == null) DB.optHoleFix = true;     /* S2 缺陷流修复：maxBufferHole 放宽到 0.5 */
if (DB.optPenalty == null) DB.optPenalty = true;     /* S3 卡顿惩罚期（档位/线路，默认 3 分钟） */
if (DB.optParLoader == null) DB.optParLoader = true; /* S1 分片并行 loader（K=3 预取式） */
if (DB.optFragSwap == null) DB.optFragSwap = true;   /* S4 分片级故障转移（依赖 S1 拦截层） */
if (DB.optAdaptBuf == null) DB.optAdaptBuf = true;   /* S5 缓冲水位自适应 + 低水位提前换线 */
if (DB.optFpsCap == null) DB.optFpsCap = true;       /* S6 掉帧封顶 + 解码能力探测封顶 */
if (!DB.srcVar) DB.srcVar = {};                      /* S5 每源吞吐变异系数（EWMA 累积：{m:均值, v:方差}） */
/* ---- P3 预取调度：分片预取并发池，遇 403 自动降并发（聚合 CDN 对高并发敏感） ---- */
const pfPool = { conc: 8, active: 0, q: [] };
function pfSeg(url) {
  return new Promise(res => { pfPool.q.push({ url, res }); pfPump(); });
}
function pfPump() {
  while (pfPool.active < pfPool.conc && pfPool.q.length) {
    const t = pfPool.q.shift(); pfPool.active++;
    fetch(t.url).then(r => { if (r.status === 403 && pfPool.conc > 1) pfPool.conc = Math.max(1, pfPool.conc >> 1); t.res(true); })
      .catch(() => t.res(false))
      .finally(() => { pfPool.active--; pfPump(); });
  }
}
/* 预连接：只暖给定地址的域名（最多 2 个），进详情页时对当前片当前线路调用 */
const __pcHosts = new Set();
function preconnectFor(url) {
  if (!url) return;
  let host; try { host = new URL(url).origin; } catch (e) { return; }
  if (__pcHosts.has(host) || __pcHosts.size >= 2) return;
  __pcHosts.add(host);
  for (const rel of ['preconnect', 'dns-prefetch']) {
    const l = document.createElement('link'); l.rel = rel; l.href = host; if (rel === 'preconnect') l.crossOrigin = 'anonymous';
    document.head.appendChild(l);
  }
}
const isLockedItem = api => { const s = DB.sources.find(x => x.api === api); return !!s && !(s.core && !s.adult); };
/* ---- v0.14.5 锁双区隔离（2026-12-10 Mane 定）：收藏/历史按产生时的锁定状态落区
   （pub=普通区 / priv=开锁区），两区独立、互不影响——展示、计数、分类、增删都只认当前区，
   同一部片可在两区各存一份（收藏唯一键 = key + realm）。---- */
const curRealm = () => unlocked ? 'priv' : 'pub';
const realmOf = x => (x && x.realm === 'priv') ? 'priv' : 'pub';
const favVisible = f => realmOf(f) === curRealm() && (unlocked || !(f.lk !== undefined ? f.lk : isLockedItem(f.api)));
/* 分类表按区分开：DB.favCats=普通区分类，DB.favCatsPriv=开锁区分类；同名分类在两区是两个独立分类 */
const catsOf = r => { if (r === 'priv') { if (!Array.isArray(DB.favCatsPriv)) DB.favCatsPriv = []; return DB.favCatsPriv; } if (!Array.isArray(DB.favCats)) DB.favCats = []; return DB.favCats; };
const curCats = () => catsOf(curRealm());
const apiVisible = api => {
  if (api === 'cctv') return true;
  const s = DB.sources.find(x => x.api === api);
  if (!s) return true;
  return visSources().includes(s);
};
const ADULT_CAT_RE = /伦理|三级|成人|色情|两性|写真|热舞|福利|里番/;
if (!DB.sv || DB.sv < 5) {
  for (const p of DEFAULT_SOURCES) if (!DB.sources.some(s => s.api === p.api)) DB.sources.push({ ...p });
  DB.sv = 5;
}
if (!DB.sv || DB.sv < 6) {
  for (const s of DB.sources) if (ADULT_APIS.includes(s.api)) s.adult = true;
  DB.sv = 6;
}
const CORE_APIS = ['https://cj.rycjapi.com/api.php/provide/vod', 'https://api.wujinapi.me/api.php/provide/vod', 'https://www.mdzyapi.com/api.php/provide/vod', 'https://api.apibdzy.com/api.php/provide/vod', 'https://360zyzz.com/api.php/provide/vod', 'https://ikunzyapi.com/api.php/provide/vod', 'https://cdn.dzzyapi.com/api.php/provide/vod', 'https://api.juliang.live/api/provide/vod', 'https://360zy.tv/api.php/provide/vod', 'https://caiji.moduapi.cc/api.php/provide/vod', 'https://www.hongniuzy2.com/api.php/provide/vod', 'https://iqiyizyapi.com/api.php/provide/vod', 'http://caiji.dyttzyapi.com/api.php/provide/vod', 'https://cj.lziapi.com/api.php/provide/vod', 'https://cj.ffzyapi.com/api.php/provide/vod', 'https://bfzyapi.com/api.php/provide/vod', 'https://caiji.maotaizy.cc/api.php/provide/vod', 'https://suoniapi.com/api.php/provide/vod', 'https://xsd.sdzyapi.com/api.php/provide/vod', 'https://api.zuidapi.com/api.php/provide/vod', 'https://cj.yayazy.net/api.php/provide/vod', 'https://api.guangsuapi.com/api.php/provide/vod', 'https://www.huyaapi.com/api.php/provide/vod', 'https://tyyszyapi.com/api.php/provide/vod', 'http://jhysj.jiaheyy.top/api.php/provide/vod', 'https://hong.hgyx.vip/api.php/provide/vod', 'https://api.xinlangapi.com/xinlangapi.php/provide/vod', 'https://jyzyapi.com/provide/vod/from/jinyingyun/at/json', 'https://subocaiji.com/api.php/provide/vod', 'https://hhzyapi.com/api.php/provide/vod', 'https://jszyapi.com/api.php/provide/vod', 'https://api.yzzy-api.com/inc/apijson.php', 'https://m3u8.apiyhzy.com/api.php/provide/vod', 'https://caiji.xgzyapi.com/api.php/provide/vod', 'https://api.ukuapi88.com/api.php/provide/vod', 'https://api.zeqaht.com/api.php/provide/vod', 'http://qp.69mini.com/api.php/provide/vod'];
if (!DB.sv || DB.sv < 7) {
  for (const s of DB.sources) if (CORE_APIS.includes(s.api)) s.core = true;
  DB.sv = 7; save();
}
if (!DB.sv || DB.sv < 8) {
  for (const s of DB.sources) s.core = CORE_APIS.includes(s.api);
  DB.sv = 8; save();
}
if (!DB.sv || DB.sv < 9) {
  for (const s of DB.sources) s.core = CORE_APIS.includes(s.api);
  DB.sv = 9; save();
}
if (!DB.sv || DB.sv < 10) {
  for (const p of DEFAULT_SOURCES) if (!DB.sources.some(s => s.api === p.api)) DB.sources.push({ ...p });
  DB.sv = 10; save();
}
if (!DB.sv || DB.sv < 11) {
  for (const s of DB.sources) s.core = CORE_APIS.includes(s.api);
  DB.sv = 11; save();
}
if (!DB.sv || DB.sv < 12) {
  DB.filterOpen = false;   // v0.14.3 UI 精简：筛选面板默认收起（一次性复位存量展开状态，之后仍可手动开/关并记忆）
  DB.sv = 12; save();
}
if (!DB.sv || DB.sv < 13) {
  /* v0.14.5 锁双区隔离存量迁移：旧收藏默认归普通区；本身是锁定来源、或所在分类里含锁定收藏的，
     整类归开锁区（锁定分类的分类名同步移入开锁区分类表）；旧历史一律归普通区。 */
  if (!Array.isArray(DB.favs)) DB.favs = [];
  if (!Array.isArray(DB.hist)) DB.hist = [];
  if (!Array.isArray(DB.favCats)) DB.favCats = [];
  if (!Array.isArray(DB.favCatsPriv)) DB.favCatsPriv = [];
  const migLk = f => (f.lk !== undefined ? !!f.lk : isLockedItem(f.api));
  const lockedCats = new Set();
  for (const f of DB.favs) if (f.cat && migLk(f)) lockedCats.add(f.cat);
  for (const f of DB.favs) if (!f.realm) f.realm = (migLk(f) || (f.cat && lockedCats.has(f.cat))) ? 'priv' : 'pub';
  const stayPub = [];
  for (const c of DB.favCats) {
    if (lockedCats.has(c)) { if (!DB.favCatsPriv.includes(c)) DB.favCatsPriv.push(c); }
    else stayPub.push(c);
  }
  DB.favCats = stayPub;
  for (const h of DB.hist) if (!h.realm) h.realm = 'pub';
  DB.sv = 13; save();
}
/* 每次启动都补齐新版预置源：sv<5、sv<10 的一次性合并在老用户库上不会再跑，后加的源永远到不了
   老用户手里（2026-12-07 Mane 反馈「解锁后源还是很少」的根因）。用户手动删过的源记 deletedApis，不补回。 */
if (!Array.isArray(DB.deletedApis)) DB.deletedApis = [];
for (const p of DEFAULT_SOURCES) if (!DB.sources.some(s => s.api === p.api) && !DB.deletedApis.includes(p.api)) DB.sources.push({ ...p });
if (!DB.subMode) DB.subMode = 'en';
if (!DB.engPics) DB.engPics = {};
if (!Array.isArray(DB.favCats)) DB.favCats = [];
if (!Array.isArray(DB.favCatsPriv)) DB.favCatsPriv = [];
if (!DB.bcache) DB.bcache = {};
if (!DB.listOk) DB.listOk = {};
if (DB.bwEst == null) DB.bwEst = 0;
if (!DB.speedTs) DB.speedTs = 0;
if (!DB.optTs) DB.optTs = 0;
function save() { try { localStorage.setItem('vidlib', JSON.stringify(DB)); } catch (e) {} }
/* 高频路径（下载进度/播放中存档/带宽估计/英语图片缓存）专用：400ms 内多次调用只落盘一次，
   避免整库 JSON 序列化在主线程上反复抢占造成卡顿；关窗前强制落盘 */
let __saveT = null;
function saveSoon() { if (__saveT) return; __saveT = setTimeout(() => { __saveT = null; save(); }, 400); }
window.addEventListener('beforeunload', () => { if (__saveT) { clearTimeout(__saveT); __saveT = null; save(); } });
/* hls.js（413KB）改为首次播放时按需加载，不再拖慢每次冷启动 */
let __hlsP = null;
function ensureHls() {
  if (window.Hls) return Promise.resolve();
  if (!__hlsP) __hlsP = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'hls.min.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
  return __hlsP;
}
save();

/* P5 Shaka Player 备胎引擎（Apache-2.0，v4.14.7 官方 compiled 版，本地文件懒加载，不占启动时间） */
let __shakaP = null;
function ensureShaka() {
  if (window.shaka) return Promise.resolve();
  if (!__shakaP) __shakaP = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'shaka.min.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
  return __shakaP;
}

/* ---------------- 抓取（原生桥优先，绕 CORS） ---------------- */
let fetchSeq = 0;
const fetchCbs = {};
window.__fetchDone = (id, ok, text) => { const cb = fetchCbs[id]; delete fetchCbs[id]; if (cb) ok ? cb.res(text) : cb.rej(new Error(text || '抓取失败')); };
/* 文件桥回调：安卓的导出/导入/选下载目录都走系统界面（异步），结果经 __fileDone 回传 */
let fileSeq = 0;
const fileCbs = {};
window.__fileDone = (id, jsonStr) => { const cb = fileCbs[id]; delete fileCbs[id]; if (cb) { try { cb(JSON.parse(jsonStr)); } catch (e) { cb(null); } } };
function bridgeFileCall(method, arg) {
  return new Promise(res => {
    const id = ++fileSeq; fileCbs[id] = res;
    try { AndroidBridge[method](arg, id); } catch (e) { delete fileCbs[id]; res(null); return; }
    setTimeout(() => { if (fileCbs[id]) { delete fileCbs[id]; res(null); } }, 300000);
  });
}
/* 通用文本弹窗（iOS 等无原生文件桥时的导出兜底：复制全文自己存成文件） */
function showTextModal(title, text) {
  const old = $('#txtModal'); if (old) old.remove();
  const m = el('div'); m.id = 'txtModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:90;display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box';
  const card = el('div'); card.style.cssText = 'background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px;width:100%;max-width:520px;max-height:84vh;display:flex;flex-direction:column;gap:10px;box-sizing:border-box';
  card.appendChild(el('div', '', '<b>' + esc(title) + '</b>'));
  const ta = document.createElement('textarea'); ta.value = text; ta.readOnly = true;
  ta.style.cssText = 'width:100%;min-height:180px;flex:1;background:var(--bg);color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:8px;font-size:12px;box-sizing:border-box';
  card.appendChild(ta);
  const close = el('button', '', '关闭'); close.onclick = () => m.remove();
  card.appendChild(close);
  m.appendChild(card); m.onclick = e => { if (e.target === m) m.remove(); };
  document.body.appendChild(m);
  ta.focus(); ta.select();
}
/* 导入兜底弹窗（选文件或粘贴备份文本） */
function showImportFallback(onText) {
  const old = $('#txtModal'); if (old) old.remove();
  const m = el('div'); m.id = 'txtModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:90;display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box';
  const card = el('div'); card.style.cssText = 'background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px;width:100%;max-width:520px;max-height:84vh;display:flex;flex-direction:column;gap:10px;box-sizing:border-box';
  card.appendChild(el('div', '', '<b>导入数据文件</b>'));
  const fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.json,application/json'; fi.id = 'impFile';
  fi.style.cssText = 'color:var(--txt);font-size:14px';
  fi.onchange = () => {
    const f = fi.files && fi.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { m.remove(); onText(String(rd.result || '')); };
    rd.onerror = () => toast('读取文件失败');
    rd.readAsText(f);
  };
  card.appendChild(fi);
  card.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12.5px">或把备份内容粘贴到下面：</div>'));
  const ta = document.createElement('textarea'); ta.id = 'impText'; ta.placeholder = '粘贴备份 JSON 全文';
  ta.style.cssText = 'width:100%;min-height:120px;flex:1;background:var(--bg);color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:8px;font-size:12px;box-sizing:border-box';
  card.appendChild(ta);
  const row = el('div'); row.style.cssText = 'display:flex;gap:8px';
  const cancel = el('button', 'ghost', '取消'); cancel.style.flex = '1'; cancel.onclick = () => m.remove();
  const ok = el('button', '', '导入粘贴的内容'); ok.id = 'impGo'; ok.style.flex = '1';
  ok.onclick = () => { const v = ta.value.trim(); if (!v) { toast('先选文件或粘贴备份内容'); return; } m.remove(); onText(v); };
  row.appendChild(cancel); row.appendChild(ok); card.appendChild(row);
  m.appendChild(card); m.onclick = e => { if (e.target === m) m.remove(); };
  document.body.appendChild(m);
}
function fetchText(url) {
  if (window.AndroidBridge && AndroidBridge.fetchText) {
    return new Promise((res, rej) => { const id = ++fetchSeq; fetchCbs[id] = { res, rej }; AndroidBridge.fetchText(url, id); setTimeout(() => { if (fetchCbs[id]) { delete fetchCbs[id]; rej(new Error('超时')); } }, 30000); });
  }
  return fetch(url).then(r => r.text());
}
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
async function apiGet(api, params) {
  const qs = Object.entries(params).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  const txt = await withTimeout(fetchText(api + (api.includes('?') ? '&' : '?') + qs), 12000);
  const d = JSON.parse(txt);
  if (!d || d.code !== 1) throw new Error('接口返回异常');
  return d;
}
const srcByApi = api => DB.sources.find(s => s.api === api);
/* 搜索/列表专用：ac=list 响应只有 detail 的 1/9~1/16（不带播放地址），弱网成功率高得多。
   但部分源的 list 不返回海报/语言字段——先探测一次并把结论存 DB.listOk，字段齐全才走 list。 */
async function apiSearch(api, params) {
  if (DB.listOk[api] === 0) return apiGet(api, { ...params, ac: 'detail' });
  const d = await apiGet(api, { ...params, ac: 'list' });
  const items = d.list || [];
  if (!items.length) return d;
  if (DB.listOk[api] === 1) return d;
  const it = items[0];
  const ok = items.slice(0, 3).some(x => !!x.vod_pic) && ('vod_lang' in it) && ('vod_year' in it);
  DB.listOk[api] = ok ? 1 : 0; save();
  return ok ? d : apiGet(api, { ...params, ac: 'detail' });
}

/* ---------------- 状态 ---------------- */
let view = 'home';
let homeMode = 'browse'; /* browse=首页浏览 / search=正在看搜索结果 */

/* 标签行滑动（源条/分类/筛选行）：手机靠触摸滑；电脑补上滚轮横滚 + 按住拖动，
   否则鼠标用户会觉得“滑不动、换不了其他源”（2026-12-07 Mane 反馈） */
(function () {
  document.addEventListener('wheel', e => {
    const row = e.target && e.target.closest ? e.target.closest('.chips') : null;
    if (!row || row.scrollWidth <= row.clientWidth) return;
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (!d) return;
    const before = row.scrollLeft;
    row.scrollLeft += d;
    if (row.scrollLeft !== before) e.preventDefault();
  }, { passive: false });
  let drag = null, dragMoved = false;
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const row = e.target && e.target.closest ? e.target.closest('.chips') : null;
    if (!row || row.scrollWidth <= row.clientWidth) return;
    drag = { row, x: e.clientX, sl: row.scrollLeft };
    dragMoved = false;
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) dragMoved = true;
    if (dragMoved) drag.row.scrollLeft = drag.sl - dx;
  });
  document.addEventListener('pointerup', () => { drag = null; });
  /* 拖完松手会顺带触发一次 click：拖动过就把这次 click 吞掉，避免误换源 */
  document.addEventListener('click', e => {
    if (dragMoved) { e.stopPropagation(); e.preventDefault(); dragMoved = false; }
  }, true);
})();
/* 按当前延迟排序：测得通的从低到高在前，没测到的排最后（同为没测到保持原顺序） */
const bySpeed = (a, b) => {
  const v = s => { const x = DB.speed[s.api]; return x == null ? 5000 : x; };
  return v(a) - v(b);
};
let curSrc = [...liveSources()].sort(bySpeed)[0] || DB.sources.find(s => s.enabled) || DB.sources[0];
let curCat = '';       // '' = 全部（最新）
let curSub = '__all';  // 大类下的子分类：'__all' = 合并全部子分类
/* 苹果CMS 的大类（电影/连续剧/综艺/动漫）本身查不到数据——2026-12-07 实测 360TV、非凡：
   t=大类 返回 0 条，数据只在子分类里（t=国产剧 4641 条）。所以点大类要合并它的全部子分类一起查，
   并给一行子分类让用户单独筛。没有 type_pid 的源（老式平铺分类）保持原样直查。 */
function catHasPid() { return classes.some(c => c.type_pid && String(c.type_pid) !== '0'); }
function topCats() { return catHasPid() ? classes.filter(c => !c.type_pid || String(c.type_pid) === '0') : classes; }
function curChildren() {
  if (!curCat || !catHasPid()) return [];
  return classes.filter(c => String(c.type_pid) === String(curCat) && (unlocked || !ADULT_CAT_RE.test(c.type_name || '')));
}
function effSub() {
  if (curSub === '__all') return '__all';
  return curChildren().some(c => String(c.type_id) === String(curSub)) ? curSub : '__all';
}
let curPage = 1;
let classes = [];
let detailCtx = null;  // {api, vod, lines:[{from, eps:[{name,url}]}], lineIdx}
const F = { sort: 'time', area: '', genre: '', year: '' };
let browseRawPage = 1, browseDone = false;
let browseGen = 0;
const slowKicked = new Set(); /* 本次运行里已被判定太慢、自动换走过的源 */
let aggState = null;   // 大类合并浏览状态：{ids, pages, done, buffer}
const AREA_LIST = ['全部', '中国大陆', '香港', '台湾', '美国', '日本', '韩国', '英国', '其他'];
const GENRE_LIST = ['全部', '喜剧', '动作', '爱情', '科幻', '悬疑', '剧情', '恐怖', '惊悚', '犯罪', '战争', '古装', '武侠', '冒险', '动画', '家庭', '青春'];
const YEAR_LIST = ['全部', '2026', '2025', '2024', '2023', '2022', '2021及以前'];
function matchFilter(v) {
  if (F.area) {
    const a = String(v.vod_area || '');
    let ok;
    if (F.area === '中国大陆') ok = /大陆|内地|中国/.test(a);
    else if (F.area === '其他') ok = !/大陆|内地|中国|香港|台湾|美国|日本|韩国|英国/.test(a);
    else ok = a.includes(F.area);
    if (!ok) return false;
  }
  if (F.genre && !String(v.vod_class || '').includes(F.genre)) return false;
  if (F.year) {
    const y = parseInt(v.vod_year, 10);
    if (F.year === '2021及以前') { if (!(y && y <= 2021)) return false; }
    else if (String(v.vod_year) !== F.year) return false;
  }
  return true;
}
function sortList(list) {
  if (F.sort === 'hits') return [...list].sort((a, b) => (b.vod_hits || 0) - (a.vod_hits || 0));
  if (F.sort === 'score') return [...list].sort((a, b) => ((b.vod_douban_score || b.vod_score || 0)) - ((a.vod_douban_score || a.vod_score || 0)));
  return list;
}
function renderFilters() {
  const box = $('#filterBox'); if (!box) return;
  box.style.display = DB.filterOpen ? '' : 'none';
  box.innerHTML = '';
  const mkRow = (label, items, cur, fn) => {
    const row = el('div', 'chips');
    const lab = el('div', 'chip', label); lab.style.cssText = 'background:none;border:none;color:var(--mut);padding-left:2px';
    row.appendChild(lab);
    for (const it of items) {
      const val = Array.isArray(it) ? it[0] : it, txt = Array.isArray(it) ? it[1] : it;
      const c = el('div', 'chip' + (cur === val ? ' on' : ''), txt);
      c.onclick = () => { fn(val); renderFilters(); renderHome(); };
      row.appendChild(c);
    }
    box.appendChild(row);
  };
  mkRow('排序', [['time', '最新'], ['hits', '热门'], ['score', '高分']], F.sort, v => F.sort = v);
  mkRow('地区', AREA_LIST, F.area || '全部', v => F.area = v === '全部' ? '' : v);
  mkRow('年份', YEAR_LIST, F.year || '全部', v => F.year = v === '全部' ? '' : v);
  mkRow('题材', GENRE_LIST, F.genre || '全部', v => F.genre = v === '全部' ? '' : v);
}
let toastTimer = null;
function toast(msg) {
  const old = $('.toast'); if (old) old.remove();
  const t = el('div', 'toast', esc(msg)); document.body.appendChild(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2600);
}

/* ---------------- 视图切换 ---------------- */
function showView(v) {
  view = v;
  for (const n of document.querySelectorAll('nav div')) n.classList.toggle('on', n.dataset.view === v);
  for (const id of ['home', 'cctv', 'eng', 'fav', 'hist', 'offline', 'src']) $('#view-' + id).classList.toggle('hidden', id !== v);
  const homeOnly = v === 'home';
  for (const id of ['srcChips', 'catChips', 'filterBox']) { const n = $('#' + id); if (n) n.style.display = homeOnly ? '' : 'none'; }
  const ftw = $('#filterToggle'); if (ftw && ftw.parentElement) ftw.parentElement.style.display = homeOnly ? '' : 'none';
  if (v === 'cctv') renderCctv();
  if (v === 'eng') renderEng();
  if (v === 'fav') renderFavs();
  if (v === 'hist') renderHist();
  if (v === 'offline') renderOffline();
  if (v === 'src') renderSrcMgr();
  if (v === 'home') renderHome();
}
for (const n of document.querySelectorAll('nav div')) n.onclick = () => showView(n.dataset.view);

/* ---------------- 首页：继续观看 + 浏览 ---------------- */
/* 长按卡片 → 快捷信息窗（完整标题/类型/评分/简介 + 播放/详情/收藏） */
function attachLongPress(elm, fn) {
  let timer = null, sx = 0, sy = 0;
  elm.addEventListener('touchstart', e => {
    const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY;
    clearTimeout(timer);
    timer = setTimeout(() => { window.__lpAt = Date.now(); fn(); }, 550);
  }, { passive: true });
  elm.addEventListener('touchmove', e => {
    const t = e.changedTouches[0];
    if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) clearTimeout(timer);
  }, { passive: true });
  elm.addEventListener('touchend', () => clearTimeout(timer));
  elm.addEventListener('touchcancel', () => clearTimeout(timer));
  elm.addEventListener('contextmenu', e => e.preventDefault());
}
const lpSuppressed = () => window.__lpAt && Date.now() - window.__lpAt < 800;
function closeQuickInfo() { const m = $('#qInfo'); if (m) m.remove(); }
function showQuickInfo(o) {
  closeQuickInfo();
  const m = el('div'); m.id = 'qInfo';
  m.innerHTML = `<div class="qsheet">
    <div class="qhead"><img alt="${esc(o.title)}" src="${esc(o.pic || '')}" onerror="this.src='${PLACEHOLDER}'"><div class="qmeta"><div class="qt">${esc(o.title)}</div><div class="qs">${esc(o.sub || '')}</div><div class="mchips">${(o.chips || []).join('')}</div></div></div>
    <div class="qintro" id="qIntro">${o.intro ? esc(o.intro) : '简介加载中…'}</div>
    <div class="qbtns"><button id="qPlay">▶ 播放</button><button class="ghost" id="qDetail">详情</button><button class="ghost" id="qFav">收藏 ☆</button><button class="ghost" id="qClose">关闭</button></div>
  </div>`;
  document.body.appendChild(m);
  m.onclick = e => { if (e.target === m) closeQuickInfo(); };
  $('#qClose').onclick = closeQuickInfo;
  $('#qPlay').onclick = () => { if (o.onPlay) o.onPlay(); };
  $('#qDetail').onclick = () => { if (o.onDetail) o.onDetail(); };
  const favBtn = $('#qFav');
  if (o.favKey) {
    const paint = () => { favBtn.textContent = isFav(o.favKey) ? '已收藏 ★' : '收藏 ☆'; };
    paint();
    favBtn.onclick = () => {
      if (isFav(o.favKey)) DB.favs = DB.favs.filter(f => !(f.key === o.favKey && realmOf(f) === curRealm()));
      else DB.favs.unshift({ key: o.favKey, api: o.api, vodId: o.vod.vod_id, name: o.vod.vod_name, pic: o.vod.vod_pic, remarks: o.vod.vod_remarks, lk: isLockedItem(o.api) ? 1 : 0, realm: curRealm() });
      save(); paint();
    };
  } else favBtn.style.display = 'none';
  if (o.fetchIntro) o.fetchIntro().then(txt => { const n = $('#qIntro'); if (n && txt) n.textContent = txt; }).catch(() => {});
}
/* 海报加载器：可见优先 + 并发池 + 卡住重试。
   图片站普遍首字节慢（实测龙马图站单张 1.3 秒、并发一多更慢），浏览器默认懒加载
   不分轻重缓急；这里只给滚到视口附近的卡片发请求、按先见先得排队，卡住 8 秒换新请求重试一次 */
const _plQueue = [];
let _plActive = 0;
const PL_CONC = window.__DESKTOP__ ? 8 : 6;
function _plPump() {
  while (_plActive < PL_CONC && _plQueue.length) {
    const img = _plQueue.shift();
    if (!img.isConnected || !img.dataset.lz) continue;
    _plActive++;
    _plLoad(img, 1).then(() => { _plActive--; _plPump(); });
  }
}
function _plLoad(img, attempt) {
  return new Promise(res => {
    const url = img.dataset.lz;
    if (!url) return res();
    const probe = new Image(); probe.decoding = 'async';
    let done = false;
    const fin = ok => {
      if (done) return; done = true; clearTimeout(tm);
      if (ok) { img.src = url; img.removeAttribute('data-lz'); return res(); }
      if (attempt < 2) { setTimeout(() => _plLoad(img, attempt + 1).then(res), 800); return; }
      img.src = PLACEHOLDER; img.removeAttribute('data-lz'); res();
    };
    const tm = setTimeout(() => fin(false), 8000);
    probe.onload = () => fin(true);
    probe.onerror = () => fin(false);
    probe.src = url;
  });
}
const _plObs = ('IntersectionObserver' in window) ? new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) { _plObs.unobserve(e.target); _plQueue.push(e.target); }
  _plPump();
}, { rootMargin: '250px' }) : null;
function watchPoster(img) {
  if (!img || !img.dataset || !img.dataset.lz) return;
  if (_plObs) _plObs.observe(img); else { _plQueue.push(img); _plPump(); }
}

function posterCard(item, api, opts) {
  const c = el('div', 'poster');
  const score = parseFloat(item.vod_douban_score || item.vod_score || 0);
  const badge = score > 0 ? `<span class="badge">★ ${score.toFixed(1)}</span>` : '';
  const enBadge = /英语/.test(item.vod_lang || '') ? '<span class="badge en">英语</span>' : '';
  const rm = [item.vod_remarks, item.vod_year].filter(Boolean).join(' · ') || item.type_name || '';
  c.innerHTML = `<img data-lz="${esc(item.vod_pic || '')}" src="${PLACEHOLDER}" alt="${esc(item.vod_name)}" decoding="async">${badge}${enBadge}<div class="nm">${esc(item.vod_name)}</div><div class="rm">${esc(rm)}</div>`;
  watchPoster(c.querySelector('img'));
  c.onclick = () => { if (lpSuppressed()) return; openDetail(api, item.vod_id); };
  c.addEventListener('touchstart', () => { if (api !== 'cctv' && api !== 'eng' && api !== 'offline') getDetail(api, item.vod_id).catch(() => {}); }, { passive: true });
  /* 桌面端：鼠标在海报上停留 300ms 就预取详情+首集（学流媒体站的悬停预取），真点开时接近秒开 */
  if (window.__DESKTOP__) {
    let hv = null;
    c.addEventListener('mouseenter', () => { hv = setTimeout(() => { if (api !== 'cctv' && api !== 'eng' && api !== 'offline') getDetail(api, item.vod_id).then(d => prefetchFirst(d.lines)).catch(() => {}); }, 300); });
    c.addEventListener('mouseleave', () => { if (hv) clearTimeout(hv); });
  }
  if (!(opts && opts.noLP)) attachLongPress(c, () => {
    let fullVod = null, fullLines = null;
    const chips = [
      score > 0 ? `<span class="mchip score">★ 豆瓣 ${score.toFixed(1)}</span>` : '',
      item.vod_year ? `<span class="mchip">${esc(item.vod_year)}</span>` : '',
      item.vod_area ? `<span class="mchip">${esc(item.vod_area)}</span>` : '',
      item.type_name ? `<span class="mchip">${esc(item.type_name)}</span>` : '',
      item.vod_lang ? `<span class="mchip">${esc(item.vod_lang)}</span>` : '',
      item.vod_remarks ? `<span class="mchip">${esc(item.vod_remarks)}</span>` : '',
    ];
    showQuickInfo({
      pic: item.vod_pic, title: item.vod_name, sub: (srcByApi(api) || {}).name || '', chips,
      intro: String(item.vod_content || '').replace(/<[^>]+>/g, '').trim(),
      favKey: api + '|' + item.vod_id, api, vod: item,
      onDetail: () => { closeQuickInfo(); openDetail(api, item.vod_id); },
      onPlay: () => {
        closeQuickInfo();
        if (fullLines && fullLines.length) { detailCtx = { api, vod: fullVod, lines: fullLines, lineIdx: pickDirectLine(fullLines), epRange: 0, epRev: false }; renderDetail(); playEpisode(detailCtx.lineIdx, 0); }
        else openDetail(api, item.vod_id, true);
      },
      fetchIntro: item.vod_content ? null : async () => {
        try {
          const det = await getDetail(api, item.vod_id);
          const v = det.vod; if (!v) return '';
          fullVod = v; fullLines = det.lines;
          const parts = [];
          if (v.vod_actor) parts.push('主演：' + v.vod_actor);
          if (v.vod_director) parts.push('导演：' + v.vod_director);
          const intro = String(v.vod_content || '').replace(/<[^>]+>/g, '').trim();
          return (parts.length ? parts.join('\n') + '\n' : '') + intro;
        } catch (e) { return ''; }
      },
    });
  });
  return c;
}
function renderHome() {
  homeMode = 'browse';
  const w = $('#view-home'); w.innerHTML = '';
  const cwHist = DB.hist.filter(h => favVisible(h));
  if (cwHist.length) {
    const h = el('div', 'sect', '继续观看'); w.appendChild(h);
    const g = el('div', 'grid');
    const seenNames = new Set();
    for (const it of cwHist) {
      if (g.children.length >= 6) break;
      if (seenNames.has(it.name)) continue;   // 同一部剧在不同源看过，继续观看里只显示最近的一条
      seenNames.add(it.name);
      const fake = { vod_id: it.vodId, vod_name: it.name, vod_pic: it.pic, vod_remarks: '看到 ' + (it.epName || '') };
      g.appendChild(posterCard(fake, it.api));
    }
    w.appendChild(g);
  }
  const t = el('div', 'sect', esc(curSrc ? curSrc.name : '') + ' · ' + (curCat ? ((classes.find(c => String(c.type_id) === String(curCat)) || {}).type_name || '分类') + (effSub() !== '__all' ? ' · ' + (((classes.find(c => String(c.type_id) === String(effSub())) || {}).type_name) || '') : '') : '最新上线'));
  w.appendChild(t);
  const g = el('div', 'grid'); g.id = 'browseGrid'; w.appendChild(g);
  const more = el('button', 'ghost', '加载更多'); more.style.cssText = 'width:100%;margin-top:12px';
  more.onclick = () => { curPage++; loadBrowse(true); };
  w.appendChild(more);
  loadBrowse(false);
}
async function loadBrowse(append) {
  const g = $('#browseGrid'); if (!g) return;
  const kids0 = curChildren();
  const cacheKey = curSrc ? curSrc.api + '|' + (curCat || '') + (curCat && kids0.length ? '|' + effSub() : '') : '';
  const cacheable = !append && !F.area && !F.genre && !F.year && F.sort === 'time';
  let preRendered = false;
  const myGen = ++browseGen;
  if (!append) {
    browseRawPage = 1; browseDone = false; g.innerHTML = '';
    /* 看门狗：9 秒还没刷出任何海报，说明当前源在用户网络下太慢，自动换到延迟更低的源（每次运行每个源只换一次） */
    setTimeout(() => {
      if (myGen !== browseGen || view !== 'home' || !curSrc || homeMode !== 'browse') return;
      const gNow = $('#browseGrid');
      if (gNow && gNow.querySelector('.poster:not(.skel)')) return;
      if (slowKicked.has(curSrc.api)) return;
      const alt = [...liveSources()].filter(x => x.api !== curSrc.api && DB.speed[x.api] != null).sort(bySpeed)[0];
      if (!alt) return;
      slowKicked.add(curSrc.api);
      const oldName = curSrc.name;
      curSrc = alt; classes = []; curCat = ''; curSub = '__all';
      save(); renderSrcChips(); renderCatChips(); renderHome(); loadClasses();
      toast(`「${oldName}」加载太慢，已自动换到更快的「${alt.name}」`);
    }, 9000);
    if (cacheable && DB.bcache && DB.bcache[cacheKey] && DB.bcache[cacheKey].list.length) {
      for (const it of DB.bcache[cacheKey].list) g.appendChild(posterCard(it, curSrc.api));
      preRendered = true;
    }
  }
  if (browseDone) { toast('没有更多了'); return; }
  if (!curSrc) { g.appendChild(el('div', 'empty', '没有启用的源，去「源管理」添加')); return; }
  const tip = el('div', 'empty', preRendered ? '正在刷新…' : '加载中…'); g.appendChild(tip);
  /* 骨架屏：数据回来前先铺占位卡（主流 App 的做法），不再是一片空白加一行字 */
  let skels = [];
  if (!append && !preRendered) {
    for (let i = 0; i < 12; i++) { const sk = el('div', 'poster skel', '<div class="ph"></div><div class="nm">占位</div>'); g.appendChild(sk); skels.push(sk); }
  }
  const clearSkels = () => { for (const sk of skels) sk.remove(); skels = []; };
  const hasFilter = !!(F.area || F.genre || F.year);
  let added = 0, pages = 0;
  const fresh = [];
  const kids = curChildren();
  const sub = effSub();
  const aggIds = (curCat && kids.length && sub === '__all') ? kids.map(k => k.type_id) : null;
  if (!append) aggState = aggIds ? { ids: aggIds, pages: {}, done: {}, buffer: [] } : null;
  try {
    if (aggState) {
      /* 大类合并模式：每个子分类各拉一页 → 合并按时间排序 → 先出 24 条，余下的留缓冲，
         点「加载更多」先出缓冲、再拉下一轮（大类本身查不到数据，只能这么合并） */
      let guard = 0;
      while (added < 20 && !browseDone && guard++ < 8) {
        if (!aggState.buffer.length) {
          const jobs = aggState.ids.filter(id => !aggState.done[id]);
          if (!jobs.length) { browseDone = true; break; }
          const round = [];
          await Promise.all(jobs.map(async id => {
            const pg = aggState.pages[id] || 1;
            try {
              const d = await apiSearch(curSrc.api, { pg, t: id });
              const l = d.list || [];
              if (!l.length || pg >= (d.pagecount || pg)) aggState.done[id] = 1; else aggState.pages[id] = pg + 1;
              round.push(...l);
            } catch (e) { aggState.done[id] = 1; }
          }));
          let merged = hasFilter ? round.filter(matchFilter) : round;
          merged = F.sort === 'time' ? merged.sort((a, b) => String(b.vod_time || '').localeCompare(String(a.vod_time || ''))) : sortList(merged);
          aggState.buffer.push(...merged);
          continue;
        }
        if (preRendered) { g.innerHTML = ''; g.appendChild(tip); preRendered = false; }
        clearSkels();
        while (aggState.buffer.length && added < 24) { const it = aggState.buffer.shift(); g.appendChild(posterCard(it, curSrc.api)); added++; fresh.push(it); }
      }
    } else {
      while (added < 20 && pages < (hasFilter ? 4 : 1) && !browseDone) {
        const d = await apiSearch(curSrc.api, { pg: browseRawPage, ...(curCat ? { t: sub !== '__all' ? sub : curCat } : {}) });
        let list = d.list || [];
        if (!list.length) { browseDone = true; break; }
        if (hasFilter) list = list.filter(matchFilter);
        list = sortList(list);
        if (preRendered) { g.innerHTML = ''; g.appendChild(tip); preRendered = false; }
        clearSkels();
        for (const it of list) { g.appendChild(posterCard(it, curSrc.api)); added++; fresh.push(it); }
        browseRawPage++; pages++;
        if (browseRawPage > (d.pagecount || 1)) browseDone = true;
      }
    }
    if (cacheable && fresh.length) {
      DB.bcache[cacheKey] = { list: fresh.slice(0, 24), ts: Date.now() };
      const keys = Object.keys(DB.bcache);
      if (keys.length > 6) { keys.sort((x, y) => (DB.bcache[x].ts || 0) - (DB.bcache[y].ts || 0)); for (const k of keys.slice(0, keys.length - 6)) delete DB.bcache[k]; }
      save();
    }
    clearSkels();
    tip.remove();
    if (!added && !append) { if (preRendered) g.innerHTML = ''; g.appendChild(el('div', 'empty', aggState ? '这个大类下暂时没拉到内容，点上面的子分类单独看，或换个源试试' : '这个筛选下暂时没有，换个条件或点「加载更多」继续翻')); }
  } catch (e) { clearSkels(); tip.textContent = '加载失败：' + e.message + '（点源名可换源重试）'; }
}
let clsLoading = false;
async function loadClasses(retry) {
  if (!curSrc) return;
  const api = curSrc.api;
  if (!retry && DB.classCache && DB.classCache[api] && DB.classCache[api].length) {
    classes = DB.classCache[api];
    renderCatChips();
    refreshClasses(api);
    return;
  }
  clsLoading = true; renderCatChips();
  await fetchClasses(api, 2);
  if (curSrc && curSrc.api === api) clsLoading = false;
  renderCatChips();
}
async function refreshClasses(api) {
  try {
    const d = await apiGet(api, { ac: 'list', pg: 1 });
    if (d.class && d.class.length) {
      DB.classCache[api] = d.class; save();
      if (curSrc && curSrc.api === api) { classes = d.class; renderCatChips(); }
    }
  } catch (e) {}
}
async function fetchClasses(api, tries) {
  for (let i = 0; i < tries; i++) {
    try {
      const d = await apiGet(api, { ac: 'list', pg: 1 });
      if (d.class && d.class.length) {
        if (!DB.classCache) DB.classCache = {};
        DB.classCache[api] = d.class; save();
        if (curSrc && curSrc.api === api) classes = d.class;
        renderCatChips();
        return;
      }
    } catch (e) {}
    if (i + 1 < tries) await new Promise(r => setTimeout(r, 1200));
  }
  renderCatChips();
}
function renderSrcChips() {
  const w = $('#srcChips'); w.innerHTML = '';
  if (curSrc && !liveSources().includes(curSrc)) { curSrc = [...liveSources()].sort(bySpeed)[0] || null; classes = []; curCat = ''; }
  for (const s of [...liveSources()].sort(bySpeed)) {
    const c = el('div', 'chip' + (curSrc && s.api === curSrc.api ? ' on' : ''), esc(s.name));
    c.onclick = () => { curSrc = s; curCat = ''; classes = []; renderSrcChips(); renderCatChips(); renderHome(); loadClasses(); };
    w.appendChild(c);
  }
  if (!visSources().length) w.appendChild(el('div', 'chip', '（无启用源，去源管理添加）'));
}
function renderCatChips() {
  const w = $('#catChips'); w.innerHTML = '';
  const oldSub = $('#subChips'); if (oldSub) oldSub.remove();
  const lab = el('div', 'chip', '主分类'); lab.style.cssText = 'background:none;border:none;color:var(--mut);padding-left:2px';
  w.appendChild(lab);
  const all = el('div', 'chip' + (!curCat ? ' on' : ''), '最新');
  all.onclick = () => { curCat = ''; curSub = '__all'; renderCatChips(); renderHome(); };
  w.appendChild(all);
  for (const c of topCats()) {
    if (!unlocked && ADULT_CAT_RE.test(c.type_name || '')) continue;
    const ch = el('div', 'chip' + (String(curCat) === String(c.type_id) ? ' on' : ''), esc(c.type_name));
    ch.onclick = () => { curCat = c.type_id; curSub = '__all'; renderCatChips(); renderHome(); };
    w.appendChild(ch);
  }
  /* 子分类行：选中大类后出现在下方。「全部」= 合并这个大类的所有子分类（大类本身查不到数据） */
  const kids = curChildren();
  if (kids.length && w.parentNode) {
    const row = el('div', 'chips'); row.id = 'subChips'; row.style.paddingTop = '0';
    const lab2 = el('div', 'chip', '子分类'); lab2.style.cssText = 'background:none;border:none;color:var(--mut);padding-left:2px';
    row.appendChild(lab2);
    const mkSub = (label, v) => {
      const on = v === '__all' ? effSub() === '__all' : String(effSub()) === String(v);
      const c2 = el('div', 'chip' + (on ? ' on' : ''), label);
      c2.onclick = () => { curSub = v; renderCatChips(); renderHome(); };
      row.appendChild(c2);
    };
    mkSub('全部', '__all');
    for (const k of kids) mkSub(esc(k.type_name), k.type_id);
    w.parentNode.insertBefore(row, w.nextSibling);
  }
  if (!classes.length) {
    if (clsLoading) { w.appendChild(el('div', 'chip', '分类加载中…')); }
    else {
      const r = el('div', 'chip', '分类没拉到，点此重试');
      r.onclick = () => loadClasses(true);
      w.appendChild(r);
    }
  }
}

/* ---------------- 搜索（全源聚合） ---------------- */
let searchSeq = 0;
/* 搜索结果的可播级别：0=有直链线路（点开就播） 1=只有网页线路（可解析） 2.5=结果没带播放数据（未知） 3=没有播放地址 */
const playTier = it => {
  if (!it || it.vod_play_url == null) return 2.5;
  const lines = parseLines(it);
  if (!lines.length) return 3;
  return lines.some(L => L.eps.some(e => isStreamUrl(e.url))) ? 0 : 1;
};
/* ---------------- v0.14.1 搜索排序：含广告沉底 → 不卡顿 → 画质 → 延迟 ----------------
   验活时顺带探测（只用验活已经拉到的 playlist 文本；媒体清单额外取首分片字节数估算码率）：
   - 画质键 qkey 用「等效高度」：master 清单读 EXT-X-STREAM-INF 最高档（有 RESOLUTION 用高度，
     没有按 BANDWIDTH 折算）；媒体清单按首分片估算码率折算。≥1080P/≥4Mbps→1080、720P/≥1.5Mbps→720、
     480P/≥0.8Mbps→480、其余→360；探不到 = 中性 540（介于 480 与 720 之间，不奖不罚）。
   - 广告强信号（命中任一即标记，宁漏勿误伤）：#EXT-X-CUE / SCTE-35 / 带 SCTE35 的 #EXT-X-DATERANGE；
     媒体清单分片出现与主内容不同域名且占比 <40%（典型插片）；分片 URL 含 /ad/、/ads/、advert、guanggao。
     master 清单不做分片域名分析（多 CDN 变体是正常形态）。
   探测结果按「源|影片」缓存（probeCache），同一部片重复搜索不重复探测。 */
const searchProbe = new Map();   /* api -> {qkey, qlabel, ad, ms}：本次验活的探测结果 + 验活耗时（延迟兜底） */
const probeCache = new Map();    /* api|vodId -> {qkey, qlabel, ad} */
const Q_NEUTRAL = 540;           /* 画质中性键 */
const STALL_NEUTRAL = 1200;      /* 卡顿中性键：每次播放平均卡顿 1200ms（无记录/样本不足时取此值） */
function qualityFromMaster(text) {
  let best = null;
  for (const line of String(text).split('\n')) {
    if (!line.includes('#EXT-X-STREAM-INF')) continue;
    const rm = line.match(/RESOLUTION=(\d+)x(\d+)/i);
    const bm = line.match(/BANDWIDTH=(\d+)/i);
    const h = rm ? +rm[2] : 0, bw = bm ? +bm[1] : 0;
    const key = h || (bw >= 4e6 ? 1080 : bw >= 1.5e6 ? 720 : bw >= 8e5 ? 480 : 360);
    if (!best || key > best.key) best = { key, h, bw };
  }
  if (!best) return null;
  return { qkey: best.key, qlabel: best.h ? (best.h >= 2160 ? '4K' : best.h + 'P') : (best.bw >= 4e6 ? '高清' : best.bw >= 1.5e6 ? '标清' : '普清') };
}
const AD_URL_KW = /\/(ad|ads)\/|advert|guanggao/i;
function detectAds(text, plUrl) {
  if (!text) return false;
  if (/#EXT-X-CUE/i.test(text) || /SCTE-?35/i.test(text)) return true;
  if (/#EXT-X-DATERANGE/i.test(text) && /SCTE35|CUE|INTERSTITIAL/i.test(text)) return true;
  if (/#EXT-X-STREAM-INF/i.test(text)) return false;   /* master 不做分片域名分析 */
  const segs = String(text).split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'));
  if (!segs.length) return false;
  const abs = segs.map(s => { try { return new URL(s, plUrl).href; } catch (e) { return s; } });
  if (abs.some(u => AD_URL_KW.test(u))) return true;
  if (abs.length >= 3) {
    const cnt = {};
    for (const u of abs) { let h = ''; try { h = new URL(u).host; } catch (e) { } cnt[h] = (cnt[h] || 0) + 1; }
    const minority = abs.length - Math.max(...Object.values(cnt));
    if (minority > 0 && minority / abs.length < 0.4) return true;   /* 少数外域分片 = 插片广告典型形态 */
  }
  return false;
}
async function segBytes(url) {
  const r = await fetch(url, { headers: { Range: 'bytes=0-0' } });
  const cr = r.headers.get('content-range');
  if (cr) { const m = cr.match(/\/(\d+)\s*$/); if (m) return +m[1]; }
  const buf = await r.arrayBuffer();
  return buf.byteLength;
}
async function qualityFromMedia(text, plUrl) {
  const lines = String(text).split('\n').map(x => x.trim());
  let dur = 0, seg = '';
  for (let i = 0; i < lines.length && !seg; i++) {
    if (lines[i].startsWith('#EXTINF:')) {
      dur = parseFloat(lines[i].slice(8)) || 0;
      for (let j = i + 1; j < lines.length; j++) { if (lines[j] && !lines[j].startsWith('#')) { seg = lines[j]; break; } }
    }
  }
  if (!seg || !dur) return null;
  let u; try { u = new URL(seg, plUrl).href; } catch (e) { return null; }
  const bytes = await withTimeout(segBytes(u), 4000).catch(() => 0);
  if (!bytes) return null;
  const bps = bytes * 8 / dur;
  return { qkey: bps >= 4e6 ? 1080 : bps >= 1.5e6 ? 720 : bps >= 8e5 ? 480 : 360, qlabel: bps >= 4e6 ? '高清' : bps >= 1.5e6 ? '标清' : '普清' };
}
async function probeForItem(api, vodId, text, plUrl) {
  const ck = api + '|' + vodId;
  if (probeCache.has(ck)) return probeCache.get(ck);
  const ad = detectAds(text, plUrl);
  let p;
  if (/#EXT-X-STREAM-INF/i.test(text)) {
    const q = qualityFromMaster(text);
    p = { qkey: q ? q.qkey : Q_NEUTRAL, qlabel: q ? q.qlabel : '画质未知', ad };
  } else {
    const q = await qualityFromMedia(text, plUrl).catch(() => null);
    p = { qkey: q ? q.qkey : Q_NEUTRAL, qlabel: q ? q.qlabel : '画质未知', ad };
  }
  probeCache.set(ck, p);
  if (probeCache.size > 60) probeCache.delete(probeCache.keys().next().value);
  return p;
}
/* 卡顿键（越小越不卡）：优先 QoE 的 stallMs/n，其次 srcStat 的 stalls/plays（每次卡顿按 ≈2500ms 折算）；
   样本 <3 视为无数据、取中性键；有样本时用「+3 个中性伪样本」平滑，避免小样本极端值一次打死/捧顶。
   标签：键 ≤300 流畅 / ≤1500 一般 / 其余 卡顿多 / 无数据 新源 */
function stallInfoOf(api) {
  const lab = key => key <= 300 ? '流畅' : key <= 1500 ? '一般' : '卡顿多';
  const q = DB.qoe && DB.qoe[api];
  if (q && q.n >= 3) { const key = ((q.stallMs || 0) + STALL_NEUTRAL * 3) / (q.n + 3); return { key, label: lab(key) }; }
  const st = DB.srcStat && DB.srcStat[api];
  if (st && st.plays >= 3) { const key = ((st.stalls || 0) * 2500 + STALL_NEUTRAL * 3) / (st.plays + 3); return { key, label: lab(key) }; }
  return { key: STALL_NEUTRAL, label: '新源' };
}
/* 搜索验活（Mane 定规矩：打不开的源不要展示）：取该源前两条结果逐个验——
   详情拉不到/没有线路 = 打不开；直链线路验播放列表是否真返回 HLS；
   网页线路先验规律拼链，拼不通再验页面本身能否打开（点播时还有应用内解析兜底）。
   任一条验过即算这个源能打开。验过的详情会进缓存，点开时更快。 */
async function verifySourcePlayable(api, list) {
  const t0 = performance.now();
  let probe = null;
  for (const it of list.slice(0, 2)) {
    try {
      const d = await withTimeout(getDetail(api, it.vod_id), 6000);
      if (!d.lines || !d.lines.length) continue;
      /* 逐条线路验首集（和播放器一样：一条线路不行还有下一条，全灭才算打不开），默认线路排最前 */
      const order = [pickDirectLine(d.lines), ...d.lines.keys()].filter((v, i, a) => a.indexOf(v) === i);
      for (const li of order) {
        const ep = (d.lines[li] || {}).eps?.[0];
        if (!ep || !ep.url) continue;
        if (isStreamUrl(ep.url)) {
          const t = await withTimeout(fetchText(ep.url), 4000).catch(() => '');
          if (/#EXTM3U/.test(t)) { probe = await probeForItem(api, it.vod_id, t, ep.url); break; }
          continue;
        }
        if (/\/play\/[^/?#]+$/.test(ep.url)) {
          const cand = ep.url.replace(/\/$/, '') + '/index.m3u8';
          const t = await withTimeout(fetchText(cand), 4000).catch(() => '');
          if (/#EXTM3U/.test(t)) { probe = await probeForItem(api, it.vod_id, t, cand); break; }
          continue;
        }
        const pt = await withTimeout(fetchText(ep.url), 4000).catch(() => '');
        if (pt && /m3u8|player|video/i.test(pt)) { probe = { qkey: Q_NEUTRAL, qlabel: '画质未知', ad: false }; break; } /* 播放页里有播放器/流地址痕迹才算能打开（404 错误页不算）；网页线路无清单可探，画质取中性 */
      }
      if (probe) break;
    } catch (e) { /* 换下一条结果再验 */ }
  }
  if (!probe) return false;
  searchProbe.set(api, { ...probe, ms: Math.round(performance.now() - t0) });   /* 供搜索排序取画质/广告/验活耗时 */
  return true;
}
async function doSearch() {
  const kw = $('#kw').value.trim();
  if (!kw) return;
  const seq = ++searchSeq;
  showView('home');
  homeMode = 'search'; /* 必须在 showView 之后：showView('home') 会调 renderHome 把模式重置为 browse */
  const w = $('#view-home'); w.innerHTML = '';
  w.appendChild(el('div', 'sect', '搜索「' + esc(kw) + '」'));
  const all = [...liveSources()].sort(bySpeed); /* 延迟低的源先搜、结果先出 */
  const prog = el('div', 'empty', '搜索中…'); w.appendChild(prog);
  let done = 0, total = 0, slow = 0, dead = 0;
  const upd = () => { prog.textContent = `已搜 ${done}/${all.length} 个源 · 找到 ${total} 条` + (dead ? ` · ${dead} 个源打不开已隐藏` : '') + (slow ? ` · ${slow} 个超时跳过` : '') + (done < all.length ? ' · 搜索中…' : ''); };
  upd();
  /* 展示顺序（Mane 定）：先逐源验活——打不开的源整组不展示（2026-12-07 规矩不变）；
     能打开的组之间自 v0.14.1 按新规矩排：含广告沉底 → 不卡顿（历史卡顿键）→ 画质 → 延迟。
     组内条目仍把有直链的排前面。每有新源验完就重排一次，全部搜完时即为最终顺序。 */
  const sections = [];
  const layoutSections = () => {
    sections.sort((a, b) => (a.ad - b.ad) || (a.stall - b.stall) || (b.qkey - a.qkey) || (a.lat - b.lat) || (a.idx - b.idx));
    for (const x of sections) { prog.before(x.secEl); prog.before(x.gridEl); }
  };
  const runOne = async s => {
    try {
      const d = await withTimeout(apiSearch(s.api, { wd: kw, pg: 1 }), 6000);
      if (seq !== searchSeq) return;
      const list = d.list || [];
      done++;
      if (list.length) {
        if (!(await verifySourcePlayable(s.api, list))) { dead++; if (seq === searchSeq) upd(); return; }
        if (seq !== searchSeq) return;
        total += list.length;
        const items = list.map(it => ({ it, tier: playTier(it) })).sort((a, b) => a.tier - b.tier);
        /* v0.14.1 排序依据标签：卡顿 · 画质 · 延迟（延迟优先 DB.speed，无则用验活实测耗时兜底），含广告红色标注 */
        const probe = searchProbe.get(s.api) || { qkey: Q_NEUTRAL, qlabel: '画质未知', ad: false, ms: 1e9 };
        const sk = stallInfoOf(s.api);
        const lat = DB.speed[s.api] != null ? DB.speed[s.api] : probe.ms;
        const tags = (probe.ad ? '<span style="color:#e5484d">含广告</span> · ' : '') + [sk.label, probe.qlabel, Math.round(lat) + 'ms'].join(' · ');
        const sec = el('div', 'sect', esc(s.name) + ` <span class="more">${tags}</span> <span class="more">${list.length} 条</span>`);
        const g = el('div', 'grid');
        for (const x of items) g.appendChild(posterCard(x.it, s.api));
        sections.push({ secEl: sec, gridEl: g, ad: probe.ad ? 1 : 0, stall: sk.key, qkey: probe.qkey, lat, idx: sections.length });
        layoutSections();
      }
    } catch (e) { done++; slow++; }
    if (seq === searchSeq) upd();
  };
  /* 16 路并发连续搜完所有源：哪个源先回就先出结果，不分两批互相等待 */
  let nextIdx = 0;
  const worker = async () => { while (nextIdx < all.length) { const s = all[nextIdx++]; await runOne(s); } };
  await Promise.allSettled(Array.from({ length: Math.min(16, all.length) }, worker));
  if (seq !== searchSeq) return;
  prog.textContent = total ? `搜索完成 · 共 ${total} 条` + (dead ? `（${dead} 个源打不开，已隐藏）` : '') + (slow ? `（${slow} 个源超时跳过）` : '') : (dead ? '找到的源都打不开，已全部隐藏。换个关键词，或确认网络/VPN 状态后重试' : '所有源都没有找到。换个关键词，或确认网络/VPN 状态后重试');
}
$('#searchBtn').onclick = doSearch;
$('#kw').addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });

/* ---------------- 详情 ---------------- */
/* 详情缓存：手指按下卡片就预取，用户点开时详情往往已就位 */
const detailCache = new Map();
function getDetail(api, vodId) {
  const key = api + '|' + vodId;
  if (detailCache.has(key)) return detailCache.get(key);
  const p = (async () => {
    const d = await apiGet(api, { ac: 'detail', ids: vodId });
    const vod = (d.list || [])[0];
    if (!vod) throw new Error('empty');
    return { vod, lines: parseLines(vod) };
  })();
  detailCache.set(key, p);
  if (detailCache.size > 10) detailCache.delete(detailCache.keys().next().value);
  p.catch(() => detailCache.delete(key));
  return p;
}
function parseLines(vod) {
  const froms = String(vod.vod_play_from || '').split('$$$');
  const urls = String(vod.vod_play_url || '').split('$$$');
  return froms.map((f, i) => ({
    from: f || ('线路' + (i + 1)),
    eps: String(urls[i] || '').split('#').filter(Boolean).map(seg => {
      const p = seg.split('$'); return { name: p[0] || '正片', url: p.slice(1).join('$') };
    }),
  })).filter(l => l.eps.length);
}
/* 起播预热：进详情页就提前拉第一集播放列表和第一个分片，用户点播放时少等一轮网络 */
function prefetchFirst(lines) {
  const warm = (plUrl, txt, depth) => {
    const segs = (txt || '').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'));
    if (!segs.length) return;
    let u0; try { u0 = new URL(segs[0], plUrl).href; } catch (e) { return; }
    if (/\.m3u8(\?|$)/i.test(segs[0]) && depth < 2) { fetchText(u0).then(t2 => warm(u0, t2, depth + 1)).catch(() => {}); return; }
    for (const seg of segs.slice(0, 3)) { let u; try { u = new URL(seg, plUrl).href; } catch (e) { continue; } if (!/\.m3u8(\?|$)/i.test(seg)) pfSeg(u); }
  };
  // 每条线路的第一集都预热；网页型线路预嗅探真实地址，点播时直接用
  for (const line of (lines || []).slice(0, 4)) {
    const e0 = line.eps && line.eps[0];
    if (!e0) continue;
    if (/\.m3u8(\?|$)/i.test(e0.url)) fetchText(e0.url).then(txt => warm(e0.url, txt, 0)).catch(() => {});
    else if (!/\.(mp4|mp3|m4a)(\?|$)/i.test(e0.url)) resolvePageUrl(e0.url).catch(() => {});   /* 走完整解析（嗅探+拼链+落缓存），点播时直接命中缓存 */
  }
}
/* 下一集深度预热（学主流平台的「预备下一集」）：清单 → 媒体清单 → 第一个分片都提前拉好，
   自动连播和手动切集都接近秒开 */
function warmNext(plUrl) {
  if (DB.preloadNext === false) return;
  const warm = (u, txt, depth) => {
    const segs = (txt || '').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'));
    if (!segs.length) return;
    let a0; try { a0 = new URL(segs[0], u).href; } catch (e) { return; }
    if (/\.m3u8(\?|$)/i.test(segs[0]) && depth < 2) { fetchText(a0).then(t2 => warm(a0, t2, depth + 1)).catch(() => {}); return; }
    for (const seg of segs.slice(0, 3)) { let abs; try { abs = new URL(seg, u).href; } catch (e) { continue; } if (!/\.m3u8(\?|$)/i.test(seg)) pfSeg(abs); }
  };
  fetchText(plUrl).then(txt => warm(plUrl, txt, 0)).catch(() => {});
}
async function openDetail(api, vodId, autoplay) {
  if (api === 'cctv') return openCctvDetail({ guid: vodId, title: '', image: '' });
  if (api === 'eng') return openEngDetail(vodId);
  if (api === 'offline') {
    const t = DB.downloads.find(x => x.id === vodId);
    if (!t || t.status !== 'done') { toast('离线文件不存在或还没下完'); return; }
    return playOfflineTask(t);
  }
  toast('加载详情…');
  try {
    const { vod, lines } = await getDetail(api, vodId);
    detailCtx = { api, vod, lines, lineIdx: pickDirectLine(lines), epRange: 0, epRev: false };
    /* P1 预连接：只暖当前片默认线路首集的域名（最多 2 个），点播放时省一轮建连 */
    { const L = lines[detailCtx.lineIdx]; const e0 = L && L.eps && L.eps[0]; if (e0) preconnectFor(e0.url); }
    prefetchFirst(lines);
    renderDetail();
    if (autoplay && lines.length) playEpisode(detailCtx.lineIdx, 0);
  } catch (e) { toast('详情加载失败：' + e.message); }
}
function isFav(key) { return DB.favs.some(f => f.key === key && realmOf(f) === curRealm()); }
function askNewCat(cb, title) {
  const old = $('#catModal'); if (old) old.remove();
  const m = el('div'); m.id = 'catModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:80;display:flex;align-items:center;justify-content:center';
  m.innerHTML = `<div style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px;width:78%;max-width:320px;text-align:center">
    <div style="font-size:16px;font-weight:600">${esc(title || '新建收藏分类')}</div>
    <input type="text" id="catName" placeholder="如：纪录片、电影、电视剧" style="width:100%;box-sizing:border-box;margin:14px 0;padding:11px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--txt);font-size:15px;text-align:center">
    <div style="display:flex;gap:8px"><button class="ghost" id="catCancel" style="flex:1">取消</button><button id="catOk" style="flex:1">确定</button></div></div>`;
  document.body.appendChild(m);
  $('#catCancel').onclick = () => m.remove();
  m.onclick = e => { if (e.target === m) m.remove(); };
  $('#catOk').onclick = () => {
    const v = ($('#catName').value || '').trim();
    if (!v) { toast('先给分类起个名'); return; }
    m.remove(); cb(v);
  };
  const inp = $('#catName'); if (inp) inp.focus();
}
function renderDCat(key) {
  const row = $('#dCatRow'); if (!row) return;
  const f = DB.favs.find(x => x.key === key && realmOf(x) === curRealm());
  if (!f) { row.innerHTML = ''; return; }
  row.innerHTML = '<div style="color:var(--mut);font-size:12.5px;margin-bottom:6px">收藏分类（点一下归类）：</div>';
  const chips = el('div', 'chips');
  const mk = (name, val) => { const c = el('div', 'chip' + ((f.cat || '') === val ? ' on' : ''), name); c.onclick = () => { f.cat = val; save(); renderDCat(key); toast(val ? '已归入「' + val + '」' : '已移到未分类'); }; chips.appendChild(c); };
  mk('未分类', '');
  for (const c of curCats()) mk(c, c);
  const add = el('div', 'chip', '＋ 新建');
  add.onclick = () => askNewCat(name => { if (!curCats().includes(name)) curCats().push(name); f.cat = name; save(); renderDCat(key); });
  chips.appendChild(add);
  row.appendChild(chips);
}
function renderDetail() {
  closeOverlay();
  if (detailCtx.epRange == null) detailCtx.epRange = 0;
  if (detailCtx.epRev == null) detailCtx.epRev = false;
  const { api, vod, lines } = detailCtx;
  const key = api + '|' + vod.vod_id;
  const ov = el('div', 'overlay'); ov.id = 'overlay';
  const hist = DB.hist.find(h => h.key === key && realmOf(h) === curRealm());
  const score = parseFloat(vod.vod_douban_score || vod.vod_score || 0);
  const intro = String(vod.vod_content || '').replace(/<[^>]+>/g, '').trim();
  const curLine = lines[detailCtx.lineIdx] || { eps: [] };
  const metaChips = [
    score > 0 ? `<span class="mchip score">★ 豆瓣 ${score.toFixed(1)}</span>` : '',
    vod.vod_year ? `<span class="mchip">${esc(vod.vod_year)}</span>` : '',
    vod.vod_area ? `<span class="mchip">${esc(vod.vod_area)}</span>` : '',
    vod.type_name ? `<span class="mchip">${esc(vod.type_name)}</span>` : '',
    vod.vod_lang ? `<span class="mchip">${esc(vod.vod_lang)}</span>` : '',
    `<span class="mchip">共 ${curLine.eps.length} 集 · ${lines.length} 条线路</span>`,
    api.startsWith('http') && DB.speed[api] > 0 ? `<span class="mchip">本源 ⚡ ${DB.speed[api]}ms</span>` : '',
  ].filter(Boolean).join('');
  ov.innerHTML = `
    <div style="padding:12px 12px 0"><span class="backpill" id="dBack">‹ 返回</span></div>
    <div class="dhead">
      <img alt="${esc(vod.vod_name)}" src="${esc(vod.vod_pic || '')}" onerror="this.src='${PLACEHOLDER}'">
      <div class="meta"><b>${esc(vod.vod_name)}</b>
      <div class="mchips">${metaChips}</div>
      ${vod.vod_actor ? '主演：' + esc(vod.vod_actor) + '<br>' : ''}
      ${vod.vod_director ? '导演：' + esc(vod.vod_director) + '<br>' : ''}
      ${vod.vod_remarks ? '状态：' + esc(vod.vod_remarks) : ''}${hist ? '<br><span style="color:var(--acc)">上次看到：' + esc(hist.epName || '') + ' ' + fmtTime(hist.pos) + '</span>' : ''}</div>
    </div>
    <div class="content">
      <div class="rowbtns">
        <button id="dPlay">${hist ? '继续播放' : '播放'}</button>
        <button class="ghost" id="dFav">${isFav(key) ? '已收藏 ★' : '收藏 ☆'}</button>
        <button class="ghost" id="dDl">⬇ 缓存</button>
        ${api.startsWith('http') ? '<button class="ghost" id="dAlt">换个源看这部</button>' : ''}
      </div>
      <div id="dCatRow" style="margin-top:10px"></div>
      <div class="dlabel">简介</div>
      ${intro ? `<div class="intro ${intro.length > 90 ? 'clamp' : ''}" id="dIntro">${esc(intro)}</div>${intro.length > 90 ? '<span class="introTgl" id="dIntroTgl">展开 ▾</span>' : ''}` : '<div class="intro">源站未提供简介。</div>'}
      <div class="dlabel">选集</div>
      <div class="chips" id="lineChips"></div>
      <div class="chips" id="epRangeChips"></div>
      <div class="eps" id="epGrid"></div>
    </div>`;
  document.body.appendChild(ov);
  $('#dBack').onclick = () => window.__appBack();
  $('#dFav').onclick = () => {
    if (isFav(key)) { DB.favs = DB.favs.filter(f => !(f.key === key && realmOf(f) === curRealm())); toast('已取消收藏'); }
    else { DB.favs.unshift({ key, api, vodId: vod.vod_id, name: vod.vod_name, pic: vod.vod_pic, remarks: vod.vod_remarks, lk: isLockedItem(api) ? 1 : 0, realm: curRealm() }); toast('已收藏'); }
    save(); renderDetail();
  };
  renderDCat(key);
  const tgl = $('#dIntroTgl');
  if (tgl) tgl.onclick = () => { const d = $('#dIntro'); const open = d.classList.toggle('clamp'); tgl.textContent = open ? '展开 ▾' : '收起 ▴'; };
  const lc = $('#lineChips');
  lines.forEach((l, i) => {
    const c = el('div', 'chip' + (i === detailCtx.lineIdx ? ' on' : ''), esc(l.from) + `（${l.eps.length}集）`);
    c.onclick = () => { detailCtx.lineIdx = i; detailCtx.epRange = 0; renderDetail(); };
    lc.appendChild(c);
  });
  const eg = $('#epGrid');
  const line = curLine;
  const PAGE = 30;
  const ranges = Math.ceil(line.eps.length / PAGE);
  const rc = $('#epRangeChips');
  if (ranges > 1) {
    for (let r = 0; r < ranges; r++) {
      const a = r * PAGE + 1, b = Math.min(line.eps.length, (r + 1) * PAGE);
      const c = el('div', 'chip' + (detailCtx.epRange === r ? ' on' : ''), a + '–' + b);
      c.onclick = () => { detailCtx.epRange = r; renderDetail(); };
      rc.appendChild(c);
    }
  }
  const rev = el('div', 'chip' + (detailCtx.epRev ? ' on' : ''), detailCtx.epRev ? '倒序 ↓' : '正序 ↑');
  rev.onclick = () => { detailCtx.epRev = !detailCtx.epRev; renderDetail(); };
  rc.appendChild(rev);
  let idxs = line.eps.map((_, i) => i).slice(detailCtx.epRange * PAGE, detailCtx.epRange * PAGE + PAGE);
  if (detailCtx.epRev) idxs = idxs.reverse();
  for (const i of idxs) {
    const ep = line.eps[i];
    const b = el('button', '', esc(ep.name));
    if (hist && hist.lineIdx === detailCtx.lineIdx && hist.epIdx === i) b.className = 'playing';
    b.onclick = () => playEpisode(detailCtx.lineIdx, i);
    eg.appendChild(b);
  }
  $('#dPlay').onclick = () => {
    if (hist && lines[hist.lineIdx]) playEpisode(hist.lineIdx, hist.epIdx || 0, hist.pos || 0);
    else playEpisode(detailCtx.lineIdx, 0);
  };
  $('#dDl').onclick = () => showDlSheet();
  const alt = $('#dAlt');
  if (alt) alt.onclick = () => {
    closeOverlay();
    showView('home');
    const kw = $('#kw'); if (kw) kw.value = vod.vod_name;
    doSearch();
  };
}
function closeOverlay() { const o = $('#overlay'); if (o) o.remove(); }

/* ---------------- 离线下载 ---------------- */
const fmtMB = b => !b ? '0 MB' : (b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
const dlKeyOf = (api, vodId, from, epName) => api + '|' + vodId + '|' + from + '|' + epName;
const dlTaskFor = (api, vodId, from, epName) => DB.downloads.find(t => t.key === dlKeyOf(api, vodId, from, epName));
window.__dlProgress = (id, done, total, bytes) => {
  const t = DB.downloads.find(x => x.id === id); if (!t) return;
  t.done = done; t.total = total; t.bytes = bytes; saveSoon();
  if (window.__dlSheetRender) window.__dlSheetRender();
  const row = document.querySelector(`[data-dlrow="${id}"]`);
  if (row) {
    const pct = t.total > 0 ? Math.min(100, Math.floor(t.done / t.total * 100)) : 0;
    const bar = row.querySelector('.dlbar'); if (bar) bar.style.width = pct + '%';
    const tx = row.querySelector('.dlst'); if (tx) tx.textContent = `下载中 ${pct}% · 已下 ${fmtMB(t.bytes)}`;
  }
};
window.__dlDone = (id, ok, err, bytes, segs) => {
  const t = DB.downloads.find(x => x.id === id); if (!t) return;
  if (ok) { t.status = 'done'; t.bytes = bytes || t.bytes; t.segs = segs || 0; toast('下载完成：' + t.name + ' · ' + t.epName); }
  else { t.status = 'error'; t.err = err || '下载失败'; }
  save();
  if (window.__dlSheetRender) window.__dlSheetRender();
  if (view === 'offline') renderOffline();
};
async function startDownload(api, vod, line, ep, folder) {
  const from = line.from;
  const exist = dlTaskFor(api, vod.vod_id, from, ep.name);
  if (exist && exist.status === 'done') { toast('这一集已经缓存过了，去「离线」里看'); return; }
  if (exist && exist.status === 'downloading') { toast('这一集正在下载中'); return; }
  if (!(window.AndroidBridge && AndroidBridge.download)) { toast('当前环境不支持下载'); return; }
  let url = ep.url;
  if (!/\.(m3u8|mp4|mp3)(\?|$)/i.test(url)) {
    toast('正在解析下载地址…');
    const real = await sniffUrlCached(url);
    if (real && /\.(m3u8|mp4|mp3)/i.test(real)) url = real;
    else { toast('这一集解析不出下载地址，换条线路试试'); return; }
  }
  const kind = /\.m3u8(\?|$)/i.test(url) ? 'hls' : 'file';
  const id = 'd' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  if (exist) DB.downloads = DB.downloads.filter(x => x !== exist);
  DB.downloads.unshift({ id, key: dlKeyOf(api, vod.vod_id, from, ep.name), api, vodId: vod.vod_id, name: vod.vod_name, pic: vod.vod_pic || '', epName: ep.name, from, url, kind, folder: folder || '', status: 'downloading', done: 0, total: 0, bytes: 0, ts: Date.now() });
  save();
  AndroidBridge.download(id, url, kind);
  toast('开始下载：' + ep.name + '（在「离线」里看进度）');
}
function offlinePlayUrl(t) {
  if (t.kind === 'hls') return 'https://offline.local/' + t.id + '/index.m3u8';
  const m = /\.(\w{2,5})(\?|$)/.exec(t.url || '');
  return 'https://offline.local/' + t.id + '/media.' + (m ? m[1].toLowerCase() : 'mp4');
}
function playOfflineTask(t) {
  const vod = { vod_id: t.id, vod_name: t.name, vod_pic: t.pic };
  detailCtx = { api: 'offline', vod, lines: [{ from: '离线缓存', eps: [{ name: t.epName, url: offlinePlayUrl(t) }] }], lineIdx: 0, epRange: 0, epRev: false };
  renderDetail();
  playEpisode(0, 0);
}
function showDlSheet() {
  closeQuickInfo();
  const old = $('#qInfo'); if (old) old.remove();
  const { api, vod, lines } = detailCtx; if (!lines || !lines.length) return;
  let li = detailCtx.lineIdx || 0;
  let dlFolderSel = window.__dlFolderSel || '';
  const m = el('div'); m.id = 'qInfo';
  const render = () => {
    const scrollEl = m.querySelector('.dlList'); const sc = scrollEl ? scrollEl.scrollTop : 0;
    const line = lines[li];
    const lineChips = lines.map((l, i) => `<span class="mchip" data-dlline="${i}" style="cursor:pointer;${i === li ? 'background:var(--acc);color:#fff' : ''}">${esc(l.from)}（${l.eps.length}集）</span>`).join(' ');
    const rows = line.eps.map((ep, ei) => {
      const t = api === 'offline' ? { status: 'done' } : dlTaskFor(api, vod.vod_id, line.from, ep.name);
      let st, dis = '';
      if (!t) st = '<span style="color:var(--acc)">下载</span>';
      else if (t.status === 'done') { st = '<span style="color:#7ee787">已缓存</span>'; dis = 'pointer-events:none;opacity:.75'; }
      else if (t.status === 'downloading') { const pct = t.total > 0 ? Math.floor(t.done / t.total * 100) : 0; st = `<span style="color:var(--mut)">下载中 ${pct}%</span>`; dis = 'pointer-events:none'; }
      else st = '<span style="color:#e5534b">失败，点这行重试</span>';
      return `<div class="dlrow" data-dlep="${ei}" style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 2px;border-bottom:1px solid var(--line);cursor:pointer;${dis}"><span style="font-size:14px">${esc(ep.name)}</span>${st}</div>`;
    }).join('');
    const folderChips = ['', ...DB.dlFolders].map(f => `<span class="mchip" data-dlfolder="${esc(f)}" style="cursor:pointer;${dlFolderSel === f ? 'background:var(--acc);color:#fff' : ''}">${f ? esc(f) : '未分类'}</span>`).join(' ') + ' <span class="mchip" data-dlnew="1" style="cursor:pointer">＋ 新建文件夹</span>';
    m.innerHTML = `<div class="qback"></div><div class="qsheet">
      <div class="qhead"><div class="qt" style="font-size:16px">缓存下载（离线看）</div><button class="ghost" id="dlX" style="flex:none;padding:6px 12px">关闭</button></div>
      <div style="margin:10px 0 2px;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span style="color:var(--mut);font-size:12.5px">存到文件夹：</span>${folderChips}</div>
      <div style="margin:10px 0 4px;display:flex;gap:6px;flex-wrap:wrap">${lineChips}</div>
      <div class="dlList" style="max-height:52vh;overflow-y:auto">${rows}</div>
      <div style="color:var(--mut);font-size:12.5px;margin-top:10px;line-height:1.6">下完在底部「离线」里看，没网也能播。一部电影约几百 MB，留意手机空间。</div>
    </div>`;
    const nl = m.querySelector('.dlList'); if (nl) nl.scrollTop = sc;
    m.querySelector('.qback').onclick = () => { window.__dlSheetRender = null; m.remove(); };
    m.querySelector('#dlX').onclick = () => { window.__dlSheetRender = null; m.remove(); };
    m.querySelectorAll('[data-dlline]').forEach(ch => ch.onclick = () => { li = +ch.dataset.dlline; render(); });
    m.querySelectorAll('[data-dlfolder]').forEach(ch => ch.onclick = () => { dlFolderSel = ch.dataset.dlfolder; window.__dlFolderSel = dlFolderSel; render(); });
    const nw = m.querySelector('[data-dlnew]');
    if (nw) nw.onclick = () => askNewCat(name => { if (!DB.dlFolders.includes(name)) DB.dlFolders.push(name); dlFolderSel = name; window.__dlFolderSel = name; save(); render(); }, '新建下载文件夹');
    m.querySelectorAll('[data-dlep]').forEach(r => r.onclick = () => { const ep = lines[li].eps[+r.dataset.dlep]; startDownload(api, vod, lines[li], ep, dlFolderSel); });
  };
  window.__dlSheetRender = render;
  render();
  document.body.appendChild(m);
}
/* 把一条缓存移到指定文件夹（弹窗里选，含新建） */
function askPickFolder(t) {
  const old = $('#catModal'); if (old) old.remove();
  const m = el('div'); m.id = 'catModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:80;display:flex;align-items:center;justify-content:center';
  const btns = ['', ...DB.dlFolders].map(f => `<button class="ghost" data-pick="${esc(f)}" style="width:100%;margin-top:8px">${f ? esc(f) : '未分类'}${(t.folder || '') === f ? ' ✓' : ''}</button>`).join('');
  m.innerHTML = `<div style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px;width:78%;max-width:320px;text-align:center">
    <div style="font-size:16px;font-weight:600">把这条缓存移到</div>
    ${btns}
    <button id="pickNew" style="width:100%;margin-top:8px">＋ 新建文件夹</button>
    <button class="ghost" id="pickCancel" style="width:100%;margin-top:8px">取消</button></div>`;
  document.body.appendChild(m);
  m.onclick = e => { if (e.target === m) m.remove(); };
  m.querySelector('#pickCancel').onclick = () => m.remove();
  m.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { t.folder = b.dataset.pick; save(); m.remove(); renderOffline(); toast(t.folder ? '已移到「' + t.folder + '」' : '已移到未分类'); });
  m.querySelector('#pickNew').onclick = () => { m.remove(); askNewCat(name => { if (!DB.dlFolders.includes(name)) DB.dlFolders.push(name); t.folder = name; save(); renderOffline(); toast('已移到「' + name + '」'); }, '新建下载文件夹'); };
}
function renderDlRowInto(row, t) {
  const pct = t.status === 'downloading' ? (t.total > 0 ? Math.min(100, Math.floor(t.done / t.total * 100)) : 0) : (t.status === 'done' ? 100 : 0);
  const stTxt = t.status === 'done' ? `已缓存 · ${fmtMB(t.bytes)}` : t.status === 'downloading' ? `下载中 ${pct}% · 已下 ${fmtMB(t.bytes)}` : '失败：' + (t.err || '');
  row.innerHTML = `<div class="nm">${esc(t.name)} · ${esc(t.epName)}<span class="url">${esc(t.from || '')} · <span class="dlst">${stTxt}</span></span><div style="height:5px;background:var(--line);border-radius:3px;margin-top:6px;overflow:hidden"><div class="dlbar" style="height:100%;width:${pct}%;background:var(--acc)"></div></div></div>`;
  if (t.status === 'done') { const p = el('button', '', '播放'); p.onclick = () => playOfflineTask(t); row.appendChild(p); }
  if (t.status === 'error' && t.url && window.AndroidBridge && AndroidBridge.download) {
    const rt = el('button', '', '重下');
    rt.onclick = () => { t.status = 'downloading'; t.done = 0; t.total = 0; t.bytes = 0; t.err = ''; save(); AndroidBridge.download(t.id, t.url, t.kind); renderOffline(); toast('开始重新下载：' + t.epName); };
    row.appendChild(rt);
  }
  const mv = el('button', 'ghost', '移动');
  mv.onclick = () => askPickFolder(t);
  row.appendChild(mv);
  const del = el('button', 'ghost', t.status === 'downloading' ? '取消' : '删除');
  del.onclick = () => {
    if (window.AndroidBridge && AndroidBridge.deleteOffline) AndroidBridge.deleteOffline(t.id);
    DB.downloads = DB.downloads.filter(x => x !== t); save(); renderOffline(); toast('已删除');
  };
  row.appendChild(del);
}
function renderOffline() {
  const w = $('#view-offline'); if (!w) return;
  w.innerHTML = '';
  w.appendChild(el('div', 'sect', '离线缓存'));
  const list = DB.downloads;
  const used = list.reduce((a, t) => a + (t.bytes || 0), 0);
  w.appendChild(el('div', '', `<div style="color:var(--mut);font-size:12.5px;line-height:1.6">共 ${list.length} 个 · 已占用 ${fmtMB(used)}。下完没网也能看，坐车、没信号时从这里打开。</div>`));
  /* 下载保存位置（电脑版可自选文件夹，改位置时旧缓存自动搬过去） */
  if (window.AndroidBridge && AndroidBridge.getDlDir) {
    const dirRow = el('div'); w.appendChild(dirRow);
    AndroidBridge.getDlDir().then(r => {
      if (!r || !r.dir) return;
      dirRow.innerHTML = `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0 2px"><span style="color:var(--mut);font-size:12.5px">下载保存位置：${esc(r.dir)}</span><button class="ghost" id="dlDirBtn" style="padding:6px 14px">修改位置</button></div>`;
      const b = dirRow.querySelector('#dlDirBtn');
      if (b) b.onclick = async () => {
        const res = await AndroidBridge.pickDlDir();
        if (res && res.ok) { toast('保存位置已改' + (res.moved ? `，${res.moved} 个缓存已一起搬过去` : '')); renderOffline(); }
        else if (res && res.err) toast('改位置失败：' + res.err);
      };
    }).catch(() => {});
  }
  /* 下载保存位置（安卓版：可选手机里的任意文件夹，改位置时旧缓存自动搬过去） */
  if (!(window.AndroidBridge && AndroidBridge.getDlDir) && window.AndroidBridge && AndroidBridge.getDlDirLabel) {
    const dirRow = el('div'); w.appendChild(dirRow);
    const row = el('div'); row.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0 2px';
    row.appendChild(el('span', '', '<span style="color:var(--mut);font-size:12.5px">下载保存位置：' + esc(AndroidBridge.getDlDirLabel()) + '</span>'));
    const b = el('button', 'ghost', '修改位置'); b.id = 'mDirBtn'; b.style.padding = '6px 14px';
    b.onclick = async () => {
      const r = await bridgeFileCall('pickDlDirAsync', '');
      if (r && r.ok) { toast('保存位置已改' + (r.moved ? `，${r.moved} 个缓存已一起搬过去` : '')); renderOffline(); }
      else if (r && r.err) toast('改位置失败：' + r.err);
    };
    row.appendChild(b);
    if (AndroidBridge.hasCustomDlDir && AndroidBridge.hasCustomDlDir()) {
      const rst = el('button', 'ghost', '恢复默认'); rst.id = 'mDirReset'; rst.style.padding = '6px 14px';
      rst.onclick = async () => {
        const r = await bridgeFileCall('resetDlDirAsync', '');
        if (r && r.ok) { toast('已恢复默认位置' + (r.moved ? `，${r.moved} 个缓存已搬回` : '')); renderOffline(); }
        else if (r && r.err) toast('恢复失败：' + r.err);
      };
      row.appendChild(rst);
    }
    dirRow.appendChild(row);
  }
  if (!list.length) { w.appendChild(el('div', 'empty', '还没有缓存的视频。打开任意一部片子的详情页，点「⬇ 缓存」选集下载。')); return; }
  /* 文件夹筛选（和收藏分类一个逻辑：自建命名、计数、删文件夹不删文件） */
  if (dlFolderFilter !== '__all' && dlFolderFilter !== '' && !DB.dlFolders.includes(dlFolderFilter)) dlFolderFilter = '__all';
  const countFor = v => v === '__all' ? list.length : v === '' ? list.filter(t => !t.folder).length : list.filter(t => t.folder === v).length;
  const frow = el('div', 'chips');
  const mk = (label, v) => { const c = el('div', 'chip' + (dlFolderFilter === v ? ' on' : ''), label + ' ' + countFor(v)); c.onclick = () => { dlFolderFilter = v; renderOffline(); }; frow.appendChild(c); };
  mk('全部', '__all'); mk('未分类', '');
  for (const f of DB.dlFolders) mk(f, f);
  const add = el('div', 'chip', '＋ 新建文件夹');
  add.onclick = () => askNewCat(name => { if (!DB.dlFolders.includes(name)) DB.dlFolders.push(name); dlFolderFilter = name; save(); renderOffline(); }, '新建下载文件夹');
  frow.appendChild(add);
  w.appendChild(frow);
  if (dlFolderFilter !== '__all' && dlFolderFilter !== '') {
    const del = el('button', 'ghost', '删除文件夹「' + dlFolderFilter + '」（里面的视频回到未分类，文件不删）');
    del.style.cssText = 'width:100%;margin-bottom:10px';
    del.onclick = () => { for (const t of DB.downloads) if (t.folder === dlFolderFilter) t.folder = ''; DB.dlFolders = DB.dlFolders.filter(f => f !== dlFolderFilter); dlFolderFilter = '__all'; save(); renderOffline(); toast('文件夹已删除'); };
    w.appendChild(del);
  }
  const shown = dlFolderFilter === '__all' ? list : dlFolderFilter === '' ? list.filter(t => !t.folder) : list.filter(t => t.folder === dlFolderFilter);
  if (!shown.length) { w.appendChild(el('div', 'empty', '这个文件夹里还没有缓存的视频。下载时在缓存面板里选这个文件夹，或在视频行点「移动」归进来')); return; }
  for (const t of shown) {
    const row = el('div', 'srcrow'); row.dataset.dlrow = t.id;
    renderDlRowInto(row, t);
    w.appendChild(row);
  }
}

/* ---------------- 央视专区（央视网官方接口） ---------------- */
const CCTV_LIST_API = 'https://api.cntv.cn/NewVideo/getVideoListByColumn';
const CCTV_INFO_API = 'https://vdn.apps.cntv.cn/api/getHttpVideoInfo.do';
const CCTV_SEARCH_API = 'https://api.cntv.cn/lanmu/columnSearch';
const CCTV_GUID_API = 'https://api.cntv.cn/video/videoinfoByGuid';
const CH_CCTV1 = 'EPGC1386744804340101', CH_CCTV9 = 'EPGC1386744804340112', CH_CCTV13 = 'EPGC1386744804340116';
let cctvCol = { name: '新闻联播', ctid: 'TOPC1451528971114112' };
let cctvPage = 1, cctvMonth = '', cctvDone = false, cctvDocs = null;
async function cctvJson(url) { return JSON.parse(await fetchText(url)); }
async function resolveCtidByDoc(doc) {
  const name = doc.column_name;
  if (!DB.cctvCols) DB.cctvCols = {};
  if (DB.cctvCols[name]) return DB.cctvCols[name];
  const guid = doc.lastVIDE && doc.lastVIDE.videoSharedCode;
  if (!guid) throw new Error('栏目无最新一期');
  const info = await cctvJson(`${CCTV_GUID_API}?guid=${guid}&serviceId=tvcctv`);
  const ctid = info && info.data && info.data.ctid;
  if (!ctid) throw new Error('栏目解析失败');
  DB.cctvCols[name] = ctid; save();
  return ctid;
}
async function findColumnDoc(name, channels) {
  for (const ch of channels) {
    for (let p = 1; p <= 3; p++) {
      try {
        const d = await cctvJson(`${CCTV_SEARCH_API}?fl=&fc=&cid=${ch}&p=${p}&n=20&serviceId=tvcctv&t=json`);
        const docs = (d.response && d.response.docs) || [];
        const hit = docs.find(x => x.column_name === name);
        if (hit) return hit;
        if (!docs.length) break;
      } catch (e) { break; }
    }
  }
  return null;
}
function cctvMonths() {
  const out = [{ v: '', t: '最近' }];
  const now = new Date();
  for (let i = 0; i < 3; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const v = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0');
    out.push({ v, t: d.getFullYear() + '年' + (d.getMonth() + 1) + '月' });
  }
  return out;
}
async function renderCctv() {
  const w = $('#view-cctv'); w.innerHTML = '';
  w.appendChild(el('div', 'sect', '央视专区'));
  const chips = el('div', 'chips'); w.appendChild(chips);
  const mkChip = (name, ctid) => {
    const c = el('div', 'chip' + (cctvCol.name === name ? ' on' : ''), name);
    c.onclick = () => { cctvCol = { name, ctid }; cctvPage = 1; renderCctv(); };
    chips.appendChild(c);
  };
  mkChip('新闻联播', 'TOPC1451528971114112');
  const jd = el('div', 'chip' + (cctvCol.name === '焦点访谈' ? ' on' : ''), '焦点访谈');
  jd.onclick = async () => {
    jd.textContent = '加载中…';
    try {
      const doc = await findColumnDoc('焦点访谈', [CH_CCTV1, CH_CCTV13]);
      if (!doc) { toast('没找到焦点访谈栏目'); jd.textContent = '焦点访谈'; return; }
      const ctid = await resolveCtidByDoc(doc);
      cctvCol = { name: '焦点访谈', ctid }; cctvPage = 1; renderCctv();
    } catch (e) { toast('焦点访谈加载失败'); jd.textContent = '焦点访谈'; }
  };
  chips.appendChild(jd);
  const mrow = el('div', 'chips'); w.appendChild(mrow);
  const lab = el('div', 'chip', '往期'); lab.style.cssText = 'background:none;border:none;color:var(--mut);padding-left:2px';
  mrow.appendChild(lab);
  for (const m of cctvMonths()) {
    const c = el('div', 'chip' + (cctvMonth === m.v ? ' on' : ''), m.t);
    c.onclick = () => { cctvMonth = m.v; cctvPage = 1; renderCctv(); };
    mrow.appendChild(c);
  }
  const sub = el('div', 'sect', '纪录片栏目（CCTV-9）'); w.appendChild(sub);
  const dchips = el('div', 'chips'); w.appendChild(dchips);
  if (!cctvDocs) {
    dchips.appendChild(el('div', 'chip', '加载中…'));
    try {
      const d = await cctvJson(`${CCTV_SEARCH_API}?fl=&fc=&cid=${CH_CCTV9}&p=1&n=20&serviceId=tvcctv&t=json`);
      cctvDocs = ((d.response && d.response.docs) || []).filter(x => x.column_name);
    } catch (e) { cctvDocs = []; }
    return renderCctv();
  }
  for (const doc of cctvDocs.slice(0, 14)) {
    const c = el('div', 'chip' + (cctvCol.name === doc.column_name ? ' on' : ''), esc(doc.column_name));
    c.onclick = async () => {
      c.textContent = '加载中…';
      try { const ctid = await resolveCtidByDoc(doc); cctvCol = { name: doc.column_name, ctid }; cctvPage = 1; renderCctv(); }
      catch (e) { toast('栏目加载失败'); renderCctv(); }
    };
    dchips.appendChild(c);
  }
  const t = el('div', 'sect', esc(cctvCol.name) + (cctvMonth ? ' · ' + cctvMonth : ' · 最近'));
  w.appendChild(t);
  const g = el('div', 'grid'); g.id = 'cctvGrid'; w.appendChild(g);
  const more = el('button', 'ghost', '加载更多'); more.style.cssText = 'width:100%;margin-top:12px';
  more.onclick = () => loadCctv(true);
  w.appendChild(more);
  cctvDone = false;
  loadCctv(false);
}
async function loadCctv(append) {
  const g = $('#cctvGrid'); if (!g) return;
  if (!append) { cctvPage = 1; g.innerHTML = ''; }
  if (append && cctvDone) { toast('没有更多了'); return; }
  const tip = el('div', 'empty', '加载中…'); g.appendChild(tip);
  try {
    const u = `${CCTV_LIST_API}?id=${cctvCol.ctid}&n=30&p=${cctvPage}&sort=desc&mode=0&serviceId=tvcctv&t=json` + (cctvMonth ? `&d=${cctvMonth}` : '');
    const d = await cctvJson(u);
    const list = (d.data && d.data.list) || [];
    tip.remove();
    if (!list.length) { cctvDone = true; if (!append) g.appendChild(el('div', 'empty', '这个栏目暂时没有内容')); return; }
    for (const it of list) {
      const c = el('div', 'poster');
      c.innerHTML = `<img loading="lazy" alt="${esc(it.title)}" src="${esc(it.image || '')}" onerror="this.src='${PLACEHOLDER}'"><div class="nm">${esc(it.title)}</div><div class="rm">${esc(it.time || '')} · ${esc(it.length || '')}</div>`;
      c.onclick = () => openCctvDetail(it);
      g.appendChild(c);
    }
    cctvPage++;
    if (list.length < 30) cctvDone = true;
  } catch (e) { tip.textContent = '加载失败：' + e.message; }
}
async function openCctvDetail(it) {
  toast('解析播放地址…');
  try {
    const info = await cctvJson(`${CCTV_INFO_API}?pid=${it.guid}`);
    if (!info || !info.hls_url) { toast('这期暂时拿不到播放地址'); return; }
    const vod = { vod_id: it.guid, vod_name: info.title || it.title, vod_pic: info.image || it.image || '', type_name: '央视网', vod_area: '中国大陆', vod_year: '', vod_actor: '', vod_remarks: it.time || '', vod_content: it.brief || '' };
    detailCtx = { api: 'cctv', vod, lines: [{ from: '央视网', eps: [{ name: info.title || it.title || '播放', url: info.hls_url }] }], lineIdx: 0 };
    renderDetail();
  } catch (e) { toast('解析失败：' + e.message); }
}


/* ---------------- 英语学习专区 ---------------- */
const TED_TALKS = [
  { slug: 'sir_ken_robinson_do_schools_kill_creativity', title: 'Do schools kill creativity?', speaker: 'Ken Robinson', level: 'b1', mins: 20 },
  { slug: 'amy_cuddy_your_body_language_may_shape_who_you_are', title: 'Your body language may shape who you are', speaker: 'Amy Cuddy', level: 'b1', mins: 21 },
  { slug: 'tim_urban_inside_the_mind_of_a_master_procrastinator', title: 'Inside the mind of a master procrastinator', speaker: 'Tim Urban', level: 'b1', mins: 14 },
  { slug: 'simon_sinek_how_great_leaders_inspire_action', title: 'How great leaders inspire action', speaker: 'Simon Sinek', level: 'b1', mins: 18 },
  { slug: 'julian_treasure_how_to_speak_so_that_people_want_to_listen', title: 'How to speak so that people want to listen', speaker: 'Julian Treasure', level: 'b1', mins: 10 },
  { slug: 'james_veitch_this_is_what_happens_when_you_reply_to_spam_email', title: 'This is what happens when you reply to spam email', speaker: 'James Veitch', level: 'b1', mins: 10 },
  { slug: 'hans_rosling_the_best_stats_you_ve_ever_seen', title: "The best stats you've ever seen", speaker: 'Hans Rosling', level: 'b1', mins: 20 },
  { slug: 'shawn_achor_the_happy_secret_to_better_work', title: 'The happy secret to better work', speaker: 'Shawn Achor', level: 'b1', mins: 12 },
  { slug: 'brene_brown_the_power_of_vulnerability', title: 'The power of vulnerability', speaker: 'Brené Brown', level: 'c1', mins: 20 },
  { slug: 'elizabeth_gilbert_your_elusive_creative_genius', title: 'Your elusive creative genius', speaker: 'Elizabeth Gilbert', level: 'c1', mins: 19 },
  { slug: 'jill_bolte_taylor_my_stroke_of_insight', title: 'My stroke of insight', speaker: 'Jill Bolte Taylor', level: 'c1', mins: 18 },
  { slug: 'dan_gilbert_the_surprising_science_of_happiness', title: 'The surprising science of happiness', speaker: 'Dan Gilbert', level: 'c1', mins: 21 },
  { slug: 'dan_pink_the_puzzle_of_motivation', title: 'The puzzle of motivation', speaker: 'Dan Pink', level: 'b1', mins: 18 },
  { slug: 'david_blaine_how_i_held_my_breath_for_17_minutes', title: 'How I held my breath for 17 minutes', speaker: 'David Blaine', level: 'b1', mins: 20 },
  { slug: 'bill_gates_mosquitos_malaria_and_education', title: 'Mosquitos, malaria and education', speaker: 'Bill Gates', level: 'b1', mins: 20 },
  { slug: 'arthur_benjamin_a_performance_of_mathemagic', title: 'A performance of mathemagic', speaker: 'Arthur Benjamin', level: 'b1', mins: 15 },
  { slug: 'melinda_gates_what_nonprofits_can_learn_from_coca_cola', title: 'What nonprofits can learn from Coca-Cola', speaker: 'Melinda Gates', level: 'b1', mins: 16 },
  { slug: 'maysoon_zayid_i_got_99_problems_palsy_is_just_one', title: 'I got 99 problems ... palsy is just one', speaker: 'Maysoon Zayid', level: 'b1', mins: 14 },
  { slug: 'chris_anderson_ted_s_secret_to_great_public_speaking', title: "TED's secret to great public speaking", speaker: 'Chris Anderson', level: 'b1', mins: 8 },
  { slug: 'adam_grant_the_surprising_habits_of_original_thinkers', title: 'The surprising habits of original thinkers', speaker: 'Adam Grant', level: 'b1', mins: 15 },
  { slug: 'carol_dweck_the_power_of_believing_that_you_can_improve', title: 'The power of believing that you can improve', speaker: 'Carol Dweck', level: 'b1', mins: 10 },
  { slug: 'kelly_mcgonigal_how_to_make_stress_your_friend', title: 'How to make stress your friend', speaker: 'Kelly McGonigal', level: 'b1', mins: 14 },
  { slug: 'andy_puddicombe_all_it_takes_is_10_mindful_minutes', title: 'All it takes is 10 mindful minutes', speaker: 'Andy Puddicombe', level: 'b1', mins: 9 },
  { slug: 'pamela_meyer_how_to_spot_a_liar', title: 'How to spot a liar', speaker: 'Pamela Meyer', level: 'b1', mins: 19 },
  { slug: 'robert_waldinger_what_makes_a_good_life_lessons_from_the_longest_study_on_happiness', title: 'What makes a good life?', speaker: 'Robert Waldinger', level: 'b1', mins: 13 },
  { slug: 'cameron_russell_looks_aren_t_everything_believe_me_i_m_a_model', title: "Looks aren't everything. Believe me, I'm a model", speaker: 'Cameron Russell', level: 'b1', mins: 9 },
  { slug: 'sarah_kay_if_i_should_have_a_daughter', title: 'If I should have a daughter ...', speaker: 'Sarah Kay', level: 'b1', mins: 18 },
  { slug: 'angela_lee_duckworth_grit_the_power_of_passion_and_perseverance', title: 'Grit: The power of passion and perseverance', speaker: 'Angela Lee Duckworth', level: 'a1', mins: 6 },
  { slug: 'taylor_wilson_yup_i_built_a_nuclear_fusion_reactor', title: 'Yup, I built a nuclear fusion reactor', speaker: 'Taylor Wilson', level: 'a1', mins: 3 },
  { slug: 'peter_norvig_the_100_000_student_classroom', title: 'The 100,000-student classroom', speaker: 'Peter Norvig', level: 'a1', mins: 6 },
  { slug: 'ze_frank_are_you_human', title: 'Are you human?', speaker: 'Ze Frank', level: 'a1', mins: 4 },
  { slug: 'elon_musk_the_future_we_re_building_and_boring', title: "The future we're building -- and boring", speaker: 'Elon Musk', level: 'c1', mins: 40 },
  { slug: 'pranav_mistry_the_thrilling_potential_of_sixthsense_technology', title: 'The thrilling potential of SixthSense technology', speaker: 'Pranav Mistry', level: 'c1', mins: 14 },
  { slug: 'sugata_mitra_build_a_school_in_the_cloud', title: 'Build a School in the Cloud', speaker: 'Sugata Mitra', level: 'c1', mins: 22 },
  { slug: 'daphne_koller_what_we_re_learning_from_online_education', title: "What we're learning from online education", speaker: 'Daphne Koller', level: 'c1', mins: 20 },
  { slug: 'shane_koyczan_to_this_day_for_the_bullied_and_beautiful', title: 'To This Day ... for the bullied and beautiful', speaker: 'Shane Koyczan', level: 'c1', mins: 12 },
];
const VOA_LESSONS = [
  { pid: 3111026, title: "Lesson 1: Welcome!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-one/3111026.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/5/5f/5f00c78a-0f84-41e6-949d-bd808bcadf50_720p.mp4' },
  { pid: 3113733, title: "Lesson 2: Hello, I'm Anna!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-2-hello/3113733.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/4/42/4298a2ba-d665-4b1c-aaa1-502bbcb9b88d_720p.mp4' },
  { pid: 3126527, title: "Lesson 3: I'm Here!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-3-i-am-here/3126527.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/0/0d/0d8a07f4-87eb-469e-8e2b-3f641f360aae_720p.mp4' },
  { pid: 3168920, title: "Lesson 4: What Is It?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-4/3168920.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2016/05/c/c8/c829a13b-9764-4b89-ad70-1edbdc3d8013_hq.mp4' },
  { pid: 3168971, title: "Lesson 5: Where Are You?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-5-where-are-you/3168971.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2016/05/c/ce/ce630bdd-1ffd-4c63-aca7-4bdff50fc7ba_hq.mp4' },
  { pid: 3225958, title: "Lesson 6: Where Is the Gym?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-6-where-is-the-gym/3225958.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2016/05/1/17/17b61020-32a1-4021-9575-adbf9ee76979_hq.mp4' },
  { pid: 3240468, title: "Lesson 7: What Are You Doing?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-7-what-are-you-doing/3240468.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2016/05/5/54/54ebe82e-9578-4c39-9ca9-42dae639be4f_hq.mp4' },
  { pid: 3253185, title: "Lesson 8: Are You Busy?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-8-are-you-busy/3253185.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2016/05/e/ee/ee277d1c-017b-4b98-9491-8de08a76122e_hq.mp4' },
  { pid: 3261789, title: "Lesson 9: Is It Cold?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-9-is-it-cold/3261789.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2016/05/4/44/44b5b429-02aa-45c0-ac5a-cde704945b4b_hq.mp4' },
  { pid: 3285228, title: "Lesson 10: Come Over to My Place", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-10/3285228.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2016/06/3/3e/3ec2bbef-f064-4545-bbdd-74f2a695e141_hq.mp4' },
  { pid: 3293986, title: "Lesson 11: This Is My Neighborhood", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-11-this-is-my-neighborhood/3293986.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/1/12/1249bcfa-481d-498d-a387-a577c59adba9_720p.mp4' },
  { pid: 3301733, title: "Lesson 12: Meet My Family", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-12-meet-my-family/3301733.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/b/b7/b7fedcc7-4bb0-4cf7-b596-ccd2a5e03041_720p.mp4' },
  { pid: 3312239, title: "Lesson 13: Happy Birthday, William Shakespeare!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-13-happy-birthday-william-shakespeare/3312239.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/7/73/73103ed5-8133-4a1a-9219-cfef86973f25_720p.mp4' },
  { pid: 3323771, title: "Lesson 14: How About This?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-14-how-about-this/3323771.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/3/3d/3d8d63a8-2984-4469-9737-d34b0d519506_720p.mp4' },
  { pid: 3343720, title: "Lesson 15: I Love People-Watching!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-15-i-love-people-watching/3343720.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/b/b0/b07eac5a-cc3a-4f3e-821c-ecae337b5415_720p.mp4' },
  { pid: 3355785, title: "Lesson 17: Are You Free on Friday?", level: 'a1', page: 'https://learningenglish.voanews.com/a/are-you-free-on-friday-lets-learn-english/3355785.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/f/fb/fbb85647-eaa9-4ca4-801e-c4c085593d89_720p.mp4' },
  { pid: 3355849, title: "Lesson 16: Where Are You From?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-16-where-are-you-from/3355849.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/d/dd/ddc153c2-e1b2-4d09-b8ba-67172e1f88fe_720p.mp4' },
  { pid: 3357748, title: "Lesson 18: She Always Does That", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-18-she-always-does-that/3357748.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/a/aa/aa81937e-fc02-4d62-9f34-e8b432538615_720p.mp4' },
  { pid: 3357760, title: "Lesson 19: When Do I Start?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-19-when-do-you-start/3357760.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/8/87/87817c7f-1ceb-47ae-9e56-c90081179223_720p.mp4' },
  { pid: 3384429, title: "Lesson 20: What Can You Do?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-20-what-can-you-do/3384429.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/7/71/718a1e4c-2092-458b-a29c-0780d2daaf0f_720p.mp4' },
  { pid: 3397314, title: "Lesson 22: Next Summer...", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-22/3397314.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/6/6f/6f09d624-a8a7-4ce8-a972-1a7bfed06679_720p.mp4' },
  { pid: 3406732, title: "Lesson 21: Can You Come to the Party?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-21-can-you-come-to-the-party/3406732.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/3/38/38946ff6-eee8-4acc-a3fc-759121fd6313_720p.mp4' },
  { pid: 3413753, title: "Lesson 23: What Do You Want?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-23-what-do-you-want/3413753.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/e/e7/e7759765-b3e3-4624-a927-0cc2326eb311_720p.mp4' },
  { pid: 3431138, title: "Lesson 25: Watch Out!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-25-watch-out/3431138.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/3/35/35095de1-0ff5-48bf-815c-5dab66a55a2f_720p.mp4' },
  { pid: 3439164, title: "Lesson 24: Yesterday Was Amazing!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-24-yesterday-was-amazing/3439164.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/2/24/240be8a1-701d-4fd2-b6f0-5fa9dda5d188_720p.mp4' },
  { pid: 3457248, title: "Lesson 26: This Game Is Fun!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-26-this-game-is-fun/3457248.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/b/b9/b9ddf673-07ec-4557-b33d-37cf6315e3e3_720p.mp4' },
  { pid: 3457316, title: "Lesson 27: I Can't Come In", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-27-i-cant-come-in/3457316.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/0/00/0025af70-3442-45fb-8417-f12d5592761a_720p.mp4' },
  { pid: 3487865, title: "Lesson 28: I Passed It!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-28-i-passed-it/3487865.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/d/d2/d2a1c2bf-0655-4eab-b4dc-60e15cd64ed9_720p.mp4' },
  { pid: 3509519, title: "Lesson 29: A Long Time Ago", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-29-a-long-time-ago/3509519.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/4/44/4448c192-ea38-4ddd-a68b-dc1adf515180_720p.mp4' },
  { pid: 3522798, title: "Lesson 30: Rolling on the River", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-30-rolling-river/3522798.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/c/cc/cc4d97ac-b23a-4c71-a915-205f1bac86fc_720p.mp4' },
  { pid: 3535235, title: "Lesson 31: Take Me Out to the Ball Game", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-31-take-me-out-to-the-ball-game/3535235.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/2/2f/2f34a0bc-9aad-45d3-b918-748706bad539_720p.mp4' },
  { pid: 3547306, title: "Lesson 32: Welcome to the Treehouse!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-32-welcome-treehouse/3547306.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/8/8e/8e1a9678-e224-4d51-b9ac-fa05d9991d16_720p.mp4' },
  { pid: 3555047, title: "Lesson 33: Learning America's Sport", level: 'a1', page: 'https://learningenglish.voanews.com/a/lesson-33-learning-americas-sport/3555047.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/0/0c/0c930ce2-1638-4d5d-a528-a4390e235a16_720p.mp4' },
  { pid: 3566043, title: "Lesson 34: What Will I Do?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-34-what-will-i-do/3566043.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2016/10/5/58/58320812-fc3c-4304-9a00-f2a54f99bc1a_720p.mp4' },
  { pid: 3568962, title: "Lesson 36: I Can Fix This!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-36-i-can-fix-this/3568962.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/6/6f/6f867a3f-a8f1-4a89-b18c-892f85e60d35_720p.mp4' },
  { pid: 3571922, title: "Lesson 35: Let's Make Dinner!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-35-lets-make-dinner/3571922.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/9/96/961080a9-4397-411e-a79f-dfa874e4c5ca_720p.mp4' },
  { pid: 3574029, title: "Lesson 37: Let's Agree to Disagree", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-37-lets-agree-to-disagree/3574029.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/4/46/4619beb2-18dd-45cb-a55a-42989d3beeec_720p.mp4' },
  { pid: 3591967, title: "Lesson 38: She's My Best Friend!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-38-shes-my-best-friend/3591967.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/1/1d/1d74e0d6-82c0-4782-bebd-e5bbd65a8057_720p.mp4' },
  { pid: 3598920, title: "Lesson 39: It's Unbelievable!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-39-its-unbelieveable/3598920.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/0/08/088b68c0-58b8-46dc-9796-d6c542e3d44e_720p.mp4' },
  { pid: 3630341, title: "Lesson 40: The Woods Are Alive", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-40-the-woods-are-alive/3630341.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/a/ac/ac4d5f85-718e-433f-a4e6-989e842db20a_720p.mp4' },
  { pid: 3635015, title: "Lesson 41: Teamwork Works Best With a Team", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-41-teamwork/3635015.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/b/bb/bb252e9e-dc85-4281-9e24-133f65290c88_720p.mp4' },
  { pid: 3647264, title: "Lesson 42: I Was Minding My Own Business", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-42-i-was-minding-my-own-business/3647264.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/e/e7/e7e1cf42-37e1-440d-b1fa-de80ec67283d_720p.mp4' },
  { pid: 3666458, title: "Lesson 43: Time for Plan B", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-43-time-for-plan-b/3666458.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/9/9b/9b044a43-6f81-4c9d-9724-f48a5e1a6da7_720p.mp4' },
  { pid: 3688552, title: "Lesson 44: Making Healthy Choices", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-44-making-healthy-choices/3688552.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/1/1b/1b5c7537-8259-49ea-870c-abec2a1b94d1_720p.mp4' },
  { pid: 3710209, title: "Lesson 45: This Land is Your Land", level: 'a1', page: 'https://learningenglish.voanews.com/a/lesson-45-this-land-is-your-land/3710209.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/6/64/646ddd6d-a051-4cd9-b694-21a0f69a073a_720p.mp4' },
  { pid: 3723588, title: "Lesson 46: May I Borrow That?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-46-may-i-borrow-that/3723588.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/1/13/13db3058-03d4-44b8-910e-d344aa823b34_720p.mp4' },
  { pid: 3737352, title: "Lesson 47: How Can I Help?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-47-how-can-i-help/3737352.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/5/5c/5cb0595a-5299-4b58-bdcc-b8541b468cf3_720p.mp4' },
  { pid: 3753664, title: "Lesson 48: Have You Ever ...?", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-48-have-you-ever/3753664.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/0/0a/0a211e31-97d1-4192-b60d-4de9a153000e_720p.mp4' },
  { pid: 3763537, title: "Lesson 49: Operation Spy!", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-49-operation-spy/3763537.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/a/a4/a49eae09-d90d-4d8e-a62c-0a718b8f32be_720p.mp4' },
  { pid: 3771173, title: "Lesson 50: Back to School", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-50-back-to-school/3771173.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/b/b7/b76551c9-f6b7-4a36-b8b8-013060087617_720p.mp4' },
  { pid: 3773577, title: "Lesson 51: A Good Habit", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-51-a-good-habit/3773577.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/8/89/89e2abe4-1e50-4a83-b771-b3623fffb590_720p.mp4' },
  { pid: 3805454, title: "Lesson 52: Taking Chances", level: 'a1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-52-taking-chances/3805454.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/6/6d/6dfd5f69-746e-45bd-86b1-1dba49c23a48_720p.mp4' },
  { pid: 3960391, title: "Lesson 1: Budget Cuts", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson1/3960391.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/7/7a/7a055fd0-0345-41e4-b24d-37df1736f3d1_720p.mp4' },
  { pid: 3960471, title: "Lesson 2: The Interview", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-2/3960471.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/1/17/1706ec69-afcc-40bb-a79c-4a053b5c77ad_720p.mp4' },
  { pid: 4027340, title: "Lesson 3: He Said - She Said", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-3/4027340.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/e/ee/ee3e6fb5-9ea6-4f8b-88b4-c24e14fb2780_720p.mp4' },
  { pid: 4034187, title: "Lesson 4: Run Away With the Circus!", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-4-run-away-with-the-circus/4034187.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/8/8e/8e6a25fe-1336-4f85-901d-95d0dcabc112_720p.mp4' },
  { pid: 4035571, title: "Lesson 5: Greatest Vacation of All Time", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-5-greatest-vacation/4035571.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/3/3f/3f51d054-13af-46ae-a027-e469d65197b9_720p.mp4' },
  { pid: 4064553, title: "Lesson 6: Will It Float?", level: 'b1', page: 'https://learningenglish.voanews.com/a/lesson-6-will-it-float/4064553.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/7/77/776e11ee-dd39-46b3-a75c-6d56c0e4ccdd_720p.mp4' },
  { pid: 4064769, title: "Lesson 7: Tip Your Tour Guide", level: 'b1', page: 'https://learningenglish.voanews.com/a/lesson-7-tip-your-tour-guide/4064769.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/2/26/263b6553-9229-4c76-8c64-90ea037c2a8e_720p.mp4' },
  { pid: 4073994, title: "Lesson 8: The Best Barbecue", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-8-best-barbecue/4073994.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/6/6a/6a264ff8-5d3a-4460-8d09-b56daf6ebe65_720p.mp4' },
  { pid: 4074883, title: "Lesson 9: Pets Are Family, Too!", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-9-pets-are-family-too/4074883.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/c/cd/cd492745-6461-4501-9f3e-5e59269f5655_720p.mp4' },
  { pid: 4079037, title: "Lesson 10: Visit to Peru", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-10-visit-to-peru/4079037.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/7/78/785c4ee4-6b29-45d8-a060-65bcfbcc1f16_720p.mp4' },
  { pid: 4102755, title: "Lesson 11: The Big Snow", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-11-the-big-snow/4102755.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/a/a4/a461d037-2f47-4d6e-b971-86c661a4cb8d_720p.mp4' },
  { pid: 4139015, title: "Lesson 12: Run! Bees!", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-12-run-bees/4139015.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/b/b4/b442094f-e869-4a7f-9c14-d335957eafbc_720p.mp4' },
  { pid: 4145716, title: "Lesson 13: Save the Bees!", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-13-save-the-bees/4145716.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/d/d7/d71f7385-7af3-4032-b1a8-3e543cf0cac0_720p.mp4' },
  { pid: 4159000, title: "Lesson 14: Made for Each Other", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-14-made-for-each-other/4159000.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/b/b0/b0230cad-9353-42b1-8d57-d64a8e5c7c5a_720p.mp4' },
  { pid: 4159057, title: "Lesson 15: Before and After", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-15-before-after/4159057.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/5/5c/5c124a10-74f5-4641-a72b-7f8efdbc8fa9_720p.mp4' },
  { pid: 4198066, title: "Lesson 16: Find Your Joy!", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-16/4198066.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/e/e2/e28c9b49-99f9-4443-87ab-12329eccbdf1_720p.mp4' },
  { pid: 4220576, title: "Lesson 17: Flour Baby, Part 1", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-17/4220576.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/9/99/99b14704-c92c-4969-9b69-cba7e81ed310_720p.mp4' },
  { pid: 4231290, title: "Lesson 18: Flour Baby, Part 2", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-18/4231290.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/2/20/2098556b-efbc-46af-b466-ec35e553d691_720p.mp4' },
  { pid: 4242927, title: "Lesson 19: Movie Night", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-19/4242927.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/7/72/72d73c46-9f5a-47ba-96dc-4a2e460ce714_720p.mp4' },
  { pid: 4254704, title: "Lesson 20: The Test Drive", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-20/4254704.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/a/ab/ab7dd50e-b4fa-412f-b50d-e7b0e81221ff_720p.mp4' },
  { pid: 4273059, title: "Lesson 21: Trash to Treasure, Part 1", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-21/4273059.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/3/33/33288430-6fd2-49ab-aa0d-e7bcca6f13d8_720p.mp4' },
  { pid: 4283017, title: "Lesson 22: Trash to Treasure, Part 2", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-22/4283017.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/d/d1/d122dfe7-5f99-4ef9-980f-1ac4aa6a4865_720p.mp4' },
  { pid: 4287922, title: "Lesson 23: Rock Star", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-23/4287922.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/0/0e/0e75964c-a547-4867-81bc-23c1a81ac2e2_720p.mp4' },
  { pid: 4307612, title: "Lesson 24: I Feel Super!", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-24/4307612.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/5/52/5234adeb-50d6-4f72-8a68-42beb3b26a82_720p.mp4' },
  { pid: 4322773, title: "Lesson 25: Only Human", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-25/4322773.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/4/4d/4d8e7b5e-ee13-4a0e-a743-5db22ceb979c_720p.mp4' },
  { pid: 4350607, title: "Lesson 26: Look-alikes", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-26/4350607.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/d/de/de2c2542-eef8-44b2-b2c0-baf24135549a_720p.mp4' },
  { pid: 4374632, title: "Lesson 27: Fish out of Water", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-27/4374632.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/1/1f/1f94874c-4395-4a61-b536-714406498f46_720p.mp4' },
  { pid: 4396849, title: "Lesson 28: For the Birds", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-28/4396849.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/b/bb/bb0da721-de99-49ad-be0b-2441ad716410_720p.mp4' },
  { pid: 4423736, title: "Lesson 29: Where There's Smoke...", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-29/4423736.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/8/80/8067059d-0e05-405c-bf35-7dcc31c5f6c6_720p.mp4' },
  { pid: 4465315, title: "Lesson 30: Dream a Little Dream", level: 'b1', page: 'https://learningenglish.voanews.com/a/lets-learn-english-level-2-lesson-30/4465315.html', mp4: 'https://voa-video-ns.akamaized.net/pangeavideo/2021/02/2/24/243c881f-4bee-45a7-b181-d3c8b4156c30_720p.mp4' },
];
const ENG_LEVELS = [['all', '全部水平'], ['a1', '🌱 启蒙'], ['b1', '📈 进阶'], ['c1', '🎓 高阶']];
const engLevelName = l => ({ a1: '🌱 启蒙', b1: '📈 进阶', c1: '🎓 高阶' }[l] || '');
let engCol = 'ted', engLevel = 'all';
/* TED 全库数据（1MB）改为按需加载：第一次进英语区 TED 时才拉，软件启动不再被它拖慢 */
let tedLoading = null;
function ensureTed() {
  if (window.TED_ALL2) return Promise.resolve();
  if (tedLoading) return tedLoading;
  tedLoading = new Promise(res => {
    const sc = document.createElement('script');
    sc.src = 'data/ted_all2.js';
    sc.onload = () => res();
    sc.onerror = () => res();
    document.head.appendChild(sc);
  });
  return tedLoading;
}
function renderEng() {
  const w = $('#view-eng'); w.innerHTML = '';
  w.appendChild(el('div', 'sect', '英语学习'));
  const lr = el('div', 'chips');
  for (const [v, name] of ENG_LEVELS) {
    const c = el('div', 'chip' + (engLevel === v ? ' on' : ''), name);
    c.onclick = () => { engLevel = v; renderEng(); };
    lr.appendChild(c);
  }
  w.appendChild(lr);
  const cr = el('div', 'chips');
  const findRow = el('div'); findRow.style.cssText = 'display:flex;gap:8px;margin:2px 0 10px';
  findRow.innerHTML = `<input id="engQ" aria-label="搜英语版影片" placeholder="搜英语动画 / 电影 / 纪录片（输片名）" value="${esc(engFindKw)}" style="flex:1;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--txt);font-size:14px"><button id="engGo">搜英语版</button>`;
  w.appendChild(findRow);
  const qchips = el('div', 'chips');
  for (const q of ['英文版', '原声', '小猪佩奇', '布鲁伊', '地球脉动']) {
    const c = el('div', 'chip' + (engCol === 'find' && engFindKw === q ? ' on' : ''), q);
    c.onclick = () => { engFindKw = q; engCol = 'find'; renderEng(); loadEngFind(q); };
    qchips.appendChild(c);
  }
  w.appendChild(qchips);
  findRow.querySelector('#engGo').onclick = () => { const v = (findRow.querySelector('#engQ').value || '').trim(); if (!v) { toast('先输入片名'); return; } engFindKw = v; engCol = 'find'; renderEng(); loadEngFind(v); };
  for (const [v, name] of [['ted', 'TED 演讲'], ['voa', '口语课程'], ['anime', '英文动画'], ['bbc', 'BBC 听力']]) {
    const c = el('div', 'chip' + (engCol === v ? ' on' : ''), name);
    c.onclick = () => { engCol = v; renderEng(); };
    cr.appendChild(c);
  }
  w.appendChild(cr);
  if (engCol === 'find') {
    w.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12.5px;margin:2px 0 8px">在全部影视源里搜「' + esc(engFindKw) + '」，只留英语/原声版本（动画、电影、纪录片、剧集都行）。</div>'));
    if (engFindLoading) w.appendChild(el('div', 'empty', '搜索中…（源多，稍等几秒）'));
    else if (engFindItems && engFindItems.length) {
      const g = el('div', 'grid');
      for (const r of engFindItems) g.appendChild(posterCard(r.item, r.api));
      w.appendChild(g);
    } else if (engFindSlow > 0) w.appendChild(el('div', 'empty', '网络太慢：' + engFindSlow + ' 个源超时没返回。检查网络/VPN 后，点上面的片名重新搜'));
    else w.appendChild(el('div', 'empty', '没搜到英语版，换个片名试试'));
  } else if (engCol === 'ted') {
    if (!window.TED_ALL2) ensureTed().then(() => { if (view === 'eng' && engCol === 'ted') renderEng(); });
    w.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12.5px;margin:2px 0 8px">官方演讲，字幕可切换：关（盲听）/ 英文 / 中英双语。需开 VPN 打开。全库共 ' + (window.TED_ALL2 ? window.TED_ALL2.length : '…') + ' 条（2006–2026，含 TEDx），可按年份从新到旧浏览；部分新片只有英文字幕，播放器会自动降级；极少数 YouTube 托管条目 App 内播不了。</div>'));
    w.appendChild(el('div', 'sect', '精选 36'));
    const g = el('div', 'grid');
    const list = TED_TALKS.filter(t => engLevel === 'all' || t.level === engLevel);
    for (const t of list) {
      const c = el('div', 'poster');
      c.innerHTML = `<img loading="lazy" alt="${esc(t.title)}" data-pic="ted:${t.slug}" data-page="https://www.ted.com/talks/${t.slug}" src="${esc(DB.engPics['ted:' + t.slug] || '')}" onerror="this.src='${PLACEHOLDER}'"><div class="nm">${esc(t.title)}</div><div class="rm">${esc(t.speaker)} · ${t.mins} 分钟 · ${engLevelName(t.level)} · 字幕三档</div>`;
      c.onclick = () => openEngTed(t.slug);
      g.appendChild(c);
    }
    if (!g.children.length) w.appendChild(el('div', 'empty', '这个水平暂无 TED，换个水平看看'));
    else { w.appendChild(g); fillEngPics(w); }
    w.appendChild(el('div', 'sect', '按年份浏览（新 → 旧）'));
    const yr = el('div', 'chips');
    const yearOpts = [['all', '最新'], ...[2026, 2025, 2024, 2023, 2022, 2021, 2020].map(y => [String(y), y + ' 年']), ['old', '2019 及更早']];
    for (const [v, name] of yearOpts) {
      const c = el('div', 'chip' + (tedYear === v ? ' on' : ''), name);
      c.onclick = () => { tedYear = v; tedBrowsePage = 0; renderEng(); };
      yr.appendChild(c);
    }
    w.appendChild(yr);
    const allRows = window.TED_ALL2 || [];
    const rows = tedYear === 'all' ? allRows : tedYear === 'old' ? allRows.filter(r => r[3] <= 2019) : allRows.filter(r => String(r[3]) === tedYear);
    w.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12.5px;margin:2px 0 8px">共 ' + rows.length + ' 条</div>'));
    const g3 = el('div', 'grid');
    for (const r of rows.slice(0, (tedBrowsePage + 1) * 60)) g3.appendChild(tedCard(r));
    if (!rows.length) w.appendChild(el('div', 'empty', '这一年暂无数据'));
    else { w.appendChild(g3); fillEngPics(w); }
    if (rows.length > (tedBrowsePage + 1) * 60) { const more = el('button', 'ghost', '加载更多'); more.style.cssText = 'width:100%;margin-top:10px'; more.onclick = () => { tedBrowsePage++; renderEng(); }; w.appendChild(more); }
    const tq = el('div'); tq.style.cssText = 'display:flex;gap:8px;margin:14px 0 8px';
    tq.innerHTML = `<input id="tedQ" aria-label="搜全部 TED" placeholder="搜全部 TED（英文标题/讲者关键词）" value="${esc(tedQuery)}" style="flex:1;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--txt);font-size:14px"><button id="tedGo">搜全库</button>`;
    w.appendChild(tq);
    tq.querySelector('#tedGo').onclick = () => { tedQuery = (tq.querySelector('#tedQ').value || '').trim().toLowerCase(); tedPage = 0; renderEng(); };
    if (tedQuery) {
      const all = allRows.filter(r => r[1].toLowerCase().includes(tedQuery) || (r[2] || '').toLowerCase().includes(tedQuery));
      w.appendChild(el('div', 'sect', '全库搜索「' + esc(tedQuery) + '」：' + all.length + ' 条'));
      const g2 = el('div', 'grid');
      for (const r of all.slice(0, (tedPage + 1) * 60)) g2.appendChild(tedCard(r));
      if (!all.length) w.appendChild(el('div', 'empty', '全库里没这个关键词，换个英文词试试'));
      else { w.appendChild(g2); fillEngPics(w); }
      if (all.length > (tedPage + 1) * 60) { const more = el('button', 'ghost', '加载更多'); more.style.cssText = 'width:100%;margin-top:10px'; more.onclick = () => { tedPage++; renderEng(); }; w.appendChild(more); }
    }
  } else if (engCol === 'voa') {
    w.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12.5px;margin:2px 0 8px">VOA Let\'s Learn English 官方系列课程：Level 1 共 52 课（启蒙）+ Level 2 共 30 课（进阶），直链播放。视频无字幕轨，详情页可打开课页看全文稿。</div>'));
    const g = el('div', 'grid');
    for (const l of VOA_LESSONS.filter(l => engLevel === 'all' || l.level === engLevel)) {
      const c = el('div', 'poster');
      c.innerHTML = `<img loading="lazy" alt="${esc(l.title)}" data-pic="voa:${l.pid}" data-page="${l.page}" src="${esc(DB.engPics['voa:' + l.pid] || '')}" onerror="this.src='${PLACEHOLDER}'"><div class="nm">${esc(l.title)}</div><div class="rm">VOA ${l.level === 'b1' ? 'Level 2' : 'Level 1'} · ${engLevelName(l.level)} · 全文稿</div>`;
      c.onclick = () => openEngVoa(l.pid);
      g.appendChild(c);
    }
    if (!g.children.length) w.appendChild(el('div', 'empty', '这个水平暂无课程'));
    else { w.appendChild(g); fillEngPics(w); }
  } else if (engCol === 'anime') {
    w.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12.5px;margin:2px 0 8px">成套系列动画，点系列名直接出整季列表（英语版排前面）。字幕是烧在画面上的硬字幕，关不掉。</div>'));
    const sr = el('div', 'chips');
    for (const kw of ANIME_SERIES) {
      const c = el('div', 'chip' + (animeKw === kw ? ' on' : ''), kw);
      c.onclick = () => { animeKw = kw; renderEng(); loadAnime(kw); };
      sr.appendChild(c);
    }
    w.appendChild(sr);
    if (animeLoading) w.appendChild(el('div', 'empty', '正在全网搜索「' + esc(animeKw) + '」…已搜 ' + animeDone + ' 个源 · 找到 ' + (animeItems ? animeItems.length : 0) + ' 条'));
    else if (animeItems && animeItems.length) {
      const g = el('div', 'grid');
      for (const r of animeItems) g.appendChild(posterCard(r.item, r.api));
      w.appendChild(g);
      if (animeSlow > 0) w.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12px;margin-top:8px">' + animeSlow + ' 个源超时未返回，网络好时点系列名可再搜一次。</div>'));
    } else if (animeKw && animeSlow > 0) {
      w.appendChild(el('div', 'empty', '网络太慢：' + animeSlow + ' 个源超时没返回，不是没这部动画。'));
      const rb = el('button', 'ghost', '重新搜索'); rb.style.cssText = 'display:block;margin:0 auto 20px';
      rb.onclick = () => loadAnime(animeKw);
      w.appendChild(rb);
    }
    else if (animeKw) w.appendChild(el('div', 'empty', '没搜到，换个系列试试'));
    else w.appendChild(el('div', 'empty', '点上面的系列名开始'));
  } else if (engCol === 'bbc') {
    w.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12.5px;margin:2px 0 8px">BBC 6 Minute English 官方节目（音频，无分级，约 6 分钟一集）。列表来自官方 RSS，打开自动更新。</div>'));
    const box = el('div'); w.appendChild(box);
    loadBbc(box);
  }
}
const ANIME_SERIES = ['小猪佩奇', '布鲁伊', '猫和老鼠', '汪汪队立大功', '海底小纵队', '超级飞侠', '海绵宝宝', '小马宝莉', '爱探险的朵拉', '米奇妙妙屋'];
let animeKw = '', animeItems = null, animeLoading = false, animeSlow = 0, animeDone = 0;
let tedQuery = '', tedPage = 0, tedYear = 'all', tedBrowsePage = 0;
function tedCard(r) {
  const c = el('div', 'poster');
  c.innerHTML = `<img loading="lazy" alt="${esc(r[1])}" data-pic="ted:${r[0]}" data-page="https://www.ted.com/talks/${r[0]}" src="${esc(DB.engPics['ted:' + r[0]] || '')}" onerror="this.src='${PLACEHOLDER}'"><div class="nm">${esc(r[1])}</div><div class="rm">${esc(r[2] || '')} · ${r[3]} 年</div>`;
  c.onclick = () => { if (lpSuppressed()) return; openEngTed(r[0]); };
  attachLongPress(c, () => showQuickInfo({
    pic: DB.engPics['ted:' + r[0]] || '', title: r[1], sub: 'TED 演讲',
    chips: [`<span class="mchip">${esc(r[2] || '')}</span>`, `<span class="mchip">${r[3]} 年</span>`, '<span class="mchip">英文字幕 / 中英双语</span>'],
    intro: 'TED 官方演讲。播放时点「字幕」按钮可切换英文字幕 / 中英双语；没有中文轨的会自动用英文字幕。',
    onDetail: () => { closeQuickInfo(); openEngTed(r[0]); },
    onPlay: async () => { closeQuickInfo(); await openEngTed(r[0]); if (detailCtx && detailCtx.api === 'eng') playEpisode(0, 0); },
  }));
  return c;
}
let engFindKw = '', engFindItems = null, engFindLoading = false, engFindSlow = 0;
async function loadEngFind(kw) {
  engFindLoading = true; engFindItems = []; engFindSlow = 0;
  const enFirst = r => /英语/.test(r.item.vod_lang || '') ? 0 : (/英文|原声/.test(r.item.vod_name || '') ? 1 : 2);
  const push = () => { engFindItems.sort((a, b) => enFirst(a) - enFirst(b)); engFindItems = engFindItems.slice(0, 40); if (view === 'eng' && engCol === 'find' && engFindKw === kw) renderEng(); };
  await Promise.allSettled(rankSources(liveSources()).map(async s => {
    try {
      const d = await withTimeout(apiSearch(s.api, { wd: kw, pg: 1 }), 12000);
      if (engFindKw !== kw) return;
      for (const it of (d.list || [])) {
        if (/英语/.test(it.vod_lang || '') || /英文|原声/.test(it.vod_name || '')) engFindItems.push({ item: it, api: s.api });
      }
      push();
    } catch (e) { engFindSlow++; }
  }));
  if (engFindKw !== kw) return;
  engFindLoading = false;
  if (view === 'eng' && engCol === 'find') renderEng();
}
async function loadAnime(kw) {
  animeLoading = true; animeItems = []; animeSlow = 0; animeDone = 0;
  const enFirst = r => /英语/.test(r.item.vod_lang || '') ? 0 : 1;
  const push = () => {
    animeItems.sort((a, b) => enFirst(a) - enFirst(b));
    const seen = new Set();
    animeItems = animeItems.filter(r => { const k = r.item.vod_name; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 30);
    if (view === 'eng' && engCol === 'anime' && animeKw === kw) renderEng();
  };
  await Promise.allSettled(rankSources(liveSources()).map(async s => {
    try {
      const d = await withTimeout(apiSearch(s.api, { wd: kw, pg: 1 }), 15000);
      if (animeKw !== kw) return;
      animeDone++;
      for (const it of (d.list || [])) {
        if (/解说/.test((it.type_name || '') + ' ' + (it.vod_name || ''))) continue;
        animeItems.push({ item: it, api: s.api });
      }
      push();
    } catch (e) { animeSlow++; animeDone++; if (view === 'eng' && engCol === 'anime' && animeKw === kw) renderEng(); }
  }));
  if (animeKw !== kw) return;
  animeLoading = false;
  if (view === 'eng' && engCol === 'anime') renderEng();
}
const BBC_FEEDS = [
  { id: 'p02pc9tn', name: '6 Minute English' },
  { id: 'p02pc9s2', name: 'The English We Speak' },
];
let bbcFeed = 'p02pc9tn';
let bbcCache = {};
async function loadBbc(box) {
  const fr = el('div', 'chips');
  for (const f of BBC_FEEDS) {
    const c = el('div', 'chip' + (bbcFeed === f.id ? ' on' : ''), f.name);
    c.onclick = () => { bbcFeed = f.id; renderEng(); };
    fr.appendChild(c);
  }
  box.appendChild(fr);
  let bbcItems = bbcCache[bbcFeed] || null;
  if (!bbcItems) {
    box.appendChild(el('div', 'empty', '正在拉取 BBC 最新节目…'));
    try {
      const xml = await fetchText('https://podcasts.files.bbci.co.uk/' + bbcFeed + '.rss');
      bbcItems = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 30).map(m => {
        const b = m[1];
        const title = ((b.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) || [])[1] || '').trim();
        const mp3 = (b.match(/<enclosure[^>]*url="([^"]+\.mp3)"/) || [])[1] || '';
        const date = (b.match(/<pubDate>([^<]+)/) || [])[1] || '';
        return { title, mp3, date, key: mp3.split('/').pop().replace('.mp3', '') };
      }).filter(x => x.mp3 && x.title);
      bbcCache[bbcFeed] = bbcItems;
    } catch (e) { box.innerHTML = ''; box.appendChild(fr); box.appendChild(el('div', 'empty', '这个节目拉取失败（确认 VPN 已开），换个节目或稍后重试')); return; }
  }
  box.innerHTML = '';
  box.appendChild(fr);
  const g = el('div', 'grid');
  for (const it of bbcItems) {
    const c = el('div', 'poster');
    c.innerHTML = `<img loading="lazy" alt="${esc(it.title)}" src="" onerror="this.src='${PLACEHOLDER}'"><div class="nm">${esc(it.title)}</div><div class="rm">BBC · ${esc(it.date.slice(0, 16))}</div>`;
    c.onclick = () => openEngBbc(it);
    g.appendChild(c);
  }
  box.appendChild(g);
}
function openEngBbc(it) {
  if (!DB.bbcMap) DB.bbcMap = {};
  DB.bbcMap[it.key] = it.mp3; save();
  const vod = { vod_id: 'bbc:' + it.key, vod_name: it.title, vod_pic: '', type_name: 'BBC 6 Minute English', vod_area: '', vod_year: '', vod_actor: 'BBC Learning English', vod_remarks: it.date || '', vod_content: '' };
  detailCtx = { api: 'eng', vod, lines: [{ from: 'BBC', eps: [{ name: '音频', url: it.mp3 }] }], lineIdx: 0 };
  renderDetail();
}
function ogImage(html) {
  const tag = (html.match(/<meta[^>]*property="og:image"[^>]*>/) || [])[0] || '';
  const m = tag.match(/content="([^"]+)"/);
  return m ? m[1] : '';
}
async function fillEngPics(scope) {
  let fetched = 0;
  for (const img of scope.querySelectorAll('img[data-pic]')) {
    const key = img.dataset.pic;
    if (DB.engPics[key]) { if (!img.src || img.src.endsWith('index.html')) img.src = DB.engPics[key]; continue; }
    if (img.dataset.done) continue;
    img.dataset.done = '1';
    if (fetched >= 15) continue;
    fetched++;
    try {
      const html = await fetchText(img.dataset.page);
      const pic = ogImage(html);
      if (pic) { DB.engPics[key] = pic; const pk = Object.keys(DB.engPics); if (pk.length > 400) for (const k of pk.slice(0, pk.length - 400)) delete DB.engPics[k]; saveSoon(); img.src = pic; }
    } catch (e) {}
  }
}
async function openEngTed(slug) {
  if (!window.TED_ALL2) await ensureTed();
  const t = TED_TALKS.find(x => x.slug === slug);
  const row = (window.TED_ALL2 || []).find(r => r[0] === slug);
  if (!t && !row) { toast('条目不存在'); return; }
  const meta = t ? { title: t.title, speaker: t.speaker, year: '', remarks: engLevelName(t.level) + ' · 字幕三档' }
    : { title: row[1], speaker: row[2], year: String(row[3] || ''), remarks: (row[3] || '') + ' 年 · 字幕打开后自动识别' };
  toast('解析播放地址…');
  try {
    const html = await fetchText('https://www.ted.com/talks/' + slug);
    const m = html.match(/https:\/\/hls\.ted\.com\/[^"\\ ]+?\.m3u8[^"\\ ]*/);
    if (!m) { toast('这条可能是 YouTube 托管或需 VPN，App 内暂时播不了'); return; }
    const pic = ogImage(html);
    const vod = { vod_id: 'ted:' + slug, vod_name: meta.title, vod_pic: pic, type_name: 'TED 演讲', vod_area: '', vod_year: meta.year, vod_actor: meta.speaker, vod_remarks: meta.remarks, vod_content: '' };
    detailCtx = { api: 'eng', vod, lines: [{ from: 'TED', eps: [{ name: '演讲', url: m[0], ted: slug }] }], lineIdx: 0 };
    renderDetail();
  } catch (e) { toast('解析失败：' + e.message + '（确认 VPN 已开）'); }
}
function openEngVoa(pid) {
  const l = VOA_LESSONS.find(x => x.pid === pid); if (!l) { toast('条目不存在'); return; }
  const lvName = l.level === 'b1' ? 'Level 2' : 'Level 1';
  const vod = { vod_id: 'voa:' + pid, vod_name: l.title, vod_pic: DB.engPics['voa:' + pid] || '', type_name: 'VOA 口语课程', vod_area: '', vod_year: '', vod_actor: "Let's Learn English", vod_remarks: lvName + ' · ' + engLevelName(l.level) + ' · 全文稿在课页', vod_content: '' };
  detailCtx = { api: 'eng', vod, lines: [{ from: 'VOA', eps: [{ name: '课程视频', url: l.mp4 }] }], lineIdx: 0, engPage: l.page };
  renderDetail();
  const btn = el('button', 'ghost', '📖 打开课页看全文稿'); btn.style.cssText = 'width:100%;margin-top:10px';
  btn.onclick = () => { if (window.AndroidBridge && AndroidBridge.openExternal) AndroidBridge.openExternal(l.page); else window.open(l.page, '_blank'); };
  const host = $('#overlay .detail') || $('#overlay');
  if (host) host.appendChild(btn);
}
function openEngDetail(vodId) {
  if (String(vodId).startsWith('ted:')) return openEngTed(String(vodId).slice(4));
  if (String(vodId).startsWith('voa:')) return openEngVoa(parseInt(String(vodId).slice(4), 10));
  if (String(vodId).startsWith('bbc:')) {
    const mp3 = (DB.bbcMap || {})[String(vodId).slice(4)];
    if (mp3) { detailCtx = { api: 'eng', vod: { vod_id: vodId, vod_name: 'BBC 6 Minute English', vod_pic: '', type_name: 'BBC', vod_area: '', vod_year: '', vod_actor: '', vod_remarks: '', vod_content: '' }, lines: [{ from: 'BBC', eps: [{ name: '音频', url: mp3 }] }], lineIdx: 0 }; renderDetail(); return; }
  }
  toast('条目不存在，请回英语专区重新打开');
}

/* ---- TED 双轨字幕引擎 ---- */
function parseVtt(text) {
  const cues = [];
  const blocks = text.replace(/\r/g, '').split(/\n\s*\n/);
  const toSec = s => { const p = s.split(':'); return p.length === 3 ? (+p[0]) * 3600 + (+p[1]) * 60 + parseFloat(p[2]) : (+p[0]) * 60 + parseFloat(p[1]); };
  for (const b of blocks) {
    const m = b.match(/(\d{1,2}:\d{2}:\d{2}\.\d{3}|\d{1,2}:\d{2}\.\d{3}) --> (\d{1,2}:\d{2}:\d{2}\.\d{3}|\d{1,2}:\d{2}\.\d{3})/);
    if (!m) continue;
    const lines = b.split('\n').filter(x => x.trim() && !x.includes('-->') && !/^WEBVTT/.test(x) && !/^\d+$/.test(x.trim()));
    const txt = lines.join(' ').replace(/<[^>]+>/g, '').trim();
    const a = toSec(m[1]), e = toSec(m[2]);
    if (txt && e - a > 0.05) cues.push({ a, e, t: txt });
  }
  return cues.sort((x, y) => x.a - y.a);
}
async function loadSubTrack(uri) {
  const pl = await fetchText(uri);
  const base = uri.slice(0, uri.lastIndexOf('/') + 1);
  const segs = []; let dur = 0;
  for (const ln0 of pl.split('\n')) {
    const ln = ln0.trim();
    if (ln.startsWith('#EXTINF:')) dur = parseFloat(ln.slice(8)) || 0;
    else if (ln && !ln.startsWith('#')) { segs.push({ u: ln, dur }); dur = 0; }
  }
  let cues = [], offset = 0, first = true;
  for (const s of segs.slice(0, 260)) {
    const u = s.u.startsWith('http') ? s.u : (s.u.startsWith('/') ? new URL(uri).origin + s.u : base + s.u);
    let cs = [];
    try { cs = parseVtt(await fetchText(u)); } catch (e) {}
    if (first && !cs.length && segs.length > 1) { offset = s.dur || 0; first = false; continue; }  // 片头占位段：字幕时间轴不含片头，整体后移一个片头时长
    first = false;
    cues = cues.concat(cs);
  }
  if (offset) for (const c of cues) { c.a += offset; c.e += offset; }
  return cues.sort((x, y) => x.a - y.a);
}
function cueAt(cues, t) {
  if (!cues || !cues.length) return '';
  let lo = 0, hi = cues.length - 1, ans = null;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (cues[mid].a <= t) { ans = cues[mid]; lo = mid + 1; } else hi = mid - 1; }
  return (ans && t <= ans.e) ? ans.t : '';
}
async function initSubs(masterUrl, vid) {
  const box = $('#vidBox'); if (!box) return;
  const layer = el('div'); layer.id = 'subLayer';
  layer.innerHTML = '<div class="sen"></div><div class="szh"></div>';
  box.appendChild(layer);
  const bFull = $('#bFull');
  if (bFull) {
    const b = el('button', 'ghost', '字幕'); b.id = 'bSub';
    bFull.before(b);
    b.onclick = () => {
      const mode = DB.subMode || 'en';
      const items = [
        { label: '无字幕（盲听）', on: mode === 'off', fn: () => { DB.subMode = 'off'; save(); renderSub(vid); } },
        { label: '英文字幕', on: mode === 'en', fn: () => { DB.subMode = 'en'; save(); renderSub(vid); } },
        { label: window.__hasZh ? '中英双语' : '中英双语（这篇暂无中文字幕）', on: mode === 'bi', fn: () => { if (!window.__hasZh) { toast('这篇暂无中文字幕，已用英文字幕'); DB.subMode = 'en'; } else DB.subMode = 'bi'; save(); renderSub(vid); } },
      ];
      if (window.__showMenu) window.__showMenu(items);
    };
  }
  window.__subs = { en: null, zh: null }; window.__hasZh = false; window.__subCache = '';
  vid.addEventListener('timeupdate', () => renderSub(vid));
  try {
    const master = await fetchText(masterUrl);
    const tracks = {};
    for (const ln of master.split('\n')) {
      if (!ln.includes('TYPE=SUBTITLES')) continue;
      const lang = (ln.match(/LANGUAGE="([^"]+)"/) || [])[1];
      const uri = (ln.match(/URI="([^"]+)"/) || [])[1];
      if (lang && uri) tracks[lang] = uri.startsWith('http') ? uri : (uri.startsWith('/') ? new URL(masterUrl).origin + uri : masterUrl.slice(0, masterUrl.lastIndexOf('/') + 1) + uri);
    }
    if (tracks.en) { window.__subs.en = await loadSubTrack(tracks.en); }
    if (tracks['zh-cn']) { window.__subs.zh = await loadSubTrack(tracks['zh-cn']); window.__hasZh = !!(window.__subs.zh && window.__subs.zh.length); }
    renderSub(vid);
  } catch (e) { /* 字幕拉取失败不阻塞播放 */ }
}
function renderSub(vid) {
  const layer = $('#subLayer'); if (!layer || !window.__subs) return;
  const mode = DB.subMode || 'en';
  if (mode === 'off') { layer.style.display = 'none'; window.__subCache = ''; return; }
  const t = vid.currentTime || 0;
  const en = cueAt(window.__subs.en, t);
  const zh = mode === 'bi' ? cueAt(window.__subs.zh, t) : '';
  const key = en + '|' + zh;
  if (key === window.__subCache) return;
  window.__subCache = key;
  layer.style.display = (en || zh) ? 'block' : 'none';
  layer.querySelector('.sen').textContent = en;
  layer.querySelector('.szh').textContent = zh;
  layer.querySelector('.szh').style.display = zh ? 'block' : 'none';
}

/* ---------------- 收藏 / 历史 ---------------- */
let favCatFilter = '__all';
let dlFolderFilter = '__all';
/* 收藏拖拽归类：长按卡片（约 0.45 秒）进入拖动，拖到上方分类标签上松手即归类。
   收藏页因此不用长按信息窗（详情页里信息更全）；拖动时全局拦截触摸滚动防页面跟着跑 */
/* 收藏多选（仿手机相册）：长按卡片进入多选模式，卡片右上角出现小圈，点按打钩/取消，
   顶部操作条可全选、批量「移到分类」——一次归类多部，不用一部部拖 */
let favSelMode = false; const favSel = new Set();
function attachFavPress(card, f) {
  let sx = 0, sy = 0, timer = null;
  card.addEventListener('contextmenu', e => e.preventDefault());
  card.addEventListener('pointerdown', e => {
    sx = e.clientX; sy = e.clientY;
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      window.__lpAt = Date.now();
      if (!favSelMode) {
        favSelMode = true; favSel.clear(); favSel.add(f.key);
        if (navigator.vibrate) { try { navigator.vibrate(15); } catch (err) {} }
        renderFavs();
      }
    }, 450);
  });
  const cancel = () => { clearTimeout(timer); timer = null; };
  card.addEventListener('pointermove', e => { if (timer && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) cancel(); });
  card.addEventListener('pointerup', cancel);
  card.addEventListener('pointercancel', cancel);
}
function exitFavSel() { favSelMode = false; favSel.clear(); renderFavs(); }
function pickFavCatForSel() {
  const n = favSel.size; if (!n) { toast('先点选要归类的收藏'); return; }
  const m = el('div', 'modal'); m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:200;display:flex;align-items:flex-end;justify-content:center';
  const card = el('div'); card.style.cssText = 'background:var(--card);border-radius:14px 14px 0 0;padding:16px;width:100%;max-width:520px;max-height:70vh;overflow:auto';
  card.appendChild(el('div', 'sect', '把已选 ' + n + ' 项移到…'));
  const row = el('div', 'chips'); row.style.flexWrap = 'wrap';
  const doMove = cat => {
    let moved = 0;
    for (const f of DB.favs) if (favSel.has(f.key) && favVisible(f)) { f.cat = cat; moved++; }
    save(); m.remove(); exitFavSel();
    toast('已把 ' + moved + ' 项移到' + (cat ? '「' + cat + '」' : '未分类'));
  };
  const mkPick = (label, v) => { const c = el('div', 'chip', label); c.onclick = () => doMove(v); row.appendChild(c); };
  mkPick('未分类', '');
  for (const c of curCats()) mkPick(c, c);
  const add = el('div', 'chip', '＋ 新建分类'); add.onclick = () => { m.remove(); askNewCat(name => { if (!curCats().includes(name)) { curCats().push(name); save(); } pickFavCatForSel(); }); };
  row.appendChild(add);
  card.appendChild(row);
  const cancel = el('button', 'ghost', '取消'); cancel.style.cssText = 'width:100%;margin-top:12px'; cancel.onclick = () => m.remove();
  card.appendChild(cancel);
  m.appendChild(card); m.onclick = e => { if (e.target === m) m.remove(); };
  document.body.appendChild(m);
}

function renderFavs() {
  const w = $('#view-fav'); w.innerHTML = '';
  if (favCatFilter !== '__all' && favCatFilter !== '' && !curCats().includes(favCatFilter)) favCatFilter = '__all';
  const vis = DB.favs.filter(f => favVisible(f));
  /* 多选集合只保留当前可见的收藏（锁定后隐藏的自动剔除，绝不误操作） */
  if (favSelMode) for (const k of [...favSel]) { const f = DB.favs.find(x => x.key === k && favVisible(x)); if (!f) favSel.delete(k); }
  w.appendChild(el('div', 'sect', '我的收藏（' + vis.length + '）'));
  if (!DB.favs.length) { favSelMode = false; favSel.clear(); w.appendChild(el('div', 'empty', '还没有收藏。在详情页点「收藏」添加')); return; }
  const countFor = v => v === '__all' ? vis.length : v === '' ? vis.filter(f => !f.cat).length : vis.filter(f => f.cat === v).length;
  const row = el('div', 'chips');
  const mk = (label, v) => { const c = el('div', 'chip' + (favCatFilter === v ? ' on' : ''), label + ' ' + countFor(v)); c.onclick = () => { favCatFilter = v; renderFavs(); }; row.appendChild(c); };
  mk('全部', '__all'); mk('未分类', '');
  for (const c of curCats()) mk(c, c);
  const add = el('div', 'chip', '＋ 新建分类');
  add.onclick = () => askNewCat(name => { if (!curCats().includes(name)) curCats().push(name); favCatFilter = name; save(); renderFavs(); });
  row.appendChild(add);
  w.appendChild(row);
  if (favCatFilter !== '__all' && favCatFilter !== '' && !favSelMode) {
    const del = el('button', 'ghost', '删除分类「' + favCatFilter + '」（里面的收藏回到未分类）');
    del.style.cssText = 'width:100%;margin-bottom:10px';
    del.onclick = () => { for (const f of DB.favs) if (f.cat === favCatFilter && realmOf(f) === curRealm()) f.cat = ''; const ca = curCats(); const ci = ca.indexOf(favCatFilter); if (ci >= 0) ca.splice(ci, 1); favCatFilter = '__all'; save(); renderFavs(); toast('分类已删除'); };
    w.appendChild(del);
  }
  const list = favCatFilter === '__all' ? vis : favCatFilter === '' ? vis.filter(f => !f.cat) : vis.filter(f => f.cat === favCatFilter);
  if (favSelMode) {
    const bar = el('div', 'selbar');
    bar.appendChild(el('span', 'selbar-t', '已选 ' + favSel.size + ' 项'));
    const all = el('button', 'ghost', '全选本页');
    all.onclick = () => { for (const f of list) favSel.add(f.key); renderFavs(); };
    const move = el('button', '', '移到分类…'); move.onclick = pickFavCatForSel;
    const done = el('button', 'ghost', '完成'); done.onclick = exitFavSel;
    bar.appendChild(all); bar.appendChild(move); bar.appendChild(done);
    w.appendChild(bar);
    w.appendChild(el('div', 'empty', '点按卡片打钩选择，可跨分类多选，再点「移到分类」一次归好'));
  }
  if (!list.length) { w.appendChild(el('div', 'empty', '这个分类里还没有收藏。打开任意影片详情页，点「收藏分类」归进来')); return; }
  const g = el('div', 'grid' + (favSelMode ? ' selmode' : ''));
  g.addEventListener('click', e => {
    if (!favSelMode) return;
    const card = e.target.closest && e.target.closest('.poster');
    if (!card || !card.dataset.fkey) return;
    e.stopPropagation(); e.preventDefault();
    const k = card.dataset.fkey;
    if (favSel.has(k)) favSel.delete(k); else favSel.add(k);
    renderFavs();
  }, true);
  for (const f of list) {
    const card = posterCard({ vod_id: f.vodId, vod_name: f.name, vod_pic: f.pic, vod_remarks: f.remarks }, f.api, { noLP: true });
    card.dataset.fkey = f.key;
    if (favSelMode) {
      const on = favSel.has(f.key);
      if (on) card.classList.add('sel-on');
      card.appendChild(el('span', 'selbox' + (on ? ' on' : '')));
      attachFavPress(card, f);
    } else attachFavPress(card, f);
    g.appendChild(card);
  }
  w.appendChild(g);
}
function renderHist() {
  const w = $('#view-hist'); w.innerHTML = '';
  const vis = DB.hist.filter(h => favVisible(h));   // 标题计数与列表都只算当前区（v0.14.5 双区隔离）
  const head = el('div', 'sect', '观看历史（' + vis.length + '）');
  w.appendChild(head);
  if (vis.length) {
    const clr = el('button', 'ghost', '清空历史'); clr.style.cssText = 'width:100%;margin-bottom:10px';
    clr.onclick = () => { DB.hist = DB.hist.filter(h => realmOf(h) !== curRealm()); save(); renderHist(); };   // 只清当前区，另一区记录不动
    w.appendChild(clr);
  }
  if (!vis.length) { w.appendChild(el('div', 'empty', '还没有观看记录')); return; }
  const g = el('div', 'grid');
  for (const it of vis) g.appendChild(posterCard({ vod_id: it.vodId, vod_name: it.name, vod_pic: it.pic, vod_remarks: (it.epName || '') + ' · ' + fmtTime(it.pos) }, it.api));
  w.appendChild(g);
}
function fmtTime(s) { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0'); }

function askPassword() {
  const old = $('#lockModal'); if (old) old.remove();
  const m = el('div'); m.id = 'lockModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:80;display:flex;align-items:center;justify-content:center';
  m.innerHTML = `<div style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px;width:78%;max-width:320px;text-align:center">
    <div style="font-size:34px">🔒</div>
    <input type="text" id="lockPw" placeholder="密码" style="width:100%;box-sizing:border-box;margin:14px 0;padding:11px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--txt);font-size:15px;text-align:center">
    <div style="display:flex;gap:8px"><button class="ghost" id="lockCancel" style="flex:1">取消</button><button id="lockOk" style="flex:1">确定</button></div></div>`;
  document.body.appendChild(m);
  $('#lockCancel').onclick = () => m.remove();
  m.onclick = e => { if (e.target === m) m.remove(); };
  $('#lockOk').onclick = () => {
    const v = ($('#lockPw').value || '').trim();
    m.remove();
    if (v === '正能量') { unlocked = true; toast('已解锁'); renderSrcMgr(); renderSrcChips(); renderFavs(); renderHist(); renderHome(); if (curSrc) loadClasses(); }
    else toast('密码错误');
  };
  const inp = $('#lockPw'); if (inp) inp.focus();
}

/* ---------------- 源管理 ---------------- */
/* 全量测速（只测延迟）：测得通就记 ms，测不通就不记——源永远全部展示，不存在「失效」标记。
   两轮制只是为了把延迟数字测得更全：第一轮没测通的，第二轮降并发放宽超时再试一次 */
let speedTesting = false;
function updateRowBadge(s) {
  const row = document.querySelector('[data-srcrow="' + CSS.escape(s.api) + '"] .spdb');
  if (!row) return;
  const sp = DB.speed[s.api];
  row.innerHTML = sp > 0 ? ` <span style="color:#7ee787">${sp}ms</span>` : '';
}
async function testAllSpeeds(onDone) {
  if (speedTesting) return;
  speedTesting = true;
  const list = [...DB.sources];
  let done = 0;
  const updBtn = () => {
    const b = $('#spdBtn'); if (b) b.textContent = `⚡ 测速中… ${done}/${list.length}`;
    const o = $('#optBtn'); if (o) o.textContent = `🚀 优化中… ${done}/${list.length}`;
  };
  updBtn();
  const probe = async (s, timeoutMs) => {
    const t0 = performance.now();
    await withTimeout(apiGet(s.api, { ac: 'list', pg: 1 }), timeoutMs);
    return Math.round(performance.now() - t0);
  };
  const runPass = async (items, parallel, timeoutMs, countDone) => {
    const queue = [...items];
    const failed = [];
    const worker = async () => {
      while (queue.length) {
        const s = queue.shift();
        /* 播放和搜索优先：测速探针给它们让带宽，避免海报/视频被抢网速（最多让 10 分钟） */
        for (let waited = 0; (playCtx || homeMode === 'search') && waited < 600; waited++) await new Promise(r => setTimeout(r, 1000));
        try { DB.speed[s.api] = await probe(s, timeoutMs); }
        catch (e) { delete DB.speed[s.api]; failed.push(s); }   /* 测不通就不写，徽章留空，源照常展示 */
        if (countDone) { done++; save(); updBtn(); }
        updateRowBadge(s);
      }
    };
    await Promise.all(Array.from({ length: parallel }, worker));
    return failed;
  };
  /* 第一轮：6 路并发、12 秒超时；第二轮：第一轮没测通的降到 2 路、放宽 15 秒再测一次，
     尽量给每个源都测出一个延迟数字（测不出也不惩罚、不隐藏） */
  const failed1 = await runPass(list, 6, 12000, true);
  if (failed1.length) { save(); await runPass(failed1, 2, 15000, false); }
  DB.speedTs = Date.now(); save();
  speedTesting = false;
  if (onDone) onDone();
}
/* ---------------- 数据备份：导出/导入一个 JSON 文件，电脑↔手机互通 ----------------
   软件删了、换设备，记录就没了——所以把源、收藏、历史、设置、下载清单打包成一个文件：
   导出存到电脑/U盘/网盘，在另一台设备导入即一键同步。已下载的视频文件本身不在里面（太大），
   下载记录会带过去，导入后在「离线」里点「重下」即可重新下载到本机。 */
function buildExport() {
  return { app: 'vidlib', version: 1, exportedAt: new Date().toISOString(),
    data: { sources: DB.sources, favs: DB.favs, favCats: DB.favCats, favCatsPriv: DB.favCatsPriv || [], hist: DB.hist, dlFolders: DB.dlFolders,
      downloads: DB.downloads, skipIntro: DB.skipIntro, defSpeed: DB.defSpeed } };
}
function applyImport(obj) {
  if (!obj || obj.app !== 'vidlib' || !obj.data) throw new Error('这不是影库的数据文件');
  const d = obj.data;
  const n = { src: 0, fav: 0, hist: 0, dl: 0 };
  if (Array.isArray(d.sources)) for (const s of d.sources) {
    if (!s || !s.api) continue;
    const old = DB.sources.find(x => x.api === s.api);
    if (old) Object.assign(old, s); else { DB.sources.push(s); n.src++; }
  }
  if (!Array.isArray(DB.favCatsPriv)) DB.favCatsPriv = [];
  /* 旧备份没有 realm 与分区分类表：按启动迁移同一规则给导入收藏定区——
     含锁定收藏的分类名进开锁区分类表，其余进普通区分类表（新备份带 favCatsPriv 的直接合并） */
  const impLkCats = new Set();
  if (Array.isArray(d.favs)) for (const f of d.favs) if (f && f.cat && (f.lk !== undefined ? !!f.lk : isLockedItem(f.api))) impLkCats.add(f.cat);
  if (Array.isArray(d.favCats)) for (const c of d.favCats) { if (!c) continue; const tgt = impLkCats.has(c) ? DB.favCatsPriv : DB.favCats; if (!tgt.includes(c)) tgt.push(c); }
  if (Array.isArray(d.favCatsPriv)) for (const c of d.favCatsPriv) if (c && !DB.favCatsPriv.includes(c)) DB.favCatsPriv.push(c);
  if (Array.isArray(d.dlFolders)) for (const c of d.dlFolders) if (c && !DB.dlFolders.includes(c)) DB.dlFolders.push(c);
  if (Array.isArray(d.favs)) for (const f of d.favs) {
    if (!f || !f.key) continue;
    if (!f.realm) f.realm = ((f.lk !== undefined ? !!f.lk : isLockedItem(f.api)) || (f.cat && (impLkCats.has(f.cat) || DB.favCatsPriv.includes(f.cat)))) ? 'priv' : 'pub';
    const old = DB.favs.find(x => x.key === f.key && realmOf(x) === realmOf(f));   // 同片两区各一份，按 key+realm 合并
    if (old) Object.assign(old, f); else { DB.favs.push(f); n.fav++; }
  }
  if (Array.isArray(d.hist)) {
    for (const h of d.hist) {
      if (!h || !h.key) continue;
      if (!h.realm) h.realm = 'pub';
      const old = DB.hist.find(x => x.key === h.key && realmOf(x) === realmOf(h));
      if (old) { if ((h.ts || 0) > (old.ts || 0)) Object.assign(old, h); }
      else { DB.hist.push(h); n.hist++; }
    }
    DB.hist.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    if (DB.hist.length > 60) DB.hist.length = 60;
  }
  if (Array.isArray(d.downloads)) for (const t of d.downloads) {
    if (!t || !t.key) continue;
    if (DB.downloads.find(x => x.key === t.key)) continue;
    const rec = { ...t };
    if (rec.status === 'done') { rec.status = 'error'; rec.err = '从备份导入，文件不在本机，点「重下」重新下载'; }
    if (rec.status === 'downloading') { rec.status = 'error'; rec.err = '导入时未下完，点「重下」重新下载'; }
    DB.downloads.push(rec); n.dl++;
  }
  if (typeof d.skipIntro === 'number') DB.skipIntro = d.skipIntro;
  if (typeof d.defSpeed === 'number') DB.defSpeed = d.defSpeed;
  save();
  return n;
}
function renderSrcMgr() {
  const w = $('#view-src'); w.innerHTML = '';
  w.appendChild(el('div', 'sect', '源管理'));
  { const head = el('div'); head.style.cssText = 'display:flex;justify-content:flex-end;margin-bottom:6px';
    const lk = el('button', 'ghost', unlocked ? '🔓' : '🔒');
    lk.id = 'lockBtn'; lk.style.cssText = 'font-size:19px;padding:6px 14px';
    lk.onclick = () => {
      if (unlocked) { unlocked = false; toast('已锁定');
        if (detailCtx && detailCtx.api !== 'cctv' && isLockedItem(detailCtx.api)) { const ov = $('#overlay'); if (ov) ov.remove(); const pl = $('#player'); if (pl) pl.remove(); if (window.__appBack) {} detailCtx = null; }
        renderSrcMgr(); renderSrcChips(); renderFavs(); renderHist(); renderHome(); return; }
      askPassword();
    };
    head.appendChild(lk); w.appendChild(head);
  }
  w.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12.5px;line-height:1.6">所有源都一直显示在首页和搜索里，不会因为测速被隐藏。测速只测大概延迟：测得通的源名后会标出毫秒数，测不通的就不标（多半是当时网络拥堵，不代表源坏了，换个时间再测或直接点开看）。点「一键优化」会按你当前的网络重新测速、把最快的源排到最前。TVBox 健康配置：https://raw.githubusercontent.com/hebijunge/tvbox-config/main/exports/healthy.json</div>'));
  { const hb = el('button', '', '📖 使用帮助（功能介绍 / 操作 / 怎么加源）'); hb.style.cssText = 'width:100%;margin:10px 0 0';
    hb.onclick = () => showHelp(false);
    w.appendChild(hb); }
  /* 数据备份（导出/导入一个文件，换设备、重装、电脑手机互通都靠它） */
  {
    const bk = el('div'); bk.style.cssText = 'display:flex;gap:8px;margin:8px 0 0';
    const exp = el('button', 'ghost', '💾 导出数据文件（备份/同步）'); exp.id = 'expBtn'; exp.style.flex = '1';
    const imp = el('button', 'ghost', '📥 导入数据文件'); imp.id = 'impBtn'; imp.style.flex = '1';
    const doImportText = text => {
      try {
        const n = applyImport(JSON.parse(text));
        DB.bcache = {};
        const best = [...liveSources()].sort(bySpeed)[0];
        if (best) { curSrc = best; classes = []; curCat = ''; curSub = '__all'; }
        save(); renderSrcMgr(); renderSrcChips(); renderCatChips(); if (curSrc) loadClasses();
        toast(`导入完成：新增源 ${n.src} · 收藏 ${n.fav} · 历史 ${n.hist} · 下载记录 ${n.dl}`);
      } catch (e) { toast('导入失败：' + e.message); }
    };
    exp.onclick = async () => {
      const txt = JSON.stringify(buildExport(), null, 2);
      if (window.__DESKTOP__ && window.AndroidBridge && AndroidBridge.exportData) {
        const r = await AndroidBridge.exportData(txt);
        toast(r && r.ok ? '已导出：' + r.path : '已取消导出');
      } else if (window.AndroidBridge && AndroidBridge.exportDataAsync) {
        const r = await bridgeFileCall('exportDataAsync', txt);
        toast(r && r.ok ? '已导出到你选定的位置' : (r && r.err ? '导出失败：' + r.err : '已取消导出'));
      } else {
        let shared = false;
        try {
          const f = new File([txt], '影库备份.json', { type: 'application/json' });
          if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); shared = true; }
        } catch (e) {}
        if (shared) toast('已调起分享（选「存储到文件」即可存好）');
        else showTextModal('导出数据：全选复制下面内容，保存成 影库备份.json', txt);
      }
    };
    imp.onclick = async () => {
      if (window.__DESKTOP__ && window.AndroidBridge && AndroidBridge.importData) {
        const r = await AndroidBridge.importData();
        if (r && r.ok) doImportText(r.text);
        else if (r && r.err) toast('导入失败：' + r.err);
      } else if (window.AndroidBridge && AndroidBridge.importDataAsync) {
        const r = await bridgeFileCall('importDataAsync', '');
        if (r && r.ok) doImportText(r.text);
        else if (r && r.err) toast('导入失败：' + r.err);
      } else showImportFallback(doImportText);
    };
    bk.appendChild(exp); bk.appendChild(imp); w.appendChild(bk);
    w.appendChild(el('div', '', '<div style="color:var(--mut);font-size:12.5px;line-height:1.6;margin-top:6px">数据只存本机，软件删了记录就没了。导出一个备份文件存好，换设备/重装后导入这个文件，源、收藏、历史、设置、下载清单一键恢复；电脑、安卓、iOS 三端的备份文件互相通用。</div>'));
  }
  /* P0 播放数据小结（本地 QoE 聚合，只读；数据只存本机不上传） */
  {
    const qall = Object.entries(DB.qoe || {});
    const box = el('div');
    if (!qall.length) {
      box.innerHTML = '<div class="sect">播放数据</div><div style="color:var(--mut);font-size:12.5px;line-height:1.6">还没有播放记录。播几集之后这里会显示各源的平均起播时间、解析耗时和卡顿情况，用来判断哪个源最稳。</div>';
    } else {
      let tn = 0, tt = 0, tp = 0, tpn = 0, ts = 0, tsm = 0, tf = 0, tsw = 0, tc = 0, tfs = 0, tes = 0, trp = 0;
      const rows = qall.map(([api, q]) => {
        tn += q.n; tt += q.ttfp; tp += q.parse; tpn += q.parseN; ts += q.stalls; tsm += q.stallMs; tf += q.fails; tsw += q.swaps;
        tc += q.cStalls || 0; tfs += q.fragSwaps || 0; tes += q.earlySwaps || 0; trp += q.repStalls || 0;
        const nm = (DB.sources.find(x => x.api === api) || {}).name || api;
        return { nm, n: q.n, ttfp: q.n ? Math.round(q.ttfp / Math.max(1, q.n)) : 0, parse: q.parseN ? Math.round(q.parse / q.parseN) : -1, stalls: q.stalls, fails: q.fails };
      }).sort((a, b) => b.ttfp - a.ttfp).slice(0, 5);
      const avg = tn ? Math.round(tt / tn) : 0;
      const rowsHtml = rows.map(r => `<div style="display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--line);font-size:12.5px"><span>${esc(r.nm)}</span><span style="color:var(--mut)">起播 ${r.ttfp}ms${r.parse >= 0 ? ' · 解析 ' + r.parse + 'ms' : ''} · 卡顿 ${r.stalls} 次 · 失败 ${r.fails}</span></div>`).join('');
      box.innerHTML = `<div class="sect">播放数据（本机统计）</div>
        <div style="color:var(--mut);font-size:12.5px;line-height:1.7">共播放 ${tn} 次 · 平均起播 ${avg}ms${tpn ? ' · 平均解析 ' + Math.round(tp / tpn) + 'ms' : ''} · 卡顿 ${ts} 次（共 ${Math.round(tsm / 1000)} 秒） · 起播失败 ${tf} 次 · 自动换线 ${tsw} 次<br>卡顿专项：缺陷流卡顿 ${tc} 次 · 重复卡顿 ${trp} 次 · 分片级换源 ${tfs} 次 · 低水位提前换线 ${tes} 次</div>
        <div style="margin-top:6px">${rowsHtml}</div>
        <div style="color:var(--mut);font-size:12px;margin-top:6px">起播最慢的 5 个源如上。数据只存本机、只用来给线路打分选线，不上传。</div>`;
      const clr = el('button', 'ghost', '清除播放数据'); clr.style.cssText = 'width:100%;margin:8px 0 4px';
      clr.onclick = () => { DB.qoe = {}; DB.lineStat = {}; save(); renderSrcMgr(); toast('播放数据已清除'); };
      box.appendChild(clr);
    }
    w.appendChild(box);
  }
  const opt = el('button', '', '🚀 一键优化（测速 + 最快排最前）'); opt.id = 'optBtn'; opt.style.cssText = 'width:100%;margin:8px 0 0';
  opt.onclick = async () => {
    if (speedTesting) return;
    opt.disabled = true;
    await testAllSpeeds();
    DB.bcache = {};
    const best = [...liveSources()].sort(bySpeed)[0];
    if (best) { curSrc = best; classes = []; curCat = ''; curSub = '__all'; }
    DB.optTs = Date.now(); save();
    renderSrcMgr(); renderSrcChips(); renderHome(); if (curSrc) loadClasses();
    toast(`优化完成：最快 ${best ? best.name : '—'}，已按延迟排好序`);
  };
  w.appendChild(opt);
  const spd = el('button', 'ghost', '⚡ 一键测速（每个源都显示延迟）'); spd.id = 'spdBtn'; spd.style.cssText = 'width:100%;margin:8px 0 6px';
  spd.onclick = async () => {
    if (speedTesting) return;
    spd.disabled = true;
    await testAllSpeeds();
    renderSrcMgr(); renderSrcChips(); if (view === 'home') renderHome();
    const okN = DB.sources.filter(s => DB.speed[s.api] > 0).length;
    toast(`测速完成：${okN} 个源测得了延迟${okN < DB.sources.length ? `，${DB.sources.length - okN} 个这次没测通（不标数字，源照常能用）` : ''}`);
  };
  w.appendChild(spd);
  if (DB.optTs) {
    const live = DB.sources.filter(s => DB.speed[s.api] > 0).length;
    const best = [...liveSources()].sort(bySpeed)[0];
    w.appendChild(el('div', '', `<div id="optInfo" style="color:var(--mut);font-size:12.5px;margin:2px 0 10px">上次优化：${new Date(DB.optTs).toLocaleString()} · ${live} 个源有延迟记录${best ? ` · 当前最快：${esc(best.name)}` : ''}</div>`));
  }
  for (const s of [...DB.sources].sort(bySpeed)) {
    if (!mgrSources().includes(s)) continue;
    const row = el('div', 'srcrow');
    row.dataset.srcrow = s.api;
    if (!s.enabled) row.style.opacity = '.55';
    const sp = DB.speed[s.api];
    const badge = sp > 0 ? ` <span style="color:#7ee787">${sp}ms</span>` : '';
    row.innerHTML = `<div class="nm">${esc(s.name)}${s.adult ? ' <span style="color:#e8a13a">成人·隐藏</span>' : ''}<span class="spdb">${badge}</span><span class="url">${esc(s.api)}</span></div>`;
    if (unlocked) {
      const at = el('button', 'ghost', s.adult ? '取消成人' : '标为成人');
      at.onclick = () => { s.adult = !s.adult; save(); renderSrcMgr(); renderSrcChips(); };
      row.appendChild(at);
    }
    const tgl = el('button', s.enabled ? '' : 'ghost', s.enabled ? '✓ 已启用' : '已停用');
    tgl.title = s.enabled ? '点击停用这个源' : '点击重新启用这个源';
    tgl.onclick = () => {
      s.enabled = !s.enabled;
      if (!s.enabled && curSrc === s) { curSrc = [...liveSources()].sort(bySpeed)[0] || null; classes = []; curCat = ''; }
      save(); renderSrcMgr(); renderSrcChips(); renderHome();
      toast(s.enabled ? '已启用：' + s.name : '已停用：' + s.name + '（还在列表里，随时能再启用）');
    };
    const del = el('button', 'ghost', '删除');
    del.onclick = () => { DB.sources = DB.sources.filter(x => x !== s); if (!Array.isArray(DB.deletedApis)) DB.deletedApis = []; if (!DB.deletedApis.includes(s.api)) DB.deletedApis.push(s.api); if (curSrc === s) curSrc = DB.sources.find(x => x.enabled) || DB.sources[0]; save(); renderSrcMgr(); renderSrcChips(); };
    row.appendChild(tgl); row.appendChild(del);
    w.appendChild(row);
  }
  const add = el('div');
  add.innerHTML = `<div class="sect">添加源</div>
    <input class="txt" id="nsName" placeholder="源名称（如：某某资源）">
    <input class="txt" id="nsApi" placeholder="接口地址 https://…/api.php/provide/vod">
    <label style="display:flex;gap:8px;align-items:center;color:var(--mut);font-size:13.5px;margin:4px 0 10px"><input type="checkbox" id="nsAdult"> 锁定状态隐藏</label>
    <button id="nsAdd" style="width:100%">添加并启用</button>
    <div class="sect">导入 TVBox 配置</div>
    <input class="txt" id="tbUrl" placeholder="TVBox 配置地址（https://…/config.json）">
    <button class="ghost" id="tbImport" style="width:100%">导入其中 type=1 的 CMS 站点</button>`;
  w.appendChild(add);
  $('#nsAdd').onclick = async () => {
    const name = $('#nsName').value.trim(), api = $('#nsApi').value.trim();
    if (!name || !/^https?:\/\//.test(api)) { toast('名称和 http(s) 接口地址都要填对'); return; }
    if (DB.sources.some(s => s.api === api)) { toast('这个源已经在了'); return; }
    toast('验证接口中…');
    try { await apiGet(api, { ac: 'list', pg: 1 }); DB.sources.push({ name, api, enabled: true, adult: !!($('#nsAdult') && $('#nsAdult').checked) }); save(); renderSrcMgr(); renderSrcChips(); toast('已添加：' + name); }
    catch (e) { toast('接口验证失败，没加上：' + e.message); }
  };
  $('#tbImport').onclick = async () => {
    const url = $('#tbUrl').value.trim();
    if (!/^https?:\/\//.test(url)) { toast('先填配置地址'); return; }
    toast('读取配置中…');
    try {
      const cfg = JSON.parse(await fetchText(url));
      let added = 0;
      for (const site of (cfg.sites || [])) {
        if (Number(site.type) !== 1 || !site.api || !/^https?:\/\//.test(site.api)) continue;
        if (DB.sources.some(s => s.api === site.api)) continue;
        DB.sources.push({ name: site.name || '导入源', api: site.api, enabled: true }); added++;
      }
      save(); renderSrcMgr(); renderSrcChips();
      toast(added ? `导入成功，新增 ${added} 个源` : '配置里没有新的 type=1 站点');
    } catch (e) { toast('导入失败：' + e.message); }
  };
}

/* ---------------- 播放器 ---------------- */
let hls = null, playCtx = null, saveTimer = null;
let sniffSeq = 0; const sniffCbs = {};
window.__sniffDone = (id, url) => { const cb = sniffCbs[id]; delete sniffCbs[id]; if (cb) cb(url || ''); };
function sniffUrl(pageUrl) {
  return new Promise(res => {
    if (!(window.AndroidBridge && AndroidBridge.sniff)) return res('');
    const id = ++sniffSeq; sniffCbs[id] = res;
    AndroidBridge.sniff(pageUrl, id);
    setTimeout(() => { if (sniffCbs[id]) { delete sniffCbs[id]; res(''); } }, 13000);
  });
}
const sniffCache = new Map();
function sniffUrlCached(pageUrl) {
  if (!sniffCache.has(pageUrl)) {
    const p = sniffUrl(pageUrl);
    sniffCache.set(pageUrl, p);
    if (sniffCache.size > 24) sniffCache.delete(sniffCache.keys().next().value);
  }
  return sniffCache.get(pageUrl);
}
const isStreamUrl = u => /\.(m3u8|mp4|mp3)(\?|$)/i.test(u || '');
/* 默认线路：第一条线路是网页地址、其他线路有直链时落到直链线路——点播免嗅探秒开，用户仍可手动换线 */
const pickDirectLine = lines => {
  if (!lines || lines.length < 2) return 0;
  const e0 = lines[0].eps && lines[0].eps[0];
  if (!e0 || isStreamUrl(e0.url)) return 0;
  const di = lines.findIndex(L => L.eps && L.eps[0] && isStreamUrl(L.eps[0].url));
  return di > 0 ? di : 0;
};
/* 解析网页型播放地址：先嗅探；/play/<id> 型页面额外并行试拼 /index.m3u8（部分源站的固定规律），
   校验返回内容确为 HLS 列表才采用，两路竞速取先到的真地址 */
async function resolvePageUrl(pageUrl) {
  const hit = parseCacheGet(pageUrl);          /* P1：15 分钟内解析过同一页直接用，零请求 */
  if (hit) return hit;
  const sniffP = sniffUrlCached(pageUrl);
  if (/\/play\/[^/?#]+$/.test(pageUrl)) {
    const cand = pageUrl.replace(/\/$/, '') + '/index.m3u8';
    const pat = (async () => { try { const t = await withTimeout(fetchText(cand), 4500); return /#EXTM3U/.test(t) ? cand : ''; } catch { return ''; } })();
    /* 取先到的「非空」结果：旧写法用 Promise.race，谁先返回谁赢——嗅探先回空串会把随后拼链成功的结果丢掉 */
    const r = await new Promise(res => {
      let left = 2, done = false;
      const chk = v => { if (done) return; if (v) { done = true; res(v); } else if (--left === 0) res(''); };
      pat.then(chk, () => chk('')); sniffP.then(chk, () => chk(''));
    });
    if (r) { parseCachePut(pageUrl, r); return r; }
    return '';
  }
  const r2 = await sniffP;
  if (r2 && isStreamUrl(r2)) parseCachePut(pageUrl, r2);
  return r2;
}
/* P2/P4 播放参数包：起播策略（ABR 两档）× 缓冲档位（三档）组合生成 hls.js 配置。
   - 带宽校准用 testBandwidth（与 startLevel 二选一，不叠加）；初始估计取本机历史实测（DB.bwEst/源实测），无历史保守 4Mbps。
   - 快速失败：分片超时 6s、最多重试 1 次——坏线路十几秒内判死交给自动换线，不在一条死线上耗（旧默认最坏一分钟量级）。 */
function hlsConfig() {
  const buf = {
    save: { maxBufferLength: 30, maxBufferSize: 60 * 1000 * 1000, backBufferLength: 30 },
    bal: { maxBufferLength: 60, maxBufferSize: 80 * 1000 * 1000, backBufferLength: 45 },
    smooth: { maxBufferLength: 90, maxBufferSize: 100 * 1000 * 1000, backBufferLength: 60 },
  }[DB.bufMode] || { maxBufferLength: 60, maxBufferSize: 80 * 1000 * 1000, backBufferLength: 45 };
  const abr = DB.abrMode === 'smooth'
    ? { capLevelToPlayerSize: true, abrBandWidthFactor: 0.85, abrBandWidthUpFactor: 0.6, abrEwmaFastVoD: 2, abrEwmaSlowVoD: 9 }
    : { capLevelToPlayerSize: false, abrBandWidthFactor: 0.9, abrBandWidthUpFactor: 0.8, abrEwmaFastVoD: 3, abrEwmaSlowVoD: 8 };
  /* S5 缓冲水位自适应：按当前源实测吞吐的变异系数（FRAG_LOADED 采样、EWMA 累积在 DB.srcVar）放大前向缓冲目标——
     抖动越大水位越高；只在三档既有范围（30–90s）内浮动，不突破 maxBufferSize；无采样数据时用档位原值 */
  let bufLen = buf.maxBufferLength;
  if (DB.optAdaptBuf && detailCtx && DB.srcVar[detailCtx.api]) {
    const sv = DB.srcVar[detailCtx.api];
    if (sv && sv.m > 0) {
      const cv = Math.sqrt(Math.max(0, sv.v)) / sv.m;
      if (cv > 0.8) bufLen = Math.min(90, Math.round(bufLen * 1.5));
      else if (cv > 0.5) bufLen = Math.min(90, Math.round(bufLen * 1.25));
    }
  }
  return Object.assign({}, buf, abr, {
    maxBufferLength: bufLen,
    maxMaxBufferLength: 600, startLevel: -1, testBandwidth: true, startFragPrefetch: true,
    abrEwmaDefaultEstimate: (detailCtx && DB.srcStat[detailCtx.api] && DB.srcStat[detailCtx.api].bw) || DB.bwEst || 4000000,
    fragLoadingMaxRetry: 1, fragLoadingTimeOut: 6000, fragLoadingRetryDelay: 500,
    manifestLoadingMaxRetry: 2, manifestLoadingTimeOut: 6000, levelLoadingTimeOut: 6000, levelLoadingMaxRetry: 2,
    maxStarvationDelay: 4, nudgeMaxRetry: 5,
    /* S2（hls.js 1.7.4）：缺陷流接缝空洞容忍 0.1→0.5，播放头不再被亚秒空洞钉死（开关 optHoleFix）；
       1.7.x 的 append 无进展自愈（BUFFER_APPEND_NO_PROGRESS/坏片标 gap）是内核内建行为、无配置项，升级即得。
       注意：1.7.4 起旧 *LoadingTimeOut/*LoadingMaxRetry 键已无代码读取（仅保留给 qa/兼容），
       快速失败改由 LoadPolicy 承载——分片 TTFB 6s/整载 20s、超时与错误各最多重试 1 次，坏线路十几秒内判死 */
    maxBufferHole: DB.optHoleFix ? 0.5 : 0.1,
    /* S3：官方惩罚过期旋钮（1.7.4 error-controller/abr-controller 共用）：出错档位被罚下后 3 分钟自动重新参选，
       避免「罚下档位因永不被选中而永不洗清」的死锁；0=关闭惩罚过期（回到 1.7 默认行为） */
    errorPenaltyExpireMs: DB.optPenalty ? PEN_MS : 0,
    /* S1：分片并行 loader（fLoader 只管 fragment；playlist/key 仍走内核默认 loader）。Hls 未加载时（如设置页试算）自动缺省 */
    fLoader: DB.optParLoader ? (getFragLoaderClass() || undefined) : undefined,
    /* S6：掉帧封顶——5 秒窗口掉帧比超 20% 自动把档位封顶到更低一档（hls.js 一等配置，此前未开） */
    capLevelOnFPSDrop: !!DB.optFpsCap,
    fragLoadPolicy: { default: { maxTimeToFirstByteMs: 6000, maxLoadTimeMs: 20000, timeoutRetry: { maxNumRetry: 1, retryDelayMs: 500, maxRetryDelayMs: 500 }, errorRetry: { maxNumRetry: 1, retryDelayMs: 500, maxRetryDelayMs: 1000 } } },
    playlistLoadPolicy: { default: { maxTimeToFirstByteMs: 6000, maxLoadTimeMs: 20000, timeoutRetry: { maxNumRetry: 2, retryDelayMs: 0, maxRetryDelayMs: 0 }, errorRetry: { maxNumRetry: 2, retryDelayMs: 1000, maxRetryDelayMs: 8000 } } },
    manifestLoadPolicy: { default: { maxTimeToFirstByteMs: 6000, maxLoadTimeMs: 20000, timeoutRetry: { maxNumRetry: 2, retryDelayMs: 0, maxRetryDelayMs: 0 }, errorRetry: { maxNumRetry: 1, retryDelayMs: 1000, maxRetryDelayMs: 8000 } } },
  });
}
async function playEpisode(lineIdx, epIdx, startPos) {
  const { api, vod, lines } = detailCtx;
  let line = lines[lineIdx]; if (!line) return;
  let ep = line.eps[epIdx]; if (!ep) return;
  detailCtx.lineIdx = lineIdx;
  closePlayer();
  playCtx = { api, vod, lineIdx, epIdx, ep };
  playCtx.qoe = { t0: performance.now(), parse: -1, mani: 0, frag: 0, sent: false, pageUrl: isStreamUrl(ep.url) ? '' : ep.url };
  if (!isStreamUrl(ep.url)) {
    toast('正在解析播放地址…');
    /* P1 解析竞速（借 TVBox/FongMi「多解析并行竞速、首个可用者胜」算法思想，自研实现）：
       直链候选零等待优先（当前线路优先、其余按线路评分）；全是网页型则多线路并行解析，
       单路 5 秒超时，首个拿到真地址的线路胜出，其余结果只记评分不阻塞 */
    const cands = [];
    for (let li = 0; li < lines.length; li++) {
      if (!lines[li].eps.length) continue;
      const ai = Math.min(epIdx, lines[li].eps.length - 1);
      const e = lines[li].eps[ai]; if (e) cands.push({ li, ai, ep: e });
    }
    const directs = cands.filter(c => isStreamUrl(c.ep.url))
      .sort((a, b) => ((b.li === lineIdx) - (a.li === lineIdx)) || (lineScoreVal(api, lines[b.li].from) - lineScoreVal(api, lines[a.li].from)));
    let won = null;
    if (directs.length) {
      won = directs[0];
      if (won.li !== lineIdx) toast('已自动切到直链线路「' + lines[won.li].from + '」');
    } else {
      /* 竞速带优先级：当前线路 > 线路评分高者 > 其余；按名次错峰 100ms 启动，
         避免多条线路同为缓存命中时「谁先注册谁赢」抢掉当前线路（实测踩过：同 tick 完成时数组顺序说了算） */
      const ranked = [...cands].sort((a, b) => ((b.li === lineIdx) - (a.li === lineIdx)) || (lineScoreVal(api, lines[b.li].from) - lineScoreVal(api, lines[a.li].from)));
      won = await new Promise(resRace => {
        let pending = ranked.length, done = false;
        if (!pending) return resRace(null);
        ranked.forEach((c, rank) => {
          setTimeout(() => {
            if (done) { pending--; return; }
            const t0 = performance.now();
            withTimeout(resolvePageUrl(c.ep.url), 5000).then(r => {
              const ms = performance.now() - t0;
              if (r && isStreamUrl(r)) { lineResolved(api, lines[c.li].from, ms, true); if (!done) { done = true; resRace({ li: c.li, ai: c.ai, ep: { ...c.ep, url: r } }); } }
              else { lineResolved(api, lines[c.li].from, ms, false); if (--pending === 0 && !done) resRace(null); }
            }).catch(() => { lineResolved(api, lines[c.li].from, performance.now() - t0, false); if (--pending === 0 && !done) resRace(null); });
          }, rank * 100);
        });
      });
      if (won && won.li !== lineIdx) toast('已自动切到解析最快的线路「' + lines[won.li].from + '」');
    }
    if (!won) { toast('解析失败：所有线路都没拿到播放地址，可点「换个源看这部」或稍后再试'); if (playCtx.qoe) { playCtx.qoe.fail = 1; qoeRecord(api, { parse: performance.now() - playCtx.qoe.t0, fail: 1 }); } return; }
    lineIdx = won.li; epIdx = won.ai; line = lines[lineIdx]; ep = won.ep;
    detailCtx.lineIdx = lineIdx; playCtx.lineIdx = lineIdx; playCtx.epIdx = epIdx; playCtx.ep = ep;
    if (playCtx.qoe) playCtx.qoe.parse = performance.now() - playCtx.qoe.t0;
  }
  const wrap = el('div'); wrap.id = 'playerWrap';
  wrap.innerHTML = `
    <div id="vidBox">
      <video id="vid" playsinline></video>
      <div id="pTitle"><span class="backpill" id="pBack">‹ 返回</span><span class="t">${esc(vod.vod_name)} · ${esc(ep.name)}（${esc(line.from)}）</span></div>
      <div id="pMenu" class="menu hidden"></div>
      <div id="pBuf" class="hidden">缓冲中…</div>
      <div id="pHud" class="hidden"></div>
      <div id="pFlash"></div>
      <div id="upNext" class="hidden"></div>
      <button id="bLock">🔓</button>
      <div id="pCtl">
        <div class="bar"><span id="tCur">00:00</span><input type="range" id="seek" min="0" max="1000" value="0"><span id="tDur">00:00</span></div>
        <div class="btns">
          <button id="bPlay">暂停</button>
          <button class="ghost" id="bPrev">上一集</button>
          <button class="ghost" id="bNext">下一集</button>
          <button class="ghost" id="bSpeed">倍速 1x</button>
          <button class="ghost" id="bQuality">清晰度</button>
          <button class="ghost" id="bLearn">学习</button>
          <button class="ghost" id="bSet">设置</button>
          <button class="ghost" id="bLine">换线路</button>
          <button class="ghost" id="bFull">全屏</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(wrap);
  const vid = $('#vid');
  vid.volume = DB.pVolume;
  if (DB.pBright !== 1) vid.style.filter = 'brightness(' + DB.pBright + ')';
  vid.style.objectFit = DB.pFit || 'contain';
  if (window.AndroidBridge && AndroidBridge.keepScreen) AndroidBridge.keepScreen(true);
  /* 播放健康统计 + 致命错误自动换线路（只向前换，不来回跳） */
  let playedOnce = false, foN = 0;
  /* S3 档位惩罚 + S6 解码封顶共用 autoLevelCapping：penCap（惩罚）与 mcCap（解码能力）取更严的一个，互不覆盖 */
  let penTimer = null, penCap = -1, mcCap = -1;
  const applyCaps = () => {
    if (!hls) return;
    const caps = [penCap, mcCap].filter(c => c >= 0);
    try { hls.autoLevelCapping = caps.length ? Math.min.apply(null, caps) : -1; } catch (e) {}
  };
  /* S3 档位惩罚：当前档刚引发明显卡顿时，临时把自动档位封顶到它的下一档，PEN_MS 后自动恢复（用户手选档不干预） */
  const applyLevelPenalty = () => {
    if (!DB.optPenalty || !hls || window.__qManual || !hls.levels || hls.levels.length < 2) return;
    const lv = hls.currentLevel;
    if (lv == null || lv <= 0) return;
    penCap = (penCap >= 0) ? Math.min(penCap, lv - 1) : lv - 1;
    applyCaps();
    const myHls = hls;
    clearTimeout(penTimer);
    penTimer = setTimeout(() => { if (hls === myHls) { penCap = -1; applyCaps(); } }, PEN_MS);
  };
  const failover = () => {
    if (foN >= 2 || !detailCtx || lineIdx + 1 >= detailCtx.lines.length) return false;
    foN++;
    if (penalizeLine(api, line.from)) qoeRecord(api, { pen: 1 });   /* S3：被弃线路进惩罚期 */
    if (playCtx && playCtx.qoe && playCtx.qoe.pageUrl) parseCacheDel(playCtx.qoe.pageUrl);  /* 实播失败：缓存的解析结果立即作废 */
    qoeRecord(api, { swaps: 1 });
    toast('这条线路不畅，已自动切换下一条');
    playEpisode(lineIdx + 1, Math.min(epIdx, detailCtx.lines[lineIdx + 1].eps.length - 1), vid.currentTime || 0);
    return true;
  };
  /* P5 双引擎故障转移：hls.js 对本集彻底失败（无线路可换/换源用尽）时，用 Shaka 对同一地址再试一次。
     两套引擎的清单解析与容错实现不同，疑难清单常一家能播一家不能。每集只试一次，保进度续播。 */
  let shakaTried = false;
  window.__tryShakaBackup = () => {
    if (shakaTried || !/\.m3u8(\?|$)/i.test(ep.url)) return false;
    shakaTried = true;
    const pos = (vid.currentTime || startPos || 0);
    const myEp = ep;
    (async () => {
      try {
        await ensureShaka();
        if (!playCtx || playCtx.ep !== myEp) return;   /* 用户已切集/退出，作废 */
        if (hls) { try { hls.destroy(); } catch (e) {} hls = null; }
        shaka.polyfill.installAll();
        if (!shaka.Player.isBrowserSupported()) throw new Error('shaka unsupported');
        const player = new shaka.Player();
        window.__shakaCleanup = () => { try { player.destroy(); } catch (e) {} };
        await player.attach(vid);
        player.configure({ streaming: { bufferingGoal: 30, rebufferingGoal: 2, bufferBehind: 30 } });
        await player.load(myEp.url, pos > 3 ? pos : 0);
        vid.play().catch(() => {});
        qoeRecord(api, { shaka: 1 });
        toast('已切换备用引擎继续播放');
      } catch (e) {
        if (window.__shakaCleanup) { window.__shakaCleanup(); window.__shakaCleanup = null; }
        if (playCtx && playCtx.ep === myEp) toast('播放出错，可试试换线路');
      }
    })();
    return true;
  };
  vid.addEventListener('playing', () => {
    if (playCtx && playCtx.qoe && stallStart) {
      const d = Date.now() - stallStart; stallStart = 0;
      if (d > 300) {
        const now = Date.now();
        const rec = { stalls: 1, stallMs: d, cStalls: stallIsC ? 1 : 0 };
        if (lastStallEnd && now - lastStallEnd <= 180000) rec.repStalls = 1;   /* S3 验收口径：卡顿后 180s 内再卡顿 */
        lastStallEnd = now;
        qoeRecord(api, rec);
        if (d > 1000 && DB.optPenalty) { applyLevelPenalty(); if (penalizeLine(api, line.from)) qoeRecord(api, { pen: 1 }); }
      }
      stallIsC = false;
    }
    if (playedOnce) return;
    playedOnce = true;
    if (playCtx && playCtx.qoe && !playCtx.qoe.sent) {
      playCtx.qoe.sent = true;
      const q = playCtx.qoe;
      qoeRecord(api, { ttfp: performance.now() - q.t0, parse: q.parse >= 0 ? q.parse : null, mani: q.mani, frag: q.frag });
    }
    if (api.startsWith('http')) { const st = statFor(api); st.plays++; if (DB.bwEst) st.bw = DB.bwEst; save(); }
  });
  let stallStart = 0; const stallLog = [];
  let lastStallEnd = 0;   /* S3：上次卡顿结束时刻（算 180s 内重复卡顿用） */
  let lastFragLoadedTs = Date.now(), lastEarlySwap = 0;   /* S5：最近分片落定时刻 / 上次提前换线时刻 */
  let stallIsC = false;   /* S2 卡顿分类：本次卡顿起始瞬间，前方有被空洞隔开的已缓冲数据（或同段内还有 >2s 数据）→ C 类（缺陷流），与网络无关 */
  { let lastStall = 0;
    vid.addEventListener('waiting', () => {
      const now = Date.now();
      if (!stallStart) {
        stallStart = now;
        try {
          const ct = vid.currentTime; let gapAhead = false, aheadHere = 0;
          for (let i = 0; i < vid.buffered.length; i++) {
            const s = vid.buffered.start(i), e = vid.buffered.end(i);
            if (s > ct + 0.05 && e > s) gapAhead = true;
            if (s <= ct && e > ct) aheadHere = e - ct;
          }
          stallIsC = gapAhead || aheadHere > 2;
        } catch (e) { stallIsC = false; }
      }
      if (playedOnce) { stallLog.push(now); while (stallLog.length && now - stallLog[0] > 60000) stallLog.shift(); }
      if (playedOnce && api.startsWith('http') && now - lastStall > 4000) { lastStall = now; statFor(api).stalls++; save(); }
    }); }
  /* P3 卡顿自动换源：单次卡死 >12 秒、或 60 秒内卡顿 ≥3 次 → 换下一线路保进度续播（有冷却，不来回横跳） */
  window.__stallTimer = setInterval(() => {
    if (!playedOnce || vid.paused || vid.ended || !detailCtx) return;
    const now = Date.now();
    if (now - (playCtx && playCtx.qoe ? playCtx.qoe.t0 : 0) < 15000) return;
    /* S5 低水位提前换线：前方缓冲 <6s 且最近 5 秒没有任何分片落定（当前片明显慢）→ 提前换线，不等 12 秒看门狗（20 秒冷却防横跳） */
    if (DB.optAdaptBuf && !vid.seeking && now - lastEarlySwap > 20000 && now - lastFragLoadedTs > 5000) {
      let ahead = 1e9;
      try { ahead = 0; for (let i = 0; i < vid.buffered.length; i++) { if (vid.buffered.start(i) <= vid.currentTime && vid.currentTime <= vid.buffered.end(i)) { ahead = vid.buffered.end(i) - vid.currentTime; break; } } } catch (e) {}
      if (ahead < 6) { lastEarlySwap = now; if (failover()) { qoeRecord(api, { earlySwaps: 1 }); return; } }
    }
    const stuck = stallStart && (now - stallStart > 12000);
    const burst = stallLog.length >= 3;
    if (stuck || burst) { stallStart = 0; stallLog.length = 0; if (!failover()) { /* 无下一线路可换时退回 Shaka 备胎（P5） */ if (window.__tryShakaBackup) window.__tryShakaBackup(); } }
  }, 1000);
  if (ep.url.includes('.m3u8')) { try { await ensureHls(); } catch (e) {} }
  if (ep.url.includes('.m3u8') && window.Hls && Hls.isSupported()) {
    /* 秒开调优：参数全部走 hlsConfig()（起播策略 ABR 两档 × 缓冲档位三档，见其注释）。
       不强制最高档起播（慢网等不起），ABR 按实测带宽升降档；用户在「清晰度」里手选的档仍是锁定。 */
    fragSessionReset();   /* S1：新播放会话——上一集/上一线路的分片缓存整体作废，防串台 */
    hls = new Hls(hlsConfig());
    hls.loadSource(ep.url); hls.attachMedia(vid); window.__hls = hls;
    /* S6 worker 能力快照（仅环境能力，非存活证明）：transmuxer worker 的存活状态无公开 API 可探（见实施报告），此处只留能力记录供诊断 */
    window.__workerCap = { worker: (typeof Worker !== 'undefined'), enableWorker: !(hls.config && hls.config.enableWorker === false) };
    if (DB.optParLoader) {
      /* S1 预取驱动：每当 hls 开始加载一片，把其后 K 片并行预取进 fragLC 缓存（命中后 loader 零网络交付） */
      hls.on(Hls.Events.FRAG_LOADING, (ev, data) => {
        try {
          const f = data && data.frag;
          if (!f || typeof f.sn !== 'number') return;
          const det = hls.levels && hls.levels[f.level] && hls.levels[f.level].details;
          if (!det || !det.fragments) return;
          const idx = det.fragments.indexOf(f);
          if (idx < 0) return;
          const end = Math.min(det.fragments.length - 1, idx + FRAG_K);
          for (let j = idx + 1; j <= end; j++) prefetchFrag(det.fragments[j].url);
        } catch (e) {}
      });
    }
    window.__qManual = false;
    if (ep.ted) initSubs(ep.url, vid);
    hls.on(Hls.Events.FRAG_LOADED, (ev, data) => {
      lastFragLoadedTs = Date.now();
      if (playCtx && playCtx.qoe && !playCtx.qoe.frag) playCtx.qoe.frag = performance.now() - playCtx.qoe.t0;
      if (hls.bandwidthEstimate > 0) { const bw = Math.round(hls.bandwidthEstimate); if (Math.abs(bw - (DB.bwEst || 0)) > 200000) { DB.bwEst = bw; saveSoon(); } if (api.startsWith('http')) statFor(api).bw = bw; }
      /* S5 吞吐方差采样：单片实测吞吐（≥50ms 且 ≥20KB 的样本才算，滤掉缓存命中与本地噪声），EWMA 累积均值/方差供 hlsConfig 自适应水位 */
      if (DB.optAdaptBuf && api.startsWith('http') && data && data.frag && data.frag.stats) {
        const st = data.frag.stats, dur = st.loading.end - st.loading.start;
        if (dur >= 50 && st.loaded >= 20000) {
          const x = st.loaded * 8 / (dur / 1000);
          const sv = DB.srcVar[api] || (DB.srcVar[api] = { m: x, v: 0 });
          const d = x - sv.m; sv.m += 0.2 * d; sv.v = 0.8 * sv.v + 0.2 * d * d;
          const keys = Object.keys(DB.srcVar); if (keys.length > 80) delete DB.srcVar[keys[0]];
          saveSoon();
        }
      }
    });
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      if (playCtx && playCtx.qoe) playCtx.qoe.mani = performance.now() - playCtx.qoe.t0;
      if (ep.ted) { try { hls.subtitleTrack = -1; } catch (e) {} }
      vid.play().catch(() => {});
      /* S6 解码能力探测：设备解不动/解不流畅的最高档直接封顶（异步、不阻塞起播；探测不到就跳过；手选档不干预；结果按编码签名缓存） */
      if (DB.optFpsCap && !window.__qManual && navigator.mediaCapabilities && hls.levels && hls.levels.length > 1) {
        (async () => {
          try {
            const myHls = hls;
            for (let i = hls.levels.length - 1; i > 0; i--) {
              const L = hls.levels[i];
              const vc = (L.videoCodec || (L.codecs || '').split(',')[0] || '').trim();
              if (!vc || !L.width || !L.height) return;
              const sig = vc + '|' + L.width + 'x' + L.height + '|' + Math.round((L.bitrate || 0) / 100000);
              if (!__mcCache.has(sig)) {
                __mcCache.set(sig, navigator.mediaCapabilities.decodingInfo({ type: 'media-source', video: { contentType: 'video/mp4; codecs="' + vc + '"', width: L.width, height: L.height, bitrate: L.bitrate || 1000000, framerate: L.frameRate || 30 } }).then(r => !!(r && r.supported && r.smooth)).catch(() => true));
              }
              const okSmooth = await __mcCache.get(sig);
              if (hls !== myHls) return;
              if (!okSmooth) { mcCap = i - 1; applyCaps(); }
              else break;
            }
          } catch (e) {}
        })();
      }
      const nxt = line.eps[epIdx + 1];
      if (nxt && nxt.url.includes('.m3u8')) warmNext(nxt.url);   // 下一集深度预热：清单+媒体清单+首分片
      else if (nxt && !isStreamUrl(nxt.url)) resolvePageUrl(nxt.url).catch(() => {});   // 下一集是网页地址：提前解析进缓存
    });
    let netRetry = 0;
    hls.on(Hls.Events.ERROR, (ev, data) => {
      if (!data || !data.fatal) return;
      if (!playedOnce) { if (failover()) return; if (window.__tryShakaBackup && window.__tryShakaBackup()) return; toast('播放出错，可试试换线路'); return; }
      if (data.type === Hls.ErrorTypes.NETWORK_ERROR && netRetry < 3) { netRetry++; try { hls.startLoad(); return; } catch (e) {} }
      if (data.type === Hls.ErrorTypes.MEDIA_ERROR) { try { hls.recoverMediaError(); return; } catch (e) {} }
      if (failover()) return;
      if (window.__tryShakaBackup && window.__tryShakaBackup()) return;
      toast('播放出错，可试试换线路');
    });
    /* 防卡看门狗（学主流播放器的 anti-freeze 做法）：缓冲快见底、且实测带宽撑不起当前档位时，
       不等画面卡死就先降一档保流畅；带宽恢复后 ABR 会自己升回最高档。用户手选过清晰度则不干预 */
    let wdLast = 0;
    window.__wdTimer = setInterval(() => {
      if (!hls || !hls.levels || window.__qManual || vid.paused || vid.ended) return;
      const cur = hls.currentLevel; if (cur == null || cur <= 0) return;
      let ahead = 0;
      try { for (let i = 0; i < vid.buffered.length; i++) { if (vid.buffered.start(i) <= vid.currentTime && vid.currentTime <= vid.buffered.end(i)) { ahead = vid.buffered.end(i) - vid.currentTime; break; } } } catch (e) {}
      const bw = hls.bandwidthEstimate || 0;
      const lv = hls.levels[cur];
      if (ahead < 2.5 && bw > 0 && lv && lv.bitrate > bw * 0.9 && Date.now() - wdLast > 8000) {
        wdLast = Date.now();
        try { hls.nextLevel = cur - 1; } catch (e) {}
      }
    }, 1000);
  } else {
    vid.src = ep.url; vid.play().catch(() => {});
    vid.addEventListener('error', () => { if (!playedOnce && failover()) return; if (!playedOnce) toast('播放出错，可试试换线路'); });
  }
  { const skipTo = startPos || ((DB.skipIntro | 0) > 0 && epIdx >= 0 ? DB.skipIntro : 0);
    if (skipTo) { const seek0 = () => { try { vid.currentTime = skipTo; } catch (e) {} vid.removeEventListener('loadedmetadata', seek0); }; vid.addEventListener('loadedmetadata', seek0); } }
  if (DB.playRate && DB.playRate !== 1) { vid.playbackRate = DB.playRate; const bs = $('#bSpeed'); if (bs) bs.textContent = '倍速 ' + DB.playRate + 'x'; }
  const updHist = () => {
    const key = api + '|' + vod.vod_id;
    DB.hist = DB.hist.filter(h => !(h.key === key && realmOf(h) === curRealm()));   // 只顶掉本区的同片记录，另一区的进度不动
    DB.hist.unshift({ key, api, vodId: vod.vod_id, name: vod.vod_name, pic: vod.vod_pic, lineIdx, epIdx, epName: ep.name, pos: vid.currentTime || 0, ts: Date.now(), lk: isLockedItem(api) ? 1 : 0, realm: curRealm() });
    if (DB.hist.length > 60) DB.hist.length = 60;
    saveSoon();
  };
  updHist();
  clearInterval(saveTimer);
  saveTimer = setInterval(() => { if (!vid.paused && vid.currentTime > 3) updHist(); }, 5000);
  let seeking = false, npWarmed = false;
  vid.addEventListener('timeupdate', () => {
    if (!vid.duration) return;
    /* 播到 80% 深度预热下一集（刚开播那次预热可能已被缓存淘汰）；
       只在当前缓冲健康时预取——前方缓冲不足 8 秒说明当前集自己都吃紧，不抢带宽 */
    if (!npWarmed && vid.currentTime / vid.duration > 0.8) {
      let ahead = 0;
      try { for (let i = 0; i < vid.buffered.length; i++) { if (vid.buffered.start(i) <= vid.currentTime && vid.currentTime <= vid.buffered.end(i)) { ahead = vid.buffered.end(i) - vid.currentTime; break; } } } catch (e) {}
      if (ahead >= 8 || vid.readyState >= 3) {
        npWarmed = true;
        const nxt = line.eps[epIdx + 1];
        if (nxt && nxt.url.includes('.m3u8')) warmNext(nxt.url);
        else if (nxt && !isStreamUrl(nxt.url)) resolvePageUrl(nxt.url).catch(() => {});
      }
    }
    /* 片尾 20 秒浮出「下一集」卡（主流平台的做法），点一下立即跳 */
    const un = $('#upNext');
    if (un) {
      const nxt = line.eps[epIdx + 1];
      const remain = vid.duration - vid.currentTime;
      if (nxt && remain <= 20 && remain > 0.5) { un.innerHTML = `<span>下一集：${esc(nxt.name)}</span><b>立即播放 ▶</b>`; un.classList.remove('hidden'); }
      else un.classList.add('hidden');
    }
    const sk = $('#seek'); if (!sk) return;
    const pct = vid.currentTime / vid.duration * 100;
    let bpct = pct;
    try { if (vid.buffered.length) bpct = Math.max(pct, vid.buffered.end(vid.buffered.length - 1) / vid.duration * 100); } catch (e) {}
    sk.style.background = `linear-gradient(90deg, var(--acc) 0%, var(--acc) ${pct}%, rgba(255,255,255,.38) ${pct}%, rgba(255,255,255,.38) ${bpct}%, rgba(255,255,255,.18) ${bpct}%)`;
    if (!seeking) { sk.value = Math.floor(pct * 10); const tc = $('#tCur'); if (tc) tc.textContent = fmtTime(vid.currentTime); }
    const td = $('#tDur'); if (td) td.textContent = fmtTime(vid.duration);
  });
  vid.addEventListener('ended', () => { if (epIdx + 1 < line.eps.length) playEpisode(lineIdx, epIdx + 1); });
  { const pb = $('#pBuf');
    let bufTimer = null;
    const bufShow = () => { if (!pb) return; pb.textContent = '缓冲中…'; pb.classList.remove('hidden'); clearTimeout(bufTimer); bufTimer = setTimeout(() => { pb.textContent = '源站较慢，仍在缓冲…可返回换个源或线路'; }, 8000); };
    const bufHide = () => { if (pb) pb.classList.add('hidden'); clearTimeout(bufTimer); };
    vid.addEventListener('waiting', bufShow);
    vid.addEventListener('playing', bufHide);
    vid.addEventListener('canplay', bufHide);
    vid.addEventListener('stalled', () => { bufShow(); if (hls) { try { hls.startLoad(); } catch (e) {} } });
  }
  const seekEl = $('#seek');
  seekEl.addEventListener('input', e => { seeking = true; if (vid.duration) { vid.currentTime = vid.duration * e.target.value / 1000; const tc = $('#tCur'); if (tc) tc.textContent = fmtTime(vid.currentTime); } pokeCtl(); });
  seekEl.addEventListener('change', () => { seeking = false; });
  $('#bPlay').onclick = () => togglePlay();
  vid.addEventListener('play', () => { const b = $('#bPlay'); if (b) b.textContent = '暂停'; });
  vid.addEventListener('pause', () => { const b = $('#bPlay'); if (b) b.textContent = '播放'; });
  $('#bPrev').onclick = () => { if (epIdx > 0) playEpisode(lineIdx, epIdx - 1); else toast('已是第一集'); };
  $('#bNext').onclick = () => { if (epIdx + 1 < line.eps.length) playEpisode(lineIdx, epIdx + 1); else toast('已是最后一集'); };
  { const un = $('#upNext'); if (un) un.onclick = () => { if (epIdx + 1 < line.eps.length) playEpisode(lineIdx, epIdx + 1); }; }
  $('#pBack').onclick = () => window.__appBack();
  let fsMode = false;
  document.addEventListener('fullscreenchange', () => { fsMode = !!document.fullscreenElement; if (window.AndroidBridge && AndroidBridge.setLandscape) AndroidBridge.setLandscape(fsMode); if (window.__pokeCtl) window.__pokeCtl(); });
  $('#bLearn').onclick = () => {
    const ab = window.__ab;
    showMenu([
      { label: '⏪ 回退 10 秒（精听）', fn: () => { vid.currentTime = Math.max(0, vid.currentTime - 10); } },
      { label: '⏩ 快进 10 秒', fn: () => { vid.currentTime = Math.min(vid.duration || 1e9, vid.currentTime + 10); } },
      { label: '🅰 设为循环起点' + (ab && ab.a != null ? '（当前 ' + fmtTime(ab.a) + '）' : ''), fn: () => { window.__ab = { a: vid.currentTime, b: null }; toast('已设循环起点 ' + fmtTime(vid.currentTime) + '，再设终点即开始循环'); } },
      { label: '🅱 设为循环终点并循环' + (ab && ab.b != null ? '（当前 ' + fmtTime(ab.b) + '）' : ''), fn: () => { if (!window.__ab || window.__ab.a == null) { toast('先设循环起点'); return; } window.__ab.b = vid.currentTime; if (window.__ab.b <= window.__ab.a) { toast('终点要晚于起点'); window.__ab.b = null; return; } vid.currentTime = window.__ab.a; toast('A-B 循环已开：' + fmtTime(window.__ab.a) + ' → ' + fmtTime(window.__ab.b)); } },
      { label: '✖ 取消循环', on: !!ab, fn: () => { window.__ab = null; toast('循环已取消'); } },
      { sep: '字幕（仅 TED 等带字幕轨的视频）' },
      { label: detailCtx.api === 'eng' ? '字幕模式在「字幕」按钮里切换' : '本片源站未提供字幕轨，无法切换字幕', fn: () => { if (detailCtx.api !== 'eng') toast('源站没给字幕轨，这个真变不出来——可用回退10秒+A-B循环精听'); } },
    ]);
  };
  vid.addEventListener('timeupdate', () => { const ab = window.__ab; if (ab && ab.a != null && ab.b != null && vid.currentTime >= ab.b) vid.currentTime = ab.a; });
  $('#bFull').onclick = () => { const box = $('#vidBox'); if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) { fsMode = true; if (window.AndroidBridge && AndroidBridge.setLandscape) AndroidBridge.setLandscape(true); box.requestFullscreen(); } else if (vid.webkitEnterFullscreen) { fsMode = true; if (window.AndroidBridge && AndroidBridge.setLandscape) AndroidBridge.setLandscape(true); vid.webkitEnterFullscreen(); } };
  const menu = $('#pMenu');
  const showMenu = items => {
    menu.innerHTML = '';
    for (const it of items) {
      if (it.sep) { const d = el('div', '', esc(it.sep)); d.style.cssText = 'color:var(--mut);font-size:12px;pointer-events:none'; menu.appendChild(d); continue; }
      const d = el('div', it.on ? 'on' : '', esc(it.label)); d.onclick = () => { menu.classList.add('hidden'); it.fn(); }; menu.appendChild(d);
    }
    menu.classList.toggle('hidden', !items.length);
    if (!items.length) toast('当前只有一个可选档');
  };
  window.__showMenu = showMenu;
  const speedItems = () => [0.5, 0.75, 1, 1.25, 1.5, 2, 3].map(r => ({ label: r + 'x', on: vid.playbackRate === r, fn: () => { vid.playbackRate = r; DB.playRate = r; save(); $('#bSpeed').textContent = '倍速 ' + r + 'x'; } }));
  const tierItems = () => {
    if (!(hls && hls.levels && hls.levels.length > 1)) return [{ label: '单档画质（源站只给一档）', fn: () => {} }];
    const lv = hls.levels.map((l, i) => ({ i, h: l.height || 0 })).sort((a, b) => a.h - b.h);
    const pick = target => lv.reduce((best, x) => (Math.abs(x.h - target) < Math.abs(best.h - target) ? x : best), lv[0]);
    const tiers = [
      { label: '流畅 · ' + pick(480).h + 'p', idx: pick(480).i },
      { label: '高清 · ' + pick(720).h + 'p', idx: pick(720).i },
      { label: '最高 · ' + lv[lv.length - 1].h + 'p', idx: lv[lv.length - 1].i },
    ];
    const seen = new Set(); const out = [];
    for (const t of tiers) { if (seen.has(t.idx)) continue; seen.add(t.idx); out.push({ label: t.label, on: hls.currentLevel === t.idx, fn: () => { window.__qManual = true; hls.currentLevel = t.idx; } }); }
    return out;
  };
  const skipItems = () => [0, 15, 30, 45, 60, 90, 120].map(s => ({ label: s ? '跳过片头 ' + s + ' 秒' : '不跳过片头', on: (DB.skipIntro | 0) === s, fn: () => { DB.skipIntro = s; save(); toast(s ? '已设：每集自动跳过片头 ' + s + ' 秒' : '已关闭跳过片头'); } }));
  const openSettings = () => {
    const oldS = $('#psSheet'); if (oldS) oldS.remove();
    const m = el('div'); m.id = 'psSheet';
    const chip = (label, on, fn) => `<span class="mchip" data-ps="${esc(fn)}" style="cursor:pointer;${on ? 'background:var(--acc);color:#fff' : ''}">${esc(label)}</span>`;
    const render = () => {
      const tiers = (hls && hls.levels && hls.levels.length > 1) ? tierItems() : [{ label: '单档画质（源站只给一档）', fn: () => {} }];
      m.innerHTML = `<div class="qback"></div><div class="qsheet">
        <div class="qhead"><div class="qt" style="font-size:16px">播放设置</div><button class="ghost" id="psX" style="flex:none;padding:6px 12px">关闭</button></div>
        <div style="margin:12px 0 4px;font-size:13px;color:var(--mut)">亮度 <span id="psBriV">${Math.round(DB.pBright * 100)}%</span>（默认 100% 不加滤镜，调了才启用）</div>
        <input type="range" id="psBri" min="30" max="150" step="5" value="${Math.round(DB.pBright * 100)}" style="width:100%">
        <div style="margin:10px 0 4px;font-size:13px;color:var(--mut)">音量 <span id="psVolV">${Math.round(DB.pVolume * 100)}%</span></div>
        <input type="range" id="psVol" min="0" max="100" step="5" value="${Math.round(DB.pVolume * 100)}" style="width:100%">
        <div style="margin:12px 0 4px;font-size:13px;color:var(--mut)">画面模式</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${[['contain', '适应'], ['cover', '铺满'], ['fill', '拉伸']].map(([v, t]) => chip(t, DB.pFit === v, 'fit:' + v)).join('')}</div>
        <div style="margin:12px 0 4px;font-size:13px;color:var(--mut)">倍速</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${[0.5, 0.75, 1, 1.25, 1.5, 2].map(r => chip(r + 'x', vid.playbackRate === r, 'rate:' + r)).join('')}</div>
        <div style="margin:12px 0 4px;font-size:13px;color:var(--mut)">清晰度</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${tiers.map((t, i) => chip(t.label, !!t.on, 'tier:' + i)).join('')}</div>
        <div style="margin:12px 0 4px;font-size:13px;color:var(--mut)">跳过片头</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${[0, 15, 30, 45, 60, 90, 120].map(s => chip(s ? s + ' 秒' : '不跳过', (DB.skipIntro | 0) === s, 'skip:' + s)).join('')}</div>
        <div style="margin:12px 0 4px;font-size:13px;color:var(--mut)">起播策略（下一集生效）</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${chip('高清优先', DB.abrMode === 'hd', 'abr:hd')}${chip('流畅优先', DB.abrMode === 'smooth', 'abr:smooth')}</div>
        <div style="margin:12px 0 4px;font-size:13px;color:var(--mut)">缓冲档位（下一集生效）</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${chip('省流', DB.bufMode === 'save', 'buf:save')}${chip('均衡', DB.bufMode === 'bal', 'buf:bal')}${chip('流畅', DB.bufMode === 'smooth', 'buf:smooth')}</div>
        <div style="margin:12px 0 4px;font-size:13px;color:var(--mut)">下一集预加载</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${chip('开', DB.preloadNext !== false, 'pre:1')}${chip('关', DB.preloadNext === false, 'pre:0')}</div>
        <div style="margin:12px 0 4px;font-size:13px;color:var(--mut)">卡顿优化（下一集生效，点按开关）</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${chip('缺陷流修复', DB.optHoleFix, 'opt:hole')}${chip('卡顿惩罚期', DB.optPenalty, 'opt:pen')}${chip('分片并行', DB.optParLoader, 'opt:par')}${chip('分片换源', DB.optFragSwap, 'opt:swap')}${chip('水位自适应', DB.optAdaptBuf, 'opt:adapt')}${chip('掉帧封顶', DB.optFpsCap, 'opt:fps')}</div>
        <div style="margin:14px 0 2px"><button class="ghost" id="psDl" style="width:100%">⬇ 下载本集（没网也能看）</button></div>
      </div>`;
      m.querySelector('.qback').onclick = () => m.remove();
      m.querySelector('#psX').onclick = () => m.remove();
      m.querySelector('#psBri').oninput = e => { DB.pBright = (+e.target.value) / 100; vid.style.filter = DB.pBright === 1 ? '' : 'brightness(' + DB.pBright + ')'; const v = m.querySelector('#psBriV'); if (v) v.textContent = e.target.value + '%'; saveSoon(); };
      m.querySelector('#psVol').oninput = e => { DB.pVolume = (+e.target.value) / 100; vid.volume = DB.pVolume; const v = m.querySelector('#psVolV'); if (v) v.textContent = e.target.value + '%'; saveSoon(); };
      m.querySelector('#psDl').onclick = () => { m.remove(); const l = detailCtx.lines[lineIdx]; if (l) startDownload(api, vod, l, l.eps[epIdx], window.__dlFolderSel || ''); };
      m.querySelectorAll('[data-ps]').forEach(c => c.onclick = () => {
        const [k, v] = c.dataset.ps.split(/:(.+)/);
        if (k === 'fit') { DB.pFit = v; vid.style.objectFit = v; }
        else if (k === 'rate') { const r = parseFloat(v); vid.playbackRate = r; DB.playRate = r; const bs = $('#bSpeed'); if (bs) bs.textContent = '倍速 ' + r + 'x'; }
        else if (k === 'tier') { const t = tiers[+v]; if (t && t.fn) t.fn(); }
        else if (k === 'skip') { const s = +v; DB.skipIntro = s; toast(s ? '已设：每集自动跳过片头 ' + s + ' 秒' : '已关闭跳过片头'); }
        else if (k === 'abr') DB.abrMode = v;
        else if (k === 'buf') DB.bufMode = v;
        else if (k === 'pre') DB.preloadNext = v === '1';
        else if (k === 'opt') { const m2 = { hole: 'optHoleFix', pen: 'optPenalty', par: 'optParLoader', swap: 'optFragSwap', adapt: 'optAdaptBuf', fps: 'optFpsCap' }; if (m2[v]) DB[m2[v]] = !DB[m2[v]]; }
        save(); render();
      });
    };
    render();
    document.body.appendChild(m);
  };
  $('#bSet').onclick = () => openSettings();
  $('#bSpeed').onclick = () => showMenu(speedItems());
  $('#bQuality').onclick = () => showMenu(tierItems());
  $('#bLine').onclick = () => showMenu(detailCtx.lines.map((l, i) => ({ label: l.from + `（${l.eps.length}集）`, on: i === lineIdx, fn: () => playEpisode(i, Math.min(epIdx, l.eps.length - 1), vid.currentTime) })));
  /* ---- 主流播放器交互：控制栏浮层自动隐藏 / 锁屏 / 中央闪现 ---- */
  let locked = false, ctlTimer = null, flashTimer = null;
  const showFlash = ic => { const f = $('#pFlash'); if (!f) return; f.textContent = ic; f.classList.add('show'); clearTimeout(flashTimer); flashTimer = setTimeout(() => f.classList.remove('show'), 450); };
  const pokeCtl = () => {
    if (locked) return;
    wrap.classList.remove('ctl-hidden');
    clearTimeout(ctlTimer);
    if (fsMode && !vid.paused) ctlTimer = setTimeout(() => wrap.classList.add('ctl-hidden'), 3500);
  };
  window.__pokeCtl = pokeCtl;
  const toggleCtl = () => { if (wrap.classList.contains('ctl-hidden')) pokeCtl(); else { wrap.classList.add('ctl-hidden'); clearTimeout(ctlTimer); } };
  const togglePlay = () => { if (vid.paused) { vid.play().catch(() => {}); showFlash('▶'); } else { vid.pause(); showFlash('❚❚'); updHist(); } pokeCtl(); };
  vid.addEventListener('pause', () => { clearTimeout(ctlTimer); if (!locked) wrap.classList.remove('ctl-hidden'); });
  vid.addEventListener('play', () => pokeCtl());
  $('#bLock').onclick = e => {
    e.stopPropagation();
    locked = !locked;
    wrap.classList.toggle('locked', locked);
    $('#bLock').textContent = locked ? '🔒' : '🔓';
    if (locked) { wrap.classList.add('ctl-hidden'); clearTimeout(ctlTimer); toast('已锁定屏幕，点锁解锁'); }
    else pokeCtl();
  };
  wrap.addEventListener('click', e => { if (e.target.closest('button') && !locked) pokeCtl(); });
  /* ---- 手势（主流习惯）：单击呼出/隐藏控制栏；双击左/右半屏快退/快进10秒、中部暂停/播放；
         长按 2 倍速（松开恢复）；横滑拖进度；左半屏竖滑亮度、右半屏竖滑音量 ---- */
  { const box = $('#vidBox'), hud = $('#pHud');
    let hudTimer = null;
    const showHud = (txt, sticky) => { if (!hud) return; hud.textContent = txt; hud.classList.remove('hidden'); clearTimeout(hudTimer); if (!sticky) hudTimer = setTimeout(() => hud.classList.add('hidden'), 900); };
    const hideHud = () => { if (hud) hud.classList.add('hidden'); };
    let gS = null, tapTimer = null, lastTap = 0, lpTimer = null;
    const bridgeVal = fn => { try { return (window.AndroidBridge && AndroidBridge[fn]) ? AndroidBridge[fn]() : null; } catch (e) { return null; } };
    box.addEventListener('touchstart', e => {
      if (e.target.closest('#bLock') || e.target.closest('#pCtl') || e.target.closest('#pTitle') || e.target.closest('#pMenu')) { gS = null; return; }
      const t = e.changedTouches[0];
      gS = { x: t.clientX, y: t.clientY, time: Date.now(), side: t.clientX < box.clientWidth / 2 ? 'L' : 'R', b0: bridgeVal('getBrightness'), v0: bridgeVal('getVolume'), mode: null, seekFrom: vid.currentTime || 0, seekTo: null, prevRate: vid.playbackRate };
      clearTimeout(lpTimer);
      lpTimer = setTimeout(() => {
        if (gS && !gS.mode && !locked && !vid.paused) { gS.mode = 'lp'; vid.playbackRate = 2; showHud('2 倍速快进中 · 松开恢复', true); }
      }, 450);
    }, { passive: true });
    box.addEventListener('touchmove', e => {
      if (!gS || gS.mode === 'lp') return;
      const t = e.changedTouches[0];
      const dx = t.clientX - gS.x, dy = gS.y - t.clientY;
      if (!gS.mode) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
        clearTimeout(lpTimer);
        gS.mode = Math.abs(dx) > Math.abs(dy) ? 'seek' : 'vol';
      }
      if (gS.mode === 'vol') {
        const ratio = dy / (box.clientHeight * 0.75);
        if (gS.side === 'L' && gS.b0 != null && window.AndroidBridge && AndroidBridge.setBrightness) {
          const v = Math.max(0.02, Math.min(1, gS.b0 + ratio));
          AndroidBridge.setBrightness(v); showHud('亮度 ' + Math.round(v * 100) + '%');
        } else if (gS.side === 'R' && gS.v0 != null && window.AndroidBridge && AndroidBridge.setVolume) {
          const v = Math.max(0, Math.min(1, gS.v0 + ratio));
          AndroidBridge.setVolume(v); showHud('音量 ' + Math.round(v * 100) + '%');
        }
      } else if (gS.mode === 'seek' && vid.duration) {
        const span = Math.min(vid.duration, 120);
        const target = Math.max(0, Math.min(vid.duration, gS.seekFrom + dx / box.clientWidth * span));
        gS.seekTo = target;
        showHud((target >= gS.seekFrom ? '快进 ' : '快退 ') + fmtTime(target) + ' / ' + fmtTime(vid.duration), true);
      }
    }, { passive: true });
    box.addEventListener('touchend', e => {
      clearTimeout(lpTimer);
      if (!gS) return;
      const g = gS; gS = null;
      if (g.mode === 'lp') { vid.playbackRate = g.prevRate; hideHud(); return; }
      if (g.mode === 'seek') { if (g.seekTo != null) vid.currentTime = g.seekTo; hideHud(); pokeCtl(); return; }
      if (g.mode === 'vol') return;
      if (Date.now() - g.time > 350) return;
      if (locked) return;
      const x = (e.changedTouches[0] || {}).clientX ?? g.x;
      const now = Date.now();
      if (now - lastTap < 300) {
        clearTimeout(tapTimer); lastTap = 0;
        const w = box.clientWidth;
        if (x < w / 3) { vid.currentTime = Math.max(0, vid.currentTime - 10); showHud('后退 10 秒'); showFlash('⏪'); }
        else if (x > w * 2 / 3) { vid.currentTime = Math.min(vid.duration || 1e9, vid.currentTime + 10); showHud('快进 10 秒'); showFlash('⏩'); }
        else togglePlay();
      } else {
        lastTap = now;
        tapTimer = setTimeout(() => { lastTap = 0; toggleCtl(); }, 300);
      }
    });
  }
}
function closePlayer() {
  window.__ab = null;
  window.__pokeCtl = null;
  if (window.__wdTimer) { clearInterval(window.__wdTimer); window.__wdTimer = null; }
  if (window.__stallTimer) { clearInterval(window.__stallTimer); window.__stallTimer = null; }
  if (window.__shakaCleanup) { window.__shakaCleanup(); window.__shakaCleanup = null; }
  window.__tryShakaBackup = null;
  clearInterval(saveTimer);
  if (hls) { try { hls.destroy(); } catch (e) {} hls = null; }
  const w = $('#playerWrap'); if (w) w.remove();
  if (window.AndroidBridge && AndroidBridge.keepScreen) AndroidBridge.keepScreen(false);
  playCtx = null;
}

/* ---------------- 返回键（小退） ---------------- */
window.__appBack = function () {
  const help = $('#helpOverlay');
  if (help) { help.remove(); DB.helpSeen = 1; save(); return; }
  const qi = $('#qInfo');
  if (qi) { qi.remove(); return; }
  const menu = $('#pMenu');
  if (playCtx) {
    if (menu && !menu.classList.contains('hidden')) { menu.classList.add('hidden'); return; }
    closePlayer(); return;
  }
  if ($('#overlay')) { closeOverlay(); return; }
  if (view !== 'home') { showView('home'); return; }
  if (window.AndroidBridge && AndroidBridge.exitApp) AndroidBridge.exitApp();
};

function showHelp(firstRun) {
  const old = $('#helpOverlay'); if (old) old.remove();
  const m = el('div'); m.id = 'helpOverlay';
  m.innerHTML = `
  <h2>欢迎使用影库</h2>
  <div class="hsub">一款多源聚合的影视播放器：电影、电视剧、动漫、综艺等长视频。片源来自公开接口，App 本身不存视频；你的收藏和观看记录只存在这台手机本地，不会上传。</div>
  <h3>功能一览</h3>
  <ul>
    <li><b>首页浏览</b>：按源看最新内容，分类跟着源走（电影 / 电视剧 / 动漫 / 综艺等）。</li>
    <li><b>聚合搜索</b>：顶部搜索框一次搜所有启用的源，结果按源分组。</li>
    <li><b>筛选排序</b>：最新 / 热门 / 高分，加上地区、年份、题材筛选。</li>
    <li><b>详情页</b>：评分、主演、导演、简介都有；选集集数多时自动分段，可正序 / 倒序。</li>
    <li><b>长按海报</b>：弹出信息窗，看完整标题、评分和简介，还能直接播放或收藏。</li>
    <li><b>收藏分类</b>：可以自建分类（比如电影、纪录片），在详情页点一下就能归类。</li>
    <li><b>继续观看</b>：自动记住看到哪一集、哪个位置，首页点一下就续上。</li>
    <li><b>离线缓存</b>：详情页点「⬇ 缓存」选集下载，下完在底部「离线」里看，没网也能播，适合坐车、没信号的时候。</li>
    <li><b>央视</b>：新闻联播、焦点访谈和纪录片栏目，来自央视网官方内容。</li>
    <li><b>英语</b>：TED 演讲（可切换英文字幕 / 中英双语，能按年份从新到旧浏览，也能搜标题和讲者）、VOA 口语课程、BBC 听力、英文动画。</li>
    <li><b>学习工具</b>：播放页的「学习」按钮有回退 / 快进 10 秒和 A-B 循环，适合学英语、看细节。</li>
  </ul>
  <h3>播放器怎么操作</h3>
  <ul>
    <li><b>单击</b>画面：呼出 / 收起控制栏。</li>
    <li><b>双击左半屏</b>：后退 10 秒；<b>双击右半屏</b>：快进 10 秒；<b>双击中间</b>：暂停 / 播放。</li>
    <li><b>长按</b>画面：2 倍速快进，松开恢复。</li>
    <li><b>左右滑动</b>：拖动进度；<b>左半屏上下滑</b>：亮度；<b>右半屏上下滑</b>：音量。</li>
    <li>点「全屏」进横屏看。控制栏里有倍速、清晰度、换线路；「设置」里可以设跳过片头。</li>
    <li>画质会按你的网速自动选接近最高的一档，网速稳了自动升到最高；也可以在「清晰度」里手选。</li>
  </ul>
  <h3>怎么添加源（在「源管理」页）</h3>
  <ul>
    <li><b>手动添加</b>：填一个名称和接口地址。接口是苹果 CMS 格式，一般以 /api.php/provide/vod 结尾。点添加后 App 会先验证接口通不通，通了才保存。</li>
    <li><b>导入 TVBox 配置</b>：把配置地址粘进去导入，只支持 type=1 的 JSON 接口站点。源管理页顶部留了一个公开的健康配置地址，可以拿来参考。</li>
    <li>每个源都能启用 / 停用 / 删除，停用后还留在列表里，随时能再启用。所有源一直都在首页和搜索里显示；点「一键测速」只测大概延迟，测得通的标出毫秒数，测不通的不标数字（不代表源坏了，多半是当时网络忙）；点「一键优化」会按你现在的网络重新测速，并把最快的源排到最前面。</li>
    <li>源是网友维护的公开接口，个别源偶尔会抽风，多备几个轮换用就好。</li>
  </ul>
  <h3>搜索小技巧</h3>
  <ul>
    <li>片名尽量搜中文名，多数源只认中文名，搜英文原名可能搜不到。</li>
    <li>想找英语版 / 原声版，用英语页顶部的「英语内容检索」。</li>
    <li>一个源没搜到不代表没有，换个源再搜一次。</li>
  </ul>
  <h3>常见问题</h3>
  <ul>
    <li><b>打开慢、一直缓冲</b>：多半是源站慢，返回换个源或换条线路再试。不少源站在境外，开着 VPN 响应会快很多。</li>
    <li><b>某个视频打不开</b>：源站的问题，换一部或换个源。</li>
    <li><b>收藏和历史</b>：只存在本机，卸载 App 或清除应用数据会一起清掉。</li>
  </ul>
  <button id="helpOk" style="width:100%;margin-top:20px;padding:13px">${firstRun ? '开始使用' : '关闭'}</button>
  <div class="hsub" style="text-align:center;margin-top:12px">这份帮助在「源管理」页随时能再打开</div>`;
  document.body.appendChild(m);
  m.scrollTop = 0;
  $('#helpOk').onclick = () => { DB.helpSeen = 1; save(); m.remove(); };
}
function showWelcome() {
  const old = $('#welcomeCard'); if (old) old.remove();
  const m = el('div'); m.id = 'welcomeCard';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.62);z-index:80;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box';
  m.innerHTML = `<div style="background:var(--card);border:1px solid var(--line);border-radius:16px;padding:24px 22px 18px;width:100%;max-width:340px;box-sizing:border-box;box-shadow:0 12px 40px rgba(0,0,0,.45)">
    <div style="font-size:17px;font-weight:700;text-align:center">欢迎使用影库</div>
    <div style="height:1px;background:var(--line);margin:12px 10px"></div>
    <div style="font-size:14px;line-height:2;color:var(--mut)">
      💡 建议开着 <b style="color:var(--txt)">VPN</b> 打开本 App，源站在境外，加载和播放更快<br>
      👆 <b style="color:var(--txt)">长按任意海报</b>，能看完整标题、评分和简介，还能直接播放<br>
      ▶️ 播放时<b style="color:var(--txt)">单击</b>呼出控制栏，<b style="color:var(--txt)">双击</b>左 / 右半屏快退 / 快进 10 秒，<b style="color:var(--txt)">长按</b>画面 2 倍速<br>
      🔍 顶部搜索一次搜全部源；卡顿时换个源或换条线路就好<br>
      ⬇ 没网时想看，先在详情页把视频<b style="color:var(--txt)">缓存</b>到「离线」里
    </div>
    <button id="welHelp" class="ghost" style="width:100%;margin-top:16px;padding:11px">查看完整帮助</button>
    <button id="welOk" style="width:100%;margin-top:9px;padding:12px">开始使用</button></div>`;
  document.body.appendChild(m);
  const done = () => { DB.welcomed = 1; DB.helpSeen = 1; save(); m.remove(); };
  $('#welOk').onclick = done;
  $('#welHelp').onclick = () => { done(); showHelp(false); };
}
function showVpnTip() {
  const m = el('div'); m.id = 'vpnTip';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.62);z-index:80;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box';
  m.innerHTML = `<div style="background:var(--card);border:1px solid var(--line);border-radius:16px;padding:26px 22px 20px;width:100%;max-width:330px;box-sizing:border-box;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.45)">
    <div style="font-size:30px;line-height:1">💡</div>
    <div style="font-size:17px;font-weight:700;margin:12px 0 4px">使用小提示</div>
    <div style="height:1px;background:var(--line);margin:10px 24px"></div>
    <div style="font-size:14.5px;line-height:1.9;color:var(--mut)">建议开着 <b style="color:var(--txt)">VPN</b> 打开本 App<br>不少源站在境外<br>开 VPN 后加载与搜索响应更快</div>
    <button id="vpnTipOk" style="width:100%;margin-top:18px;padding:12px">知道了</button></div>`;
  document.body.appendChild(m);
  $('#vpnTipOk').onclick = () => { DB.vpnTip = 1; save(); m.remove(); };
}

/* ---------------- 启动 ---------------- */
renderSrcChips();
renderFilters();
{ const ft = $('#filterToggle'); if (ft) { const sync = () => ft.textContent = DB.filterOpen ? '筛选 ▴' : '筛选 ▾'; sync(); ft.onclick = () => { DB.filterOpen = !DB.filterOpen; save(); renderFilters(); sync(); }; } }
setTimeout(() => { if (curSrc) refreshClasses(curSrc.api); }, 2500);   // 开机只加载首页内容，分类靠缓存+切源时拉
loadClasses().then(renderCatChips);
renderHome();
if (FRESH_INSTALL && !DB.welcomed) { DB.vpnTip = 1; save(); showWelcome(); }
else if (!DB.vpnTip) showVpnTip();
/* 开机自动测速：从没测过、或测速数据超过 24 小时 → 后台按当前网络全量测一遍延迟，
   最快的源排到最前（换了网络环境也能跟上）；测不通的源不标数字、照常展示 */
setTimeout(async () => {
  /* 快速预检：12 路并发先摸清大部分源的延迟（单个 5 秒封顶），立刻把首页切到实测最快的源，
     不让用户等全量测速跑完——第一次打开就要秒进最快的源 */
  if (!speedTesting) {
    const quick = [...liveSources()];
    let qi = 0;
    const qw = async () => {
      while (qi < quick.length) {
        const s = quick[qi++];
        if (DB.speed[s.api] != null) continue;
        const t0 = performance.now();
        try { await withTimeout(apiGet(s.api, { ac: 'list', pg: 1 }), 5000); DB.speed[s.api] = Math.round(performance.now() - t0); }
        catch (e) { /* 没测通的留给全量测速再试 */ }
      }
    };
    await Promise.all(Array.from({ length: Math.min(12, quick.length) }, qw));
    save(); renderSrcChips();
    if (!detailCtx && homeMode === 'browse' && view === 'home') {
      const best = [...liveSources()].sort(bySpeed)[0];
      if (best && DB.speed[best.api] != null && (!curSrc || curSrc.api !== best.api)) {
        curSrc = best; classes = []; curCat = ''; renderSrcChips(); loadClasses().then(renderCatChips); renderHome();
      }
    }
  }
  /* 全量测速延后 25 秒：先把首屏海报加载完，别和图片抢带宽 */
  setTimeout(() => { if (!speedTesting) {
    testAllSpeeds(() => {
      renderSrcChips();
      if (view === 'src') renderSrcMgr();
      /* 用户正在看搜索结果或详情时，只更新延迟数据和排序，不抢界面、不换源 */
      if (detailCtx || homeMode !== 'browse' || view !== 'home') return;
      const best = [...liveSources()].sort(bySpeed)[0];
      /* 只有真换了源才重渲首页；没换源只更新延迟排序，绝不中途重建网格
         （否则开机约半分钟时首页会闪一下、滚动位置丢失、海报全部重载） */
      if (best && (!curSrc || curSrc.api !== best.api)) { curSrc = best; classes = []; curCat = ''; renderSrcChips(); loadClasses().then(renderCatChips); renderHome(); }
    });
  } }, 25000);
}, 500);
