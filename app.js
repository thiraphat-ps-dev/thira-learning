/* Thira Learning: one school building, one room per site. The sites keep their own
   progress in localStorage; they share this origin, so the school only reads it. */
const $ = (s) => document.querySelector(s);
const read = (k) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const obj = (v) => (v && typeof v === 'object' ? v : {});
const count = (o, n) => Array.from({ length: n }, (_, i) => i).filter((i) => obj(o)[i] !== undefined && obj(o)[i] !== null);

/* ---------- what each site has saved ---------- */
function typing() {
  const s = read('pim-pid'), lang = s.lang === 'en' ? 'en' : 'th', ep = (l) => [...count(obj(s.done)[l], 9), ...count(obj(s.more)[l], 9).map((i) => i + 9)], th = ep('th'), en = ep('en'), s2 = count(obj(s.s2)[lang], 6), now = lang === 'en' ? en : th, next = Array.from({ length: 18 }, (_, i) => i).find((i) => !now.includes(i));
  const started = th.length + en.length + s2.length > 0 || !!obj(s.warm).th || !!obj(s.warm).en, two = [0, 1, 2, 3, 4, 5].find((i) => !s2.includes(i));
  return { done: now, all: 18, started, go: !started ? 'เริ่มจาก 2 ปุ่ม' : next !== undefined ? `เรียนต่อตอนที่ ${next + 1}` : two !== undefined ? `ต่อซีซัน 2 ตอนที่ ${two + 1}` : 'กลับไปเล่นอีก',
    note: !started ? 'พิมพ์ไทยและอังกฤษ ใครไม่เคยเลยก็เริ่มได้' : [`ไทย ${th.length}/18`, `อังกฤษ ${en.length}/18`, s2.length ? `ซีซัน 2 ${s2.length}/6` : ''].filter(Boolean).join('  ') };
}
function music() {
  const s = read('nok-ko-sai'), done = count(s.done, 8), extra = Object.keys(obj(s.done)).filter((k) => !/^\d+$/.test(k)).length, next = [0, 1, 2, 3, 4, 5, 6, 7].find((i) => !done.includes(i)), started = done.length + extra > 0;
  return { done, all: 8, started, go: !started ? 'เริ่มบทที่ 1' : next !== undefined ? `เรียนต่อบทที่ ${next + 1}` : 'กลับไปเล่นอีก', note: !started ? 'อ่านโน้ต จังหวะ คอร์ด จนแต่งเพลงเองได้' : `ผ่าน ${done.length}/8 บท${extra ? `  เครื่องดนตรี ${extra} ชิ้น` : ''}` };
}
function english() {
  const s = read('pai-nok'), done = count(s.done, 30), next = Array.from({ length: 30 }, (_, i) => i).find((i) => !done.includes(i)), started = done.length > 0;
  const stages = [[0, 7], [7, 12], [12, 18], [18, 24], [24, 30]].map(([a, b]) => done.filter((i) => i >= a && i < b).length === b - a);
  return { done, all: 30, stages, started, go: !started ? 'เริ่มจากตัว s' : next !== undefined ? `เรียนต่อบทที่ ${next + 1}` : 'กลับไปเล่นอีก', note: !started ? 'เริ่มจากศูนย์ จากตัวอักษร ไปจนพูดเป็นประโยค' : `ผ่าน ${done.length}/30 บท` };
}
/* the four newer sites share one frame, so they save the same way */
const plain = (key, all, unit, first, fresh, best) => () => {
  const s = read(key), done = count(s.done, all), next = Array.from({ length: all }, (_, i) => i).find((i) => !done.includes(i)), started = done.length > 0 || s.best > 0;
  return { done, all, started, go: !started ? first : next !== undefined ? `เรียนต่อ${unit}ที่ ${next + 1}` : 'กลับไปเล่นอีก', note: !started ? fresh : `ผ่าน ${done.length}/${all} ${unit}${s.best ? `  ${best(Number(s.best).toLocaleString('th-TH'))}` : ''}` };
};
const ROOMS = {
  typing: { url: '../pim-pid/', key: '1', subject: 'วิชาพิมพ์สัมผัส', name: 'พิมพ์ผิดชีวิตเปลี่ยน', need: 'ต้องมีคีย์บอร์ด', again: 'ไปพิมพ์ต่อ', state: typing },
  music: { url: '../nok-ko-sai/', key: '2', subject: 'วิชาดนตรี', name: 'นกเกาะสาย', need: 'เล่นบนมือถือได้ เปิดเสียงด้วย', again: 'ไปเล่นดนตรีต่อ', state: music },
  english: { url: '../pai-nok/', key: '3', subject: 'วิชาภาษาอังกฤษ', name: 'เจ๊จิกไปนอก', need: 'เล่นบนมือถือได้ เปิดเสียงด้วย', again: 'ไปเรียนอังกฤษต่อ', state: english },
  math: { url: '../ran-je-jik/', key: '4', subject: 'วิชาคิดเลขในใจ', name: 'ร้านเจ๊จิก', need: 'เล่นบนมือถือได้', again: 'ไปเปิดร้านต่อ', state: plain('ran-je-jik', 12, 'วัน', 'เปิดร้านวันแรก', 'บวก ลบ ทอนเงิน ลดราคา ในหัวล้วน ๆ', (n) => `สถิติ ${n}`) },
  scam: { url: '../han-call-center/', key: '5', subject: 'วิชารู้ทันมิจฉาชีพ', name: 'ห่านคอลเซ็นเตอร์', need: 'เล่นบนมือถือได้ ชวนที่บ้านเล่นด้วย', again: 'ไปรับสายต่อ', state: plain('han-call-center', 8, 'ตอน', 'รับสายแรก', 'จับพิรุธสายหลอกโอน ก่อนเจอของจริง', (n) => `สถิติ ${n}`) },
  money: { url: '../je-pen-ni/', key: '6', subject: 'วิชาการเงิน', name: 'เจ๊เป็นหนี้', need: 'เล่นบนมือถือได้', again: 'ไปปลดหนี้ต่อ', state: plain('je-pen-ni', 8, 'ตอน', 'เริ่มยืมพันเดียว', 'หนี้คือห่าน ยิ่งค้างยิ่งตัวโต', (n) => `อยู่รอด ${n} เดือน`) },
  code: { url: '../sang-kai-dern/', key: '7', subject: 'วิชาเขียนโปรแกรม', name: 'สั่งไก่เดิน', need: 'เล่นบนมือถือได้', again: 'ไปสั่งไก่ต่อ', state: plain('sang-kai-dern', 12, 'ด่าน', 'สั่งก้าวแรก', 'เริ่มจากศูนย์ สั่งผิดเจ๊ก็ตกบ่อ', (n) => `เขาวงกต ${n}/10`) },
};

