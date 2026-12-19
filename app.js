{
/* ================= utils & i18n ================= */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let LANG = localStorage.getItem('ftc_lang') || 'zh';
const L = (zh, en) => LANG === 'zh' ? zh : en;
const nm = o => LANG === 'zh' ? (o.zh || o.n || o.en) : (o.en || o.n || o.zh);
const fh = h => h >= 100 ? Math.round(h).toLocaleString('en-US') : h >= 10 ? h.toFixed(0) : h.toFixed(1);
const fn = n => Math.round(n).toLocaleString('en-US');

const STR = {
  nav_home: ['总览', 'Overview'], nav_cov: ['品牌浏览', 'Browse'], nav_search: ['检索', 'Search'], nav_ep: ['样例片段', 'Sample episode'], nav_external: ['第三方样例', 'External samples'], sample_mocap: ['RoboMoCap · 室内工具作业','RoboMoCap · Workshop tool task'], sample_robocap: ['RoboCap-10k · 车顶饰条拆卸','RoboCap-10k · Roof trim removal'], nav_slice: ['切片与报价', 'Slice & quote'],
  org: ['演示账户', 'Demo account'], ask: ['问 Fixtrace', 'Ask Fixtrace'],
  s_h: ['用一句话找到你要的片段', 'Describe the episodes you need'], s_go: ['检索', 'Search'],
  e_real: ['真实数据 · 公开样例', 'Real data · public sample'], e_h: ['用螺丝刀拧入、拧出螺丝', 'Driving a screw in and out with a screwdriver'],
  e_p: ['这段不是汽修，用来展示一个完整数据包在 Console 里的样子：头部 6 路相机、双腕相机、第三人称视角、双手 21 点关键点、全身动捕骨架、头部和手腕 IMU、音频，全部在同一时间轴上。', 'Not a car repair. It shows what a full data package looks like in the Console: six head cameras, two wrist cameras, a third-person view, 21-point keypoints for both hands, a full-body mocap skeleton, head and wrist IMUs and audio, all on one timeline.'],
  e_schema: ['数据结构', 'Schema'], e_add: ['加入切片', 'Add to slice'], e_3d: ['3D 动作', '3D motion'], e_drag: ['拖动旋转 · 滚轮缩放', 'Drag to orbit · scroll to zoom'],
  lh: ['左手 21 点', 'Left hand, 21 pts'], rh: ['右手 21 点', 'Right hand, 21 pts'], bd: ['全身骨架', 'Body skeleton'], hc: ['头部前视相机', 'Head front camera'],
  e_meta: ['片段信息', 'Episode'], e_qa: ['同步与质量', 'Sync & quality'], e_meas: ['实测', 'Measured'], snd: ['声音', 'Sound'],
  sl_h: ['切片：把检索结果打包成一份报价', 'Slice: turn search results into a quote'],
  sl_p: ['切片是一组片段加上交付方式。提交后我们按你的用途和规模给出私有报价，确认后数据直接写入你自己的 S3。', 'A slice is a set of episodes plus a delivery spec. We reply with a private offer based on use and volume; once accepted, data lands in your own S3.'],
  sl_items: ['片段', 'Episodes'], demo: ['示意', 'Illustrative'], sl_pkg: ['交付包结构', 'Package layout'], sl_deliv: ['交付', 'Delivery'],
  sl_fmt: ['格式', 'Format'], sl_use: ['用途', 'Use'], u_eval: ['评估', 'Evaluation'], u_train: ['商用训练', 'Commercial training'], u_excl: ['独家采集', 'Exclusive collection'],
  sl_s3: ['S3 目标位置', 'S3 destination'], sl_reg: ['区域', 'Region'], sl_req: ['申请私有报价', 'Request private offer'],
  ag_h: ['Fixtrace 助手', 'Fixtrace assistant'], ag_demo: ['脚本演示', 'Scripted demo'], send: ['发送', 'Send'],
};
function applyI18n() {
  document.documentElement.lang = LANG === 'zh' ? 'zh-CN' : 'en';
  $$('[data-i]').forEach(el => { const s = STR[el.dataset.i]; if (s) el.textContent = L(...s); });
  $('#q').placeholder = L('例如：宝马 3 系 G20 更换前刹车片，要有扭矩数据', 'e.g. BMW 3 Series G20 front brake pads, with torque data');
  $('#ain').placeholder = L('问数据覆盖、检索、格式或价格', 'Ask about coverage, search, formats or pricing');
  $('#lang').textContent = LANG === 'zh' ? 'EN' : '中';
}
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60;background:#20252D;border:1px solid #3a424e;border-radius:9px;padding:10px 14px;font-size:14px;max-width:calc(100% - 32px)'; document.body.appendChild(t); }
  t.textContent = msg; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(() => t.style.display = 'none', 2600);
}

/* ================= illustrative catalog ================= */
const SYS = [
  {id:'brake', zh:'制动', en:'Brakes', c:'#FF6B5B', steps:[['举升','Lift'],['拆车轮','Wheel off'],['拆卡钳','Caliper off'],['更换','Replace'],['复装','Reinstall'],['扭矩紧固','Torque'],['试制动','Test']], comps:[
    {zh:'刹车片', en:'Pads', t:[['更换前刹车片','Replace front brake pads',38],['更换后刹车片','Replace rear brake pads',42]]},
    {zh:'刹车盘', en:'Rotors', t:[['更换前刹车盘','Replace front rotors',55]]},
    {zh:'卡钳', en:'Calipers', t:[['卡钳导销清洁润滑','Service caliper slide pins',25]]},
    {zh:'刹车油', en:'Brake fluid', t:[['更换刹车油并排气','Flush and bleed brake fluid',45]]}]},
  {id:'susp', zh:'悬挂与转向', en:'Suspension & steering', c:'#B9A7FF', steps:[['举升','Lift'],['拆车轮','Wheel off'],['拆连接件','Disconnect'],['拆总成','Remove'],['装新件','Install'],['扭矩紧固','Torque'],['复查','Check']], comps:[
    {zh:'减震器', en:'Struts', t:[['更换前减震器总成','Replace front strut assembly',75]]},
    {zh:'摆臂', en:'Control arms', t:[['更换前下摆臂','Replace front lower control arm',60]]},
    {zh:'稳定杆连杆', en:'Sway bar links', t:[['更换稳定杆连杆','Replace sway bar end link',30]]},
    {zh:'转向拉杆', en:'Tie rods', t:[['更换外拉杆球头','Replace outer tie rod end',40]]}]},
  {id:'engine', zh:'发动机', en:'Engine', c:'#FFB020', ice:1, steps:[['打开机舱','Open bay'],['拆护板','Covers off'],['拆旧件','Remove'],['检查','Inspect'],['装新件','Install'],['扭矩紧固','Torque'],['启动检查','Start check']], comps:[
    {zh:'机油', en:'Oil', t:[['更换机油和机滤','Change oil and filter',28]]},
    {zh:'点火', en:'Ignition', t:[['更换火花塞','Replace spark plugs',35],['更换点火线圈','Replace ignition coil',20]]},
    {zh:'皮带', en:'Belt', t:[['更换附件皮带','Replace serpentine belt',32]]},
    {zh:'进气', en:'Intake', t:[['更换空气滤芯','Replace engine air filter',10]]}]},
  {id:'cool', zh:'冷却', en:'Cooling', c:'#5CC8FF', steps:[['泄压','Depressurize'],['放冷却液','Drain'],['拆旧件','Remove'],['装新件','Install'],['加注','Refill'],['排气','Bleed'],['检漏','Leak check']], comps:[
    {zh:'水泵', en:'Water pump', t:[['更换水泵','Replace water pump',90]]},
    {zh:'节温器', en:'Thermostat', t:[['更换节温器','Replace thermostat',50]]},
    {zh:'冷却液', en:'Coolant', t:[['更换冷却液','Coolant drain and fill',40]]}]},
  {id:'drive', zh:'传动', en:'Drivetrain', c:'#7BE0C3', steps:[['举升','Lift'],['拆车轮','Wheel off'],['松轴头螺母','Axle nut'],['拆总成','Remove'],['装新件','Install'],['扭矩紧固','Torque'],['路试','Road test']], comps:[
    {zh:'半轴', en:'Half shafts', t:[['更换半轴','Replace CV axle',80]]},
    {zh:'变速箱', en:'Transmission', t:[['更换变速箱油','Change transmission fluid',45]]},
    {zh:'轮毂轴承', en:'Hub bearings', t:[['更换轮毂轴承','Replace wheel hub bearing',70]]}]},
  {id:'exh', zh:'排气', en:'Exhaust', c:'#C0C6CF', ice:1, steps:[['举升','Lift'],['定位','Locate'],['拆旧件','Remove'],['装新件','Install'],['紧固','Tighten'],['检漏','Leak check']], comps:[
    {zh:'氧传感器', en:'O2 sensors', t:[['更换氧传感器','Replace O2 sensor',25]]},
    {zh:'吊耳', en:'Hangers', t:[['更换排气吊耳','Replace exhaust hanger',15]]}]},
  {id:'elec', zh:'电气', en:'Electrical', c:'#E0C341', steps:[['断电','Disconnect'],['拆旧件','Remove'],['装新件','Install'],['接线','Wire up'],['紧固','Tighten'],['通电检查','Power check']], comps:[
    {zh:'蓄电池', en:'12V battery', t:[['更换 12V 蓄电池','Replace 12V battery',18]]},
    {zh:'发电机', en:'Alternator', t:[['更换发电机','Replace alternator',65],]},
    {zh:'起动机', en:'Starter', t:[['更换起动机','Replace starter motor',60]]}]},
  {id:'wheel', zh:'轮胎车轮', en:'Wheels & tires', c:'#00E08A', steps:[['松螺栓','Loosen'],['举升','Lift'],['拆车轮','Wheel off'],['换位/更换','Swap'],['装车轮','Wheel on'],['扭矩紧固','Torque']], comps:[
    {zh:'轮胎', en:'Tires', t:[['轮胎换位','Rotate tires',30],['拆装车轮','Remove and install wheel',12]]}]},
];
const SYSI = Object.fromEntries(SYS.map((s, i) => [s.id, i]));
const TASKS = []; SYS.forEach(s => s.comps.forEach(c => c.t.forEach(t => TASKS.push({sys:s.id, comp:c, zh:t[0], en:t[1], min:t[2]}))));
const ICE_ONLY = new Set(['更换火花塞','更换点火线圈','更换附件皮带','更换空气滤芯','更换机油和机滤','更换氧传感器','更换排气吊耳','更换发电机','更换起动机','更换变速箱油','更换节温器']);

