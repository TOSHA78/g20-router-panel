function showFatal(msg){ try { var a=document.getElementById("view"); a.innerHTML='<div class="err"><div class="big0">⚠️</div><p><b>Ошибка панели</b></p><p style="font-size:12px;word-break:break-word">'+String(msg).replace(/[<>&]/g,"")+'</p><p>Отправьте боту /panel</p></div>'; } catch(e){} }
window.onerror = function(m, src, line, col){ showFatal(m+" @"+line+":"+col); return true; };
function boot(){
const PANEL_VER = "v9 · 4.12";
//NAMES//
const tg = window.Telegram && Telegram.WebApp;
const QS = (function(){ try { return new URLSearchParams(location.search); } catch(e){ return { get:function(){return null;} }; } })();
if (tg) { try { tg.ready(); tg.expand(); } catch(e){} }
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* ---------- decode ---------- */
function b64bytes(h) {
  h = decodeURIComponent(h).replace(/-/g,"+").replace(/_/g,"/").replace(/\s/g,"");
  while (h.length % 4) h += "=";
  const bin = atob(h), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
function bytesToStr(bytes) {
  try { return new TextDecoder().decode(bytes); } catch (e) {
    let s = ""; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(s));
  }
}
function unz(h) {
  let bytes = b64bytes(h);
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) { if (!(window.pako && pako.ungzip)) return null; bytes = pako.ungzip(bytes); }
  return bytesToStr(bytes);
}
function normalize(o) {
  if (!o || typeof o !== "object" || !("ts" in o)) return null;
  if (o.v >= 4) {
    const L = {}; (o.L || []).forEach(x => L[x[0]] = x[1]);
    o.srv = (o.n || []).map((x, i) => ({ tag: "main-" + (i + 1) + "-out", i: i + 1, p: x[1], name: x[0] >= 0 ? T[x[0]] : (L[i] || "🌐 Сервер " + (i + 1)) }));
    o.autoTag = o.au ? "main-" + o.au + "-out" : "";
    o.selTag = o.sel === "A" ? "AUTO" : (o.sel ? "main-" + o.sel + "-out" : "");
    return o;
  }
  // older states (v3): names via legacy fields
  o.srv = (o.n || []).map((x, i) => typeof x[0] === "number" ? { tag: "main-" + (i + 1) + "-out", i: i + 1, p: x[1], name: x[2] || ("Сервер " + (i + 1)) } : { tag: x[0], i: i + 1, p: x[1], name: x[2] || x[0] });
  o.autoTag = o.auto; o.selTag = o.sel; o.d = []; o.dm = []; o.tr = {}; o.ag = [false, 0, 0]; o.legacy = true;
  return o;
}
function decode() {
  const cands = [];
  try { if (QS.get("s")) cands.push(QS.get("s")); } catch (e) {}
  try { const h = location.hash.slice(1);
    if (h) { const hp = new URLSearchParams(h); if (hp.get("s")) cands.push(hp.get("s")); else if (!/^tgWebApp/.test(h)) cands.push(h); } } catch (e) {}
  try { const sp = tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param; if (sp) cands.push(sp); } catch (e) {}
  for (const c of cands) { try { const o = normalize(JSON.parse(unz(c))); if (o) return o; } catch (e) {} }
  return null;
}
const S = decode();
let QR = null; try { if (QS.get("q")) QR = unz(QS.get("q")); } catch (e) {}
/* ---------- theme ---------- */
const theme = QS.get("theme") || (tg && tg.colorScheme) || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
document.documentElement.className = theme === "dark" ? "dark" : "";
try { const bg = theme === "dark" ? "#000000" : "#f2f2f7"; tg.setHeaderColor(bg); tg.setBackgroundColor(bg); tg.setBottomBarColor && tg.setBottomBarColor(bg); } catch (e) {}
/* ---------- helpers ---------- */
const hap = (t) => { try { tg.HapticFeedback.impactOccurred(t || "light"); } catch (e) {} };
const sel = () => { try { tg.HapticFeedback.selectionChanged(); } catch (e) {} };
const okHap = () => { try { tg.HapticFeedback.notificationOccurred("success"); } catch (e) {} };
const warnHap = () => { try { tg.HapticFeedback.notificationOccurred("warning"); } catch (e) {} };
function send(obj) {
  if (!tg || !tg.sendData || !tg.initData && QS.get("demo")) { try { console.log(JSON.stringify(obj)); } catch (e) {} return; }
  okHap(); tg.sendData(JSON.stringify(obj));   // closes the Mini App; the bot replies in chat with a fresh «Роутер» button
}
const P = {
 home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
 shield:'<path d="M12 3 4.500 6v5.500c0 4.600 3.100 8 7.500 9.500 4.400-1.500 7.500-4.900 7.500-9.500V6z"/>',
 shieldc:'<path d="M12 3 4.500 6v5.500c0 4.600 3.100 8 7.500 9.500 4.400-1.500 7.500-4.900 7.500-9.500V6z"/><path d="m8.700 12 2.300 2.300 4.300-4.600"/>',
 laptop:'<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2.500 19.500h19"/>',
 more:'<circle cx="6" cy="12" r="1.400" fill="currentColor"/><circle cx="12" cy="12" r="1.400" fill="currentColor"/><circle cx="18" cy="12" r="1.400" fill="currentColor"/>',
 wifi:'<path d="M2.500 9a14 14 0 0 1 19 0"/><path d="M5.500 12.500a9.500 9.500 0 0 1 13 0"/><path d="M8.700 16a5 5 0 0 1 6.600 0"/><circle cx="12" cy="19.200" r="1" fill="currentColor"/>',
 bolt:'<path d="M13 2.500 5 13.500h6l-1 8 8-11h-6z"/>',
 refresh:'<path d="M20 11a8 8 0 1 0-2.300 5.700"/><path d="M20 5v6h-6"/>',
 wave:'<path d="M2 12h3l2.500-6 4 12 3-9 2 3h5.500"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 trash:'<path d="M4 7h16M9 7V4.500h6V7M6.500 7l1 13h9l1-13"/>',
 lock:'<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',
 chart:'<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
 power:'<path d="M12 3v8"/><path d="M7 6.500a8 8 0 1 0 10 0"/>',
 qr:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h3v3M20 14v.01M14 20h3M20 17v3"/>',
 ban:'<circle cx="12" cy="12" r="9"/><path d="M5.600 5.600l12.800 12.800"/>',
 people:'<circle cx="9" cy="8.500" r="3.200"/><path d="M3 19.500c.6-3.300 3-5 6-5s5.400 1.700 6 5"/><path d="M16 5.500a3 3 0 0 1 0 6M18 14.800c1.800.6 2.800 2.200 3.200 4.700"/>',
 chev:'<path d="m9 5 7 7-7 7"/>', check:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',
 down:'<path d="M12 4v12M6.500 11 12 16.500 17.500 11M5 20h14"/>', up:'<path d="M12 20V8M6.500 13 12 7.500 17.500 13M5 4h14"/>',
 phone:'<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
 tv:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
 speaker:'<rect x="6" y="2.500" width="12" height="19" rx="3.500"/><circle cx="12" cy="14.500" r="3"/><circle cx="12" cy="7" r=".8" fill="currentColor"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.700.600 1 1.300 1 2.100h5c0-.800.300-1.500 1-2.100A6 6 0 0 0 12 3z"/>',
 cpu:'<rect x="6" y="6" width="12" height="12" rx="2.500"/><path d="M9.500 3v3M14.500 3v3M9.500 18v3M14.500 18v3M3 9.500h3M3 14.500h3M18 9.500h3M18 14.500h3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 server:'<rect x="3.500" y="4" width="17" height="6.500" rx="2"/><rect x="3.500" y="13.500" width="17" height="6.500" rx="2"/><path d="M7 7.250h.01M7 16.750h.01"/>',
 gauge:'<path d="M4.500 17a8.500 8.500 0 1 1 15 0"/><path d="m12 13 4-5"/>',
 pencil:'<path d="M4 20l1-4 11-11 3 3L8 19z"/>',
 rocket:'<path d="M12 3c3.500 2 5.500 5.500 5.500 9.500L12 19l-5.500-6.500C6.500 8.500 8.500 5 12 3z"/><circle cx="12" cy="10.500" r="1.800"/><path d="M6.500 14 4 16.500l2.500.5M17.500 14l2.500 2.500-2.500.5M10 20.500l2 1.500 2-1.500"/>',
 world:'<circle cx="12" cy="12" r="9"/><path d="M3.500 9h17M3.500 15h17M12 3c2.500 3 2.500 15 0 18M12 3c-2.500 3-2.500 15 0 18"/>'
};
const ic = (n, cls) => '<svg class="i ' + (cls || "") + '" viewBox="0 0 24 24">' + P[n] + '</svg>';
const tile = (n, c) => '<div class="ico bg-' + c + '">' + ic(n) + '</div>';
function nodeLabel(name) {
  const s = String(name || "");
  if (s.charCodeAt(0) === 0xD83C && s.charCodeAt(1) >= 0xDDE6 && s.charCodeAt(1) <= 0xDDFF && s.charCodeAt(2) === 0xD83C) {
    return [s.slice(0, 4), s.slice(4).trim() || s.slice(0, 4)];
  }
  const i = s.indexOf(" "); if (i > 0 && i <= 8) return [s.slice(0, i), s.slice(i + 1)];
  return ["🌐", s || "?"];
}
const pingCls = p => p <= 0 ? "bad" : p < 220 ? "ok" : p < 400 ? "mid" : "bad";
const fmtMB = n => n >= 1024 ? (n / 1024).toFixed(n >= 10240 ? 0 : 1).replace(".", ",") + " ГБ" : Math.round(n) + " МБ";
const sw = (on, a, extra) => '<div class="sw' + (on ? " on" : "") + '" data-a="' + a + '" ' + (extra || "") + ' role="switch" aria-checked="' + (on ? "true" : "false") + '"></div>';
function row(ico, color, title, sub, right, attrs, cls) {
  return '<div class="row' + (attrs ? " tap" : "") + (cls ? " " + cls : "") + (ico ? "" : " noic") + '" ' + (attrs || "") + '>' + (ico ? tile(ico, color) : "") +
    '<div class="t"><b>' + title + '</b>' + (sub ? "<i>" + sub + "</i>" : "") + '</div>' + (right ? '<div class="r">' + right + '</div>' : "") + '</div>';
}
const chev = () => ic("chev", "chev");
const ago = S ? Math.max(0, Math.round(Date.now() / 1000 - S.ts)) : 0;
const agoTxt = ago < 90 ? "только что" : ago < 3600 ? Math.round(ago / 60) + " мин назад" : Math.round(ago / 3600) + " ч назад";
const byTag = {}; if (S) S.srv.forEach(x => byTag[x.tag] = x);
const aliveN = S ? S.srv.filter(x => x.p > 0).length : 0;
/* ---------- state ---------- */
let boostMin = 60, mineSel = null;
let tab = QS.get("tab") || "home", chartMode = "d", srvSort = "ping", devFilter = "on";
function curServer() {
  if (!S.vpn) return null;
  if (S.selTag === "AUTO") return byTag[S.autoTag] || null;
  return byTag[S.selTag] || null;
}
const ipF = x => "192.168." + x;
function devName(d) { return d[0] || ("Устройство …" + String(d[2]).slice(-4)); }
function devIcon(d) {
  const n = (d[0] || "").toLowerCase();
  if (/tv|телев/.test(n)) return ["tv", "indigo"];
  if (/bulb|light|lamp|socket|plug|лампа|розетк/.test(n)) return ["bulb", "orange"];
  if (/station|speaker|mini|алис|колонк/.test(n)) return ["speaker", "purple"];
  if (/mac|book|pc|laptop|ноут/.test(n)) return ["laptop", "gray"];
  if (/iphone|phone|pixel|galaxy|ipad|никит|лия/.test(n)) return ["phone", "blue"];
  return ["cpu", "teal"];
}
function sigBars(s) {
  if (!s) return '<span style="font-size:12px;color:var(--tx2)">кабель</span>';
  const lv = s >= -55 ? 4 : s >= -65 ? 3 : s >= -75 ? 2 : 1;
  return '<div class="bars">' + [1, 2, 3, 4].map(i => '<s class="' + (i <= lv ? "on" : "") + '" style="height:' + (4 + i * 3) + 'px"></s>').join("") + '</div>';
}
function devNet(ip) { return /^1\./.test(ip) ? "основная сеть" : /^3\./.test(ip) ? "умный дом" : /^2\./.test(ip) ? "гостевая" : "сеть"; }
/* ---------- screens ---------- */
function chartSVG() {
  const T0 = S.tr || {}, daily = chartMode === "w";
  const arr = daily ? (T0.d || []) : (T0.h || []);
  if (!arr.length) return '<div class="empty">Статистика ещё собирается</div>';
  const W = 340, H = 132, pb = 18, n = arr.length, gap = daily ? 10 : 3, bw = (W - gap * (n - 1)) / n;
  const tot = arr.map(x => x[0] + x[1]), max = Math.max.apply(null, tot.concat([1]));
  let g = "";
  const DAYS = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  arr.forEach((x, i) => {
    const hx = (H - pb) , hr = Math.max(2, x[0] / max * hx), ht = x[1] / max * hx, xx = i * (bw + gap);
    const last = i === n - 1;
    g += '<rect class="bar" x="' + xx.toFixed(1) + '" y="' + (hx - hr - ht).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(1, ht).toFixed(1) + '" rx="' + Math.min(4, bw / 2).toFixed(1) + '" fill="var(--orange)" opacity="' + (last ? 1 : .85) + '"/>';
    g += '<rect class="bar" x="' + xx.toFixed(1) + '" y="' + (hx - hr).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hr.toFixed(1) + '" rx="' + Math.min(4, bw / 2).toFixed(1) + '" fill="var(--blue)" opacity="' + (last ? 1 : .85) + '"/>';
    let lab = "";
    if (daily) { const dl = T0.dl || [2026, 1, 1]; const dt = new Date(dl[0], dl[1] - 1, dl[2] - (n - 1 - i)); lab = DAYS[dt.getDay()]; }
    else if ((n - 1 - i) % 6 === 0) { lab = String(((T0.hl || 0) - (n - 1 - i) + 48) % 24); }
    if (lab) g += '<text x="' + (xx + bw / 2).toFixed(1) + '" y="' + (H - 3) + '" font-size="10.5" text-anchor="middle" fill="var(--tx2)">' + lab + '</text>';
  });
  return '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none">' + g + '</svg>';
}
function trafficCard() {
  const T0 = S.tr || {}, arr = chartMode === "w" ? (T0.d || []) : (T0.h || []);
  const rx = arr.reduce((a, x) => a + x[0], 0), tx = arr.reduce((a, x) => a + x[1], 0);
  return '<div class="glass chart"><div class="head"><div><b>' + fmtMB(rx + tx) + '</b><span>' + (chartMode === "w" ? "за 7 дней" : "за 24 часа") + ' · через провайдера</span></div>' +
    '<div class="seg" style="width:128px"><button data-a="cm" data-v="d" class="' + (chartMode === "d" ? "on" : "") + '">День</button><button data-a="cm" data-v="w" class="' + (chartMode === "w" ? "on" : "") + '">Неделя</button></div></div>' +
    chartSVG() + '<div class="legend"><span><i style="background:var(--blue)"></i>Загрузка ' + fmtMB(rx) + '</span><span><i style="background:var(--orange)"></i>Отдача ' + fmtMB(tx) + '</span></div></div>';
}
function topCard() {
  const top = (S.tr && S.tr.top) || [];
  if (!top.length) return "";
  const max = Math.max.apply(null, top.map(x => x[1]).concat([1]));
  const nm = {}; S.d.forEach(d => nm[d[1]] = d);
  let h = '<h3>Кто сейчас качает</h3><div class="glass grp">';
  top.forEach(x => { const d = nm[x[0]]; const w = Math.max(3, Math.round(x[1] / max * 100)); const di = d ? devIcon(d) : ["cpu", "teal"];
    h += '<div class="row">' + tile(di[0], di[1]) + '<div class="t"><b>' + esc(d ? devName(d) : ipF(x[0])) + '</b><div class="bar-h"><i style="width:' + w + '%"></i></div></div><div class="r">' + fmtMB(x[1]) + '</div></div>'; });
  return h + '</div><div class="foot">По активным соединениям прямо сейчас: это не суммарный расход за день.</div>';
}
function boostLeft() { const b = S.bo || [0, 0]; if (!b[1]) return 0; return Math.max(1, Math.ceil((b[1] * 1000 - Date.now()) / 60000)); }
function fmtMin(m) { return m >= 60 ? (Math.floor(m / 60) + " ч" + (m % 60 ? " " + (m % 60) + " мин" : "")) : m + " мин"; }
function boostCard() {
  const b = S.bo || [0, 0, 0, 0, 0], on = b[0], n = (S.d || []).filter(d => d[3] & 8).length || b[4];
  const sub = on ? ("включён · " + (b[1] ? "осталось " + fmtMin(boostLeft()) : "пока не выключишь") + " · остальным " + b[2] + "↓ / " + b[3] + "↑ Мбит/с")
    : "приоритет твоим устройствам, остальным урезается скорость";
  return '<h3>Буст</h3><div class="glass grp">' +
    '<div class="row"><div class="ico bg-' + (on ? "orange" : "gray") + '">' + ic("rocket") + '</div><div class="t"><b>Буст интернета</b><i>' + sub + '</i></div>' + sw(on, "bst") + '</div>' +
    row("laptop", "indigo", "Мои устройства", n + " с приоритетом", chev(), 'data-a="bmine"') + '</div>' +
    '<div class="foot">Пока буст включён, остальные устройства в основной сети получают ~15% от скорости, а ты — всё остальное. Выключается кнопкой или по таймеру.</div>';
}
function screenHome() {
  const cs = curServer(), on = S.vpn, on1 = S.d.filter(d => d[3] & 1).length + (S.co ? 0 : 0);
  const lab = cs ? nodeLabel(cs.name) : null;
  const stale = ago > 600;
  let h = '<div class="lt">Роутер</div><div class="sub"><span class="dot ' + (stale ? "mid" : "") + '"></span>g20 · обновлено ' + agoTxt + '</div>';
  h += '<div class="glass hero"><div class="top"><div class="shield bg-' + (on ? "blue" : "gray") + '">' + ic(on ? "shieldc" : "shield") + '</div>' +
    '<div style="flex:1;min-width:0"><div class="big">' + (on ? "VPN включён" : "VPN выключен") + '</div><div class="sm">' +
    (on ? (S.selTag === "AUTO" ? "Авто → " : "") + (lab ? lab[0] + " " + esc(lab[1]) : "") : "весь трафик напрямую") + '</div></div>' + sw(on, "vpn") + '</div>' +
    '<div class="pills"><div class="pill"><b>' + (on1 + (S.co ? 0 : 0)) + '</b><span>устройств онлайн</span></div><div class="pill"><b>' + esc(String(S.up).replace(" days", " дн").replace(" day", " дн")) + '</b><span>аптайм</span></div><div class="pill"><b>' + esc(S.ld) + '</b><span>нагрузка · ' + esc(memTxt(S.m)) + '</span></div></div></div>';
  h += boostCard();
  h += '<h3>Быстрые действия</h3><div class="btns">' +
    '<button class="btn" data-a="speed"><div class="ico bg-orange">' + ic("gauge") + '</div>Скорость</button>' +
    '<button class="btn" data-a="ping"><div class="ico bg-green">' + ic("wave") + '</div>Пинг</button>' +
    '<button class="btn" data-a="sub"><div class="ico bg-blue">' + ic("refresh") + '</div>Подписка</button></div>';
  h += '<h3>Трафик</h3>' + trafficCard();
  h += topCard();
  h += '<h3>Сеть</h3><div class="glass grp">' +
    row("globe", "teal", "Внешний IP", S.legacy ? "" : esc(S.e || "—") + (on ? " · через VPN: нет, это IP провайдера" : ""), "", "") +
    row("wifi", "blue", "Адрес WAN", esc(S.w || "—"), "", "") + '</div>';
  return h;
}
function screenVPN() {
  const cs = curServer(), on = S.vpn;
  const best = S.srv.filter(x => x.p > 0).sort((a, b) => a.p - b.p)[0];
  let h = '<div class="lt">VPN</div><div class="sub"><span class="dot ' + (on ? "" : "off") + '"></span>' + (on ? "работает · " + aliveN + " из " + S.srv.length + " серверов отвечают" : "выключен") + '</div>';
  h += '<div class="glass grp">' + row("shieldc", on ? "blue" : "gray", "VPN", on ? "весь трафик по правилам Podkop" : "всё идёт напрямую", sw(on, "vpn")) + '</div>';
  const autoOn = on && S.selTag === "AUTO", au = byTag[S.autoTag], al = au ? nodeLabel(au.name) : null;
  h += '<h3>Режим выбора</h3><div class="glass grp">' +
    row("bolt", "orange", "Автовыбор", al ? "сейчас: " + al[0] + " " + esc(al[1]) + (au.p > 0 ? " · " + au.p + " мс" : "") : "быстрейший сервер по пингу", autoOn ? ic("check", "ck") : "", 'data-a="sel" data-t="AUTO"', autoOn ? "sel" : "") + '</div>';
  h += '<div class="foot">Автовыбор сам переключается на лучший сервер и не прыгает из-за разницы меньше 100 мс.</div>';
  h += '<h3>Серверы · ' + S.srv.length + '</h3><div class="seg" style="margin:0 16px 10px"><button data-a="ss" data-v="ping" class="' + (srvSort === "ping" ? "on" : "") + '">По пингу</button><button data-a="ss" data-v="sub" class="' + (srvSort === "sub" ? "on" : "") + '">Как в подписке</button></div>';
  let list = S.srv.slice();
  if (srvSort === "ping") list.sort((a, b) => (a.p > 0 ? a.p : 99999) - (b.p > 0 ? b.p : 99999));
  h += '<div class="glass grp">';
  list.forEach(x => { const l = nodeLabel(x.name), cur = on && S.selTag === x.tag, isAuto = autoOn && S.autoTag === x.tag;
    h += '<div class="row tap' + (cur ? " sel" : "") + '" data-a="sel" data-t="' + x.tag + '"><div class="flag">' + l[0] + '</div><div class="t"><b>' + esc(l[1]) + '</b>' +
      (cur ? "<i>выбран вручную</i>" : isAuto ? "<i>сейчас выбран автовыбором</i>" : "") + '</div><div class="r">' +
      (cur ? ic("check", "ck") : isAuto ? ic("bolt", "ck") : "") + '<span class="cap ' + pingCls(x.p) + '">' + (x.p > 0 ? x.p + " мс" : "нет") + '</span></div></div>'; });
  h += '</div><div class="foot">Пинг: ' + (S.pt ? "проверка " + agoClock(S.pt) : "последний замер") + '. «Нет» — сервер не ответил за 5 с после нескольких попыток.</div>';
  h += '<h3>Управление</h3><div class="btns">' +
    '<button class="btn" data-a="sub"><div class="ico bg-blue">' + ic("refresh") + '</div>Обновить подписку</button>' +
    '<button class="btn" data-a="ping"><div class="ico bg-green">' + ic("wave") + '</div>Проверить пинг</button>' +
    '<button class="btn" data-a="vr"><div class="ico bg-orange">' + ic("power") + '</div>Перезапуск VPN</button></div>';
  h += '<h3>Свои сайты через VPN</h3><div class="glass grp">';
  (S.dm || []).forEach(d => { h += row("world", "indigo", esc(d), "", ic("trash", "chev") , 'data-a="dd" data-d="' + esc(d) + '"'); });
  h += row("plus", "blue", "Добавить сайт", "например, chatgpt.com", chev(), 'data-a="da"') + '</div>';
  h += '<div class="foot">Эти домены всегда открываются через VPN. Список применяется к Podkop за несколько секунд.</div>';
  return h;
}
function memTxt(m) { const x = /(\d+)\/(\d+)M/.exec(m || ""); return x ? x[1] + " из " + x[2] + " МБ" : (m || ""); }
function agoClock(ts) { const d = new Date(ts * 1000); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
function screenDevices() {
  const onl = S.d.filter(d => d[3] & 1), all = S.d, list = devFilter === "on" ? onl : all;
  let h = '<div class="lt">Устройства</div><div class="sub"><span class="dot"></span>' + (onl.length + (S.hg || 0) * 0) + ' онлайн сейчас</div>';
  h += '<div class="seg" style="margin:0 16px 12px"><button data-a="df" data-v="on" class="' + (devFilter === "on" ? "on" : "") + '">Онлайн · ' + onl.length + '</button><button data-a="df" data-v="all" class="' + (devFilter === "all" ? "on" : "") + '">Все · ' + all.length + '</button></div>';
  h += '<div class="glass grp">';
  if (!list.length) h += '<div class="empty">Нет устройств</div>';
  list.forEach((d, i) => { const di = devIcon(d), b = d[3] & 2, v = d[3] & 4, o = d[3] & 1;
    h += '<div class="row tap" data-a="dev" data-i="' + S.d.indexOf(d) + '" style="' + (o ? "" : "opacity:.55") + '">' + tile(di[0], b ? "red" : di[1]) + '<div class="t"><b>' + esc(devName(d)) + '</b><i>' + ipF(d[1]) + ' · ' + devNet(d[1]) + '</i></div><div class="r">' +
      (b ? '<span class="badge r">заблок.</span>' : "") + (v ? '<span class="badge b">VPN</span>' : "") + (o ? sigBars(d[4]) : "") + chev() + '</div></div>'; });
  h += '</div>';
  const hid = (S.co || 0) + (S.hg || 0);
  if (S.co) h += '<div class="foot">Ещё ' + S.co + ' офлайн-устройств не показано — ссылка в Telegram ограничена по длине.</div>';
  if (S.hg) h += '<div class="foot">Ещё ' + S.hg + ' неактивных устройств умного дома скрыто.</div>';
  h += '<div class="foot">Нажми на устройство, чтобы заблокировать интернет, направить его через VPN или переименовать. Правило «через VPN» привязано к IP-адресу устройства.</div>';
  return h;
}
function screenMore() {
  const ag = S.ag || [false, 0, 0], pct = ag[2] ? Math.round(ag[1] / ag[2] * 100) : 0, C = 2 * Math.PI * 24;
  let h = '<div class="lt">Ещё</div><div class="sub"><span class="dot"></span>защита, гости, скорость</div>';
  h += '<div class="glass hero"><div class="vsel"><svg class="ring" viewBox="0 0 54 54"><circle class="bgc" cx="27" cy="27" r="24"/><circle class="fg" cx="27" cy="27" r="24" transform="rotate(-90 27 27)" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"/><text x="27" y="27">' + pct + '%</text></svg>' +
    '<div style="flex:1;min-width:0"><div class="big" style="font-size:19px">Блокировка рекламы</div><div class="sm">AdGuard Home · ' + (ag[0] ? "включён" : "выключен") + '</div></div>' + sw(ag[0], "agh") + '</div>' +
    '<div class="stat2"><div class="pill"><b>' + (ag[1] || 0).toLocaleString("ru-RU") + '</b><span>заблокировано</span></div><div class="pill"><b>' + (ag[2] || 0).toLocaleString("ru-RU") + '</b><span>DNS-запросов</span></div></div></div>';
  h += '<h3>Гостевой Wi‑Fi</h3><div class="glass grp">' +
    row("people", "green", "Гостевая сеть", esc(S.gs || "g20-guest") + (S.g ? " · включена" : " · выключена"), sw(S.g, "guest")) +
    row("qr", "indigo", "QR для гостей", QR ? "нажми, чтобы показать" : "гости сканируют камерой и подключаются", chev(), QR ? 'data-a="qrshow"' : 'data-a="qrask"') + '</div>';
  h += '<div class="foot">Пароль нигде не показывается текстом — только внутри QR-кода.</div>';
  const sp = S.sp;
  h += '<h3>Скорость интернета</h3><div class="glass grp">';
  if (sp) {
    h += row("down", "blue", "Напрямую", "замер " + (sp[0] < 1 ? "только что" : sp[0] + " мин назад"), '<b style="color:var(--tx)">' + sp[1] + '</b>&nbsp;↓ · ' + sp[2] + '&nbsp;↑');
    h += row("shieldc", "purple", "Через VPN", "", sp[3] || sp[4] ? '<b style="color:var(--tx)">' + sp[3] + '</b>&nbsp;↓ · ' + sp[4] + '&nbsp;↑' : "не мерили");
  } else h += '<div class="empty">Замера ещё не было</div>';
  h += row("gauge", "orange", "Измерить скорость", "около 40 секунд, прямо и через VPN", chev(), 'data-a="speed"') + '</div><div class="foot">Мбит/с; замер с самого роутера, по Wi‑Fi на устройстве может быть меньше.</div>';
  h += '<h3>Роутер</h3><div class="glass grp">' +
    row("clock", "gray", "Работает", esc(String(S.up).replace(" days", " дн").replace(" day", " дн")), "") +
    row("cpu", "gray", "Память", esc(memTxt(S.m)) + " · нагрузка " + esc(S.ld), "") +
    row("refresh", "orange", "Обновить данные", "новая кнопка «Роутер» с актуальным состоянием", chev(), 'data-a="refresh"') +
    row("power", "red", "Перезагрузить роутер", "интернет пропадёт примерно на 2 минуты", chev(), 'data-a="rb"') + '</div>';
  h += '<div class="foot" style="text-align:center;margin-top:18px">Панель ' + PANEL_VER + '</div>';
  return h;
}
const TABS = [["home", "Главная", "home"], ["vpn", "VPN", "shieldc"], ["dev", "Устройства", "laptop"], ["more", "Ещё", "more"]];
function renderTabs() {
  document.getElementById("tb").innerHTML = '<div class="tabbar">' + TABS.map(t => '<button class="tab' + (tab === t[0] ? " on" : "") + '" data-a="tab" data-v="' + t[0] + '">' + ic(t[2]) + t[1] + '</button>').join("") + '</div>';
}
function render(keep) {
  const v = document.getElementById("view"), y = window.scrollY;
  if (!S) {
    v.innerHTML = '<div class="err"><div class="big0">🛜</div><p><b>Нет свежих данных о роутере</b></p><p>Закройте окно и нажмите кнопку «Роутер» под полем ввода (или отправьте боту /panel).</p></div>' +
      '<button class="btn wide" data-a="refresh">' + ic("refresh") + 'Обновить данные</button><div class="foot" style="text-align:center">' + PANEL_VER + '</div>';
    document.getElementById("tb").innerHTML = ""; return;
  }
  const f = { home: screenHome, vpn: screenVPN, dev: screenDevices, more: screenMore }[tab] || screenHome;
  v.style.animation = keep ? "none" : ""; v.innerHTML = f();
  renderTabs(); if (keep) window.scrollTo(0, y); else window.scrollTo(0, 0);
}
/* ---------- sheets / dialogs ---------- */
const ov = document.getElementById("ov"), sheetEl = document.getElementById("sheet");
function openSheet(html, alert) { sheetEl.innerHTML = html; ov.className = alert ? "alert" : ""; void ov.offsetWidth; ov.className = (alert ? "alert " : "") + "show"; }
function closeSheet() { ov.classList.remove("show"); }
ov.addEventListener("click", e => { if (e.target === ov) closeSheet(); });
let pending = null;
function confirmBox(title, text, okLabel, obj, danger) {
  warnHap(); pending = obj;
  openSheet('<div class="al-t">' + esc(title) + '</div><div class="al-s">' + esc(text) + '</div><div class="al-b"><button data-a="close">Отмена</button><button class="' + (danger ? "d" : "") + '" data-a="go">' + esc(okLabel) + '</button></div>', true);
}
function promptBox(title, text, ph, obj, val) {
  pending = obj;
  openSheet('<div class="grab"></div><div class="sh-t">' + esc(title) + '</div><div class="sh-s">' + esc(text) + '</div><input class="tf" id="tf" placeholder="' + esc(ph) + '" value="' + esc(val || "") + '" autocapitalize="off" autocorrect="off" spellcheck="false"><div class="sh-b"><button data-a="close">Отмена</button><button class="p" data-a="gop">Готово</button></div>');
  setTimeout(() => { try { document.getElementById("tf").focus(); } catch (e) {} }, 350);
}
function devSheet(i) {
  const d = S.d[i]; if (!d) return; const di = devIcon(d), b = d[3] & 2, v = d[3] & 4, on = d[3] & 1;
  openSheet('<div class="grab"></div><div class="sh-t">' + esc(devName(d)) + '</div><div class="sh-s">' + ipF(d[1]) + ' · ' + devNet(d[1]) + ' · ' + (on ? "онлайн" : "не в сети") + ' · …' + esc(d[2]) + '</div>' +
    '<div class="glass grp" style="box-shadow:none">' +
    row("ban", "red", "Доступ в интернет", b ? "заблокирован" : "разрешён", sw(!b, "blk", 'data-i="' + i + '"')) +
    row("shieldc", "blue", "Весь трафик через VPN", v ? "включено для этого устройства" : "по обычным правилам", sw(v, "dv", 'data-i="' + i + '"')) +
    row("pencil", "gray", "Переименовать", "", chev(), 'data-a="rn" data-i="' + i + '"') + '</div>' +
    '<div class="sh-b" style="margin-top:14px"><button data-a="close">Закрыть</button></div>');
}
function boostSheet() {
  const b = S.bo || [0, 0, 0, 0, 0], opts = [[30, "30 мин"], [60, "1 час"], [120, "2 часа"], [0, "Пока не выключу"]];
  openSheet('<div class="grab"></div><div class="sh-t">Включить буст</div><div class="sh-s">Остальным устройствам ограничу скорость до ' + b[2] + '↓ / ' + b[3] + '↑ Мбит/с, твоим — приоритет и всё остальное</div>' +
    '<div class="seg" style="margin:0 0 14px;flex-wrap:wrap">' + opts.map(o => '<button data-a="bd" data-v="' + o[0] + '" class="' + (boostMin === o[0] ? "on" : "") + '">' + o[1] + '</button>').join("") + '</div>' +
    '<div class="sh-b"><button data-a="close">Отмена</button><button class="p" data-a="bgo">Включить</button></div>');
}
function mineSheet() {
  if (!mineSel) { mineSel = {}; S.d.forEach(d => { mineSel[d[2]] = !!(d[3] & 8); }); }
  const list = S.d;
  openSheet('<div class="grab"></div><div class="sh-t">Мои устройства</div><div class="sh-s">Им буст даёт приоритет. Остальным скорость урезается</div><div class="glass grp" style="box-shadow:none;max-height:46vh;overflow:auto">' +
    list.map((d, i) => { const di = devIcon(d); return '<div class="row tap" data-a="bm" data-m="' + d[2] + '" style="' + (d[3] & 1 ? "" : "opacity:.6") + '">' + tile(di[0], di[1]) + '<div class="t"><b>' + esc(devName(d)) + '</b><i>' + ipF(d[1]) + (d[3] & 1 ? "" : " · не в сети") + '</i></div>' + sw(mineSel[d[2]], "bm", 'data-m="' + d[2] + '"') + '</div>'; }).join("") +
    '</div><div class="sh-b" style="margin-top:14px"><button data-a="close">Отмена</button><button class="p" data-a="bsave">Сохранить</button></div>');
}
function qrSVG(text) {
  const q = qrcode(0, "M"); q.addData(text); q.make();
  const n = q.getModuleCount(), m = 2; let p = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += "M" + (c + m) + " " + (r + m) + "h1v1h-1z";
  const s = n + m * 2;
  return '<svg viewBox="0 0 ' + s + " " + s + '" shape-rendering="crispEdges"><rect width="' + s + '" height="' + s + '" fill="#fff"/><path d="' + p + '" fill="#000"/></svg>';
}
function qrSheet() {
  let ssid = ""; try { const m = /S:((?:\\.|[^;])*);/.exec(QR); ssid = m ? m[1].replace(/\\(.)/g, "$1") : ""; } catch (e) {}
  openSheet('<div class="grab"></div><div class="sh-t">Гостевой Wi‑Fi</div><div class="sh-s">Наведите камеру телефона на код — подключение предложится само' + (ssid ? "<br>Сеть: <b>" + esc(ssid) + "</b>" : "") + '</div><div class="qr">' + qrSVG(QR) + '</div><div class="sh-b"><button class="p" data-a="close">Готово</button></div>');
}
/* ---------- actions ---------- */
document.addEventListener("click", function (e) {
  const el = e.target.closest ? e.target.closest("[data-a]") : null; if (!el) return;
  const a = el.dataset.a, v = el.dataset.v, t = el.dataset.t;
  switch (a) {
    case "tab": if (tab !== v) { tab = v; sel(); render(); } break;
    case "cm": chartMode = v; sel(); render(true); break;
    case "ss": srvSort = v; sel(); render(true); break;
    case "df": devFilter = v; sel(); render(true); break;
    case "close": closeSheet(); break;
    case "go": closeSheet(); if (pending) send(pending); break;
    case "gop": { const val = (document.getElementById("tf").value || "").trim(); if (pending && pending.a === "dom") { if (!val) return; pending.d = val; } else if (pending) pending.n = val; closeSheet(); send(pending); break; }
    case "vpn": hap("medium"); if (S.vpn) confirmBox("Выключить VPN?", "Весь трафик пойдёт напрямую, без обхода блокировок. Приложение закроется.", "Выключить", { a: "vpn", v: 0 }, true); else send({ a: "vpn", v: 1 }); break;
    case "sel": if (!S.vpn) { warnHap(); break; } if (t === S.selTag) break; hap(); send({ a: "sel", t: t }); break;
    case "ping": hap(); send({ a: "ping" }); break;
    case "sub": hap(); send({ a: "sub" }); break;
    case "speed": hap(); confirmBox("Измерить скорость?", "Тест идёт около 40 секунд и ненадолго занимает канал: сначала напрямую, затем через VPN. Результат придёт в чат.", "Измерить", { a: "speed" }); break;
    case "refresh": hap(); send({ a: "refresh" }); break;
    case "vr": confirmBox("Перезапустить VPN?", "Связь через VPN пропадёт примерно на 15 секунд.", "Перезапустить", { a: "vrestart" }, true); break;
    case "rb": confirmBox("Перезагрузить роутер?", "Интернет и Wi‑Fi пропадут примерно на 2 минуты.", "Перезагрузить", { a: "reboot" }, true); break;
    case "bst": hap("medium"); if (S.bo && S.bo[0]) send({ a: "bst", v: 0 }); else boostSheet(); break;
    case "bd": boostMin = +v; sel(); boostSheet(); break;
    case "bgo": closeSheet(); send({ a: "bst", v: 1, t: boostMin }); break;
    case "bmine": hap(); mineSel = null; mineSheet(); break;
    case "bm": { const m = el.dataset.m; mineSel[m] = !mineSel[m]; sel(); const row = el.classList.contains("row") ? el : el.closest(".row"); const s = row && row.querySelector(".sw"); if (s) s.classList.toggle("on", mineSel[m]); break; }
    case "bsave": { const add = [], del = []; S.d.forEach(d => { const was = !!(d[3] & 8), now = !!mineSel[d[2]]; if (now && !was) add.push(d[2]); if (!now && was) del.push(d[2]); });
      closeSheet(); if (!add.length && !del.length) break; send({ a: "bmine", add: add.join(","), del: del.join(",") }); break; }
    case "agh": hap(); send({ a: "agh", v: (S.ag && S.ag[0]) ? 0 : 1 }); break;
    case "guest": hap(); send({ a: "guest", v: S.g ? 0 : 1 }); break;
    case "qrask": hap(); send({ a: "qr" }); break;
    case "qrshow": hap(); qrSheet(); break;
    case "dev": hap(); devSheet(+el.dataset.i); break;
    case "blk": { const d = S.d[+el.dataset.i], blocked = d[3] & 2; hap("medium");
      if (blocked) send({ a: "blk", m: d[2], v: 0 }); else confirmBox("Заблокировать интернет?", devName(d) + " (" + ipF(d[1]) + ") останется в сети, но без интернета.", "Заблокировать", { a: "blk", m: d[2], v: 1 }, true); break; }
    case "dv": { const d = S.d[+el.dataset.i], vv = d[3] & 4; hap("medium");
      confirmBox(vv ? "Вернуть обычные правила?" : "Весь трафик через VPN?", devName(d) + " (" + ipF(d[1]) + "): " + (vv ? "снова по правилам Podkop." : "весь интернет устройства пойдёт через VPN. Применение займёт несколько секунд."), "Применить", { a: "dvpn", m: d[2], v: vv ? 0 : 1 }); break; }
    case "rn": { const d = S.d[+el.dataset.i]; promptBox("Имя устройства", "Как показывать в панели и уведомлениях", "Например, Телефон Лии", { a: "ren", m: d[2], n: "" }, d[0]); break; }
    case "da": hap(); promptBox("Сайт через VPN", "Домен, который всегда открывать через VPN", "chatgpt.com", { a: "dom", v: 1, d: "" }, ""); break;
    case "dd": hap("medium"); confirmBox("Убрать сайт из VPN?", el.dataset.d + " будет открываться напрямую.", "Убрать", { a: "dom", v: 0, d: el.dataset.d }, true); break;
  }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "tf") { const b = document.querySelector('[data-a="gop"]'); if (b) b.click(); } });
render();
if (QS.get("sheet") === "dev" && S) devSheet(+QS.get("i") || 0);
if (QS.get("sheet") === "qr" && QR) qrSheet();
if (QS.get("sheet") === "boost" && S) boostSheet();
if (QS.get("sheet") === "mine" && S) mineSheet();
if (QS.get("sheet") === "confirm" && S) confirmBox("Выключить VPN?", "Весь трафик пойдёт напрямую, без обхода блокировок. Приложение закроется.", "Выключить", { a: "vpn", v: 0 }, true);
}
try { boot(); } catch (e) { showFatal((e && e.message) + (e && e.stack ? " | " + String(e.stack).slice(0, 300) : "")); }