if (location.protocol === 'file:') for (const k in ROOMS) ROOMS[k].url += 'index.html'; // opened straight from the folder

/* ---------- pictures ---------- */
const rect = (x, y, w, h, f, r = 0, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
const words = (t, x, y, s, f = INK, a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}" class="w">${t}</text>`;
const bubble = (x, y, w, t, s, tail = 1) => `${rect(x, y, w, s * 1.9, PAPER, 6)}<path d="M${x + w / 2 - 14 * tail} ${y + s * 1.8}V${y + s * 1.9 + 17}L${x + w / 2 + 14 * tail} ${y + s * 1.8}Z" fill="${PAPER}"/>${words(t, x + w / 2, y + s * 1.32, s)}`;
const CAPS = ['#ff8fae', '#ffb347', '#7fd98a', '#6cc8f7', '#fffdf4', '#bda4ff', '#7fd98a', '#ffb347', '#ff8fae'];
const typingArt = (st) => `${rect(28, 16, 222, 108, PAPER, 4)}${words('วันนี้พิมพ์ผิดแล้ว', 139, 56, 20)}<text x="139" y="102" font-size="40" text-anchor="middle" class="w" fill="${RED}"><tspan id="typos">0</tspan> ครั้ง</text>
  ${rect(200, 196, 166, 16, INK, 3)}${rect(216, 210, 14, 42, INK)}${rect(338, 210, 14, 42, INK)}<path d="M230 142l14 50h78v-8h-66l-14-42z" fill="${PAPER}"/>
  ${actor('ก', { x: 380, y: 262, h: 140, leg: 0.26, hat: 'comb', tail: INK, cls: 'star', mood: 'typing' })}
  <g>${CAPS.map((c, i) => { const on = st.done.includes(i); return `<g class="cap ${on ? 'on' : ''}">${rect(34 + i * 60, 266, 52, 48, on ? c : '#3a322a', 7)}${words(i + 1, 60 + i * 60, 299, 24, on ? INK : '#a89c88')}</g>`; }).join('')}</g>`;
const BIRDS = ['#f0525e', '#ff8a3d', '#ffd23f', '#43b873', '#2f9bea', '#7666ea', '#dd66c0', '#f0525e'];
const sag = (x) => 16 * Math.sin((Math.PI * x) / 600);
const musicArt = (st) => `<circle cx="490" cy="62" r="34" fill="#fff6c9"/><path d="M0 262h70v-30h70v30h60l46-40 46 40h90v-22h90v22h128v80H0z" fill="#24305e"/>${rect(96, 244, 14, 12, '#ffd23f')}${rect(120, 244, 14, 12, '#ffd23f')}${rect(410, 250, 14, 12, '#ffd23f')}
  ${[0, 1, 2, 3, 4].map((i) => `<path d="M0 ${98 + i * 28}Q300 ${98 + i * 28 + 32} 600 ${98 + i * 28}" fill="none" stroke="#1b2145" stroke-width="3"/>`).join('')}<text x="22" y="212" font-family="Noto Music" font-size="128" fill="#1b2145">𝄞</text>
  ${BIRDS.map((c, i) => { const x = 130 + i * 58, on = st.done.includes(i), y = 238 - i * 14 + sag(x), down = i > 5, f = on ? c : '#d8f0f7', k = on ? c : '#5a7f97'; return `<g transform="translate(${x} ${y})"><g class="note ${on ? 'on' : ''}" style="animation-delay:${i * 0.16}s"><path d="M${down ? -17 : 17} 0V${down ? 66 : -66}" stroke="${k}" stroke-width="6" stroke-linecap="round"/><ellipse rx="21" ry="15" transform="rotate(-20)" fill="${f}" stroke="${k}" stroke-width="4"/><path d="M-19 2l-15 4 14 6z" fill="#1b2145"/><circle cx="-8" cy="-3" r="6" fill="#fff"/><circle cx="-9.5" cy="-3" r="3" fill="#1b2145"/></g></g>`; }).join('')}
  <g transform="translate(546 262) scale(.8)"><path d="M-30 52q-6-52 14-62l-4-26 16 12h16l16-12-4 26q20 12 14 62z" fill="#1b2145"/><path class="cat" d="M36 48q34 0 26-38" stroke="#1b2145" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="-5" cy="-10" r="7" fill="#ffd23f"/><circle cx="14" cy="-10" r="7" fill="#ffd23f"/><circle cx="-7" cy="-11" r="3"/><circle cx="12" cy="-11" r="3"/></g>`;
const englishArt = (st) => `<g class="hung"><path d="M236 0v30" stroke="${INK}" stroke-width="3"/>${words('A', 236, 80, 66, PAPER)}</g>
  <g transform="translate(508 250)"><path d="M-26-86v-22h52v22" fill="none" stroke="${INK}" stroke-width="9"/>${rect(-70, -88, 140, 88, '#2f9bea', 10)}<path d="M-42-88V0M42-88V0" stroke="#1b5f9c" stroke-width="9"/>${rect(-20, -60, 42, 28, YOLK, 3, 'transform="rotate(-8)"')}</g>${['a', 'cat', 'red', 'I am', 'I run'].map((t, i) => { const on = st.stages[i]; return `${rect(36 + i * 107, 266, 99, 48, on ? CAPS[i] : '#3a322a', 7)}${words(t, 85.5 + i * 107, 299, 24, on ? INK : '#a89c88')}`; }).join('')}
  ${bubble(66, 24, 118, 'Hello!', 28)}${actor('d', { x: 78, y: 272, h: 142, fill: YOLK, leg: 0.24, legs: RED, beak: RED, mood: 'sell' })}
  ${bubble(286, 18, 128, 'หะ อะไรนะ', 22, -1)}${actor('ก', { x: 274, y: 274, h: 138, leg: 0.26, hat: 'comb', tail: INK, cls: 'star', mood: 'cheeky' })}`;
const pips = (st, on) => { const n = st.all, w = 540 / n; return Array.from({ length: n }, (_, i) => { const d = st.done.includes(i); return `${rect(33 + i * w, 266, w - 8, 48, d ? on : '#3a322a', 7)}${words(i + 1, 33 + i * w + (w - 8) / 2, 299, n > 9 ? 20 : 24, d ? INK : '#a89c88')}`; }).join(''); };
const jik = (o) => actor('ก', { leg: 0.26, hat: 'comb', tail: INK, cls: 'star', mood: 'cheeky', ...o }), egg = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0C-26 0-26-28-17-46-9-60 9-60 17-46 26-28 26 0 0 0Z" fill="${PAPER}"/>`;
const mathArt = (st) => `${rect(40, 20, 210, 96, INK, 4)}${words('ไข่ 3 ฟอง 21', 145, 60, 25, YOLK)}${words('จ่าย 100 ทอน ?', 145, 98, 25, PAPER)}${jik({ x: 300, y: 262, h: 150, mood: 'clerk' })}${rect(60, 196, 196, 56, '#7a3b16', 4)}${egg(100, 197, 0.6)}${egg(142, 197, 0.6)}${egg(184, 197, 0.6)}${rect(476, 214, 84, 38, '#8fd6b0', 3, 'transform="rotate(-6 518 232)"')}${words('20', 518, 243, 26)}${pips(st, '#8fd6b0')}`;
const scamArt = (st) => `${actor('ห', { x: 60, y: 262, h: 160, fill: PAPER, legs: RED, hat: 'bowler', brow: 'mad', leg: 0.2, mood: 'sell' })}${bubble(196, 20, 206, 'คุณมีพัสดุผิดกฎหมาย', 19)}${jik({ x: 424, y: 262, h: 140, mood: 'refuse' })}<g transform="translate(330 226)">${rect(-34, -62, 68, 88, INK, 10)}${rect(-26, -52, 52, 62, '#7fccf3', 3)}${words('1441', 0, -14, 20)}</g>${pips(st, YOLK)}`;
const moneyArt = (st) => `${actor('ห', { x: 90, y: 262, h: 166, fill: PAPER, legs: RED, hat: 'bowler', brow: 'mad', leg: 0.2, hold: 'bill', mood: 'scold' })}${jik({ x: 314, y: 262, h: 108, mood: 'hot' })}<g transform="translate(516 252)">${rect(-42, -96, 84, 96, PAPER, 10, 'opacity=".6"')}${rect(-48, -108, 96, 15, RED, 5)}${[[-18, -12], [2, -12], [-8, -27]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="8" fill="${YOLK}" stroke="#b98f00" stroke-width="3"/>`).join('')}</g>${pips(st, '#ffb27a')}`;
const codeArt = (st) => `${[[1, 1], [2, 1], [3, 1], [3, 0], [4, 0], [5, 0]].map(([x, y]) => `${rect(x * 88 + 26, y * 62 + 126, 82, 62, '#b9a27c', 8)}${rect(x * 88 + 26, y * 62 + 120, 82, 56, '#f3eedf', 8)}`).join('')}${egg(331, 226, 0.55)}<g transform="translate(507 150)"><ellipse rx="34" ry="13" fill="#7a3b16"/><path d="M-34 0q34 32 68 0l-6 12q-28 16-56 0z" fill="#4d230b"/></g><g transform="translate(290 0) scale(-1 1)">${jik({ x: 0, y: 224, h: 122, mood: 'bold' })}</g><g>${rect(26, 14, 122, 104, INK, 5)}${words('เดิน', 40, 46, 21, YOLK, 'start')}${words('จิก', 40, 74, 21, PAPER, 'start')}${words('เลี้ยวซ้าย', 40, 102, 21, PAPER, 'start')}</g>${pips(st, '#7fccf3')}`;
const headArt = () => `${rect(70, 48, 160, 104, '#24513f', 4)}${words('ก ข ค', 150, 94, 32, PAPER)}${words('a b c', 150, 134, 30, PAPER)}${actor('ห', { x: 106, y: 436, h: 142, fill: PAPER, legs: RED, hat: 'bowler', brow: 'mad', leg: 0.2, hold: 'finger', mood: 'scold' })}`;
const roofArt = () => `<path d="M300 176V26M60 176V60" stroke="${INK}" stroke-width="7"/><path d="M276 40h48M284 58h32M44 72h32" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M60 72Q180 116 300 58" stroke="${INK}" stroke-width="3" fill="none"/>
  ${[[112, 90, '#f0525e'], [164, 97, '#ffd23f'], [220, 88, '#2f9bea']].map(([x, y, c], i) => `<g transform="translate(${x} ${y - 13})"><g class="note on" style="animation-delay:${i * 0.2}s"><path d="M15 0V-50" stroke="${c}" stroke-width="5" stroke-linecap="round"/><ellipse rx="19" ry="13" transform="rotate(-20)" fill="${c}"/><path d="M-17 2l-13 4 12 5z" fill="${INK}"/><circle cx="-7" cy="-3" r="5.4" fill="#fff"/><circle cx="-8.5" cy="-3" r="2.7" fill="${INK}"/></g></g>`).join('')}
  ${actor('ก', { x: 356, y: 178, h: 112, leg: 0.24, hat: 'comb', tail: INK, cls: 'star', mood: 'pecker' })}`;
const scene = (art, box = '0 0 600 330', floor = 252) => `<svg viewBox="${box}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${floor ? rect(-600, floor, 1900, 200, INK) : ''}${art}</svg>`;