const BRANDS = [
  {id:'bmw', n:'BMW', zh:'宝马', w:1.0, s:[['3','3 Series','3 系','sedan',['G20','F30'],'ice',['3系','3 系','3 series','3-series']],['5','5 Series','5 系','sedan',['G30','G60'],'ice',['5系','5 系','5 series']],['x3','X3','X3','suv',['G01','G45'],'ice',['x3']],['x5','X5','X5','suv',['G05'],'ice',['x5']],['i4','i4','i4','sedan',['G26'],'ev',['i4']]]},
  {id:'mb', n:'Mercedes-Benz', zh:'奔驰', w:.92, s:[['c','C-Class','C 级','sedan',['W206','W205'],'ice',['c级','c 级','c-class','c class']],['e','E-Class','E 级','sedan',['W214','W213'],'ice',['e级','e 级','e-class','e class']],['glc','GLC','GLC','suv',['X254','X253'],'ice',['glc']],['spr','Sprinter','Sprinter','van',['W907'],'ice',['sprinter','斯宾特']]]},
  {id:'toyota', n:'Toyota', zh:'丰田', w:1.3, s:[['camry','Camry','凯美瑞','sedan',['XV80','XV70'],'hev',['camry','凯美瑞']],['corolla','Corolla','卡罗拉','sedan',['E210'],'hev',['corolla','卡罗拉']],['rav4','RAV4','RAV4','suv',['XA50','XA60'],'hev',['rav4','荣放']],['hilux','Hilux','海拉克斯','pickup',['AN120'],'ice',['hilux','海拉克斯']]]},
  {id:'vw', n:'Volkswagen', zh:'大众', w:1.12, s:[['golf','Golf','高尔夫','hatch',['Mk8','Mk7'],'ice',['golf','高尔夫']],['passat','Passat','帕萨特','sedan',['B8','B9'],'ice',['passat','帕萨特']],['tiguan','Tiguan','途观','suv',['AD1'],'ice',['tiguan','途观']],['id4','ID.4','ID.4','suv',['E21'],'ev',['id.4','id4']]]},
  {id:'honda', n:'Honda', zh:'本田', w:.86, s:[['civic','Civic','思域','sedan',['FE','FC'],'ice',['civic','思域']],['accord','Accord','雅阁','sedan',['CY','CV'],'hev',['accord','雅阁']],['crv','CR-V','CR-V','suv',['RS','RW'],'hev',['cr-v','crv']]]},
  {id:'ford', n:'Ford', zh:'福特', w:.95, s:[['f150','F-150','F-150','pickup',['P702','P552'],'ice',['f-150','f150']],['ranger','Ranger','Ranger','pickup',['P703'],'ice',['ranger','游骑侠']],['focus','Focus','福克斯','hatch',['Mk4'],'ice',['focus','福克斯']],['mache','Mustang Mach-E','Mach-E','suv',['CX727'],'ev',['mach-e','mache']]]},
  {id:'audi', n:'Audi', zh:'奥迪', w:.72, s:[['a4','A4','A4','sedan',['B9','B10'],'ice',['a4']],['a6','A6','A6','sedan',['C8'],'ice',['a6']],['q5','Q5','Q5','suv',['FY','GU'],'ice',['q5']]]},
  {id:'byd', n:'BYD', zh:'比亚迪', w:.82, s:[['qin','Qin PLUS','秦 PLUS','sedan',['DM-i'],'hev',['qin','秦']],['han','Han','汉','sedan',['EV'],'ev',['byd han','汉']],['song','Song PLUS','宋 PLUS','suv',['DM-i'],'hev',['song','宋']],['seal','Seal','海豹','sedan',['EV'],'ev',['seal','海豹']]]},
  {id:'tesla', n:'Tesla', zh:'特斯拉', w:.62, s:[['m3','Model 3','Model 3','sedan',['Highland','2017–23'],'ev',['model 3','model3','m3']],['my','Model Y','Model Y','suv',['Juniper','2020–24'],'ev',['model y','modely']]]},
  {id:'nissan', n:'Nissan', zh:'日产', w:.56, s:[['sentra','Sentra','轩逸','sedan',['B18','B17'],'ice',['sentra','轩逸']],['xtrail','X-Trail','奇骏','suv',['T33'],'hev',['x-trail','xtrail','奇骏']]]},
  {id:'hyundai', n:'Hyundai', zh:'现代', w:.6, s:[['elantra','Elantra','伊兰特','sedan',['CN7'],'ice',['elantra','伊兰特']],['tucson','Tucson','途胜','suv',['NX4'],'hev',['tucson','途胜']]]},
  {id:'chevy', n:'Chevrolet', zh:'雪佛兰', w:.5, s:[['silverado','Silverado','索罗德','pickup',['T1'],'ice',['silverado','索罗德']],['malibu','Malibu','迈锐宝','sedan',['XL'],'ice',['malibu','迈锐宝']]]},
].map(b => ({...b, series: b.s.map(([id, n, zh, body, gens, pt, al]) => ({id, n, zh, body, gens, pt, al}))}));
const BI = Object.fromEntries(BRANDS.map(b => [b.id, b]));
const CARS = window.CARS || {};
const photo = (b, s, g) => CARS[`${b}/${s}/${g}`] || CARS[`${b}/${g}`];
const credTxt = p => `${p.artist} · ${p.license} · Wikimedia Commons`;
const imgTag = (p, alt) => `<img src="${esc(p.file)}" alt="${esc(alt)}" title="${esc('Photo: ' + credTxt(p))}" loading="lazy">`;
const brandAl = {bmw:['bmw','宝马'], mb:['mercedes','benz','奔驰','梅赛德斯'], toyota:['toyota','丰田'], vw:['volkswagen','vw','大众'], honda:['honda','本田'], ford:['ford','福特'], audi:['audi','奥迪'], byd:['byd','比亚迪'], tesla:['tesla','特斯拉'], nissan:['nissan','日产'], hyundai:['hyundai','现代'], chevy:['chevrolet','chevy','雪佛兰']};

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = []; // records: brand, series, gen, task -> hours, episodes
{
  const r = rng(20261215), sysW = {brake:1.5, susp:1.15, engine:1.2, cool:.7, drive:.75, exh:.45, elec:.8, wheel:1.0};
  BRANDS.forEach(b => {
    const ss = b.series.map(() => .45 + r()); const st = ss.reduce((a, c) => a + c, 0);
    b.series.forEach((s, si) => s.gens.forEach((g, gi) => {
      const gs = s.gens.length === 1 ? 1 : gi === 0 ? .62 : .38;
      TASKS.forEach((t, ti) => {
        if (s.pt === 'ev' && (ICE_ONLY.has(t.zh) || t.sys === 'exh' || t.sys === 'engine')) return;
        let h = 92 * b.w * ss[si] / st * gs * sysW[t.sys] * (.25 + r() * 1.3);
        if (r() < .13) h = 0;
        if (s.pt === 'hev' && t.sys === 'engine') h *= .7;
        R.push({b:b.id, s:s.id, g, ti, sys:t.sys, h, n: h ? Math.max(1, Math.round(h * 60 / (t.min * 1.6))) : 0});
      });
    }));
  });
}
const agg = f => { let h = 0, n = 0; for (const x of R) if (f(x)) { h += x.h; n += x.n; } return {h, n}; };
const groupBy = (f, key) => { const m = new Map(); for (const x of R) if (f(x)) { const k = key(x), v = m.get(k) || {h:0, n:0}; v.h += x.h; v.n += x.n; m.set(k, v); } return m; };
const seriesOf = (b, s) => BI[b].series.find(x => x.id === s);
const PT = [['all','全部','All'],['ice','燃油','ICE'],['hev','混动','Hybrid'],['ev','纯电','EV']];
let ptF = 'all';
const ptOk = x => ptF === 'all' || seriesOf(x.b, x.s).pt === ptF;

/* ================= drawings ================= */
let gid = 0;
const heatCol = v => { // 0..1 -> dim green to bright
  if (v <= 0) return '#1b2027';
  const a = [20, 58, 46], b = [0, 224, 138], c = [217, 255, 233], k = Math.min(1, v);
  const m = k < .7 ? a.map((x, i) => x + (b[i] - x) * k / .7) : b.map((x, i) => x + (c[i] - x) * (k - .7) / .3);
  return `rgb(${m.map(Math.round).join(',')})`;
};
function carSVG(heat, opt = {}) { // heat: {sys: 0..1}; top-down blueprint
  const id = 'g' + (++gid), H = s => heat[s] || 0;
  const z = (sys, shape) => `<g class="zone" data-sys="${sys}" fill="${heatCol(H(sys))}" opacity="${H(sys) ? .35 + .65 * H(sys) : .9}">${shape}${opt.titles ? `<title>${esc(nm(SYS[SYSI[sys]]))}</title>` : ''}</g>`;
  const glow = SYS.map(s => H(s.id) > .35 ? `<use href="#${id}-${s.id}" filter="url(#${id}f)" opacity="${H(s.id) * .9}"/>` : '').join('');
  const shapes = {
    cool: `<rect x="58" y="22" width="84" height="11" rx="4"/>`,
    engine: `<rect x="62" y="40" width="76" height="66" rx="9"/>`,
    elec: opt.ev ? `<rect x="54" y="150" width="92" height="150" rx="10"/>` : `<rect x="144" y="40" width="22" height="26" rx="3"/>`,
    brake: `<circle cx="40" cy="98" r="9"/><circle cx="160" cy="98" r="9"/><circle cx="40" cy="306" r="9"/><circle cx="160" cy="306" r="9"/>`,
    susp: `<rect x="50" y="84" width="9" height="28" rx="3"/><rect x="141" y="84" width="9" height="28" rx="3"/><rect x="50" y="292" width="9" height="28" rx="3"/><rect x="141" y="292" width="9" height="28" rx="3"/>`,
    wheel: `<rect x="8" y="70" width="22" height="56" rx="6"/><rect x="170" y="70" width="22" height="56" rx="6"/><rect x="8" y="278" width="22" height="56" rx="6"/><rect x="170" y="278" width="22" height="56" rx="6"/>`,
    drive: `<rect x="62" y="95" width="76" height="6" rx="3"/><rect x="95" y="110" width="10" height="${opt.ev ? 30 : 188}" rx="4"/><rect x="62" y="303" width="76" height="6" rx="3"/>`,
    exh: `<path d="M118 108 L120 150 L120 330 L126 352" fill="none" stroke-width="6" stroke-linecap="round" stroke="currentColor"/><rect x="108" y="350" width="34" height="18" rx="6"/>`,
  };
  const zs = Object.entries(shapes).filter(([k]) => !(opt.ev && (k === 'engine' || k === 'exh')));
  return `<svg class="${opt.cls || 'carsvg'}" viewBox="${opt.land ? '0 0 400 200' : '0 0 200 400'}" aria-hidden="${opt.titles ? 'false' : 'true'}"${opt.style ? ` style="${opt.style}"` : ''}><g${opt.land ? ' transform="translate(0,200) rotate(-90)"' : ''}>
  <defs><filter id="${id}f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
  ${zs.map(([k, v]) => `<g id="${id}-${k}" fill="${heatCol(H(k))}" color="${heatCol(H(k))}">${v}</g>`).join('')}</defs>
  ${glow}
  <path d="M100 8 C150 8 172 22 176 60 L182 150 L182 300 C182 360 170 392 100 392 C30 392 18 360 18 300 L18 150 L24 60 C28 22 50 8 100 8 Z" fill="#12161c" stroke="#3a4350" stroke-width="1.5"/>
  <path d="M44 130 Q100 112 156 130 L148 165 Q100 152 52 165 Z M52 312 Q100 324 148 312 L154 336 Q100 350 46 336 Z" fill="none" stroke="#2b333d" stroke-width="1.2"/>
  <rect x="50" y="168" width="100" height="136" rx="14" fill="none" stroke="#232a33" stroke-dasharray="3 4"/>
  ${zs.map(([k, v]) => z(k, k === 'exh' ? v.replace('stroke="currentColor"', `stroke="${heatCol(H(k))}"`) : v)).join('')}
  </g></svg>`;
}
const SIL = {
  sedan: 'M14 74 L20 60 Q44 53 76 50 L110 30 Q156 22 200 30 L240 50 Q276 54 288 62 L292 74 Z', suv: 'M12 74 L14 54 Q20 42 60 40 L84 18 L232 18 Q252 20 262 40 Q286 44 290 58 L292 74 Z',
  hatch: 'M30 74 L34 58 Q52 52 82 48 L114 26 Q170 20 222 26 Q246 32 252 50 L262 74 Z', pickup: 'M10 74 L12 52 Q16 42 52 42 L76 18 L150 18 L160 42 L292 42 L292 74 Z',
  van: 'M10 74 L12 38 Q16 16 62 14 L280 14 Q292 14 292 26 L292 74 Z',
};
const silSVG = (body, heat = .6) => { const wx = body === 'hatch' ? [78, 220] : [72, 232];
  return `<svg class="sil" viewBox="0 0 300 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><line x1="0" y1="91" x2="300" y2="91" stroke="#232a33"/><path d="${SIL[body]}" fill="rgba(0,224,138,${.04 + heat * .1})" stroke="${heatCol(.35 + heat * .6)}" stroke-width="1.4"/>${wx.map(x => `<circle cx="${x}" cy="76" r="15" fill="#0E1014" stroke="${heatCol(.35 + heat * .6)}" stroke-width="1.4"/><circle cx="${x}" cy="76" r="5" fill="none" stroke="#3a4350"/>`).join('')}</svg>`; };
const sysStack = m => { const t = SYS.reduce((a, s) => a + (m.get(s.id)?.h || 0), 0) || 1; return `<div class="stack">${SYS.map(s => { const v = (m.get(s.id)?.h || 0) / t; return v ? `<i style="width:${v * 100}%;background:${s.c}" title="${esc(nm(s))}"></i>` : ''; }).join('')}</div>`; };
const heatOf = f => { const m = groupBy(f, x => x.sys); const mx = Math.max(...[...m.values()].map(v => v.h), 1e-9); return Object.fromEntries(SYS.map(s => [s.id, (m.get(s.id)?.h || 0) / mx])); };

/* ================= BROWSE ================= */
const B = {b:null, s:null, g:null, sys:null};
function navTo(hash) { const go = () => { history.pushState(null, '', hash); route(); }; document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches ? document.startViewTransition(go) : go(); }
function crumbs() {
  const c = [[L('全部品牌', 'All brands'), '#/browse']];
  if (B.b) c.push([nm(BI[B.b]), `#/browse/${B.b}`]);
  if (B.s) { const s = seriesOf(B.b, B.s); c.push([nm(s), `#/browse/${B.b}/${B.s}`]); }
  if (B.g) c.push([B.g, `#/browse/${B.b}/${B.s}/${encodeURIComponent(B.g)}`]);
  return `<div class="crumbs">${c.map(([t, h]) => `<button data-go="${esc(h)}">${esc(t)}</button>`).join('<i>/</i>')}</div>`;
}
const ptSeg = () => `<div class="seg"><span>${L('动力', 'Powertrain')}</span>${PT.map(([v, z, e]) => `<button class="chip${ptF === v ? ' on' : ''}" data-pt="${v}">${L(z, e)}</button>`).join('')}</div>`;
const legend = () => `<div class="legend">${SYS.map(s => `<span style="--c:${s.c}">${esc(nm(s))}</span>`).join('')}</div>`;
function renderBrowse() {
  const el = $('#browse'); let html = '';
  if (!B.b) {
    const tot = agg(ptOk), models = new Set(R.filter(x => ptOk(x) && x.h).map(x => x.b + x.g)).size;
    const by = groupBy(ptOk, x => x.b);
    const list = BRANDS.map(b => ({b, v: by.get(b.id) || {h:0, n:0}})).filter(x => x.v.h).sort((a, c) => c.v.h - a.v.h);
    const share = v => v.h / (tot.h || 1), top1 = list[0] ? share(list[0].v) : 1;
    html = `<div class="bwh"><div class="bwk mono"><span>02 / ${L('品牌索引', 'BRAND INDEX')}</span><span>${L('按数据量排序', 'SORTED BY HOURS')}</span></div>
      <h1>${L('从品牌开始，<br>一路拆到每一颗螺栓。', 'Start from a brand.<br>Drill down to the bolt.')}</h1>
      <div class="bwfoot"><p>${L('品牌 → 车系 → 代际 → 系统 → 作业。每一层都能直接检索、下载清单或加入切片。', 'Brand → series → generation → system → task. Every level can be searched, exported or added to a slice.')}</p>
      <dl class="bwkpi mono"><div><dt>${L('小时', 'Hours')}</dt><dd>${fh(tot.h)}</dd></div><div><dt>${L('片段', 'Episodes')}</dt><dd>${fn(tot.n)}</dd></div><div><dt>${L('品牌', 'Brands')}</dt><dd>${list.length}</dd></div><div><dt>${L('代际', 'Generations')}</dt><dd>${models}</dd></div><div><dt>${L('作业', 'Tasks')}</dt><dd>${TASKS.length}</dd></div></dl></div></div>
      <div class="bwbar2">${ptSeg()}<span class="demo">${L('示意数据，非真实统计', 'Illustrative numbers, not real counts')}</span></div>
      <div class="bwg">${list.map(({b, v}, i) => {
        const f = x => x.b === b.id && ptOk(x), sm = [...groupBy(f, x => x.sys)].sort((p, q) => q[1].h - p[1].h);
        const ord = [...groupBy(f, x => x.s)].sort((a, c) => c[1].h - a[1].h), top = ord.slice(0, 3).map(([s]) => nm(seriesOf(b.id, s))).join(' · ');
        let bp; for (const [sid] of ord) { const se = seriesOf(b.id, sid); for (const g of se.gens) { bp = bp || photo(b.id, sid, g); } }
        const cls = i === 0 ? ' big' : i === 1 ? ' wide' : '', sysl = sm.slice(0, i === 0 ? 4 : 3).map(([id, x]) => `<span>${esc(nm(SYS[SYSI[id]]))} <b>${Math.round(x.h / v.h * 100)}%</b></span>`).join('');
        return `<button class="bwc${cls}" data-go="#/browse/${b.id}" style="--i:${i};view-transition-name:bt-${b.id}">
          <div class="bwp" style="background-image:url('${bp ? esc(bp.file) : ''}')" title="${bp ? esc('Photo: ' + credTxt(bp)) : ''}"></div>
          <div class="bwtop mono"><span>${String(i + 1).padStart(2, '0')}</span><span>${(share(v) * 100).toFixed(1)}%<i>→</i></span></div>
          <div class="bwb"><div class="bwn">${esc(b.n)}${LANG === 'zh' ? `<small>${esc(b.zh)}</small>` : ''}</div>
            <div class="bwm mono"><b>${fh(v.h)}</b> h <em>·</em> ${fn(v.n)} ${L('片段', 'episodes')}</div>
            <div class="bws">${esc(top)}</div><div class="bwsys mono">${sysl}</div>
            <i class="bwr"><u style="width:${(share(v) / top1 * 100).toFixed(1)}%"></u></i></div></button>`; }).join('')}</div>`;
  } else if (!B.g) {
    const b = BI[B.b], f = x => x.b === b.id && ptOk(x), v = agg(f), bs = groupBy(f, x => x.s), bg = groupBy(f, x => x.s + '|' + x.g);
    const mx = Math.max(...[...bs.values()].map(x => x.h), 1);
    const ser = b.series.filter(s => !B.s || s.id === B.s);
    html = `${crumbs()}<div class="bhero"><div class="ghost">${esc(b.n)}</div><h1 style="view-transition-name:bt-${b.id}">${esc(b.n)}</h1>
      <p>${LANG === 'zh' ? esc(b.zh) + ' · ' : ''}<span class="mono">${fh(v.h)}</span> ${L('小时', 'hours')} · <span class="mono">${fn(v.n)}</span> ${L('片段', 'episodes')} · ${b.series.length} ${L('个车系', 'series')} <span class="demo">${L('示意', 'Illustrative')}</span></p></div>
      <div class="bar2" style="margin:0 0 14px">${ptSeg()}</div>
      <div class="sgrid2">${ser.map(s => { const sv = bs.get(s.id) || {h:0, n:0};
        return `<div class="sc" role="group">${(() => { const pg = s.gens.find(g => photo(b.id, s.id, g)), sp = pg && photo(b.id, s.id, pg); return `<button class="phw" style="border:0;padding:0;width:100%;cursor:pointer;display:block" data-go="#/browse/${b.id}/${s.id}/${encodeURIComponent(pg || s.gens[0])}" aria-label="${esc(nm(s))}">${sp ? imgTag(sp, b.n + ' ' + s.n + ' ' + pg) : silSVG(s.body, sv.h / mx)}</button>`; })()}
          <div class="t"><b>${esc(nm(s))}</b><span class="mono">${fh(sv.h)} h</span></div>
          <div class="mute" style="font-size:13px">${esc(L({sedan:'轿车',suv:'SUV',hatch:'两厢',pickup:'皮卡',van:'厢式车'}[s.body], s.body === 'suv' ? 'SUV' : s.body[0].toUpperCase() + s.body.slice(1)))} · ${esc(L({ice:'燃油',hev:'混动',ev:'纯电'}[s.pt], {ice:'ICE',hev:'Hybrid',ev:'EV'}[s.pt]))} · ${fn(sv.n)} ${L('片段', 'episodes')}</div>
          ${sysStack(groupBy(x => f(x) && x.s === s.id, x => x.sys))}
          <div class="gens">${s.gens.map(g => `<button class="gen" data-go="#/browse/${b.id}/${s.id}/${encodeURIComponent(g)}">${esc(g)}<b>${fh((bg.get(s.id + '|' + g) || {h:0}).h)}</b></button>`).join('')}</div></div>`; }).join('')}</div>${legend()}`;
  } else {
    const b = BI[B.b], s = seriesOf(B.b, B.s), f = x => x.b === b.id && x.s === s.id && x.g === B.g, v = agg(f), ev = s.pt === 'ev';
    const sm = groupBy(f, x => x.sys), tm = groupBy(f, x => x.ti), mx = Math.max(...[...sm.values()].map(x => x.h), 1e-9);
    const heat = Object.fromEntries(SYS.map(x => [x.id, (sm.get(x.id)?.h || 0) / mx]));
    const avail = SYS.filter(x => !(ev && (x.id === 'engine' || x.id === 'exh')));
    const gaps = TASKS.map((t, i) => ({t, i})).filter(({t, i}) => !(ev && (ICE_ONLY.has(t.zh) || t.sys === 'engine' || t.sys === 'exh')) && !(tm.get(i)?.h));
    html = `${crumbs()}<div class="bhero" style="padding-bottom:8px"><div class="ghost">${esc(B.g)}</div><h1 style="font-size:clamp(34px,4.6vw,56px);view-transition-name:bt-${b.id}">${esc(b.n)} ${esc(nm(s))} <span class="mono" style="color:var(--acc);font-weight:500">${esc(B.g)}</span></h1>
      <p><span class="mono">${fh(v.h)}</span> ${L('小时', 'hours')} · <span class="mono">${fn(v.n)}</span> ${L('片段', 'episodes')} · ${L('点车身部位按系统筛选', 'Click a part of the car to filter by system')} <span class="demo">${L('示意', 'Illustrative')}</span></p></div>
      <div class="mgrid"><div>${(() => { const mp = photo(b.id, s.id, B.g); return mp ? `<div class="mphoto">${imgTag(mp, b.n + ' ' + s.n + ' ' + B.g)}<span class="credit">Photo: <a href="${esc(mp.source)}" target="_blank" rel="noopener">${esc(mp.artist)}</a> · ${esc(mp.license)}</span></div>` : ''; })()}
      <div class="panel bp"><div class="cap"><span>${L('俯视 · 车头朝左', 'Top view · front left')}</span><span>${L('亮 = 数据多 · 点部位筛选', 'Brighter = more data · click a part')}</span></div>${carSVG(heat, {ev, titles:1, cls:'bpsvg', land:1})}${legend()}</div></div>
      <div><div class="panel ptree">${avail.sort((a, c) => (sm.get(c.id)?.h || 0) - (sm.get(a.id)?.h || 0)).map(x => { const xv = sm.get(x.id) || {h:0, n:0};
        const ts = TASKS.map((t, i) => ({t, i})).filter(({t}) => t.sys === x.id && !(ev && ICE_ONLY.has(t.zh)));
        return `<div class="sys${B.sys === x.id ? ' sel open' : ''}" data-sys="${x.id}" style="--c:${x.c}"><button class="sh" data-tog="${x.id}"><i></i><b>${esc(nm(x))}</b><span class="v">${fh(xv.h)} h · ${fn(xv.n)}</span><span class="w"><u style="width:${xv.h / mx * 100}%"></u></span></button>
          <div class="tasks">${ts.map(({t, i}) => { const tv = tm.get(i) || {h:0, n:0};
            return `<div class="task"><span>${esc(nm(t))}<span class="comp">${esc(nm(t.comp))}</span></span><span class="n${tv.n ? '' : ' zero'}">${tv.n ? fn(tv.n) + ' ' + L('段', 'ep') + ' · ' + fh(tv.h) + ' h' : L('缺', 'gap')}</span>${tv.n ? `<button class="kbtn" data-find="${i}">${L('查看', 'View')}</button>` : `<button class="kbtn" data-req="${i}">${L('定制', 'Request')}</button>`}</div>`; }).join('')}</div></div>`; }).join('')}</div>
        ${gaps.length ? `<div class="gap"><b>${L('覆盖缺口', 'Coverage gaps')} · ${gaps.length}</b> — ${gaps.slice(0, 4).map(({t}) => esc(nm(t))).join(L('、', ', '))}${gaps.length > 4 ? L(' 等', ' and more') : ''}${L('。', '. ')}${L('可以提交定制采集，我们安排合作维修店补录。', 'Request a custom collection and partner shops will record it.')}<br><button class="kbtn" data-reqall="1">${L('提交定制采集需求', 'Request custom collection')}</button></div>` : ''}
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="kbtn" data-findm="1">${L('检索这个车型的全部片段', 'Search all episodes for this model')}</button><button class="kbtn" data-man="1">${L('下载清单 JSON', 'Download manifest JSON')}</button><button class="kbtn pri" data-addm="1">${L('加入切片', 'Add to slice')}</button></div></div></div>`;
  }
  el.innerHTML = html; el.classList.remove('vt-in'); void el.offsetWidth; el.classList.add('vt-in');
}
$('#browse').addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-pt],[data-tog],[data-find],[data-req],[data-reqall],[data-findm],[data-man],[data-addm],.zone');
  if (!t) return;
  if (t.dataset.go) return navTo(t.dataset.go);
  if (t.dataset.pt) { ptF = t.dataset.pt; return renderBrowse(); }
  const sysClick = t.dataset.tog || (t.classList.contains('zone') && t.dataset.sys);
  if (sysClick) { B.sys = B.sys === sysClick ? null : sysClick; renderBrowse(); const r = $(`.sys[data-sys="${sysClick}"]`); r && r.scrollIntoView({block:'nearest', behavior:'smooth'}); return; }
  const base = {b:B.b, s:B.s, g:B.g};
  if (t.dataset.find) { const tk = TASKS[+t.dataset.find]; return runSearch({...base, sys:tk.sys, task:+t.dataset.find}); }
  if (t.dataset.findm) return runSearch({...base, sys:B.sys});
  if (t.dataset.req || t.dataset.reqall) return toast(L('已记录定制采集需求（演示）', 'Custom collection request noted (demo)'));
  if (t.dataset.man) return downloadManifest({...base, sys:B.sys});
  if (t.dataset.addm) { const s = seriesOf(B.b, B.s); addToSlice({label:`${BI[B.b].n} ${s.n} ${B.g}${B.sys ? ' · ' + SYS[SYSI[B.sys]].en : ''}`, f:{...base, sys:B.sys}}); }
});