/* ---------- the headmaster reads the report ---------- */
const CALLS = [['english', 'ห้องอังกฤษถามหาอยู่ เจ๊จะไปเมืองนอกแต่ยังอ่าน A ไม่ออก'], ['scam', 'ห้องรับสายถามหาอยู่ โทรศัพท์ดังมาสามวันแล้ว ไม่มีใครกล้ารับ'], ['music', 'ห้องดนตรีถามหาอยู่ นกบนสายไฟว่างทั้งวัน'], ['money', 'ห้องการเงินถามหาอยู่ ห่านในห้องนั้นโตขึ้นทุกเดือน'], ['code', 'ห้องเขียนโปรแกรมถามหาอยู่ ไก่ยืนรอคำสั่งตั้งแต่เช้า'], ['math', 'ร้านเจ๊จิกถามหาอยู่ ลูกค้ารอเงินทอนจนหลับไปแล้ว'], ['typing', 'ห้องพิมพ์ถามหาอยู่ ไก่ที่ไม่มีนิ้วต้องการคนช่วยพิมพ์']];
function remark(all) {
  const n = all.reduce((s, x) => s + x.done.length, 0);
  if (!all.some((x) => x.started)) return ['ยังไม่มีชื่อในทะเบียน', 'เลือกห้องไหนก่อนก็ได้ ไม่มีสอบเข้า <span>ครูใหญ่เป็นห่าน</span> ดุแค่เสียง'];
  if (all.every((x) => x.done.length >= x.all)) return ['เรียนจบทุกวิชา', 'ครูใหญ่ไม่มีอะไรจะสอนแล้ว ตอนนี้กำลังขอให้คุณช่วยพิมพ์งานให้'];
  if (n >= 24) return ['นักเรียนดีเด่น', 'มาเรียนสม่ำเสมอ ครูใหญ่เริ่มจำชื่อได้ ซึ่งปกติจำแต่คนค้างค่าเทอม'];
  const miss = CALLS.find(([k]) => !ROOMS[k].state().started);
  if (miss) return ['ยังมีห้องที่ไม่เคยเข้า', miss[1]];
  return ['กำลังไปได้ดี', 'ขาดเรียนได้ กลับมาเมื่อไรก็นั่งที่เดิม ไม่มีใครย้ายกระเป๋า'];
}
const HOURS = () => { const h = new Date().getHours(); return h < 5 || h >= 19 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'dusk'; };
const room = (id, st, art, wall) => { const r = ROOMS[id]; return `<a class="room" href="${r.url}" data-room="${id}"><div class="pic stage" style="--d:.1;--p:.5;background:${wall}">${scene(art)}</div>
  <div class="plate"><h2>${r.name}</h2><p class="sub">${r.subject}</p><p>${st.note}</p><p class="need">${r.need}</p><span class="go">${st.go}<kbd>${r.key}</kbd></span></div></a>`; };