/* ================= SEARCH ================= */
let F = {};
const fKeys = ['b', 's', 'g', 'sys', 'task', 'pt', 'minMin', 'mods'];
const recOk = (x, f = F, skip) => (skip === 'b' || !f.b || x.b === f.b) && (!f.s || x.s === f.s) && (!f.g || x.g === f.g) && (skip === 'sys' || !f.sys || x.sys === f.sys) && (f.task == null || x.ti === f.task) && (skip === 'pt' || !f.pt || seriesOf(x.b, x.s).pt === f.pt) && (!f.minMin || TASKS[x.ti].min * 1.6 >= f.minMin);
const SYSKW = {brake:['刹车','制动','brake','刹车片','pad','rotor','卡钳','caliper'], susp:['减震','悬挂','摆臂','拉杆','稳定杆','suspension','strut','control arm','tie rod','sway'], engine:['发动机','机油','火花塞','点火','皮带','空滤','engine','oil','spark','ignition','belt'], cool:['冷却','水泵','节温器','防冻液','coolant','cooling','water pump','thermostat'], drive:['半轴','传动','变速箱','轴承','axle','drivetrain','transmission','bearing'], exh:['排气','氧传感器','exhaust','o2'], elec:['蓄电池','电瓶','发电机','起动机','battery','alternator','starter'], wheel:['轮胎','车轮','换位','tire','tyre','wheel','rotate']};
function parseQ(q) {
  const s = ' ' + q.toLowerCase() + ' ', f = {mods:[]};
  for (const [id, al] of Object.entries(brandAl)) if (al.some(a => s.includes(a))) { f.b = id; break; }
  for (const b of BRANDS) { if (f.b && f.b !== b.id) continue; for (const se of b.series) { if (se.al.some(a => s.includes(a))) { f.b = b.id; f.s = se.id; } for (const g of se.gens) if (new RegExp('[^a-z0-9]' + g.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^a-z0-9]').test(s) && (f.b === b.id || !f.b) && /\d/.test(g) && !/^\d/.test(g)) { f.b = b.id; f.s = se.id; f.g = g; } } }
  for (const [id, kw] of Object.entries(SYSKW)) if (kw.some(k => s.includes(k))) { f.sys = id; break; }
  if (f.sys) { const ti = TASKS.findIndex(t => t.sys === f.sys && (s.includes(t.zh.replace(/^更换\s?/, '').slice(0, 3)) || s.includes(t.en.toLowerCase().split(' ').slice(-2).join(' ')))); if (ti >= 0 && (s.includes('前') || s.includes('front') || TASKS[ti].zh.indexOf('前') < 0)) f.task = ti; }
  if (/纯电|电动车|\bev\b|electric/.test(s)) f.pt = 'ev'; else if (/混动|hybrid/.test(s)) f.pt = 'hev'; else if (/燃油|\bice\b|gasoline|petrol/.test(s)) f.pt = 'ice';
  const m = s.match(/(\d+)\s*(分钟|min)/); if (m) f.minMin = +m[1];
  [['扭矩', 'torque', L('扭矩', 'Torque')], ['手腕', 'wrist', L('腕部相机', 'Wrist cams')], ['异响', 'noise', L('接触式音频', 'Contact audio')], ['音频', 'audio', L('音频', 'Audio')], ['双目', 'stereo', L('头部双目', 'Head stereo')], ['手部', 'hand', L('手部关键点', 'Hand keypoints')]].forEach(([z, e, lab]) => { if (s.includes(z) || s.includes(e)) f.mods.push(lab); });
  return f;
}
function chipLabel(k, f) {
  switch (k) {
    case 'b': return [L('品牌', 'Brand'), nm(BI[f.b])];
    case 's': return [L('车系', 'Series'), nm(seriesOf(f.b, f.s))];
    case 'g': return [L('代际', 'Gen'), f.g];
    case 'sys': return [L('系统', 'System'), nm(SYS[SYSI[f.sys]])];
    case 'task': return [L('作业', 'Task'), nm(TASKS[f.task])];
    case 'pt': return [L('动力', 'Powertrain'), L(...{ice:['燃油','ICE'], hev:['混动','Hybrid'], ev:['纯电','EV']}[f.pt])];
    case 'minMin': return [L('时长', 'Length'), '≥ ' + f.minMin + ' min'];
  }
}
function runSearch(f, q) {
  F = {mods:[], ...f}; $('#q').value = q != null ? q : describeF(F);
  if (location.hash.split('?')[0] !== '#/search') location.hash = '#/search'; else renderSearch();
}
function episodesFor(f, max = 40) {
  const recs = R.filter(x => x.n && recOk(x, f)).sort((a, c) => c.h - a.h), out = [];
  const r = rng(recs.length * 7 + (f.task || 0));
  for (const x of recs) { const k = Math.min(x.n, Math.max(2, Math.ceil(max / recs.length))); for (let j = 0; j < k && out.length < max; j++) {
    const t = TASKS[x.ti], len = t.min * (1.1 + r() * 1.1), sys = SYS[SYSI[x.sys]], st = sys.steps.map(() => .4 + r());
    out.push({id:`FT-${x.b.toUpperCase()}-${x.g.replace(/[^A-Za-z0-9]/g, '').toUpperCase()}-${x.sys.toUpperCase()}-${String(1000 + Math.floor(r() * 8999))}`, x, t, len, st, q: (.86 + r() * .13)}); EPS.set(out[out.length - 1].id, out[out.length - 1]); } if (out.length >= max) break; }
  return out;
}
const EPS = new Map();
const fmtMin = m => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`;
function renderSearch() {
  const chips = fKeys.filter(k => k !== 'mods' && F[k] != null && F[k] !== '').map(k => { const [a, b] = chipLabel(k, F); return `<span class="pchip"><em>${esc(a)}</em>${esc(b)}<button data-rm="${k}" aria-label="remove">×</button></span>`; });
  (F.mods || []).forEach(m => chips.push(`<span class="pchip"><em>${L('包含', 'Has')}</em>${esc(m)} ✓</span>`));
  $('#parsed').innerHTML = chips.length ? `<span class="mute">${L('理解为', 'Understood as')}</span>${chips.join('')}<button class="chip" data-clear="1">${L('清空', 'Clear')}</button>` : `<span class="mute">${L('输入自然语言，系统会把它转成下面这些可编辑的条件。', 'Type in plain language; it becomes editable filters here.')}</span>`;
  const ex = LANG === 'zh' ? ['宝马 3 系 G20 更换前刹车片，要有扭矩', '特斯拉 Model Y 的悬挂数据', '丰田混动车 发动机 30 分钟以上', '所有纯电车的制动片段'] : ['BMW 3 Series G20 front brake pads with torque', 'Tesla Model Y suspension', 'Toyota hybrid engine work over 30 min', 'All EV brake episodes'];
  $('#examples').innerHTML = ex.map(e => `<button class="chip" data-ex="${esc(e)}">${esc(e)}</button>`).join('');
  // facets
  const fac = (title, skip, key, items) => { const m = groupBy(x => recOk(x, F, skip), key); return `<div class="facet"><h3>${title}</h3>${items.filter(([id]) => m.get(id)?.n || F[skip] === id).map(([id, lab]) => `<label><input type="checkbox" data-fk="${skip}" value="${esc(id)}"${F[skip] === id ? ' checked' : ''}>${esc(lab)}<span>${fn(m.get(id)?.n || 0)}</span></label>`).join('')}</div>`; };
  $('#facets').innerHTML = fac(L('系统', 'System'), 'sys', x => x.sys, SYS.map(s => [s.id, nm(s)])) + fac(L('品牌', 'Brand'), 'b', x => x.b, BRANDS.map(b => [b.id, nm(b)])) + fac(L('动力', 'Powertrain'), 'pt', x => seriesOf(x.b, x.s).pt, [['ice', L('燃油', 'ICE')], ['hev', L('混动', 'Hybrid')], ['ev', L('纯电', 'EV')]]) + `<div class="facet"><h3>${L('每个片段都包含', 'Every episode includes')}</h3><div class="mute" style="font-size:13px;line-height:1.7">${L('头部双目 · 双腕相机 · 手部 21 点 · IMU · 指尖压力 · 扭矩 · 音频 · 步骤标注', 'Head stereo · wrist cams · 21-pt hands · IMU · fingertip force · torque · audio · step labels')}</div></div>`;
  const v = agg(x => recOk(x, F)), eps = episodesFor(F);
  const noF = !fKeys.some(k => k !== 'mods' && F[k] != null);
  $('#rhead').innerHTML = `<b>${fn(v.n)}</b><span class="mute">${L('个片段', 'episodes')}</span><b>${fh(v.h)}</b><span class="mute">${L('小时', 'hours')}</span><span class="demo">${L('示意', 'Illustrative')}</span><span style="margin-left:auto;display:flex;gap:8px"><button class="kbtn" data-man="1">${L('下载清单', 'Manifest')}</button><button class="kbtn pri" data-addq="1">${L('全部加入切片', 'Add all to slice')}</button></span>`;
  const real = noF || F.mods?.length ? `<div class="panel ep feat"><div class="thumb" id="sthumb"><img src="data/v/front_l.jpg" alt=""><span class="d">0:15</span></div><div><div class="t1"><span class="real">${L('真实数据', 'Real data')}</span><b>${L('用螺丝刀拧入、拧出螺丝', 'Screw in and out with a screwdriver')}</b></div><div class="meta">${L('公开数据 RoboMoCap · CC BY 4.0 · 9 路视频 · 双手 21 点 · 全身动捕 · IMU · 音频', 'Public data RoboMoCap · CC BY 4.0 · 9 videos · 21-pt hands · body mocap · IMU · audio')}</div><div class="mods"><span>head ×6</span><span>wrist ×2</span><span>third-person</span><span>hands 2×21</span><span>body 23j</span><span>imu ×4</span><span>audio</span></div></div><div class="acts"><button class="kbtn pri" data-go="#/episode">${L('打开', 'Open')}</button></div></div>` : '';
  $('#res').innerHTML = real + eps.map((e, i) => { const sys = SYS[SYSI[e.x.sys]], b = BI[e.x.b], s = seriesOf(e.x.b, e.x.s), tot = e.st.reduce((a, c) => a + c, 0);
    return `<div class="panel ep"><div class="thumb" style="display:grid;place-items:center;background:#0f1318;cursor:pointer" data-sim="${esc(e.id)}">${photo(e.x.b, e.x.s, e.x.g) ? imgTag(photo(e.x.b, e.x.s, e.x.g), b.n + ' ' + s.n) : carSVG({[e.x.sys]: 1}, {ev: s.pt === 'ev', land: 1, style: 'width:86%;height:auto'})}<span class="tag" style="background:${sys.c}">${esc(nm(sys))}</span><span class="d">${fmtMin(e.len)}</span></div>
      <div><div class="t1"><button class="ttl" data-sim="${esc(e.id)}">${esc(nm(e.t))}</button><span class="demo">${L('示意', 'Illustrative')}</span><span class="mute mono" style="font-size:12px">${esc(e.id)}</span></div>
      <div class="meta">${esc(b.n)} ${esc(nm(s))} <span class="mono">${esc(e.x.g)}</span> · ${esc(nm(sys))} · QA <span class="mono">${e.q.toFixed(2)}</span></div>
      <div class="steps">${e.st.map((w, j) => `<i style="width:${w / tot * 100}%;background:${sys.c};opacity:${.35 + .65 * (j % 2 ? .6 : 1)}" title="${esc(L(...sys.steps[j]))}"></i>`).join('')}</div>
      <div class="mods">${sys.steps.map(x => `<span>${esc(L(...x))}</span>`).join('')}</div></div>
      <div class="acts"><button class="kbtn" data-dl="${esc(e.id)}">${L('下载', 'Download')}</button><button class="kbtn" data-add="${i}">${L('加入切片', 'Add')}</button></div></div>`; }).join('') + (v.n > eps.length ? `<div class="mute" style="text-align:center;padding:10px;font-size:13px">${L(`显示前 ${eps.length} 个，共 ${fn(v.n)} 个`, `Showing ${eps.length} of ${fn(v.n)}`)}</div>` : '') + (!v.n ? `<div class="gap"><b>${L('没有匹配的片段', 'No matching episodes')}</b> — ${L('这正是可以定制采集的地方。', 'This is exactly what custom collection is for.')}<br><button class="kbtn" data-reqall="1">${L('提交定制采集需求', 'Request custom collection')}</button></div>` : '');
  $('#res')._eps = eps;
  const th = $('#sthumb'); if (th) { th.onmouseenter = () => { if (!th.querySelector('video')) { const vd = document.createElement('video'); vd.src = 'data/v/front_l.mp4'; vd.muted = true; vd.loop = true; vd.playsInline = true; vd.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'; th.appendChild(vd); } th.querySelector('video').play(); }; th.onmouseleave = () => th.querySelector('video')?.pause(); }
}
$('#v-search').addEventListener('click', e => {
  const t = e.target.closest('[data-rm],[data-clear],[data-ex],[data-man],[data-addq],[data-add],[data-dl],[data-go],[data-reqall],[data-sim]'); if (!t) return;
  if (t.dataset.sim) return navTo('#/sim/' + t.dataset.sim);
  if (t.dataset.rm) { const k = t.dataset.rm; delete F[k]; if (k === 'b') { delete F.s; delete F.g; } if (k === 's') delete F.g; if (k === 'sys') delete F.task; return renderSearch(); }
  if (t.dataset.clear) { F = {mods:[]}; $('#q').value = ''; return renderSearch(); }
  if (t.dataset.ex) { $('#q').value = t.dataset.ex; F = parseQ(t.dataset.ex); return renderSearch(); }
  if (t.dataset.man) return downloadManifest(F);
  if (t.dataset.addq) return addToSlice({label: describeF(F) || L('全部数据', 'All data'), f:{...F}});
  if (t.dataset.add) { const ep = $('#res')._eps[+t.dataset.add]; return addToSlice({label: ep.id, h: ep.len / 60, n: 1}); }
  if (t.dataset.dl) return toast(L(`示意链接：演示环境不提供 ${t.dataset.dl} 的下载`, `Illustrative link: ${t.dataset.dl} is not downloadable in the demo`));
  if (t.dataset.reqall) return toast(L('已记录定制采集需求（演示）', 'Custom collection request noted (demo)'));
  if (t.dataset.go) location.hash = t.dataset.go;
});
$('#facets').addEventListener('change', e => { const i = e.target; if (!i.dataset.fk) return; const k = i.dataset.fk; if (i.checked) { F[k] = i.value; if (k === 'b') { delete F.s; delete F.g; } } else { delete F[k]; if (k === 'b') { delete F.s; delete F.g; } } if (k === 'sys') delete F.task; renderSearch(); });
const doQ = () => { F = parseQ($('#q').value); renderSearch(); };
$('#qgo').onclick = doQ; $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') doQ(); });
function describeF(f) { return fKeys.filter(k => k !== 'mods' && f[k] != null).map(k => chipLabel(k, f)[1]).join(' · '); }
function downloadManifest(f) {
  const eps = episodesFor(f, 200), v = agg(x => recOk(x, f));
  const man = {note: 'ILLUSTRATIVE DEMO MANIFEST - not real data, URIs do not resolve', generated: new Date().toLocaleString(), query: describeF(f) || 'all', totals: {episodes: v.n, hours: +v.h.toFixed(1)}, format: 'LeRobot v3.0',
    episodes: eps.map(e => ({id: e.id, brand: BI[e.x.b].n, series: seriesOf(e.x.b, e.x.s).n, generation: e.x.g, system: SYS[SYSI[e.x.sys]].en, task: e.t.en, duration_s: Math.round(e.len * 60), qa: +e.q.toFixed(2), uri: `s3://fixtrace-demo/episodes/${e.id}/`}))};
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(man, null, 2)], {type: 'application/json'})); a.download = 'fixtrace-manifest-demo.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(L(`已导出 ${eps.length} 条片段的清单（示意）`, `Exported a manifest of ${eps.length} episodes (illustrative)`));
}

/* ================= SLICE ================= */
let CART = [];
function addToSlice(it) {
  if (it.f) { const v = agg(x => recOk(x, {mods: [], ...it.f})); it.h = v.h; it.n = v.n; }
  CART.push(it); $('#cartn').textContent = CART.length; toast(L(`已加入切片：${it.label}`, `Added to slice: ${it.label}`)); if (location.hash.startsWith('#/slice')) renderSlice();
}
const RATE = {eval: 35, train: 160};
function renderSlice() {
  $('#slitems').innerHTML = CART.length ? CART.map((c, i) => `<div class="sli"><div><b>${esc(c.label)}</b><div class="mute" style="font-size:13px">${c.real ? L('真实公开样例 · CC BY 4.0', 'Real public sample · CC BY 4.0') : L('示意', 'Illustrative')}</div></div><span class="mono">${fn(c.n)} ${L('段', 'ep')} · ${fh(c.h)} h</span><button class="x" data-x="${i}" aria-label="remove">×</button></div>`).join('') : `<div class="sli mute">${L('还没有片段。去品牌浏览或检索页添加。', 'Nothing yet. Add from Browse or Search.')}</div>`;
  const h = CART.reduce((a, c) => a + c.h, 0), n = CART.reduce((a, c) => a + c.n, 0), use = $('input[name=use]:checked').value, fmt = $('input[name=fmt]:checked').value;
  const gb = h * ({lerobot: 22, hdf5: 26, mcap: 41}[fmt]);
  $('#total').innerHTML = `<div class="line"><span>${L('片段', 'Episodes')}</span><b>${fn(n)}</b></div><div class="line"><span>${L('时长', 'Duration')}</span><b>${fh(h)} h</b></div><div class="line"><span>${L('预计体积', 'Est. size')}</span><b>${gb > 1000 ? (gb / 1000).toFixed(1) + ' TB' : Math.round(gb) + ' GB'}</b></div>
    <div class="line grand"><span>${L('参考价格', 'Reference price')} <span class="demo">${L('示意', 'Illustrative')}</span></span><b>${use === 'excl' ? L('按项目报价', 'Quoted per project') : '$' + fn(h * RATE[use])}</b></div>
    <div class="mute" style="font-size:12px;margin-top:4px">${use === 'excl' ? L('独家采集按车型、作业和小时数单独报价。', 'Exclusive collection is quoted by model, task and hours.') : L(`按 $${RATE[use]}/小时估算，最终以私有报价为准。`, `Estimated at $${RATE[use]}/hour; the private offer is final.`)}</div>`;
  const fl = [[L('提交', 'Submitted'), 0], [L('用途审核', 'Use review'), 1], [L('私有报价', 'Private offer'), 2], [L('写入 S3', 'Delivered to S3'), 3]];
  $('#flow').innerHTML = fl.map(([t, i]) => `<div class="${i < (renderSlice.stage || 0) ? 'on' : ''}">${t}</div>`).join('');
  $('#pkgtree').innerHTML = `fixtrace-slice/
├── meta/
│   ├── info.json            <b># fps, features, camera calibration</b>
│   ├── tasks.parquet        <b># task text</b>
│   ├── segments.parquet     <b># step labels: start, end, tool, part</b>
│   └── episodes/            <b># per-episode index, QA, vehicle</b>
├── data/chunk-000/file-000.parquet
│                            <b># hands 2×21×3, wrist 6DoF, IMU, force, torque</b>
└── videos/
    ├── observation.images.head_left/chunk-000/file-000.mp4
    ├── observation.images.head_right/…
    ├── observation.images.wrist_left/…
    └── observation.images.wrist_right/…`;
  $('#pycode').innerHTML = `<span class="c"># ${L('交付后同步到本地，再用 LeRobot 读取', 'Sync locally after delivery, then load with LeRobot')}</span>
aws s3 sync ${esc($('#s3').value)}slice-0001 ./slice-0001

<span class="k">from</span> lerobot.datasets.lerobot_dataset <span class="k">import</span> LeRobotDataset
ds = LeRobotDataset(<span class="s">"fixtrace/slice-0001"</span>, root=<span class="s">"./slice-0001"</span>)
f = ds[<span class="s">0</span>]
f[<span class="s">"observation.images.wrist_left"</span>].shape   <span class="c"># (3, H, W)</span>`;
}
$('#slitems').addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (x) { CART.splice(+x.dataset.x, 1); $('#cartn').textContent = CART.length; renderSlice(); } });
$('#v-slice').addEventListener('change', () => renderSlice());
$('#s3').addEventListener('input', () => renderSlice());
$('#quote').onclick = () => { if (!CART.length) return toast(L('先加入片段', 'Add episodes first')); renderSlice.stage = 0; const step = () => { renderSlice.stage++; renderSlice(); if (renderSlice.stage < 3) setTimeout(step, 700); else toast(L('私有报价已生成（演示）。真实流程中由销售在 1 个工作日内发出。', 'Private offer generated (demo). In production, sales sends it within one business day.')); }; step(); };