function draw() {
  const at = Object.fromEntries(Object.keys(ROOMS).map((k) => [k, ROOMS[k].state()])), last = read('thira-learning').last, id = at[last]?.started ? last : Object.keys(at).find((k) => at[k].started), [h, p] = remark(Object.values(at));
  const bar = (name, st) => `<div class="row"><span>${name}</span><i style="--w:${(st.done.length / st.all) * 100}%"></i><b>${st.done.length}/${st.all}</b></div>`;
  document.body.dataset.sky = new URLSearchParams(location.search).get('sky') || HOURS();
  const office = `<section class="room office"><div class="pic stage" style="--d:.1;--p:.5;background:#8fd6b0">${scene(headArt(), '0 0 300 480', 396)}</div><div class="book"><p class="sub">สมุดพก</p><h2>${h}</h2><p>${p}</p>${Object.keys(at).filter((k) => at[k].started).map((k) => bar(ROOMS[k].subject.replace(/^วิชา(ภาษา)?/, ''), at[k])).join('')}${id ? `<a class="btn" id="cont" href="${ROOMS[id].url}" data-room="${id}">${ROOMS[id].again}<kbd>Enter</kbd></a>` : ''}</div></section>`;
  const LOOK = { typing: [typingArt, '#f4c60b'], music: [musicArt, '#a9dcea'], english: [englishArt, '#ff9cc2'], math: [mathArt, '#ffb27a'], scam: [scamArt, '#d5b8ff'], money: [moneyArt, '#8fd6b0'], code: [codeArt, '#7fccf3'] };
  /* the report comes first for someone who has been here, last for someone who has not */
  const doors = Object.keys(LOOK).map((k) => room(k, at[k], LOOK[k][0](at[k]), LOOK[k][1])), order = id ? [office, ...doors] : [...doors, office], floors = [0, 2, 4, 6].map((i) => `<div class="floor">${order[i]}${order[i + 1]}</div>`);
  $('#school').innerHTML = `<header><div class="sign"><h1><span>Thira</span> <span>Learning</span></h1><p><span>เล่นไปเรียนไป</span> <span>ฟรีทุกห้อง</span> <span>ไม่ต้องสมัคร</span></p></div><div class="roof stage" style="--d:0;--p:0"><svg viewBox="0 0 520 180" aria-hidden="true">${roofArt()}</svg></div></header>
  <main><div class="eave"></div>${floors.join('')}</main>
  <footer><p>ความคืบหน้าเก็บไว้ในเบราว์เซอร์นี้เท่านั้น</p><nav><a href="../thira-hub/">ของเล่นอื่น ๆ ใน Thira Hub</a><a href="https://github.com/thiraphat-ps-dev/thira-learning">โค้ดของหน้านี้</a></nav></footer>`;
  document.querySelectorAll('[data-room]').forEach((a) => a.addEventListener('click', () => { try { localStorage.setItem('thira-learning', JSON.stringify({ last: a.dataset.room })); } catch {} }));
  wake($('#school'));
}
/* the hen keeps counting her own typos */
let typos = 0; setInterval(() => { const n = $('#typos'); if (n && !document.hidden) n.textContent = ++typos > 99 ? (typos = 1) : typos; }, 2600);
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const id = Object.keys(ROOMS).find((k) => e.code === 'Digit' + ROOMS[k].key || e.code === 'Numpad' + ROOMS[k].key);
  if (id) $(`.room[data-room=${id}]`).click(); else if (e.key === 'Enter' && (!document.activeElement || document.activeElement === document.body)) $('#cont')?.click();
});
/* coming back from a lesson, also through the back button */
addEventListener('pageshow', (e) => { if (e.persisted) draw(); }); addEventListener('storage', draw);
Promise.race([document.fonts.load('700 100px Mitr', 'กหd').catch(() => {}), new Promise((r) => setTimeout(r, 3000))]).then(draw);