/* ================= EPISODE (real sample) ================= */
const C = window.CLIP, EP = {t: 0, playing: false, speed: 1, main: 'front_l', ready: false};
const VIEWS = [['front_l', '前视左', 'Front L'], ['front_r', '前视右', 'Front R'], ['down_l', '下视左', 'Down L'], ['down_r', '下视右', 'Down R'], ['side_l', '侧视左', 'Side L'], ['side_r', '侧视右', 'Side R'], ['wrist_l', '左腕', 'Left wrist'], ['wrist_r', '右腕', 'Right wrist'], ['third', '第三人称', 'Third person']];
const DUR = C.n / C.fps;
function epInit() {
  if (EP.ready) return; EP.ready = true;
  $('#views').innerHTML = VIEWS.map(([id, z, e]) => `<button class="vt${id === EP.main ? ' on' : ''}" data-v="${id}"><video src="data/v/${id}.mp4" muted playsinline preload="auto" poster="data/v/${id}.jpg"></video><span data-vl="${id}">${esc(L(z, e))}</span></button>`).join('');
  EP.vids = $$('#views video'); EP.audio = new Audio('data/v/audio.m4a');
  $('#views').addEventListener('click', e => { const b = e.target.closest('.vt'); if (!b) return; EP.main = b.dataset.v; $$('.vt').forEach(x => x.classList.toggle('on', x === b)); setMainLbl(); });
  epMeta(); setMainLbl(); initScene(); initTracks(); loop();
}
function epMeta() {
  const q = C.qa;
  $('#kv').innerHTML = [[L('数据集', 'Dataset'), 'RoboMoCap'], [L('许可', 'License'), 'CC BY 4.0'], [L('片段', 'Session'), 'SM35 / session_004'], [L('时间窗', 'Window'), '23.0 – 38.0 s'], [L('视频', 'Video'), `9 × ${q.video_fps} fps`], [L('手部', 'Hands'), '2 × 21 pts · 30 Hz'], [L('动捕', 'Mocap'), `23 joints · ${q.mocap_hz} Hz`], ['IMU', L('头部 + 双腕 · 约 200 Hz', 'head + wrists · ~200 Hz')], [L('音频', 'Audio'), `${q.audio_khz} kHz`]].map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('');
  const qa = [[L('IMU–动捕互相关峰值', 'IMU–mocap cross-corr peak'), q.sync_peak_corr.toFixed(3), q.sync_peak_corr], [L('时钟漂移', 'Clock drift'), q.drift_ppm + ' ppm', 1 - Math.abs(q.drift_ppm) / 100], [L('分窗延迟离散', 'Lag scatter across windows'), q.lag_scatter_ms + ' ms', 1 - q.lag_scatter_ms / 5], [L('SLAM 轨迹误差中位数', 'SLAM ATE median'), q.slam_ate_mm_median + ' mm', 1 - q.slam_ate_mm_median / 20], [L('手部可用帧', 'Usable hand frames'), Math.round(q.hand_usable * 100) + '%', q.hand_usable]];
  $('#qa').innerHTML = qa.map(([a, b, v]) => `<div class="row"><span class="nm" style="font-size:13px">${esc(a)}</span><span class="vl">${esc(b)}</span><span class="bar"><i style="width:${Math.max(4, v * 100)}%"></i></span></div>`).join('');
  $('#srcnote').innerHTML = L('来源：<a href="https://huggingface.co/datasets/BitRobot/robomocap" target="_blank" rel="noopener">RoboMoCap</a>（BitRobot / MAGICLAB-NUS），CC BY 4.0。本页做了裁剪、转码、画面旋转和降采样；质量指标取自数据集元数据；音频按视频起点近似对齐。', 'Source: <a href="https://huggingface.co/datasets/BitRobot/robomocap" target="_blank" rel="noopener">RoboMoCap</a> (BitRobot / MAGICLAB-NUS), CC BY 4.0. Trimmed, transcoded, rotated and resampled here; quality figures come from the dataset metadata; audio aligned approximately to video start.');
}
function setMainLbl() { const v = VIEWS.find(x => x[0] === EP.main); $('#mainlbl').textContent = L(v[1], v[2]); $$('[data-vl]').forEach(s => { const w = VIEWS.find(x => x[0] === s.dataset.vl); s.textContent = L(w[1], w[2]); }); }
function setPlay(p) {
  EP.playing = p; $('#play').innerHTML = p ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
  EP.vids && EP.vids.forEach(v => { v.playbackRate = EP.speed; p ? v.play().catch(() => {}) : v.pause(); });
  if (EP.audio) { EP.audio.playbackRate = EP.speed; p && $('#snd').checked ? (EP.audio.currentTime = EP.t, EP.audio.play().catch(() => {})) : EP.audio.pause(); }
  EP.last = performance.now();
}
function seek(t) { EP.t = Math.max(0, Math.min(DUR - .001, t)); EP.vids.forEach(v => v.currentTime = EP.t); if (EP.audio) EP.audio.currentTime = EP.t; }
$('#play').onclick = () => setPlay(!EP.playing);
$('#spd').onclick = e => { const b = e.target.closest('button'); if (!b) return; EP.speed = +b.dataset.s; $$('#spd button').forEach(x => x.classList.toggle('on', x === b)); setPlay(EP.playing); };
$('#snd').onchange = () => setPlay(EP.playing);
// three.js scene
const W = p => new THREE.Vector3(p[0], p[2], -p[1]);
const HB = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17]];
function initScene() {
  const box = $('#scene'), r = new THREE.WebGLRenderer({antialias: true, alpha: true}); r.setPixelRatio(Math.min(2, devicePixelRatio)); box.appendChild(r.domElement);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .01, 50);
  const h0 = C.hands[0], c0 = W(h0[0][0]).add(W(h0[1][0])).multiplyScalar(.5);
  const tg = new THREE.Vector3(c0.x, 1.12, c0.z); cam.position.copy(tg).add(new THREE.Vector3(.85, .3, 1.05));
  const ctl = new THREE.OrbitControls(cam, r.domElement); ctl.target.copy(tg); ctl.enableDamping = true; ctl.update();
  const grid = new THREE.GridHelper(4, 40, 0x2a313b, 0x1a1f26); sc.add(grid);
  const mkLines = (n, col, op = 1) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({color: col, transparent: op < 1, opacity: op})); sc.add(l); return l; };
  const mkPts = (n, col, sz) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({color: col, size: sz, sizeAttenuation: true})); sc.add(p); return p; };
  const body = mkLines(22, 0xB9A7FF, .7), bodyP = mkPts(23, 0xB9A7FF, .035);
  const hl = mkLines(HB.length, 0x5CC8FF), hr = mkLines(HB.length, 0xFF9F43), hlp = mkPts(21, 0x5CC8FF, .02), hrp = mkPts(21, 0xFF9F43, .02);
  const fr = mkLines(8, 0xE0C341, .9);
  const TR = 45, trail = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(TR * 3), 3)), new THREE.LineBasicMaterial({color: 0xFF9F43, transparent: true, opacity: .45})); sc.add(trail);
  const setL = (l, pairs, P) => { const a = l.geometry.attributes.position.array; pairs.forEach(([i, j], k) => { const u = P[i], v = P[j]; a.set([u.x, u.y, u.z, v.x, v.y, v.z], k * 6); }); l.geometry.attributes.position.needsUpdate = true; };
  const setP = (p, P) => { const a = p.geometry.attributes.position.array; P.forEach((v, k) => a.set([v.x, v.y, v.z], k * 3)); p.geometry.attributes.position.needsUpdate = true; };
  const bpairs = C.body_parents.map((p, i) => [p, i]).filter(([p]) => p >= 0);
  EP.draw3d = i => {
    const BP = C.body[i].map(W); setL(body, bpairs, BP); setP(bodyP, BP);
    const L0 = C.hands[i][0].map(W), R0 = C.hands[i][1].map(W); setL(hl, HB, L0); setL(hr, HB, R0); setP(hlp, L0); setP(hrp, R0);
    const m = C.cam[i], o = new THREE.Vector3(m[0][3], m[2][3], -m[1][3]), cw = (x, y, z) => { const p = [m[0][0] * x + m[0][1] * y + m[0][2] * z + m[0][3], m[1][0] * x + m[1][1] * y + m[1][2] * z + m[1][3], m[2][0] * x + m[2][1] * y + m[2][2] * z + m[2][3]]; return W(p); };
    const cs = [cw(-.09, -.06, .13), cw(.09, -.06, .13), cw(.09, .06, .13), cw(-.09, .06, .13)];
    setL(fr, [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]], [o, ...cs]);
    const ta = trail.geometry.attributes.position.array; for (let k = 0; k < TR; k++) { const j = Math.max(0, i - (TR - 1 - k)), p = W(C.hands[j][1][8]); ta.set([p.x, p.y, p.z], k * 3); } trail.geometry.attributes.position.needsUpdate = true;
  };
  const rs = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); r.domElement.style.width = w + 'px'; r.domElement.style.height = h + 'px'; cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const ro3 = new ResizeObserver(rs); ro3.observe(box); rs();
  EP.render3d = () => { ctl.update(); r.render(sc, cam); };
}
// tracks
const TRK = () => [
  {k: 'ann', lab: L('标注', 'Annotation'), c: '#00E08A'},
  {k: 'wl_gyro', lab: L('左腕陀螺仪', 'Left wrist gyro'), c: '#5CC8FF'},
  {k: 'wr_gyro', lab: L('右腕陀螺仪', 'Right wrist gyro'), c: '#FF9F43'},
  {k: 'head_acc', lab: L('头部加速度', 'Head accel'), c: '#B9A7FF'},
  {k: 'audio', lab: L('音频包络', 'Audio envelope'), c: '#E0C341'},
];
function initTracks() {
  $('#tracks').innerHTML = TRK().map(t => `<div class="trk${t.k === 'ann' ? ' ann' : ''}"><span><i style="--c:${t.c}"></i>${esc(t.lab)}</span><canvas data-k="${t.k}"></canvas></div>`).join('');
  EP.cvs = $$('#tracks canvas');
  EP.cvs.forEach(cv => { const s = e => { const r = cv.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * DUR); }; cv.addEventListener('pointerdown', e => { s(e); cv.setPointerCapture(e.pointerId); cv.onpointermove = s; }); cv.addEventListener('pointerup', () => cv.onpointermove = null); });
  const sizeAll = () => EP.cvs.forEach(cv => { const r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; cv._bg = null; });
  const roT = new ResizeObserver(sizeAll); roT.observe($('#tracks')); sizeAll();
}
const AX = ['#ff6b6b', '#7be07b', '#6bb6ff'];
function drawTrack(cv) {
  const k = cv.dataset.k, w = cv.width, h = cv.height, g = cv.getContext('2d'), dpr = devicePixelRatio;
  if (!cv._bg && w) {
    const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d');
    if (k === 'ann') { x.fillStyle = '#0b2a1e'; x.fillRect(0, 6 * dpr, w, h - 12 * dpr); x.fillStyle = '#00E08A'; x.fillRect(0, 6 * dpr, 2 * dpr, h - 12 * dpr); x.fillStyle = '#b8f5d9'; x.font = `${12 * dpr}px Inter, sans-serif`; x.fillText(L('episode 1 · SM35 · 有效（数据集原始标注）', 'episode 1 · SM35 · valid (dataset annotation)'), 8 * dpr, h / 2 + 4 * dpr); }
    else if (k === 'audio') { const d = C.audio_env, mx = Math.max(...d) || 1; x.fillStyle = '#E0C341'; for (let i = 0; i < d.length; i++) { const v = d[i] / mx * (h / 2 - 3 * dpr); x.fillRect(i / d.length * w, h / 2 - v, Math.max(1, w / d.length), v * 2 || 1); } }
    else { const d = C.imu[k]; let mn = Infinity, mx = -Infinity; d.forEach(r => r.forEach(v => { mn = Math.min(mn, v); mx = Math.max(mx, v); })); const pad = (mx - mn) * .08 || 1; mn -= pad; mx += pad;
      for (let a = 0; a < 3; a++) { x.strokeStyle = AX[a]; x.globalAlpha = .85; x.lineWidth = dpr; x.beginPath(); d.forEach((r, i) => { const px = i / (d.length - 1) * w, py = h - (r[a] - mn) / (mx - mn) * h; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); } }
    cv._bg = o;
  }
  g.clearRect(0, 0, w, h); if (cv._bg) g.drawImage(cv._bg, 0, 0);
  const px = EP.t / DUR * w; g.fillStyle = '#F7F7F4'; g.fillRect(px - dpr / 2, 0, dpr, h);
}
function loop() {
  requestAnimationFrame(loop);
  if (!$('#v-episode').classList.contains('on')) return;
  const now = performance.now();
  if (EP.playing) { EP.t += (now - (EP.last || now)) / 1000 * EP.speed; if (EP.t >= DUR) { EP.t = 0; EP.vids.forEach(v => v.currentTime = 0); if (EP.audio) EP.audio.currentTime = 0; } EP.vids.forEach(v => { if (Math.abs(v.currentTime - EP.t) > .15) v.currentTime = EP.t; }); }
  EP.last = now;
  const i = Math.min(C.n - 1, Math.floor(EP.t * C.fps));
  EP.draw3d(i); EP.render3d();
  const mv = EP.vids.find(v => v.src.endsWith(`/${EP.main}.mp4`)), mc = $('#mainc'), g = mc.getContext('2d');
  if (mv && mv.readyState >= 2) { const r = mc.getBoundingClientRect(), dw = Math.round(r.width * devicePixelRatio), dh = Math.round(r.height * devicePixelRatio); if (mc.width !== dw || mc.height !== dh) { mc.width = dw; mc.height = dh; }
    const s = Math.min(dw / mv.videoWidth, dh / mv.videoHeight), w = mv.videoWidth * s, h = mv.videoHeight * s; g.fillStyle = '#000'; g.fillRect(0, 0, dw, dh); g.drawImage(mv, (dw - w) / 2, (dh - h) / 2, w, h); }
  const ss = EP.t, mm = Math.floor(ss / 60); $('#tcur').textContent = `${String(mm).padStart(2, '0')}:${(ss % 60).toFixed(3).padStart(6, '0')}`;
  EP.cvs.forEach(drawTrack);
}
$('#e-add').onclick = () => { CART.push({label: 'RoboMoCap SM35 session_004 (23–38 s)', h: DUR / 3600, n: 1, real: 1}); $('#cartn').textContent = CART.length; toast(L('已加入切片', 'Added to slice')); };
$('#e-schema').onclick = () => { location.hash = '#/slice'; setTimeout(() => $('#pkgtree').scrollIntoView({behavior: 'smooth', block: 'center'}), 60); };

/* ================= AGENT (scripted) ================= */
const SUG = () => LANG === 'zh' ? ['帮我找宝马 3 系的所有修车数据', '特斯拉 Model Y 的制动数据有多少？', '哪些车型的覆盖不够？', '样例片段的同步误差是多少？', '交付是什么格式？', '200 小时制动数据大概多少钱？'] : ['Find all repair data for the BMW 3 Series', 'How much brake data is there for the Tesla Model Y?', 'Which models have coverage gaps?', 'What is the sync error on the sample episode?', 'What format is delivery in?', 'What would 200 hours of brake data cost?'];
function agentOpen(on = !$('#agent').classList.contains('on')) { $('#agent').classList.toggle('on', on); if (on) { if (!$('#msgs').children.length) say(`<p>${L('你好，我可以帮你找数据、看覆盖缺口、解释格式和报价。说说你需要什么车、什么作业。', 'Hi. I can find data, show coverage gaps, and explain formats and pricing. Tell me the vehicle and the job.')}</p>`); renderSugg(); setTimeout(() => $('#ain').focus(), 260); } }
function renderSugg() { $('#sugg').innerHTML = SUG().map(s => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join(''); }
function say(html, trace = [], acts = []) {
  const m = document.createElement('div'); m.className = 'm a';
  m.innerHTML = (trace.length ? `<div class="trace">${trace.map(t => `<div>${esc(t)}</div>`).join('')}</div>` : '') + html + (acts.length ? `<div class="acts">${acts.map((a, i) => `<button class="kbtn${i === 0 ? ' pri' : ''}" data-a="${i}">${esc(a[0])}</button>`).join('')}</div>` : '');
  m.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) acts[+b.dataset.a][1](); const sv = e.target.closest('[data-simv]'); if (sv) { e.preventDefault(); return navTo('#/sim/' + sv.dataset.simv); } const l = e.target.closest('[data-ep]'); if (l) { e.preventDefault(); toast(L('示意链接：演示环境不提供下载', 'Illustrative link: not downloadable in the demo')); } });
  $('#msgs').appendChild(m); $('#msgs').scrollTop = 1e9;
}
function ask(q) {
  if (!q.trim()) return; const u = document.createElement('div'); u.className = 'm u'; u.textContent = q; $('#msgs').appendChild(u);
  const ty = document.createElement('div'); ty.className = 'm a typing'; ty.innerHTML = '<i></i><i></i><i></i>'; $('#msgs').appendChild(ty); $('#msgs').scrollTop = 1e9;
  setTimeout(() => { ty.remove(); answer(q); }, 650 + Math.random() * 400);
}
function answer(q) {
  const s = q.toLowerCase(), f = parseQ(q), hasF = f.b || f.sys || f.pt;
  if (/同步|误差|质量|sync|quality|drift|样例|sample/.test(s)) {
    if(!/robomocap/.test(s) && (location.hash.startsWith('#/robocap') || /robocap|车顶饰条|roof trim/.test(s)) && window.FT_ROBOCAP_MOTION){
      const a=window.FT_ROBOCAP_MOTION;
      return say(`<p>${L('当前 RoboCap-10k 片段：六路摄像机各 '+a.n+' 帧，文件内六路时间戳逐帧一致。','Current RoboCap-10k episode: '+a.n+' frames in each of six camera views, with matching recorded capture timestamps.')}</p><p>${L('头部姿态相对视频的最大记录时间戳差：','Maximum recorded pose/video timestamp delta:')} <b class="mono">${a.head_max_delta_ns} ns</b>。 ${L('这不是感知准确率或 FixTrace 设备的实测结果。','This is not pose accuracy or a measurement of a FixTrace rig.')}</p>`, ['read episode.qa(robocap-10k/'+a.id+')'], [[L('打开 RoboCap 样例', 'Open RoboCap sample'), () => location.hash='#/robocap']]);
    }
    const a = C.qa;
    return say(`<p>${L('样例片段（RoboMoCap 公开数据，真实测量）：', 'Sample episode (RoboMoCap public data, measured):')}</p><ul><li>${L('IMU 与动捕互相关峰值', 'IMU–mocap cross-corr peak')} <b class="mono">${a.sync_peak_corr}</b></li><li>${L('时钟漂移', 'Clock drift')} <b class="mono">${a.drift_ppm} ppm</b>${L('（整段约 4 ms）', ' (≈4 ms over the take)')}</li><li>${L('分窗延迟离散', 'Lag scatter')} <b class="mono">${a.lag_scatter_ms} ms</b></li><li>${L('SLAM 轨迹误差中位数', 'SLAM ATE median')} <b class="mono">${a.slam_ate_mm_median} mm</b></li></ul><p class="mute">${L('这些指标只适用于这个第三方示例，不代表 FixTrace 自采设备。', 'These metrics describe this third-party example, not a FixTrace capture rig.')}</p>`, ['read episode.qa(robomocap/SM35/session_004)'], [[L('打开样例片段', 'Open sample episode'), () => location.hash = '#/episode']]);
  }
  if (/价格|报价|多少钱|费用|price|cost|quote/.test(s)) {
    const hm = s.match(/(\d+)\s*(小时|h|hour)/), h = hm ? +hm[1] : 100;
    return say(`<p>${L(`${h} 小时的参考价（示意）：`, `Reference for ${h} hours (illustrative):`)}</p><ul><li>${L('评估用途', 'Evaluation')}: <b class="mono">$${fn(h * RATE.eval)}</b></li><li>${L('商用训练', 'Commercial training')}: <b class="mono">$${fn(h * RATE.train)}</b></li><li>${L('独家采集：按车型、作业单独报价', 'Exclusive collection: quoted per model and task')}</li></ul><p class="mute">${L('最终价格以私有报价为准，量大有阶梯价。', 'The private offer is final; volume tiers apply.')}</p>`, [`pricing.estimate(hours=${h})`], [[L('去切片页', 'Open slice'), () => location.hash = '#/slice']]);
  }
  if (/格式|format|lerobot|hdf5|mcap|交付|deliver/.test(s)) {
    return say(`<p>${L('默认交付 LeRobot v3.0：每路相机一组 MP4，状态和标注在 parquet 里，另附相机标定和步骤分段表。也可以选 HDF5 + MP4，或原始 MCAP（每个传感器一个通道，统一纳秒时间戳）。', 'Default delivery is LeRobot v3.0: one MP4 stream per camera, state and labels in parquet, plus camera calibration and a step segment table. HDF5 + MP4 or raw MCAP (one channel per sensor, shared ns timestamps) are also available.')}</p><p>${L('数据写入你自己的 S3，同步到本地后直接用 LeRobotDataset 读取。', 'Data lands in your own S3; sync it and load with LeRobotDataset.')}</p>`, ['docs.get(delivery_formats)'], [[L('看交付包结构', 'See package layout'), () => location.hash = '#/slice']]);
  }
  if (/覆盖|缺|不够|不足|gap|coverage|missing/.test(s)) {
    const gm = []; BRANDS.forEach(b => b.series.forEach(se => se.gens.forEach(g => { const m = groupBy(x => x.b === b.id && x.s === se.id && x.g === g, x => x.ti); const miss = TASKS.filter((t, i) => !(se.pt === 'ev' && (ICE_ONLY.has(t.zh) || t.sys === 'engine' || t.sys === 'exh')) && !(m.get(i)?.h)).length; gm.push({b, se, g, miss}); })));
    gm.sort((a, c) => c.miss - a.miss); const top = gm.slice(0, 5);
    return say(`<p>${L('缺口最多的车型（按缺少的作业类型数）：', 'Models with the most gaps (by missing task types):')}</p><ul>${top.map(x => `<li>${esc(x.b.n)} ${esc(nm(x.se))} <span class="mono">${esc(x.g)}</span> — ${x.miss} ${L('项', 'tasks')}</li>`).join('')}</ul><p class="mute">${L('示意数据。可以对任意一项提交定制采集。', 'Illustrative data. Any of these can be commissioned.')}</p>`, ['coverage.gaps(order_by=missing_tasks, limit=5)'], [[L('打开 ' + top[0].b.n + ' ' + nm(top[0].se), 'Open ' + top[0].b.n + ' ' + nm(top[0].se)), () => navTo(`#/browse/${top[0].b.id}/${top[0].se.id}/${encodeURIComponent(top[0].g)}`)], [L('提交定制采集', 'Request collection'), () => toast(L('已记录（演示）', 'Noted (demo)'))]]);
  }
  if (hasF) {
    const v = agg(x => recOk(x, f)), eps = episodesFor(f, 6), by = groupBy(x => recOk(x, f), x => x.g);
    const desc = describeF(f), call = `search(${fKeys.filter(k => k !== 'mods' && f[k] != null).map(k => `${k}=${k === 'task' ? JSON.stringify(TASKS[f.task].en) : JSON.stringify(f[k])}`).join(', ')})`;
    if (!v.n) return say(`<p>${L(`「${desc}」目前没有数据。`, `No data yet for “${desc}”.`)}</p>`, [call], [[L('提交定制采集', 'Request collection'), () => toast(L('已记录（演示）', 'Noted (demo)'))]]);
    const gens = [...by].sort((a, c) => c[1].h - a[1].h).slice(0, 4).map(([g, x]) => `<span class="mono">${esc(g)}</span> ${fh(x.h)} h`).join(L('、', ', '));
    return say(`<p>${L(`找到 <b class="mono">${fn(v.n)}</b> 个片段，共 <b class="mono">${fh(v.h)}</b> 小时`, `Found <b class="mono">${fn(v.n)}</b> episodes, <b class="mono">${fh(v.h)}</b> hours`)}${L('（', ' (')}${esc(desc)}${L('）。', '). ')}${L('按代际：', 'By generation: ')}${gens}${L('。', '.')}</p>
      <ul>${eps.map(e => `<li><span class="mono" style="font-size:12.5px">${esc(e.id)}</span> · ${esc(nm(e.t))} · <a href="#" data-simv="${esc(e.id)}" style="color:var(--acc)">${L('查看', 'view')}</a> · <a href="#" data-ep="${esc(e.id)}" style="color:var(--acc)">${L('下载', 'download')}</a></li>`).join('')}</ul><p class="mute">${L('示意数据和链接。完整清单可以导出为 JSON。', 'Illustrative data and links. Export the full manifest as JSON.')}</p>`, [call, `episodes.list(limit=6)`, `links.sign(expires=24h)`],
      [[L('在检索页打开', 'Open in search'), () => runSearch(f, q)], [L('下载清单 JSON', 'Download manifest JSON'), () => downloadManifest(f)], [L('加入切片', 'Add to slice'), () => addToSlice({label: desc, f})]]);
  }
  say(`<p>${L('我可以按品牌、车系、代际、系统和作业找数据，也能回答覆盖缺口、交付格式、同步质量和价格。试试下面的问题。', 'I can search by brand, series, generation, system and task, and answer questions about gaps, formats, sync quality and pricing. Try one below.')}</p>`);
}
$('#askbtn').onclick = () => agentOpen(); $('#agx').onclick = () => agentOpen(false);
$('#sugg').onclick = e => { const b = e.target.closest('[data-s]'); if (b) ask(b.dataset.s); };
$('#asend').onclick = () => { ask($('#ain').value); $('#ain').value = ''; };
$('#ain').addEventListener('keydown', e => { if (e.key === 'Enter') { ask($('#ain').value); $('#ain').value = ''; } });
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); agentOpen(); } if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); location.hash = '#/search'; setTimeout(() => $('#q').focus(), 30); } if (e.key === 'Escape') agentOpen(false); });
$('#lang').onclick = () => { LANG = LANG === 'zh' ? 'en' : 'zh'; localStorage.setItem('ftc_lang', LANG); applyI18n(); renderFoot(); route(); if ($('#agent').classList.contains('on')) renderSugg(); if (EP.ready) { setMainLbl(); epMeta(); $$('#tracks .trk>span').forEach((sp, i) => { const t = TRK()[i]; sp.innerHTML = `<i style="--c:${t.c}"></i>${esc(t.lab)}`; }); EP.cvs.forEach(cv => cv._bg = null); } };

/* ================= SIM EPISODE (illustrative, generated) ================= */
const hashStr = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const TOOL = {'举升':['举升机','Two-post lift'],'拆车轮':['气动扳手','Impact wrench'],'装车轮':['气动扳手','Impact wrench'],'松螺栓':['十字套筒扳手','Lug wrench'],'拆卡钳':['套筒 + 棘轮','Socket + ratchet'],'更换':['回位工具','Piston tool'],'复装':['套筒 + 棘轮','Socket + ratchet'],'扭矩紧固':['数显扭力扳手','Digital torque wrench'],'紧固':['数显扭力扳手','Digital torque wrench'],'试制动':['—','—'],'拆连接件':['套筒 + 撬棒','Socket + pry bar'],'拆总成':['套筒 + 棘轮','Socket + ratchet'],'装新件':['套筒 + 棘轮','Socket + ratchet'],'复查':['手电','Flashlight'],'打开机舱':['—','—'],'拆护板':['卡扣起子','Trim tool'],'拆旧件':['套筒 + 棘轮','Socket + ratchet'],'检查':['手电','Flashlight'],'启动检查':['—','—'],'泄压':['抹布','Rag'],'放冷却液':['接液盘','Drain pan'],'加注':['漏斗','Funnel'],'排气':['排气漏斗','Spill-free funnel'],'检漏':['手电','Flashlight'],'松轴头螺母':['气动扳手','Impact wrench'],'路试':['—','—'],'定位':['手电','Flashlight'],'断电':['套筒','Socket'],'接线':['手动','By hand'],'通电检查':['万用表','Multimeter'],'换位/更换':['—','—']};
const TQ = {brake: 110, susp: 95, wheel: 140, drive: 160, engine: 25, cool: 12, exh: 45, elec: 9};
function simData(e) {
  const r = rng(hashStr(e.id)), sys = SYS[SYSI[e.x.sys]], T = e.len * 60, tot = e.st.reduce((a, c) => a + c, 0);
  let t0 = 0; const steps = e.st.map((w, j) => { const d = w / tot * T, o = {zh: sys.steps[j][0], en: sys.steps[j][1], s: t0, e: t0 + d}; t0 += d; return o; });
  const tqStep = steps.find(x => /扭矩|紧固/.test(x.zh)) || steps[steps.length - 2];
  const nb = 4 + Math.floor(r() * 3), tgt = Math.round(TQ[sys.id] * (.9 + r() * .2));
  const bolts = Array.from({length: nb}, (_, k) => { const t = tqStep.s + (k + .5) / nb * (tqStep.e - tqStep.s) * .9; const pk = tgt * (1 + (r() - .45) * .05); return {k: k + 1, t, tgt, pk, ang: 18 + r() * 40, ok: Math.abs(pk / tgt - 1) <= .03}; });
  const stepAt = t => Math.max(0, steps.findIndex(x => t >= x.s && t < x.e));
  const act = steps.map(x => /更换|复装|拆|装|换位/.test(x.zh) ? 1 : /举升|试|路试|检查|复查|启动/.test(x.zh) ? .25 : .6);
  const nz = (t, k) => Math.sin(t * 1.7 + k) * .5 + Math.sin(t * 3.1 + k * 2.3) * .3 + Math.sin(t * 7.3 + k * .7) * .2;
  const prof = d => d > -3 && d < 0 ? (1 + d / 3) ** 2 : d >= 0 && d < .25 ? 1 : d >= .25 && d < .6 ? 1 - (d - .25) / .35 : 0;
  const torqueAt = t => Math.max(0, ...bolts.map(b => b.pk * prof(t - b.t)));
  const grip = t => Math.max(0, ...bolts.map(b => prof(t - b.t)));
  const forceAt = (f, t) => Math.max(0, act[stepAt(t)] * (.5 + .5 * nz(t * .8, f * 3)) * (5 + 2 * f) + grip(t) * (9 + 3 * f));
  const gyroAt = (a, t) => act[stepAt(t)] * nz(t * 2.5, a * 5) * 1.1 + grip(t) * Math.sin(t * 9 + a) * .4;
  const audioAt = t => { const st = steps[stepAt(t)].zh; let v = .06 + act[stepAt(t)] * .08 * (.5 + .5 * nz(t * 4, 9)) + (/拆车轮|装车轮|松轴头/.test(st) ? .45 + .25 * nz(t * 6, 2) : 0); for (const b of bolts) if (Math.abs(t - b.t) < .12) v = .95; return v; };
  const w0 = Math.max(0, tqStep.s - (tqStep.e - tqStep.s) * .15), w1 = Math.min(T, tqStep.e + (tqStep.e - tqStep.s) * .1);
  const N = 1100, ts = Array.from({length: N}, (_, i) => w0 + i / (N - 1) * (w1 - w0));
  const torque = ts.map(torqueAt), force = [0, 1, 2].map(f => ts.map(t => forceAt(f, t))), gyro = [0, 1, 2].map(a => ts.map(t => gyroAt(a, t))), audio = ts.map(audioAt);
  return {sys, T, steps, bolts, tgt, ts, w0, w1, torque, force, gyro, audio, torqueAt, forceAt, stepAt};
}
function drawSim(cv, sets, D, opts = {}) {
  const r = cv.getBoundingClientRect(), dpr = devicePixelRatio, w = cv.width = r.width * dpr, h = cv.height = r.height * dpr, g = cv.getContext('2d');
  const X = t => (t - D.w0) / (D.w1 - D.w0) * w; D.steps.forEach((s, i) => { if (s.e < D.w0 || s.s > D.w1) return; g.fillStyle = /扭矩|紧固/.test(s.zh) ? 'rgba(0,224,138,.06)' : i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,0)'; g.fillRect(X(Math.max(s.s, D.w0)), 0, X(Math.min(s.e, D.w1)) - X(Math.max(s.s, D.w0)), h); });
  D.bolts.forEach(b => { g.fillStyle = 'rgba(247,247,244,.18)'; g.fillRect(X(b.t), 0, dpr, h); });
  let mn = opts.min ?? Infinity, mx = opts.max ?? -Infinity; if (opts.min == null) sets.forEach(([a]) => a.forEach(v => { mn = Math.min(mn, v); mx = Math.max(mx, v); })); if (mx === mn) mx = mn + 1;
  if (opts.ref != null) { const y = h - (opts.ref - mn) / (mx - mn) * (h - 6 * dpr) - 3 * dpr; g.strokeStyle = 'rgba(255,255,255,.25)'; g.setLineDash([4 * dpr, 4 * dpr]); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); g.setLineDash([]); g.fillStyle = '#8B929C'; g.font = `${11 * dpr}px JetBrains Mono, monospace`; g.fillText(opts.refLabel, 6 * dpr, y - 4 * dpr); }
  sets.forEach(([a, c, fill]) => { g.strokeStyle = c; g.lineWidth = 1.3 * dpr; g.beginPath(); a.forEach((v, i) => { const x = i / (a.length - 1) * w, y = h - (v - mn) / (mx - mn) * (h - 6 * dpr) - 3 * dpr; i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (fill) { g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fillStyle = c + '40'; g.fill(); } else g.stroke(); });
}
function renderSim(id) {
  let e = EPS.get(id); if (!e) { episodesFor({}, 200); e = EPS.get(id) || [...EPS.values()][0]; }
  const D = simData(e), b = BI[e.x.b], s = seriesOf(e.x.b, e.x.s), ph = photo(e.x.b, e.x.s, e.x.g), sys = D.sys, r = rng(hashStr(e.id) + 1);
  const fmtT = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const rows = []; const t0 = D.bolts[0].t - .7; for (let k = 0; k < 8; k++) { const t = t0 + k * .1, st = D.steps[D.stepAt(t)]; rows.push([String(1765800000000 + Math.round(t * 1000)) + '000000', Math.round(t * 60), L(st.zh, st.en), (.42 + Math.sin(t * 2) * .012).toFixed(3), (-.18 + Math.cos(t * 1.7) * .01).toFixed(3), (.61 + Math.sin(t * 3.3) * .006).toFixed(3), D.torqueAt(t).toFixed(1), D.forceAt(0, t).toFixed(2), D.forceAt(1, t).toFixed(2)]); }
  const hrs = D.T / 3600, sz = (x, gbh) => { const g = hrs * gbh; return g >= 1 ? g.toFixed(2) + ' GB' : Math.round(g * 1000) + ' MB'; };
  $('#sim').innerHTML = `<div class="simbanner"><span class="demo">${L('示意', 'Illustrative')}</span>${L('示意片段：字段、通道和结构与真实交付一致，所有数值由程序生成，不是采集数据。车辆照片来自 Wikimedia Commons。', 'Illustrative episode: fields, channels and layout match a real delivery, but every value is generated, not recorded. Vehicle photo from Wikimedia Commons.')}</div>
    <div class="crumbs"><button data-go="#/search">${L('检索', 'Search')}</button><i>/</i><button data-go="#/browse/${b.id}/${s.id}/${encodeURIComponent(e.x.g)}">${esc(b.n)} ${esc(nm(s))} ${esc(e.x.g)}</button><i>/</i><button>${esc(e.id)}</button></div>
    <div class="ehead"><div><h1>${esc(nm(e.t))}</h1><p>${esc(b.n)} ${esc(nm(s))} <span class="mono">${esc(e.x.g)}</span> · ${esc(nm(sys))} · ${L('时长', 'duration')} <span class="mono">${fmtMin(e.len)}</span> · QA <span class="mono">${e.q.toFixed(2)}</span> · ${D.bolts.length} ${L('次拧紧', 'tightening events')}</p></div>
      <div class="sp"><button class="kbtn" data-dl="1">${L('下载', 'Download')}</button><button class="kbtn pri" data-add="1">${L('加入切片', 'Add to slice')}</button></div></div>
    <div class="simtop">
      <div class="panel"><div class="simvis">${ph ? `<div class="mphoto">${imgTag(ph, b.n + ' ' + s.n)}<span class="credit">Photo: <a href="${esc(ph.source)}" target="_blank" rel="noopener">${esc(ph.artist)}</a> · ${esc(ph.license)}</span></div>` : silSVG(s.body, .8)}${carSVG({[sys.id]: 1}, {ev: s.pt === 'ev', style: 'width:100%;height:auto'})}</div></div>
      <div class="panel"><div class="ph"><h2>${L('采集信息', 'Capture')}</h2><span class="sp demo">${L('示意', 'Illustrative')}</span></div><dl class="kv">${[[L('技师', 'Technician'), 'T-0' + (17 + Math.floor(r() * 60))], [L('经验', 'Experience'), (3 + Math.floor(r() * 15)) + L(' 年', ' yrs')], [L('工位', 'Bay'), L('双柱举升机', 'Two-post lift')], [L('设备', 'Rig'), 'Fixtrace kit v1'], [L('同步', 'Sync'), L('硬件触发 · 单时钟', 'HW trigger · one clock')], [L('视频', 'Video'), L('头部双目 + 双腕 · 60 fps', 'Head stereo + 2 wrist · 60 fps')], [L('手部', 'Hands'), '2 × 21 pts · 60 Hz'], [L('压力', 'Force'), L('指尖 ×6 · 200 Hz', 'Fingertip ×6 · 200 Hz')], [L('扭矩', 'Torque'), '1 kHz'], [L('音频', 'Audio'), L('领夹 + 接触式 ×2 · 48 kHz', 'Lav + contact ×2 · 48 kHz')]].map(([a, v]) => `<dt>${esc(a)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>
    </div>
    <div class="panel" style="margin-top:16px"><div class="ph"><h2>${L('步骤与工具', 'Steps & tools')}</h2><span class="sp mute mono" style="font-size:12px">segments.parquet</span></div><div class="gantt">${D.steps.map(x => `<div class="gr"><span>${esc(L(x.zh, x.en))}<br><span class="mute" style="font-size:11.5px">${esc(L(...(TOOL[x.zh] || ['手动工具', 'Hand tools'])))}</span></span><div class="tr"><i style="left:${x.s / D.T * 100}%;width:${Math.max(.6, (x.e - x.s) / D.T * 100)}%;background:${sys.c}"></i></div><span>${fmtT(x.s)}–${fmtT(x.e)}</span></div>`).join('')}</div></div>
    <div class="panel chs" style="margin-top:16px"><div class="ph"><h2>${L('传感器通道', 'Sensor channels')}</h2><span class="sp mute" style="font-size:12px">${L('窗口', 'Window')} <span class="mono">${fmtT(D.w0)}–${fmtT(D.w1)}</span> · ${L('绿色底 = 扭矩紧固，竖线 = 每次拧紧', 'green = torque step, lines = each tightening')}</span></div>
      ${[['tq', L('扭矩 N·m', 'Torque N·m'), '#00E08A'], ['fz', L('指尖压力 N（拇指/食指/中指）', 'Fingertip force N (thumb/index/middle)'), '#FF9F43'], ['gy', L('右腕陀螺仪 rad/s', 'Right wrist gyro rad/s'), '#5CC8FF'], ['au', L('接触式音频包络', 'Contact-mic envelope'), '#E0C341']].map(([k, lab, c]) => `<div class="trk"><span><i style="--c:${c}"></i>${esc(lab)}</span><canvas data-ch="${k}"></canvas></div>`).join('')}</div>
    <div class="simtop" style="margin-top:16px">
      <div class="panel"><div class="ph"><h2>${L('数据预览', 'Data preview')}</h2><span class="sp mute mono" style="font-size:12px">data/chunk-000/file-000.parquet</span></div><div class="tw"><table class="dt"><thead><tr><th>timestamp_ns</th><th>frame</th><th>step</th><th>wrist_r.x</th><th>wrist_r.y</th><th>wrist_r.z</th><th>torque_nm</th><th>f_thumb</th><th>f_index</th></tr></thead><tbody>${rows.map(rw => `<tr>${rw.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
      <div class="panel"><div class="ph"><h2>${L('拧紧事件', 'Tightening events')}</h2><span class="sp mute mono" style="font-size:12px">${L('目标', 'target')} ${D.tgt} N·m</span></div><div class="tw"><table class="dt"><thead><tr><th>#</th><th>${L('时间', 'time')}</th><th>${L('峰值', 'peak')} N·m</th><th>${L('转角', 'angle')} °</th><th>${L('结果', 'result')}</th></tr></thead><tbody>${D.bolts.map(x => `<tr><td>${x.k}</td><td>${fmtT(x.t)}</td><td>${x.pk.toFixed(1)}</td><td>${x.ang.toFixed(0)}</td><td style="color:${x.ok ? 'var(--acc)' : 'var(--warn)'}">${x.ok ? L('达标', 'in spec') : L('复核', 'recheck')}</td></tr>`).join('')}</tbody></table></div>
        <div class="ph" style="border-top:1px solid var(--line)"><h2>${L('文件', 'Files')}</h2></div><div class="files">${[['videos/observation.images.head_left.mp4', sz(0, 5.2)], ['videos/observation.images.head_right.mp4', sz(0, 5.2)], ['videos/observation.images.wrist_left.mp4', sz(0, 3.9)], ['videos/observation.images.wrist_right.mp4', sz(0, 3.9)], ['data/chunk-000/file-000.parquet', sz(0, .35)], ['audio/contact_mics.flac', sz(0, .9)], ['meta/segments.parquet', '6 KB']].map(([a, v]) => `<span>${esc(a)}</span><span>${esc(v)}</span>`).join('')}</div></div>
    </div>`;
  const sets = {tq: [[D.torque, '#00E08A', 1]], fz: [[D.force[0], '#FF9F43'], [D.force[1], '#FFD08A'], [D.force[2], '#FF6B5B']], gy: [[D.gyro[0], '#5CC8FF'], [D.gyro[1], '#7BE0C3'], [D.gyro[2], '#B9A7FF']], au: [[D.audio, '#E0C341', 1]]};
  const draw = () => $$('#sim canvas[data-ch]').forEach(cv => drawSim(cv, sets[cv.dataset.ch], D, cv.dataset.ch === 'tq' ? {min: 0, max: D.tgt * 1.15, ref: D.tgt, refLabel: L('目标 ', 'target ') + D.tgt} : {}));
  draw(); if (!renderSim.ro) { renderSim.ro = new ResizeObserver(() => { if ($('#v-sim').classList.contains('on')) renderSim.redraw && renderSim.redraw(); }); renderSim.ro.observe($('#sim')); } renderSim.redraw = draw;
  renderSim.cur = e;
}
$('#sim').addEventListener('click', ev => { const t = ev.target.closest('[data-go],[data-dl],[data-add]'); if (!t) return; const e = renderSim.cur;
  if (t.dataset.go) return navTo(t.dataset.go);
  if (t.dataset.dl) return toast(L(`示意链接：演示环境不提供 ${e.id} 的下载`, `Illustrative link: ${e.id} is not downloadable in the demo`));
  if (t.dataset.add) addToSlice({label: e.id, h: e.len / 60, n: 1}); });

/* ================= credits ================= */
function renderFoot() {
  $('#footnote').textContent = L('品牌名称和车辆照片仅用于标识车型，不代表品牌方认可；车型覆盖数据为示意。样例片段分别来自 RoboMoCap 和 RoboCap-10k（CC BY 4.0）。', 'Brand names and vehicle photos only identify models and imply no endorsement; coverage figures are illustrative. Sample episodes from RoboMoCap and RoboCap-10k (CC BY 4.0).');
  $('#crbtn').textContent = L('图片来源', 'Photo credits'); $('#crh').textContent = L('图片来源（Wikimedia Commons）', 'Photo credits (Wikimedia Commons)');
  $('#crlist').innerHTML = Object.entries(CARS).map(([k, p]) => `<div><span class="mono" style="color:var(--mute)">${esc(k)}</span> · ${esc(p.title)} — ${L('作者', 'by')} ${esc(p.artist)} · <a href="${esc(p.license_url || '#')}" target="_blank" rel="noopener">${esc(p.license)}</a> · <a href="${esc(p.source)}" target="_blank" rel="noopener">${L('原图', 'source')}</a></div>`).join('') + `<div style="margin-top:10px">${L('照片经缩放和裁切显示。', 'Photos are shown resized and cropped.')}</div>`;
}
$('#crbtn').onclick = () => $('#credits').classList.add('on'); $('#crx').onclick = () => $('#credits').classList.remove('on');
$('#credits').addEventListener('click', e => { if (e.target.id === 'credits') $('#credits').classList.remove('on'); });

/* ================= router ================= */
function route() {
  const [path] = location.hash.slice(1).split('?'), parts = (path || '/').split('/').filter(Boolean), v = parts[0] || 'home';
  $$('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === (v === 'sim' ? 'search' : v === 'robocap' ? 'episode' : v)));
  if (v !== 'episode' && EP.playing) setPlay(false);
  if (window.heroEnter) v === 'home' ? heroEnter() : heroLeave();
  if (v === 'browse') { B.b = parts[1] || null; B.s = parts[2] || null; B.g = parts[3] ? decodeURIComponent(parts[3]) : null; if (!B.g) B.sys = null; renderBrowse(); }
  if (v === 'search') renderSearch();
  if (v === 'episode') { epInit(); }
  if (window.FTRoboCap) v === 'robocap' ? window.FTRoboCap.enter(LANG) : window.FTRoboCap.leave();
  if (v === 'slice') renderSlice();
  if (v === 'sim') renderSim(decodeURIComponent(parts[1] || ''));
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
CART = [{label: 'BMW 3 Series G20 · Brakes', f: {b: 'bmw', s: '3', g: 'G20', sys: 'brake'}}, {label: 'Toyota Camry XV70 · Suspension & steering', f: {b: 'toyota', s: 'camry', g: 'XV70', sys: 'susp'}}].map(it => { const v = agg(x => recOk(x, {mods: [], ...it.f})); return {...it, h: v.h, n: v.n}; });
$('#cartn').textContent = CART.length;
F = {mods: []};
window.FX = {SYS, R, TASKS, BI, BRANDS, agg, groupBy, L, nm, fh, fn, esc, $, $$, runSearch};
applyI18n(); renderFoot(); route();
}
