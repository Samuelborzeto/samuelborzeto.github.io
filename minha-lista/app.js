{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY = 'minhalista.v1';
const APP_V = '20';
const APP_DATE = '03/12/2026';
const STATUS = [['quero','Quero ver'],['assistindo','Assistindo'],['pausado','Pausado'],['concluido','Concluído'],['platinado','Platinado'],['largado','Largado']];
const GNAME = {quero:'Quero jogar', assistindo:'Jogando', pausado:'Pausado', concluido:'Zerado', platinado:'Platinado', largado:'Largado'};
const isGame = it => it && it.type === 'jogo';
const sname = it => isGame(it) ? GNAME[it.status] : SNAME[it.status];
const statusList = game => game ? STATUS.map(([k])=>[k, GNAME[k]]) : STATUS.filter(([k])=>k!=='platinado');
const SNAME = Object.fromEntries(STATUS);
const TYPES = [['filme','Filme'],['serie','Série'],['anime','Anime'],['jogo','Jogo']];
const TNAME = Object.fromEntries(TYPES);
const DEF_PLAT = ['Cinema','Netflix','Prime Video','Disney+','Max','Crunchyroll','Globoplay','Apple TV+','Paramount+','YouTube','Outra'];
const DEF_GPLAT = ['PS5','PS4','Xbox Series','Xbox One','Nintendo Switch','PC (Steam)','PC (Epic)','PC (Game Pass)','Celular','Outra'];
const RAWG_MAP = {'PlayStation 5':'PS5','PlayStation 4':'PS4','Xbox Series S/X':'Xbox Series','Xbox One':'Xbox One','Nintendo Switch':'Nintendo Switch','PC':'PC (Steam)','iOS':'Celular','Android':'Celular','macOS':'PC (Steam)','Linux':'PC (Steam)'};
const PROV_MAP = {'Amazon Prime Video':'Prime Video','Amazon Prime Video with Ads':'Prime Video','Disney Plus':'Disney+','Apple TV Plus':'Apple TV+','Apple TV':'Apple TV+','Paramount Plus':'Paramount+','HBO Max':'Max','Netflix Standard with Ads':'Netflix','Netflix basic with Ads':'Netflix'};
const IMG = 'https://image.tmdb.org/t/p/w342';
const ANI_OK = new Set(['TV','TV_SHORT','ONA']);

/* textos e detalhes de cada tema */
const SKINS = {
  cinema:  {name:'Sala de cinema', brand:'Minha Lista', count:n=>`${n} ${n===1?'título':'títulos'}`, kick:'Assistindo agora', more:'Continuar', paused:'Pausados', plus:'+1 episódio', done:'Marcar como concluído', plusG:'+1 hora', doneG:'Zerei!', kickG:'Jogando agora', navW:'Assistindo', navL:'Lista', theme:'#0b0b10', sw:'background:radial-gradient(120% 90% at 70% 0%,#5b2a86,#0b0b10);color:#fff;font-family:Sora,sans-serif;font-weight:800'},
  locadora:{name:'Locadora', brand:'Minha Locadora', count:n=>`${n} ${n===1?'FITA':'FITAS'}`, kick:'No videocassete agora', more:'Na prateleira', paused:'Devolvidas pela metade', plus:'+1 episódio', done:'Devolver: concluído', plusG:'+1 hora', doneG:'Zerei!', kickG:'No console agora', navW:'Assistindo', navL:'Prateleira', theme:'#ffd400', sw:'background:#1d3fbf;color:#ffd400;font-family:Anton,Impact,sans-serif;text-transform:uppercase'},
  manga:   {name:'Mangá', brand:'Minha Lista', count:n=>`VOL. ${n}`, kick:'', more:'Continua…', paused:'Em hiato', plus:'+1 EP!', done:'FIM!', plusG:'+1 HORA!', doneG:'ZEREI!', kickG:'', navW:'Assistindo', navL:'Lista', theme:'#f6f3ea', sw:'background:radial-gradient(circle,rgba(0,0,0,.3) 1px,transparent 1.3px) 0 0/5px 5px,#f6f3ea;color:#111;font-family:\'Dela Gothic One\',Impact,sans-serif;border-bottom:3px solid #111'},
  neon:    {name:'Neon Sunset', brand:'Minha Lista', count:n=>`${n} ${n===1?'título':'títulos'}`, kick:'Assistindo agora', more:'Continuar', paused:'Pausados', plus:'+1 episódio', done:'Marcar como concluído', plusG:'+1 hora', doneG:'Zerei!', kickG:'Jogando agora', navW:'Assistindo', navL:'Lista', theme:'#ff4fa3', sw:'background:linear-gradient(160deg,#ff8a3d,#ff4fa3 45%,#5b1f8f);color:#fff;font-family:Bungee,Impact,sans-serif', hero:'cinema'},
  pixel:   {name:'8-bit', brand:'MINHA LISTA', count:n=>`x${n}`, kick:'PLAYER 1', more:'CONTINUAR?', paused:'JOGO SALVO', plus:'+1 EP', done:'FIM', plusG:'+1 HORA', doneG:'ZERADO!', kickG:'PLAYER 1', navW:'Assistindo', navL:'Lista', theme:'#d82800', sw:'background:#10106a;color:#f8b800;font-family:\'Press Start 2P\',monospace;font-size:9px;line-height:1.5;border-bottom:3px solid #fff', hero:'manga'},
  revista: {name:'Revista', brand:'Minha Lista', count:n=>`Nº ${n}`, kick:'Vendo agora', start:'Começar a ver', more:'Em andamento', paused:'Na gaveta', plus:'+1 episódio', done:'Terminei', plusG:'+1 hora', doneG:'Zerei', kickG:'Jogando agora', navW:'Assistindo', navL:'Arquivo', theme:'#f3efe6', sw:'background:#f3efe6;color:#16140f;font-family:Fraunces,Georgia,serif;font-style:italic;font-weight:600;border-bottom:2px solid #d4361e', hero:'cinema'},
  rpg:     {name:'RPG', brand:'Minha Lista', count:n=>`${n} no inventário`, kick:'Missão atual', start:'Aceitar missão', startG:'Aceitar missão', more:'Missões em andamento', paused:'Missões pausadas', plus:'+1 episódio', done:'Missão cumprida', plusG:'+1 hora', doneG:'Missão cumprida', kickG:'Missão atual', navW:'Assistindo', navL:'Inventário', theme:'#10206a', sw:'background:linear-gradient(180deg,#2b4cb0,#10206a);color:#ffd75e;font-family:Cinzel,Georgia,serif;font-weight:700;border-bottom:3px solid #e8e8ff', hero:'locadora'}
};
const SKIN_ORDER = ['cinema','locadora','manga','neon','pixel','rpg'];
const SPINES = [['#14141a','#fff','#36c98a'],['#ff3b30','#fff','#fff'],['#f4ead2','#14141a','#f2a93b'],['#0d1f66','#fff','#58a6ff'],['#2a9d5c','#fff','#ffd400'],['#f2a93b','#14141a','#14141a']];

/* perfis: cada um tem a própria lista; o perfil 'main' usa as chaves antigas */
const MKEY = 'minhalista.meta';
function loadMeta(){
  let m = null; try{ m = JSON.parse(localStorage.getItem(MKEY)); }catch(e){}
  if(!m || !Array.isArray(m.profiles) || !m.profiles.length) m = {profiles:[{id:'main', name:'Eu'}], cur:'main', at:0, gone:{}};
  if(!m.profiles.some(p => p.id === 'main')) m.profiles.unshift({id:'main', name:'Eu'});
  if(!m.profiles.some(p => p.id === m.cur)) m.cur = 'main';
  m.gone = m.gone || {};
  return m;
}
let PM = loadMeta();
const saveMeta = () => { try{ localStorage.setItem(MKEY, JSON.stringify(PM)); }catch(e){} };
const LK = (id = PM.cur) => id === 'main' ? KEY : KEY + ':' + id;
const IK = (id = PM.cur) => id === 'main' ? 'db' : 'db:' + id;
const curProf = () => PM.profiles.find(p => p.id === PM.cur) || PM.profiles[0];
const SHARED = ['tmdbKey','rawgKey','syncToken','gistId'];
const blank = () => ({items:[], settings:{tmdbKey:'', rawgKey:'', platforms:DEF_PLAT.slice(), gamePlatforms:DEF_GPLAT.slice(), lastRefresh:0, lastBackup:0, skin:'cinema'}});
const shape = d => d && Array.isArray(d.items) ? {items:d.items, settings:Object.assign(blank().settings, d.settings), savedAt:d.savedAt||0, deleted:d.deleted||{}, log:d.log||[]} : null;
function load(id){
  try{ const d = shape(JSON.parse(localStorage.getItem(LK(id)))); if(d) return d; }catch(e){}
  return blank();
}
let db = load();
let persistAsked = false;
/* armazenamento principal: IndexedDB (sem o limite de ~5 MB); o localStorage fica como cópia reserva */
const IDB = {
  h: null,
  open(){ return this.h || (this.h = new Promise((ok, no) => { const q = indexedDB.open('minha-lista', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); })); },
  async get(k){ const d = await this.open(); return new Promise((ok, no) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); },
  async set(k, v){ const d = await this.open(); return new Promise((ok, no) => { const tx = d.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); }); },
  async del(k){ const d = await this.open(); return new Promise((ok, no) => { const tx = d.transaction('kv', 'readwrite'); tx.objectStore('kv').delete(k); tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); }); }
};
let saveTimer = null;
function save(){ saveLocal(); scheduleSync(); }
function saveLocal(){
  db.savedAt = Date.now();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveTimer = null; writeNow().catch(() => toast('Não consegui salvar no aparelho')); }, 120);
  if(!persistAsked && navigator.storage && navigator.storage.persist){ persistAsked = true; navigator.storage.persist().catch(()=>{}); }
}
function writeNow(){
  const json = JSON.stringify(db);
  try{ if(json.length < 4.5e6) localStorage.setItem(LK(), json); else localStorage.removeItem(LK()); }catch(e){}
  return IDB.set(IK(), JSON.parse(json));
}
window.addEventListener('pagehide', () => { if(saveTimer){ clearTimeout(saveTimer); saveTimer = null; writeNow().catch(()=>{}); } });

const ui = {view: db.items.some(i=>i.status==='assistindo') ? 'assistindo' : 'lista', status:'todos', type:'todos', plat:'', sort:'recente', q:'', src:'all', results:[], searching:false, lastQ:'', share:null, imp:null};
let draft = null, draftNew = false, delArm = false, installEvt = null;
const S = () => SKINS[db.settings.skin] || SKINS.cinema;

let tt;
let undoFn = null;
function toast(msg, undo){
  const t = $('#toast');
  undoFn = undo || null;
  t.innerHTML = esc(msg) + (undo ? ' <button id="undoBtn" type="button">Desfazer</button>' : '');
  t.classList.toggle('act', !!undo);
  t.classList.add('show'); clearTimeout(tt);
  tt = setTimeout(()=>{ t.classList.remove('show','act'); undoFn = null; }, undo ? 5000 : 2600);
}
function dropItems(ids){
  const set = new Set(ids); db.deleted = db.deleted || {};
  ids.forEach(id => db.deleted[id] = Date.now());
  db.items = db.items.filter(i => !set.has(i.id));
}
function snapshotMany(list){
  const snap = JSON.stringify(list); const L = (db.log||[]).length;
  return () => { if(db.log && db.log.length > L) db.log.length = L; JSON.parse(snap).forEach(back => { if(db.deleted) delete db.deleted[back.id]; const i = db.items.findIndex(x => x.id === back.id); if(i >= 0) db.items[i] = back; else db.items.push(back); }); save(); render(); toast('Desfeito'); };
}
function snapshot(it){
  const snap = JSON.stringify(it); const L = (db.log||[]).length;
  return () => { if(db.log && db.log.length > L) db.log.length = L; const i = db.items.findIndex(x => x.id === it.id); const back = JSON.parse(snap); if(db.deleted) delete db.deleted[back.id]; if(i >= 0) db.items[i] = back; else db.items.push(back); save(); render(); if(ui.infoId) renderInfo(); toast('Desfeito'); };
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const hash = s => { let h = 0; for(const c of String(s||'')) h = (h*31 + c.charCodeAt(0)) >>> 0; return h; };
const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const poster = it => `<span class="ph" style="--h:${hash(it.title)%360}">${esc(it.title||'?')}</span>` + (it.poster ? `<img src="${esc(it.poster)}" alt="" loading="lazy" onerror="this.remove()">` : '');

function applySkin(){
  const k = SKINS[db.settings.skin] ? db.settings.skin : 'cinema';
  document.documentElement.dataset.skin = k;
  $('#themeColor').setAttribute('content', SKINS[k].theme);
  $('#brand').textContent = SKINS[k].brand;
  profBadge();
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = SKINS[k][el.dataset.t]);
}
function setSkin(k){ db.settings.skin = k; save(); applySkin(); render(); toast(`Tema: ${SKINS[k].name}`); }

function prog(it){
  if(isGame(it)){
    if(!it.track) return null;
    const h = +it.hours || 0, pc = Math.min(100, +it.pct || 0);
    return {game:true, cur:0, multi:false, watched:h, eps:0, label:`${h}h${pc ? ' · '+pc+'%' : ''}`, long:`${h} ${h===1?'hora jogada':'horas jogadas'}${pc ? ' · '+pc+'%' : ''}`, pct:pc/100, spct:pc/100, done:false};
  }
  if(!it.track || !it.seasons || !it.seasons.length) return null;
  let total = 0, w = 0, unknown = false, known = 0;
  it.seasons.forEach(s => { const e = +s.eps || 0; if(!e){ unknown = true; return; } known++; total += e; w += Math.min(+s.watched||0, e); });
  let cur = it.seasons.findIndex(s => !(+s.eps) || (+s.watched||0) < +s.eps);
  if(cur < 0) cur = it.seasons.length - 1;
  const s = it.seasons[cur];
  const multi = it.seasons.length > 1;
  return {cur, season:s, multi, watched:+s.watched||0, eps:+s.eps||0,
    label: `${multi ? 'T'+(cur+1)+' · ' : ''}E${s.watched||0}${+s.eps ? '/'+s.eps : ''}`,
    long: `${multi ? 'Temporada '+(cur+1)+' · ' : ''}Episódio ${s.watched||0}`,
    pct: total ? Math.min(1, w/total) * known / it.seasons.length : 0,
    spct: +s.eps ? Math.min(1,(+s.watched||0)/(+s.eps)) : 0,
    done: !unknown && total > 0 && w >= total};
}
function airTxt(it, short){
  if(!it.airing || !it.airing.at || it.airing.at < Date.now() - 864e5) return '';
  const d = new Date(it.airing.at);
  const dia = d.toLocaleDateString('pt-BR',{weekday:'short', day:'2-digit', month:'2-digit'});
  return short ? dia : `${it.airing.label} sai ${dia}`;
}
const SHOW_ST = {'Canceled':'cancelada', 'CANCELLED':'cancelada', 'Ended':'encerrada', 'FINISHED':'encerrada', 'Returning Series':'continua', 'In Production':'em produção', 'HIATUS':'em hiato'};
const showSt = it => it.type === 'filme' || isGame(it) ? '' : SHOW_ST[it.showStatus] || '';
function meta(it){ return [TNAME[it.type], it.platform, it.year, showSt(it) === 'cancelada' ? 'cancelada' : ''].filter(Boolean).join(' · '); }
function idleDays(it){ return it.status === 'pausado' && it.updatedAt ? Math.floor((Date.now() - it.updatedAt) / 864e5) : 0; }
function catGone(it){ return it.cat && !it.cat.has && it.platform && it.catOk !== JSON.stringify(it.cat.now); }
function catTxt(it){ return catGone(it) ? `saiu da ${it.platform}` : ''; }
function idleTxt(it){ const d = idleDays(it); return d >= 7 ? `parado há ${d} dias` : ''; }

const trimLog = L => L.length > 6000 ? L.filter((e, i) => e.k === 'note' || i >= L.length - 6000) : L;
function logEv(id, k, n, x){ db.log = db.log || []; const e = {t: Date.now(), id, k, n: n || 1}; if(x) e.x = x; db.log.push(e); db.log = trimLog(db.log); }
const DONE = st => st === 'concluido' || st === 'platinado';
function plusOne(it){
  const p = prog(it); if(!p) return;
  const undo = snapshot(it);
  if(p.game){
    it.hours = (+it.hours||0) + 1; logEv(it.id, 'h');
    if(it.status === 'quero' || it.status === 'pausado') it.status = 'assistindo';
    it.updatedAt = Date.now(); save(); render(); if(ui.infoId) renderInfo(); toast(`${it.title}: ${prog(it).label}`, undo); return;
  }
  const s = it.seasons[p.cur];
  if(+s.eps && (+s.watched||0) >= +s.eps){ toast('Tudo assistido'); return; }
  s.watched = (+s.watched||0) + 1; logEv(it.id, 'ep');
  if(it.status === 'quero' || it.status === 'pausado') it.status = 'assistindo';
  it.updatedAt = Date.now();
  const np = prog(it);
  if(np.done){ it.status = 'concluido'; it.doneAt = Date.now(); logEv(it.id, 'done'); toast(`${it.title}: concluído`, undo); }
  else toast(`${it.title}: ${np.label}`, undo);
  save(); render(); if(ui.infoId) renderInfo();
}
const WHY = [['enjoei','Enjoei'],['cansei','Cansei'],['ruim','Achei ruim'],['tempo','Sem tempo'],['outro','Outro motivo']];
const whyName = k => (WHY.find(w => w[0] === k) || [])[1] || '';
function askWhy(it){
  pickFn = null;
  $('#pick').innerHTML = `<div class="box"><b class="hf">Por que largou ${esc(it.title)}?</b><span class="note">Aparece nos detalhes e nas estatísticas.</span>
    <div class="opts">${WHY.map(([k,n]) => `<button class="btn ${it.why === k ? '' : 'sec'}" data-why="${k}" data-whyid="${esc(it.id)}">${n}</button>`).join('')}</div>
    <button class="btn sec wide" data-pcancel="1">Pular</button></div>`;
  $('#pick').classList.add('open');
}
function startItem(it){ const undo = snapshot(it); applyStatus(it, 'assistindo'); save(); render(); if(ui.infoId) renderInfo(); toast(`${it.title}: ${sname(it)}`, undo); }
function markDone(it){ const undo = snapshot(it); it.status = 'concluido'; it.updatedAt = it.doneAt = Date.now(); logEv(it.id, 'done'); save(); render(); if(ui.infoId) renderInfo(); toast(`${it.title}: ${isGame(it) ? 'zerado' : 'concluído'}`, undo); }

/* ---------- telas ---------- */
function render(){
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === ui.view));
  $('#count').textContent = db.items.length ? S().count(db.items.length) : '';
  $('#q').style.display = (ui.view === 'lista') ? '' : 'none';
  const m = $('#main');
  if(ui.view === 'assistindo') m.innerHTML = vWatching();
  else if(ui.view === 'lista') m.innerHTML = vList();
  else if(ui.view === 'add') m.innerHTML = vAdd();
  else m.innerHTML = vSettings();
}
const matchQ = it => !ui.q || norm(it.title + ' ' + (it.original||'')).includes(norm(ui.q));

function heroBtn(it, cls){
  const p = prog(it);
  const g = isGame(it);
  if(it.status === 'quero') return `<button class="big ${cls||''}" data-start="${esc(it.id)}">${esc(g ? (S().startG || 'Começar a jogar') : (S().start || 'Começar'))}</button>`;
  return p ? `<button class="big ${cls||''}" data-plus="${esc(it.id)}">${esc(g ? S().plusG : S().plus)}</button>`
           : `<button class="big ${cls||''}" data-done="${esc(it.id)}">${esc(g ? S().doneG : S().done)}</button>`;
}
function heroCinema(it){
  const p = prog(it), a = airTxt(it);
  return `<section class="hero-c" style="${heroStyle(it)}"><div class="glow"></div><button class="heroswap" data-heroswap="1" aria-label="Trocar o destaque"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 4 3 8l4 4M3 8h13a4 4 0 0 1 4 4M17 20l4-4-4-4M21 16H8a4 4 0 0 1-4-4"/></svg><span>${db.settings.heroId === it.id ? 'Fixado' : 'Trocar'}</span></button><div class="in">
    <div class="top"><button class="card poster" data-open="${esc(it.id)}" aria-label="Abrir ${esc(it.title)}">${poster(it)}</button>
      <div><div class="kick">${esc((it.status !== 'assistindo' ? sname(it) : isGame(it) ? S().kickG : S().kick).toUpperCase())}</div><h3>${esc(it.title)}</h3><div class="meta">${esc(meta(it))}</div></div></div>
    ${p ? `<div><div class="prow"><b>${esc(p.long)}</b><span class="meta">${p.eps ? `${p.watched} de ${p.eps}` : ''}</span></div>
      <div class="track" style="margin-top:8px"><i style="width:${Math.round((p.eps?p.spct:p.pct)*100)}%"></i></div></div>` : ''}
    ${a ? `<div class="air">${esc(a)}</div>` : ''}
    ${heroBtn(it)}</div></section>`;
}
function heroLocadora(it){
  const p = prog(it), a = airTxt(it);
  const n = p && p.eps && p.eps <= 24 ? p.eps : 0;
  const segs = n ? `<div class="segs" aria-label="${p.watched} de ${p.eps} episódios">${Array.from({length:n},(_,i)=>`<span class="${i<p.watched?'on':''}"></span>`).join('')}</div>`
    : p ? `<div class="track" style="background:#dfe3f3"><i style="width:${Math.round(p.pct*100)}%;background:#1d3fbf"></i></div>` : '';
  const stk = it.airing && a ? 'LANÇAMENTO' : (it.rating >= 5 ? 'CLÁSSICO' : '');
  return `<span class="label hf">${esc(it.status !== 'assistindo' ? sname(it) : isGame(it) ? S().kickG : S().kick)}</span>
  <section class="hero-l"><button class="heroswap" data-heroswap="1" aria-label="Trocar o destaque"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 4 3 8l4 4M3 8h13a4 4 0 0 1 4 4M17 20l4-4-4-4M21 16H8a4 4 0 0 1-4-4"/></svg><span>${db.settings.heroId === it.id ? 'Fixado' : 'Trocar'}</span></button><button class="card poster" data-open="${esc(it.id)}" aria-label="Abrir ${esc(it.title)}">${poster(it)}${stk?`<span class="sticker">${stk}</span>`:''}</button>
    <div class="info"><h3>${esc(it.title)}</h3><span class="meta">${esc(meta(it))}</span>
      ${p ? `<b style="font-size:15px">${esc(p.label)}</b>${segs}` : ''}
      ${a ? `<span class="air" style="font-size:12px;font-weight:700">${esc(a)}</span>` : ''}
      ${heroBtn(it)}</div></section>`;
}
function heroManga(it){
  const p = prog(it), a = airTxt(it, true);
  const bubble = p && p.game ? `Jogando!<br>${p.watched}h` : p ? (p.eps ? `Episódio ${p.watched}!<br>Faltam ${Math.max(0,p.eps-p.watched)}` : `Episódio ${p.watched}!`) : `${esc(sname(it))}!`;
  const num = p && p.game ? (it.pct ? `${Math.min(100,+it.pct)}%` : `${p.watched}h`) : p ? (p.eps ? `${p.watched}/${p.eps}` : `${p.watched}`) : esc((TNAME[it.type]||'').toUpperCase());
  const red = a ? `<span class="sm">PRÓXIMO</span><b>${esc(a.toUpperCase())}</b>` : `<span class="sm">${esc((it.platform||'SEM PLATAFORMA').toUpperCase())}</span><b>${esc(sname(it).toUpperCase())}</b>`;
  return `<section class="hero-m"><button class="heroswap" data-heroswap="1" aria-label="Trocar o destaque"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 4 3 8l4 4M3 8h13a4 4 0 0 1 4 4M17 20l4-4-4-4M21 16H8a4 4 0 0 1-4-4"/></svg><span>${db.settings.heroId === it.id ? 'Fixado' : 'Trocar'}</span></button>
    <button class="p1" data-open="${esc(it.id)}" aria-label="Abrir ${esc(it.title)}"><span class="poster">${poster(it)}</span><b>${esc(it.title)}</b></button>
    <div class="p2"><div class="bubble">${bubble}</div><div><div class="sm">${p && p.multi ? 'TEMPORADA '+(p.cur+1) : esc((TNAME[it.type]||'').toUpperCase())}</div><div class="num">${num}</div></div></div>
    <div class="p3">${red}</div>
    ${heroBtn(it,'p4')}
  </section>`;
}
function miniCard(it){
  const p = prog(it);
  return `<div class="mini"><button class="card" data-open="${esc(it.id)}"><span class="poster">${poster(it)}${p?`<span class="bar"><i style="width:${Math.round(p.pct*100)}%"></i></span>`:''}</span>
    <div class="ct">${esc(it.title)}</div><div class="cm">${esc(p ? p.label : meta(it))}</div>${idleTxt(it) ? `<div class="idle">${esc(idleTxt(it))}</div>` : ''}</button>
    ${p ? `<button class="plus-s" data-plus="${esc(it.id)}" aria-label="Mais 1 em ${esc(it.title)}">${p.game ? '+1h' : '+1'}</button>` : ''}</div>`;
}
function spine(it){
  const [bg, fg, mark] = SPINES[hash(it.title) % SPINES.length];
  const p = prog(it);
  return `<div class="spine" style="background:${bg};color:${fg}"><span class="bar2" style="background:${mark}"></span>
    <button class="nm" data-open="${esc(it.id)}" style="background:none;border:0;color:inherit;text-align:left;padding:8px 0">${esc(it.title)}</button>
    <span class="pg" style="color:${fg==='#fff'?'#ffd400':'#14141a'}">${esc(p ? p.label : sname(it).toUpperCase())}${idleDays(it) >= 7 ? `<br><small style="font-weight:600;opacity:.8">${idleDays(it)} dias parado</small>` : ''}</span>
    ${p ? `<button class="p1b" data-plus="${esc(it.id)}" aria-label="Mais 1 em ${esc(it.title)}">${p.game ? '+1h' : '+1'}</button>` : ''}</div>`;
}
function backupBanner(){
  const lb = db.settings.lastBackup || 0;
  if(db.items.length < 5 || Date.now() - lb < 14*864e5) return '';
  const quando = lb ? `Último backup em ${new Date(lb).toLocaleDateString('pt-BR')}.` : 'Você ainda não fez backup.';
  return `<div class="banner bk"><span>${quando} A lista fica só neste celular.</span><button class="btn sec" id="bkNow">Fazer backup</button></div>`;
}
function vWatching(){
  const by = (a,b)=>(b.updatedAt||0)-(a.updatedAt||0);
  const w = db.items.filter(i => i.status === 'assistindo').sort(by);
  const pz = db.items.filter(i => i.status === 'pausado').sort(by);
  const gone = db.items.filter(i => ['quero','assistindo','pausado'].includes(i.status) && catGone(i));
  const soon = db.items.filter(i => i.status !== 'concluido' && i.status !== 'largado' && i.airing && i.airing.at > Date.now() - 864e5 && i.airing.at < Date.now() + 7*864e5).sort((a,b)=>a.airing.at-b.airing.at);
  const pinned = db.settings.heroId && db.items.find(i => i.id === db.settings.heroId && !['concluido','platinado','largado'].includes(i.status));
  if(pinned){ const rm = x => x.id !== pinned.id; w.splice(0, w.length, pinned, ...w.filter(rm)); pz.splice(0, pz.length, ...pz.filter(rm)); }
  if(!w.length && !pz.length && nextUp()) { const nx = nextUp(); return `<h2 class="hf">Próximo da fila</h2><div class="upnext"><button class="card poster" data-open="${esc(nx.id)}" aria-label="Abrir ${esc(nx.title)}">${poster(nx)}</button><div class="info"><div class="t">${esc(nx.title)}</div><div class="meta">${esc(meta(nx))}</div></div><button class="btn" data-start="${esc(nx.id)}">${isGame(nx) ? 'Jogar' : 'Começar'}</button></div>` + backupBanner(); }
  if(!w.length && !pz.length) return backupBanner() + `<div class="empty"><b class="hf">Nada em andamento</b>Abra um título da lista e marque "Assistindo" (ou "Jogando"), ou adicione um novo no botão +.${db.items.length ? '<br><br><button class="btn" data-dice="1">O que eu vejo hoje?</button>' : ''}</div>`;
  const skin = db.settings.skin;
  const [hero, ...rest] = w.length ? w : [pz.shift()].filter(Boolean);
  const hk = (SKINS[skin] && SKINS[skin].hero) || skin;
  let html = hero ? (hk === 'locadora' ? heroLocadora(hero) : hk === 'manga' ? heroManga(hero) : heroCinema(hero)) + heroExtras(hero) : '';
  const list = arr => skin === 'locadora' ? arr.map(spine).join('') : `<div class="row-scroll">${arr.map(miniCard).join('')}</div>`;
  if(rest.length) html += `<h2 class="hf"><span class="h2t">${esc(S().more)}</span><small>${rest.length}</small></h2>${list(rest)}`;
  if(pz.length) html += `<h2 class="hf"><span class="h2t">${esc(S().paused)}</span><small>${pz.length}</small></h2>${list(pz)}`;
  const nx = nextUp();
  if(nx) html += `<h2 class="hf">Próximo da fila</h2><div class="upnext"><button class="card poster" data-open="${esc(nx.id)}" aria-label="Abrir ${esc(nx.title)}">${poster(nx)}</button>
    <div class="info"><div class="t">${esc(nx.title)}</div><div class="meta">${esc(meta(nx))}</div></div><button class="btn" data-start="${esc(nx.id)}">${isGame(nx) ? 'Jogar' : 'Começar'}</button></div>`;
  html += backupBanner();
  if(gone.length) html += `<h2 class="hf">Mudou de catálogo</h2>${gone.map(it => `<div class="rowx"><button class="card poster" data-open="${esc(it.id)}">${poster(it)}</button><div class="info"><div class="t">${esc(it.title)}</div>
    <div class="air">Saiu da ${esc(it.platform)}. ${it.cat.now.length ? 'Agora em: ' + esc(it.cat.now.slice(0,3).join(', ')) : 'Não está em nenhuma assinatura no momento.'}</div>
    <div class="catact">${it.cat.now.length ? `<button class="btn" data-catswap="${esc(it.id)}">Trocar para ${esc(it.cat.now[0])}</button>` : ''}<button class="btn sec" data-catok="${esc(it.id)}">Ok</button></div></div></div>`).join('')}`;
  if(soon.length) html += `<h2 class="hf">Sai essa semana<small><button class="linkbtn" data-ics="1">Mandar para a agenda</button></small></h2>${soon.map(it=>`<div class="rowx"><button class="card poster" data-open="${esc(it.id)}">${poster(it)}</button><div class="info"><div class="t">${esc(it.title)}</div><div class="air">${esc(airTxt(it))}</div></div></div>`).join('')}`;
  return html;
}
function queue(){
  return db.items.filter(i => i.status === 'quero').sort((a,b) => (a.order ?? 1e12) - (b.order ?? 1e12) || (a.addedAt||0) - (b.addedAt||0));
}
function normQueue(){ queue().forEach((it, i) => it.order = i); }
function moveQueue(id, dir){
  const q = queue(); const i = q.findIndex(x => x.id === id); const j = i + dir;
  if(i < 0 || j < 0 || j >= q.length) return;
  [q[i], q[j]] = [q[j], q[i]]; q.forEach((it, k) => it.order = k); save(); render();
}
function setNext(id){
  const it = db.items.find(i => i.id === id); if(!it) return;
  const on = !it.next; db.items.forEach(i => { if(i.next) i.next = false; });
  if(on){ it.next = true; const q = queue().filter(x => x.id !== id); [it, ...q].forEach((x, k) => x.order = k); }
  save(); render(); toast(on ? `${it.title}: próximo da fila` : 'Próximo desmarcado');
}
function nextUp(){ const q = queue(); return q.find(i => i.next) || q[0]; }
function vList(){
  const plats = [...new Set(db.items.map(i=>i.platform).filter(Boolean))].sort();
  let items = db.items.filter(i => (ui.status==='todos' || i.status===ui.status) && (ui.type==='todos' || i.type===ui.type) && (!ui.plat || i.platform===ui.plat) && (!ui.tag || (i.tags||[]).includes(ui.tag)) && matchQ(i));
  const tags = allTags();
  const sel = ui.sel;
  const sorters = {recente:(a,b)=>(b.updatedAt||0)-(a.updatedAt||0), nome:(a,b)=>a.title.localeCompare(b.title,'pt-BR'), nota:(a,b)=>(b.rating||0)-(a.rating||0)};
  items.sort(sorters[ui.sort]);
  const qmode = ui.status === 'quero' && ui.sort === 'recente' && !sel;
  if(qmode) items = queue().filter(i => items.includes(i));
  const chips = [['todos','Todos'], ...statusList(ui.type==='jogo')].filter(([k]) => k !== 'platinado' || ui.type==='jogo' || db.items.some(i=>i.status==='platinado')).map(([k,n]) => {
    const c = k==='todos' ? db.items.length : db.items.filter(i=>i.status===k).length;
    return `<button class="chip ${ui.status===k?'on':''}" data-fs="${k}">${n} ${c}</button>`;
  }).join('');
  const lay = db.settings.listLayout || 'linhas';
  const ck = it => sel ? `<span class="selck ${sel.has(it.id)?'on':''}" aria-hidden="true">${sel.has(it.id)?'✓':''}</span>` : '';
  const tagl = it => (it.tags||[]).length ? `<span class="tagl">${it.tags.map(t => '#' + esc(t)).join(' ')}</span>` : '';
  const cardG = it => { const p = prog(it); return `<button class="card ${sel && sel.has(it.id) ? 'selon' : ''}" data-open="${esc(it.id)}">${ck(it)}
      <span class="poster">${poster(it)}<span class="badge c-${esc(it.status)}">${esc(sname(it))}</span>${p ? `<span class="bar"><i style="width:${Math.round(p.pct*100)}%"></i></span>` : ''}</span>
      <div class="ct">${esc(it.title)}</div><div class="cm">${esc((p ? p.label+' · ' : '') + meta(it))}</div></button>`; };
  const rowQ = (it, i, arr) => `<div class="lrow"><button class="lmain" data-open="${esc(it.id)}"><span class="qn">${i+1}</span><span class="poster">${poster(it)}</span>
      <span class="li"><b>${esc(it.title)}</b><span class="cm">${esc(meta(it))}</span>${idleTxt(it) ? `<span class="idle">${esc(idleTxt(it))}</span>` : ''}${catTxt(it) ? `<span class="idle">${esc(catTxt(it))}</span>` : ''}${it.next ? '<span class="nx">Próximo</span>' : ''}</span></button>
      <span class="qctl"><button data-qnext="${esc(it.id)}" class="${it.next?'on':''}" aria-label="Marcar como próximo">${it.next?'★':'☆'}</button><button data-qup="${esc(it.id)}" ${i===0?'disabled':''} aria-label="Subir na fila">↑</button><button data-qdown="${esc(it.id)}" ${i===arr.length-1?'disabled':''} aria-label="Descer na fila">↓</button></span></div>`;
  const rowL = (it, grouped) => {
    if(db.settings.skin === 'locadora' && !sel) return spine(it);
    const p = prog(it);
    const sw = p && !sel && it.status !== 'concluido' && it.status !== 'platinado';
    return `<div class="lrow ${sel && sel.has(it.id) ? 'selon' : ''}" ${sw ? `data-swipe="${esc(it.id)}" data-swl="${p.game ? '+1h' : '+1'}"` : ''}><button class="lmain" data-open="${esc(it.id)}">${ck(it)}<span class="poster">${poster(it)}</span>
      <span class="li"><b>${esc(it.title)}</b><span class="cm">${esc(meta(it))}</span>${idleTxt(it) ? `<span class="idle">${esc(idleTxt(it))}</span>` : ''}${catTxt(it) ? `<span class="idle">${esc(catTxt(it))}</span>` : ''}
      ${p ? `<span class="lp"><span>${esc(p.label)}</span><span class="track"><i style="width:${Math.round(p.pct*100)}%"></i></span></span>` : ''}
      ${it.rating ? `<span class="lst">${'★'.repeat(it.rating)}</span>` : ''}${tagl(it)}</span>
      ${grouped ? '' : `<span class="pill"><span class="dot b-${esc(it.status)}"></span>${esc(sname(it))}</span>`}</button>
      ${p && !sel && it.status !== 'concluido' && it.status !== 'platinado' ? `<button class="lplus" data-plus="${esc(it.id)}" aria-label="Mais 1 em ${esc(it.title)}">${p.game ? '+1h' : '+1'}</button>` : ''}</div>`;
  };
  const block = (arr, grouped) => lay === 'capas' ? `<div class="grid">${arr.map(cardG).join('')}</div>` : `<div class="lrows">${arr.map(it => rowL(it, grouped)).join('')}</div>`;
  let body;
  if(!items.length) body = db.items.length ? `<div class="empty"><b class="hf">Nada com esse filtro</b>Troque o status, o tipo ou a plataforma.</div>`
    : `<div class="empty"><b class="hf">Sua lista está vazia</b>Toque em Adicionar para buscar um filme, série, anime ou jogo, ou importe o histórico da Netflix.</div>`;
  else if(ui.status === 'todos' && ui.sort === 'recente') body = (ui.type === 'jogo' ? statusList(true) : STATUS).map(([k,n]) => { const g = k === 'quero' ? queue().filter(i => items.includes(i)) : items.filter(i=>i.status===k); const gg = g.filter(isGame).length, hn = !g.length ? n : gg === g.length ? GNAME[k] : gg && GNAME[k] !== SNAME[k] ? `${SNAME[k]} / ${GNAME[k]}` : (SNAME[k] || GNAME[k]);
    return g.length ? `<h2 class="hf">${esc(hn)}<small>${g.length}</small></h2>${block(g, true)}` : ''; }).join('');
  else if(qmode) body = `<p class="note" style="margin:4px 0 6px">Sua fila: use as setas para ordenar e a estrela para marcar o próximo.</p><div class="lrows">${items.map(rowQ).join('')}</div>`;
  else body = block(items);
  const dupes = findDupes();
  const dupBanner = dupes.length && !sel ? `<div class="banner bk"><span>${dupes.length} ${dupes.length===1?'título aparece':'títulos aparecem'} repetido na lista.</span><button class="btn sec" data-dupes="1">Ver</button></div>` : '';
  const selBar = sel ? `<div class="selbar"><b>${sel.size} ${sel.size===1?'selecionado':'selecionados'}</b><button class="btn sec" data-selall="1">${items.every(i => sel.has(i.id)) && items.length ? 'Nenhum' : 'Todos'}</button><button class="btn" data-selst="1" ${sel.size?'':'disabled'}>Status</button><button class="btn sec" data-seltag="1" ${sel.size?'':'disabled'}>Etiqueta</button><button class="btn danger" data-seldel="1" ${sel.size?'':'disabled'}>${ui.selDelArm ? 'Confirmar' : 'Excluir'}</button><button class="btn sec" data-selend="1">Sair</button></div>` : '';
  return backupBanner() + dupBanner + selBar + `<div class="crow"><div class="chips fade">${chips}</div><button class="laybtn ${sel?'on':''}" data-selmode="1" aria-label="${sel ? 'Sair da seleção' : 'Selecionar vários'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><path d="M5 7l1.5 1.5L9.5 5.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M13 7h8M3 17h8"/></svg></button><button class="laybtn" data-lay="${lay==='capas'?'linhas':'capas'}" aria-label="${lay==='capas'?'Ver em linhas':'Ver em capas'}">${lay==='capas'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="3" width="7" height="10" rx="1"/><rect x="13" y="3" width="7" height="10" rx="1"/><rect x="4" y="15" width="7" height="6" rx="1"/><rect x="13" y="15" width="7" height="6" rx="1"/></svg>'}</button></div>
    <div class="frow">
      <select id="ft" aria-label="Tipo"><option value="todos">Tipo</option>${TYPES.map(([k,n])=>`<option value="${k}" ${ui.type===k?'selected':''}>${n}s</option>`).join('')}</select>
      <select id="fp" aria-label="Plataforma"><option value="">Plataforma</option>${plats.map(p=>`<option ${ui.plat===p?'selected':''}>${esc(p)}</option>`).join('')}</select>
      <select id="fo" aria-label="Ordem"><option value="recente" ${ui.sort==='recente'?'selected':''}>Recentes</option><option value="nome" ${ui.sort==='nome'?'selected':''}>Nome</option><option value="nota" ${ui.sort==='nota'?'selected':''}>Nota</option></select>


    </div>${tags.length ? `<div class="chips">${[['','Todas as etiquetas'], ...tags.map(t => [t, '#' + t])].map(([k,n]) => `<button class="chip ${(ui.tag||'')===k?'on':''}" data-ftag="${esc(k)}">${esc(n)}</button>`).join('')}</div>` : ''}${sel ? '<p class="note" style="margin:4px 0">Toque nos títulos para marcar.</p>' : ''}${body}`;
}
function allTags(){ return [...new Set(db.items.flatMap(i => i.tags || []))].sort((a,b) => a.localeCompare(b, 'pt-BR')); }
function findDupes(){
  const groups = {};
  db.items.forEach(it => {
    const k1 = it.source !== 'manual' && it.sourceId ? 's:' + it.source + ':' + it.sourceId : null;
    const k2 = 't:' + (it.type === 'anime' ? 'serie' : it.type) + ':' + norm(it.title);
    [k1, k2].filter(Boolean).forEach(k => (groups[k] = groups[k] || []).push(it));
  });
  const seen = new Set(), out = [];
  const ok = new Set(db.settings.dupOk || []);
  Object.values(groups).forEach(g => { if(g.length < 2) return; const key = g.map(i => i.id).sort().join('|'); if(seen.has(key) || ok.has(key)) return; seen.add(key); out.push(g); });
  return out;
}
const RANK = {assistindo:5, pausado:4, platinado:3, concluido:3, quero:2, largado:1};
function mergeGroup(g){
  const keep = g.slice().sort((a,b) => ((a.source==='manual')-(b.source==='manual')) || (b.updatedAt||0)-(a.updatedAt||0))[0];
  const others = g.filter(i => i !== keep);
  const recent = g.slice().sort((a,b) => (b.updatedAt||0)-(a.updatedAt||0))[0];
  keep.status = recent.status;
  others.forEach(o => {
    (o.seasons||[]).forEach((s, idx) => { const m = (keep.seasons||[]).find(x => s.n != null && x.n === s.n) || (keep.seasons||[])[idx]; if(m) m.watched = Math.max(+m.watched||0, +s.watched||0); });
    if(o.track) keep.track = true;
    keep.rating = Math.max(keep.rating||0, o.rating||0);
    if(o.note && !(keep.note||'').includes(o.note)) keep.note = [keep.note, o.note].filter(Boolean).join('\n');
    keep.tags = [...new Set([...(keep.tags||[]), ...(o.tags||[])])];
    if(!keep.platform && o.platform) keep.platform = o.platform;
    if(!keep.poster && o.poster) keep.poster = o.poster;
    keep.hours = Math.max(+keep.hours||0, +o.hours||0);
  });
  keep.updatedAt = Date.now();
  dropItems(others.map(o => o.id));
}
function renderDupes(){
  const groups = findDupes();
  $('#info').innerHTML = `<div class="shead"><b class="hf">Repetidos</b><button class="ibtn" data-close="1" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  ${groups.length ? `<p class="note">Juntar mantém a versão com mais dados (capa, temporadas) e soma o que estiver nas outras: episódios assistidos, nota, anotação e etiquetas. O status fica o da versão mexida por último.</p>
  ${groups.map((g, gi) => `<div class="panel" style="margin-top:12px">${g.map(it => `<div class="duprow"><span class="poster">${poster(it)}</span><span><b>${esc(it.title)}</b><br><span class="note">${esc([meta(it), sname(it), prog(it) && prog(it).label].filter(Boolean).join(' · '))}</span></span></div>`).join('')}
    <p style="margin-top:10px;display:flex;gap:8px"><button class="btn" data-merge="${gi}">Juntar</button><button class="btn sec" data-dupok="${gi}">Não são o mesmo</button></p></div>`).join('')}
  <p style="margin-top:12px"><button class="btn sec wide" data-mergeall="1">Juntar todos</button></p>` : '<div class="empty"><b class="hf">Nada repetido</b>Sua lista está limpa.</div>'}`;
}
function vAdd(){
  const seg = [['all','Tudo'],['explore','Explorar'],['tmdb','Filme/Série'],['anilist','Anime'],['rawg','Jogo'],['manual','Manual'],['netflix','Netflix']].map(([k,n])=>`<button data-src="${k}" class="${ui.src===k?'on':''}">${n}</button>`).join('');
  const shareBanner = ui.share ? `<div class="banner">Recebido${ui.share.platform ? ' da '+esc(ui.share.platform) : ''}: escolha o título certo abaixo${ui.share.platform ? ' e a plataforma já vem preenchida' : ''}.</div>` : '';
  if(ui.src === 'manual') return `<div class="seg">${seg}</div>
    <div class="panel"><b>Cadastro manual</b><p class="note">Para o que não aparece na busca. Você preenche título, tipo, capa (foto do celular) e, se quiser, temporadas e episódios.</p>
    <p style="margin-top:12px"><button class="btn wide" id="manualGo">Começar cadastro</button></p></div>`;
  if(ui.src === 'netflix') return `<div class="seg">${seg}</div>${vImport()}`;
  if(ui.src === 'explore') return `<div class="seg">${seg}</div>${vExplore()}`;
  const noKey = ui.src === 'tmdb' && !db.settings.tmdbKey.trim();
  const keyMsg = ui.src === 'rawg' ? `<div class="panel"><b>Falta a chave do RAWG</b><p class="note">A busca de jogos usa o RAWG, que pede uma chave gratuita. Pegue em <a href="https://rawg.io/apidocs" target="_blank" rel="noopener">rawg.io/apidocs</a> e cole em Ajustes.</p><p style="margin-top:10px"><button class="btn sec" data-go="ajustes">Ir para Ajustes</button></p></div>`
    : `<div class="panel"><b>Falta a chave do TMDB</b><p class="note">A busca de filmes e séries usa o TMDB, que pede uma chave gratuita. Cole a sua em Ajustes. Anime funciona sem chave.</p><p style="margin-top:10px"><button class="btn sec" data-go="ajustes">Ir para Ajustes</button></p></div>`;
  const res = ui.searching ? '<p class="note">Buscando…</p>'
    : ui.results.length ? ui.results.map((r,i)=>`${ui.src==='all' && (i===0 || ui.results[i-1].group !== r.group) ? `<h2 class="hf grp">${esc(r.group)}<button class="more" data-more="${r.gsrc}">Ver mais</button></h2>` : ''}<button class="res" data-pick="${i}"><span class="poster"><span class="ph" style="--h:${hash(r.title)%360};font-size:10px">${esc(r.title)}</span>${r.poster?`<img src="${esc(r.poster)}" alt="" loading="lazy" onerror="this.remove()">`:''}</span>
        <span><b>${esc(r.title)}</b><br><span class="note">${esc([r.kind, r.year, r.extra].filter(Boolean).join(' · '))}</span>${db.items.some(it=>it.source===r.source&&it.sourceId===r.sourceId)?'<br><span class="note c-assistindo">Já está na lista</span>':''}</span></button>`).join('')
    : ui.lastQ ? '<p class="note">Nada encontrado. Tente o nome em inglês ou o original, ou use o cadastro manual.</p>' : '';
  return `<div class="seg">${seg}</div>${shareBanner}
    ${noKey ? keyMsg : ''}
    <form class="sform" id="sform"><input class="inp" id="sq" type="search" placeholder="${ui.src==='anilist'?'Nome do anime':ui.src==='rawg'?'Nome do jogo':ui.src==='all'?'Filme, série, anime ou jogo':'Nome do filme ou série'}" value="${esc(ui.lastQ)}" autocomplete="off" ${noKey?'disabled':''}><button class="btn" ${noKey?'disabled':''}>Buscar</button></form>
    <div id="results">${res}</div>
    ${ui.src === 'all' && !db.settings.tmdbKey.trim() ? '<p class="note" style="margin-top:14px">Sem a chave do TMDB, a busca em Tudo traz só animes e jogos. A chave entra em Ajustes.</p>' : ''}
    ${ui.src === 'rawg' ? '<p class="note" style="margin-top:14px">Não precisa de chave. Dados de jogos: <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a>. Capas: Steam, quando o jogo está lá; se não tiver, toque na capa e use uma foto.</p>' : ''}
    ${!ui.lastQ && !ui.share && ui.src !== 'rawg' ? `<p class="note" style="margin-top:24px">Dica: no app da Netflix, da Crunchyroll ou de outra plataforma, toque em Compartilhar num título e escolha Minha Lista. Ele chega aqui já buscado.</p>` : ''}`;
}
function vSettings(){
  const s = db.settings;
  const lb = s.lastBackup ? new Date(s.lastBackup).toLocaleDateString('pt-BR') : 'nunca';
  const skins = SKIN_ORDER.map(k=>`<button class="skin ${s.skin===k?'on':''}" data-skin="${k}" aria-pressed="${s.skin===k}"><div class="sw1" style="${SKINS[k].sw}">${esc(SKINS[k].brand)}</div><div class="sw2">${esc(SKINS[k].name)}</div></button>`).join('');
  return `<div class="panel"><b>Estatísticas</b><p class="note">Seus números do ano, retrospectiva e cards para compartilhar.</p><p style="margin-top:10px"><button class="btn wide" data-stats="1">Ver estatísticas</button></p></div>
  <div class="panel" id="profPanel"><b>Perfis</b><p class="note">Cada perfil tem a própria lista, tema, diário e metas. Dá para ter um seu, um para cada pessoa da casa e um "Juntos" para o que vocês veem em casal ou em família. A chave do TMDB e a sincronização valem para todos. Para trocar, toque no nome do app no topo.</p>
    ${PM.profiles.map(p => `<div class="prow2">${ui.prRen === p.id
      ? `<input class="inp" id="prRenIn" value="${esc(p.name)}" maxlength="24" autocomplete="off"><button class="btn" data-prsave="${esc(p.id)}">Salvar</button>`
      : `<span><b>${esc(p.name)}</b>${p.id === PM.cur ? ' <span class="note">· em uso</span>' : ''}</span>
        <span class="pra">${p.id === PM.cur ? '' : `<button class="btn sec" data-pruse="${esc(p.id)}">Usar</button>`}<button class="btn sec" data-prren="${esc(p.id)}">Renomear</button>${p.id === 'main' ? '' : `<button class="btn sec ${ui.prDel === p.id ? 'danger' : ''}" data-prdel="${esc(p.id)}">${ui.prDel === p.id ? 'Apagar mesmo?' : 'Apagar'}</button>`}</span>`}</div>`).join('')}
    <div class="sform" style="margin-top:10px"><input class="inp" id="prNew" placeholder="Novo perfil (ex.: Juntos, Filhos)" maxlength="24" autocomplete="off"><button class="btn" data-pradd="1">Criar</button></div>
    ${s.syncToken ? '<p class="note" style="margin-top:8px">Os perfis vão junto na sincronização. No celular de outra pessoa, conecte o mesmo token e escolha o perfil dela ou o Juntos.</p>' : ''}</div>
  <div class="panel"><b>Tema</b><p class="note">Também dá para trocar pelo botão de paleta no topo.</p><div class="skins">${skins}</div>
    <div class="tog" style="margin-top:12px"><span><b>Cor do destaque pela capa</b><br><span class="note">No tema Sala de cinema, o card grande pega a cor do pôster</span></span><button class="sw ${s.coverColor === false ? '' : 'on'}" data-cover="1" aria-label="Cor do destaque pela capa" aria-pressed="${s.coverColor !== false}"></button></div></div>
  ${installEvt ? `<div class="panel"><b>Instalar na tela inicial</b><p><button class="btn wide" id="install">Instalar app</button></p></div>` : ''}
  <div class="panel"><b>Chave do TMDB</b>
    <p class="note">Gratuita para uso pessoal. Crie a conta e gere a chave em <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener">themoviedb.org/settings/api</a>. Serve tanto a "Chave da API" curta quanto o "Token de leitura" longo.</p>
    <p><input class="inp" id="tk" value="${esc(s.tmdbKey)}" placeholder="Cole a chave aqui" autocomplete="off" spellcheck="false"></p>
    <p><button class="btn sec" id="tkSave">Salvar chave</button></p></div>
  <div class="panel"><b>Sincronizar com o PC</b>
    ${s.syncToken ? `<p class="note">Conectado ao seu GitHub. A lista sincroniza sozinha ao abrir o app e alguns segundos depois de cada mudança.${s.lastSync ? ' Última vez: ' + esc(new Date(s.lastSync).toLocaleString('pt-BR', {day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit'})) + '.' : ''}</p>
      ${ui.syncMsg ? `<p class="note" style="color:var(--hl)">${esc(ui.syncMsg)}</p>` : ''}
      <p style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" data-syncnow="1">Sincronizar agora</button><button class="btn sec" data-syncoff="1">Desconectar</button></p>`
    : `<p class="note">Usa um arquivo secreto no seu GitHub como ponte entre o celular e o PC.</p>
      <ol class="note" style="padding-left:20px;margin:8px 0 0">
        <li>Crie um token em <a href="https://github.com/settings/tokens/new?scopes=gist&description=Minha%20Lista" target="_blank" rel="noopener">github.com/settings/tokens/new</a>: deixe marcado só <b>gist</b>, escolha a validade e toque em Generate token.</li>
        <li>Copie o token (começa com ghp_) e cole aqui.</li>
        <li>No PC, abra o app e faça o mesmo com o mesmo token.</li></ol>
      <p style="margin-top:10px"><input class="inp" id="syncTok" placeholder="Cole o token aqui" autocomplete="off" spellcheck="false"></p>
      ${ui.syncMsg ? `<p class="note" style="color:var(--hl)">${esc(ui.syncMsg)}</p>` : ''}
      <p><button class="btn" data-syncon="1">Conectar</button></p>`}</div>
  <div class="panel"><b>Backup</b>
    <p class="note">A lista fica guardada só neste celular. O Exportar abre o Compartilhar do Android: escolha Drive para guardar a cópia. Último backup: ${esc(lb)}.</p>
    <p style="display:flex;gap:8px;margin-top:10px"><button class="btn" id="exp">Exportar</button><button class="btn sec" id="imp">Importar</button></p></div>
  <div class="panel"><b>Agenda</b><p class="note">Gera um arquivo com as datas dos próximos episódios e estreias da sua lista para importar no Google Agenda. Para um título só, use "Pôr na agenda" na tela de detalhes.</p><p style="margin-top:10px"><button class="btn sec" data-ics="1">Baixar lançamentos (.ics)</button></p></div>
  <div class="panel"><b>Versão do app</b>
    <p class="note">Versão ${APP_V} (${APP_DATE}). Se eu disser que subi uma versão nova e aqui ainda aparecer a anterior, toque em Forçar atualização.</p>
    <p><button class="btn sec" data-forceup="1">Forçar atualização</button></p></div>
  <div class="panel"><b>Atualizar dados</b>
    <p class="note">Busca episódios novos e datas de lançamento dos títulos em andamento. Também roda sozinho quando você abre o app (no máximo a cada 6 horas).</p>
    <p><button class="btn sec" id="refresh">Atualizar agora</button></p></div>
  <div class="panel"><b>Plataformas</b>
    <p class="note">Uma por linha. Aparecem na hora de cadastrar.</p>
    <p class="note" style="margin-top:10px"><b>Filmes, séries e animes</b></p>
    <p><textarea id="pl">${esc(s.platforms.join('\n'))}</textarea></p>
    <p class="note" style="margin-top:10px"><b>Jogos</b></p>
    <p><textarea id="gpl">${esc((s.gamePlatforms||DEF_GPLAT).join('\n'))}</textarea></p>
    <p><button class="btn sec" id="plSave">Salvar plataformas</button></p></div>
  <p class="note">Dados de filmes e séries: TMDB. Este app usa a API do TMDB, mas não é endossado nem certificado pelo TMDB. Dados de anime: AniList. Dados de jogos: <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a>; capas de jogos: Steam.</p>`;
}

/* ---------- explorar por plataforma (TMDB discover, catálogo do Brasil) ---------- */
const EX_TYPES = [['filme','Filmes'],['serie','Séries'],['anime','Animes'],['jogo','Jogos']];
const EX_GPLAT = [['','Todas'],['PC (Steam)','PC'],['PS5','PS5'],['Xbox Series','Xbox Series'],['Nintendo Switch','Switch'],['Nintendo Switch 2','Switch 2']];
const EX_SORT = [['pop','Populares'],['top','Mais bem avaliados'],['new','Lançamentos'],['soon','Em breve']];
const NETS = {'Netflix':'213', 'Prime Video':'1024', 'Disney+':'2739', 'Apple TV+':'2552', 'Max':'3186|49', 'HBO Max':'3186|49', 'Globoplay':'3290', 'Paramount+':'4330', 'Crunchyroll':'1112'};
const NOTE_RE = {'Netflix':/netflix/i, 'Prime Video':/prime|amazon/i, 'Disney+':/disney/i, 'Max':/\bmax\b|hbo/i, 'HBO Max':/\bmax\b|hbo/i, 'Apple TV+':/apple/i, 'Globoplay':/globo/i, 'Paramount+':/paramount/i, 'Crunchyroll':/crunchyroll/i};
const relCache = {};
async function digitalRel(id){
  if(relCache[id]) return relCache[id];
  const d = await tmdb('/movie/' + id + '/release_dates');
  const by = c => ((d.results||[]).find(x => x.iso_3166_1 === c) || {}).release_dates || [];
  const br = by('BR').filter(x => x.type === 4).sort((a,b) => a.release_date < b.release_date ? -1 : 1)[0];
  const us = by('US').find(x => x.type === 4 && x.note);
  return relCache[id] = {date: br ? br.release_date.slice(0,10) : '', note: (br && br.note) || (us && us.note) || ''};
}
const ddmm = d => d ? d.slice(8,10) + '/' + d.slice(5,7) : '';
async function exLoadSoon(ex){
  const day = n => new Date(Date.now() + n*864e5).toISOString().slice(0,10);
  const all = ex.plat === '*';
  if(ex.type === 'filme'){
    const re = NOTE_RE[ex.plat];
    let got = [], tries = 0;
    while(got.length < 8 && tries < 3 && !ex.done){
      const d = await tmdb('/discover/movie', {region:'BR', with_release_type:'4', 'release_date.gte': day(1), 'release_date.lte': day(150), sort_by:'popularity.desc', include_adult:'false', page:String(ex.page)});
      const rs = (d.results||[]).map(x => tmdbRes(Object.assign({media_type:'movie'}, x)));
      const info = await Promise.all(rs.map(x => digitalRel(x.id).catch(() => ({date:'', note:''}))));
      rs.forEach((x, i) => { x.date = info[i].date || x.date; x.note = info[i].note; });
      got = got.concat(rs.filter(x => x.date >= day(1) && (all || (re ? re.test(x.note) : false))));
      ex.done = ex.page >= (d.total_pages || 1) || !rs.length; ex.page++; tries++;
    }
    got.sort((a,b) => a.date < b.date ? -1 : 1);
    ex.results = ex.results.concat(got.filter(g => !ex.results.some(r => r.sourceId === g.sourceId)));
    if(!ex.results.length && ex.done) ex.err = all ? 'Nenhum filme com estreia digital marcada para os próximos meses.' : `O TMDB ainda não marcou filmes com estreia na ${ex.plat} nos próximos meses. Toque em "Todos" para ver as estreias digitais de todas as plataformas.`;
    return;
  }
  const params = {'first_air_date.gte': day(1), 'first_air_date.lte': day(150), sort_by:'popularity.desc', include_adult:'false', page:String(ex.page)};
  const net = NETS[ex.plat];
  if(!all && net && !(ex.type === 'anime' && ex.plat === 'Crunchyroll')) params.with_networks = net;
  if(ex.type === 'anime'){ params.with_genres = '16'; params.with_original_language = 'ja'; }
  else params.without_genres = '16';
  if(!all && !net && ex.type !== 'anime'){ ex.err = `Não tenho como filtrar as estreias da ${ex.plat}. Toque em "Todos".`; ex.done = true; return; }
  const d = await tmdb('/discover/tv', params);
  const rs = (d.results||[]).map(x => tmdbRes(Object.assign({media_type:'tv'}, x)));
  rs.forEach(x => { x.note = all || ex.type === 'anime' ? '' : ex.plat; });
  ex.results = ex.results.concat(rs.filter(g => !ex.results.some(r => r.sourceId === g.sourceId)).sort((a,b) => a.date < b.date ? -1 : 1));
  ex.done = ex.page >= (d.total_pages || 1) || !rs.length; ex.page++;
  if(!ex.results.length) ex.err = 'Nenhuma estreia marcada para os próximos meses com esse filtro.';
}
let provCache = null;
const genreCache = {}, kwCache = {};
const ANIME_KW = [['Isekai','isekai'],['Shounen','shounen'],['Slice of life','slice of life'],['Mecha','mecha'],['Esportes','sports anime'],['Romance','romance']];
async function genres(mt){
  if(genreCache[mt]) return genreCache[mt];
  const d = await tmdb('/genre/' + mt + '/list');
  return genreCache[mt] = (d.genres || []).filter(g => g.id !== 16);
}
async function kwIds(q){
  const k = q.toLowerCase().trim();
  if(kwCache[k] !== undefined) return kwCache[k];
  const d = await tmdb('/search/keyword', {query:k});
  const res = d.results || [];
  const exact = res.filter(x => x.name.toLowerCase() === k);
  const pick = (exact.length ? exact : res.filter(x => x.name.toLowerCase().includes(k))).slice(0,3).map(x => x.id);
  return kwCache[k] = pick.length ? pick.join('|') : '';
}
async function provIds(){
  if(provCache) return provCache;
  const [m, t] = await Promise.all([tmdb('/watch/providers/movie', {watch_region:'BR'}), tmdb('/watch/providers/tv', {watch_region:'BR'})]);
  const map = {};
  [...(m.results||[]), ...(t.results||[])].forEach(p => { const n = PROV_MAP[p.provider_name] || p.provider_name; (map[n] = map[n] || new Set()).add(p.provider_id); });
  provCache = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, [...v].join('|')]));
  return provCache;
}
function exState(){
  if(!ui.ex){ const pl = (db.settings.platforms||DEF_PLAT).filter(x => !['YouTube','Outra','Cinema'].includes(x)); ui.ex = {plat: pl[0] || 'Netflix', type:'filme', sort:'pop', csort:'now', gplat:'', gsort:'new', genre:'', kw:null, kwText:'', page:1, results:[], loading:false, done:false, err:''}; }
  return ui.ex;
}
async function exLoad(more){
  const ex = exState();
  if(!more){ ex.page = 1; ex.results = []; ex.done = false; }
  ex.loading = true; ex.err = ''; render();
  try{
    if(ex.type === 'jogo'){ await exLoadGames(ex); ex.loading = false; render(); return; }
    const cinema = ex.plat === 'Cinema';
    if(!cinema && ex.sort === 'soon'){ await exLoadSoon(ex); ex.loading = false; render(); return; }
    if(ex.plat === '*'){ const pl = (db.settings.platforms||DEF_PLAT).filter(x => !['YouTube','Outra','Cinema'].includes(x)); ex.plat = pl[0] || 'Netflix'; }
    const ids = cinema ? {} : await provIds();
    const pid = cinema ? 'cinema' : ids[ex.plat];
    if(!pid){ ex.err = `Não achei ${ex.plat} no catálogo do Brasil do TMDB.`; ex.loading = false; ex.done = true; render(); return; }
    const mt = ex.type === 'filme' ? 'movie' : 'tv';
    const today = new Date().toISOString().slice(0,10);
    const params = cinema ? {region:'BR', with_release_type:'2|3', page:String(ex.page), include_adult:'false', sort_by:'popularity.desc'}
      : {watch_region:'BR', with_watch_providers:pid, with_watch_monetization_types:'flatrate', page:String(ex.page), include_adult:'false'};
    if(cinema){
      const day = n => new Date(Date.now() + n*864e5).toISOString().slice(0,10);
      if(ex.csort === 'now'){ params['release_date.gte'] = day(-42); params['release_date.lte'] = day(0); }
      else { params['release_date.gte'] = day(1); params['release_date.lte'] = day(150); params.sort_by = 'popularity.desc'; }
    }
    else if(ex.sort === 'pop') params.sort_by = 'popularity.desc';
    if(!cinema && ex.sort === 'top'){ params.sort_by = 'vote_average.desc'; params['vote_count.gte'] = '300'; }
    if(!cinema && ex.sort === 'new'){ params.sort_by = mt === 'movie' ? 'primary_release_date.desc' : 'first_air_date.desc'; params[mt === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte'] = today; params['vote_count.gte'] = '5'; }
    if(ex.type === 'anime'){ params.with_genres = '16' + (ex.genre ? ',' + ex.genre : ''); params.with_original_language = 'ja'; }
    else if(ex.genre) params.with_genres = ex.genre;
    if(ex.type === 'serie') params.without_genres = '16';
    if(ex.kw){
      if(!ex.kw.ids){ ex.kw.ids = await kwIds(ex.kw.q); }
      if(!ex.kw.ids){ ex.err = `Não achei o tema "${ex.kw.label}" no TMDB. Tente o nome em inglês.`; ex.loading = false; ex.done = true; render(); return; }
      params.with_keywords = ex.kw.ids;
    }
    const d = await tmdb('/discover/' + mt, params);
    const got = (d.results||[]).map(x => tmdbRes(Object.assign({media_type: mt}, x)));
    ex.results = ex.results.concat(got.filter(g => !ex.results.some(r => r.sourceId === g.sourceId)));
    ex.done = ex.page >= (d.total_pages || 1) || !got.length;
    ex.page++;
  }catch(e){ ex.err = e.message; }
  ex.loading = false; render();
}
/* lançamentos de jogos: Wikidata (sem chave), ordenados pela quantidade de páginas da Wikipédia (aproxima popularidade) */
async function exLoadGames(ex){
  if(ex.page > 1){ ex.done = true; return; }
  const day = n => new Date(Date.now() + n*864e5).toISOString().slice(0,10) + 'T00:00:00Z';
  const [a, b] = ex.gsort === 'new' ? [day(-120), day(0)] : [day(1), day(400)];
  const q = `SELECT ?g ?gLabel (MIN(?d) AS ?date) (SAMPLE(?steam) AS ?st) (MAX(?links) AS ?lk) (GROUP_CONCAT(DISTINCT ?pl; separator="|") AS ?plats) WHERE {
  ?g wdt:P31 wd:Q7889; wikibase:sitelinks ?links; p:P577 ?s. ?s psv:P577 ?v. ?v wikibase:timeValue ?d; wikibase:timePrecision ?prec.
  FILTER(?prec >= 10 && ?d >= "${a}"^^xsd:dateTime && ?d <= "${b}"^^xsd:dateTime && ?links >= 2)
  OPTIONAL { ?g wdt:P1733 ?steam }
  OPTIONAL { ?g wdt:P400 ?p. ?p rdfs:label ?pl. FILTER(lang(?pl) = "en") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "pt-br,pt,en". }
} GROUP BY ?g ?gLabel ORDER BY DESC(?lk) LIMIT 150`;
  const u = new URL('https://query.wikidata.org/sparql'); u.searchParams.set('query', q); u.searchParams.set('format', 'json');
  const res = await fetch(u, {headers:{Accept:'application/sparql-results+json'}});
  if(!res.ok) throw new Error('Wikidata respondeu ' + res.status);
  const d = await res.json();
  const rows = (d.results && d.results.bindings) || [];
  const list = rows.map(x => {
    const plats = [...new Set(String(x.plats ? x.plats.value : '').split('|').filter(Boolean).map(n => WIKI_PLAT[n] || n))];
    const date = x.date ? x.date.value.slice(0,10) : '';
    const steam = x.st && x.st.value;
    const id = x.g.value.split('/').pop();
    return {source:'wikidata', sourceId:id, title:x.gLabel ? x.gLabel.value : id, year:date.slice(0,4), date, kind:'Jogo', plats,
      extra: plats.slice(0,3).join(', '), poster: steam ? `https://cdn.akamai.steamstatic.com/steam/apps/${encodeURIComponent(steam)}/library_600x900.jpg` : ''};
  }).filter(r => !/^Q\d+$/.test(r.title) && (!ex.gplat || r.plats.includes(ex.gplat)));
  ex.results = list.slice(0, 60);
  ex.done = true;
  if(!list.length) ex.err = 'Nenhum jogo encontrado com esse filtro.';
}
function vExplore(){
  if(!db.settings.tmdbKey.trim() && !(ui.ex && ui.ex.type === 'jogo')) return `<div class="chips"><button class="chip" data-extype="jogo">Ver lançamentos de jogos</button></div><div class="panel"><b>Falta a chave do TMDB</b><p class="note">O Explorar usa o catálogo do TMDB por plataforma. Cole a chave em Ajustes.</p><p style="margin-top:10px"><button class="btn sec" data-go="ajustes">Ir para Ajustes</button></p></div>`;
  const ex = exState();
  const isG = ex.type === 'jogo', isC = !isG && ex.plat === 'Cinema', isSoon = !isG && !isC && ex.sort === 'soon';
  const plats = (db.settings.platforms||DEF_PLAT).filter(x => !['YouTube','Outra','Cinema'].includes(x));
  if(!ex.results.length && !ex.loading && !ex.err && !ex.done) setTimeout(() => exLoad(false));
  const mtG = ex.type === 'filme' ? 'movie' : 'tv';
  const gl = genreCache[mtG];
  const gName = ex.genre && gl ? (gl.find(g => String(g.id) === ex.genre) || {}).name : '';
  const fsum = [gName, ex.kw && ex.kw.label].filter(Boolean).join(' · ');
  if(!gl) genres(mtG).then(() => { if(ui.view === 'add' && ui.src === 'explore') render(); }).catch(() => {});
  const mine = r => db.items.some(x => x.source === r.source && x.sourceId === r.sourceId);
  const grid = ex.results.map((r, i) => { const has = mine(r); if(has && db.settings.exHide) return '';
    return `<div class="excard"><button class="card" data-expv="${i}" aria-label="Ver detalhes de ${esc(r.title)}"><span class="poster"><span class="ph" style="--h:${hash(r.title)%360};font-size:12px">${esc(r.title)}</span>${r.poster ? `<img src="${esc(r.poster)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>
      <div class="ct">${esc(r.title)}</div><div class="cm">${esc(isSoon ? [ddmm(r.date), r.note].filter(Boolean).join(' · ') : isC && ex.csort === 'now' && r.date ? `streaming ~${ddmm(new Date(new Date(r.date).getTime() + 45*864e5).toISOString().slice(0,10))}` : r.date && (ex.gsort === 'soon' && isG || isC) ? r.date.split('-').reverse().join('/') : r.year)}</div></button>
      ${has ? '<span class="cm c-assistindo" style="display:block;padding:9px 0">Na lista</span>' : `<button class="btn sec simadd" data-exadd="${i}">+ Adicionar</button>`}</div>`; }).join('');
  const platRow = isG ? EX_GPLAT.map(([k,n]) => `<button class="chip ${ex.gplat===k?'on':''}" data-exgplat="${esc(k)}">${esc(n)}</button>`).join('')
    : ['Cinema', ...(ex.sort === 'soon' ? ['*'] : []), ...plats].map(p => `<button class="chip ${ex.plat===p?'on':''}" data-explat="${esc(p)}">${p === '*' ? 'Todos' : esc(p)}</button>`).join('');
  const sortRow = isG ? [['new','Lançamentos'],['soon','Em breve']].map(([k,n]) => `<button class="chip ${ex.gsort===k?'on':''}" data-exgsort="${k}">${n}</button>`).join('')
    : isC ? [['now','Em cartaz'],['soon','Em breve']].map(([k,n]) => `<button class="chip ${ex.csort===k?'on':''}" data-excsort="${k}">${n}</button>`).join('')
    : EX_SORT.map(([k,n]) => `<button class="chip ${ex.sort===k?'on':''}" data-exsort="${k}">${n}</button>`).join('');
  const hidden = db.settings.exHide ? ex.results.filter(mine).length : 0;
  return `<div class="chips">${EX_TYPES.map(([k,n]) => `<button class="chip ${ex.type===k?'on':''}" data-extype="${k}">${n}</button>`).join('')}<span style="width:8px;flex:none"></span><button class="chip ${db.settings.exHide?'on':''}" data-exhide="1">Esconder os que já tenho</button></div>
    <span class="lbl" style="margin-top:4px">${isG ? 'Plataforma do jogo' : 'Onde'}</span>
    <div class="chips">${platRow}</div>
    <div class="chips">${sortRow}</div>
    ${isG ? '' : `<button class="ftog" data-exf="1" aria-expanded="${!!ex.fopen}"><span>Filtros${fsum ? ': <b>' + esc(fsum) + '</b>' : ''}</span><span aria-hidden="true">${ex.fopen ? '▲' : '▼'}</span></button>
    ${ex.fopen ? `<span class="lbl">Gênero</span>
    <div class="chips">${gl ? [['','Todos'], ...gl.map(g => [String(g.id), g.name])].map(([k,n]) => `<button class="chip ${ex.genre===k?'on':''}" data-exgenre="${k}">${esc(n)}</button>`).join('') : '<span class="note">Carregando…</span>'}</div>
    <span class="lbl">Tema</span>
    ${ex.type === 'anime' ? `<div class="chips">${ANIME_KW.map(([n,q]) => `<button class="chip ${ex.kw && ex.kw.q===q?'on':''}" data-exkw="${esc(q)}" data-exkwl="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
    <form class="sform" id="kwform" style="margin-top:6px"><input class="inp" id="kwq" placeholder="Outro tema (ex.: isekai, vampire, heist)" value="${esc(ex.kw && !ANIME_KW.some(a=>a[1]===ex.kw.q) ? ex.kw.label : '')}" autocomplete="off"><button class="btn sec">${ex.kw ? 'Trocar' : 'Filtrar'}</button></form>
    ` : ''}
    ${fsum ? `<p class="note" style="margin-top:6px"><button class="linkbtn" data-exkwclear="1">Limpar filtros</button></p>` : ''}`}
    ${ex.err ? `<p class="note">${esc(ex.err)}</p>` : ''}
    ${hidden ? `<p class="note" style="margin-top:8px">${hidden} ${hidden===1?'título escondido porque já está':'títulos escondidos porque já estão'} na sua lista.</p>` : ''}
    <div class="exgrid">${grid}</div>
    ${ex.loading ? '<p class="note" style="margin-top:12px">Carregando…</p>' : !ex.done && ex.results.length ? '<p style="margin-top:14px"><button class="btn sec wide" data-exmore="1">Carregar mais</button></p>' : ''}
    <p class="note" style="margin-top:14px;font-size:12px">${isG ? 'Lançamentos de jogos: Wikidata, ordenados pelos mais conhecidos. Capas: Steam.' : isC ? (ex.csort === 'now' ? 'Filmes nos cinemas do Brasil. "streaming ~" é uma previsão de 45 dias depois da estreia, prazo comum dos estúdios; cada um tem o seu. Dados: TMDB.' : 'Filmes nos cinemas do Brasil. Dados: TMDB.') : isSoon ? (ex.type === 'filme' ? 'Filmes com estreia digital marcada no Brasil, com a plataforma quando o TMDB informa. Dados: TMDB.' : 'Séries que estreiam nos próximos meses. Temporadas novas de séries antigas não entram. Dados: TMDB.') : 'Catálogo do Brasil, títulos inclusos na assinatura. Dados: TMDB (fonte de disponibilidade: JustWatch).'}</p>`;
}
async function exAdd(r, btn){
  btn.disabled = true; btn.textContent = 'Adicionando…';
  try{
    const it = await fromTmdb(r);
    Object.keys(it).forEach(k => { if(k[0] === '_') delete it[k]; });
    if(ui.ex && ui.ex.type === 'anime') it.type = 'anime';
    it.platform = ui.ex ? ui.ex.plat : ''; it.status = 'quero'; it.addedAt = it.updatedAt = Date.now(); it.order = queue().length;
    db.items.unshift(it); save(); render();
    toast(`${it.title}: no Quero ver`, () => { dropItems([it.id]); save(); render(); toast('Desfeito'); });
  }catch(e){ toast(e.message); btn.disabled = false; btn.textContent = '+ Quero ver'; }
}

/* ---------- abrir na plataforma ---------- */
const OPEN = {'Netflix':'https://www.netflix.com/search?q=', 'Prime Video':'https://www.primevideo.com/search?phrase=', 'Disney+':'https://www.disneyplus.com/search?q=',
  'Max':'https://play.hbomax.com/search?q=', 'HBO Max':'https://play.hbomax.com/search?q=', 'Crunchyroll':'https://www.crunchyroll.com/search?q=', 'Globoplay':'https://globoplay.globo.com/busca/?q=',
  'Apple TV+':'https://tv.apple.com/br/search?term=', 'Paramount+':'https://www.paramountplus.com/br/search/?q=', 'YouTube':'https://www.youtube.com/results?search_query=',
  'PC (Steam)':'https://store.steampowered.com/search/?term=', 'PS5':'https://store.playstation.com/pt-br/search/', 'PS4':'https://store.playstation.com/pt-br/search/',
  'Xbox Series':'https://www.xbox.com/pt-BR/search?q=', 'Xbox One':'https://www.xbox.com/pt-BR/search?q=', 'PC (Game Pass)':'https://www.xbox.com/pt-BR/search?q=',
  'Nintendo Switch':'https://www.nintendo.com/pt-br/search/#q=', 'Nintendo Switch 2':'https://www.nintendo.com/pt-br/search/#q=', 'PC (Epic)':'https://store.epicgames.com/pt-BR/browse?q=',
  'Cinema':'https://www.google.com/search?q='};
/* link direto do título na plataforma: Wikidata (pelo id do TMDB) e AniList guardam a página do título em cada serviço */
const DEEP_HOST = {'Netflix':/netflix\.com/, 'Prime Video':/primevideo\.com|amazon\.com/, 'Disney+':/disneyplus\.com/, 'Max':/hbomax\.com|max\.com/, 'HBO Max':/hbomax\.com|max\.com/,
  'Crunchyroll':/crunchyroll\.com/, 'Globoplay':/globoplay/, 'Paramount+':/paramountplus\.com/};
const deepBusy = new Set();
async function ensureDeep(it){
  if(!DEEP_HOST[it.platform] || deepBusy.has(it.id)) return;
  if(it.deep && Date.now() - it.deep.at < 14*864e5) return;
  const tm = it.source === 'tmdb' && /^(tv|movie)\/(\d+)$/.exec(it.sourceId || '');
  if(!tm && it.source !== 'anilist') return;
  deepBusy.add(it.id);
  let links = [];
  try{
    if(tm){
      const q = `SELECT ?u WHERE { ?x wdt:${tm[1] === 'tv' ? 'P4983' : 'P4947'} "${tm[2]}". ?x ?d ?i. ?p wikibase:directClaim ?d; wdt:P1630 ?f.
        FILTER(REGEX(STR(?f), "netflix|primevideo|disneyplus|hbomax|max.com|crunchyroll|globoplay|paramountplus"))
        BIND(CONCAT(STRBEFORE(STR(?f), "$1"), STR(?i), STRAFTER(STR(?f), "$1")) AS ?u) } LIMIT 40`;
      const u = new URL('https://query.wikidata.org/sparql'); u.searchParams.set('query', q); u.searchParams.set('format', 'json');
      const res = await fetch(u, {headers:{Accept:'application/sparql-results+json'}});
      if(res.ok){ const d = await res.json(); links = ((d.results && d.results.bindings) || []).map(x => x.u && x.u.value).filter(v => /^https:\/\//.test(v || '')); }
    } else {
      const d = await anilist('query($id:Int){Media(id:$id){externalLinks{url}}}', {id: +it.sourceId});
      links = ((d.Media && d.Media.externalLinks) || []).map(x => x.url).filter(v => /^https?:\/\//.test(v || '')).map(v => v.replace(/^http:/, 'https:'));
    }
    it.deep = {at: Date.now(), links: [...new Set(links)]};
  }catch(e){ it.deep = {at: Date.now() - 13*864e5, links: (it.deep && it.deep.links) || []}; }
  deepBusy.delete(it.id); saveLocal();
  if(ui.view === 'assistindo') render(); if(ui.infoId === it.id) renderInfo();
}
const deepUrl = it => { const re = DEEP_HOST[it.platform]; return re && it.deep ? (it.deep.links || []).find(u => re.test(new URL(u).host)) || '' : ''; };
function openUrl(it){
  const deep = deepUrl(it); if(deep) return deep;
  const base = OPEN[it.platform]; if(!base) return '';
  const q = it.platform === 'Cinema' ? `${it.title} ingressos cinema` : it.title;
  return base + encodeURIComponent(q);
}
/* no Android, abre o app da plataforma (se estiver instalado) em vez do navegador; sem o app, cai no site */
const APP_PKG = {'Netflix':'com.netflix.mediaclient', 'Prime Video':'com.amazon.avod.thirdpartyclient', 'Disney+':'com.disney.disneyplus',
  'Max':'com.wbd.stream', 'HBO Max':'com.wbd.stream', 'Crunchyroll':'com.crunchyroll.crunchyroid', 'Globoplay':'com.globo.globotv',
  'YouTube':'com.google.android.youtube', 'Paramount+':'com.cbs.ott', 'PC (Steam)':'com.valvesoftware.android.steam.community'};
const IS_ANDROID = /Android/i.test(navigator.userAgent);
function appUrl(it, web){
  const pkg = APP_PKG[it.platform]; if(!IS_ANDROID || !pkg || !web) return '';
  const u = new URL(web);
  return `intent://${u.host}${u.pathname}${u.search}${u.hash}#Intent;scheme=https;package=${pkg};action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(web)};end`;
}
function openBtn(it, cls, short){
  ensureDeep(it);
  const u = openUrl(it); if(!u) return '';
  const deep = !!deepUrl(it) || it.platform === 'PC (Steam)';
  const a = deep ? appUrl(it, u) : '';
  const name = it.platform.replace(/^PC \((.+)\)$/, '$1');
  const prep = /^(Netflix|Crunchyroll|PC \(Steam\)|PC \(Epic\))$/.test(it.platform) ? 'na ' : 'no ';
  const label = it.platform === 'Cinema' ? 'Ver sessões' : short ? (deep ? '▶ ' : 'Buscar: ') + name : (deep ? (isGame(it) ? 'Abrir ' : 'Continuar ') : 'Buscar ') + prep + name;
  return `<a class="btn sec ${cls||''}" href="${esc(a || u)}" ${a ? '' : 'target="_blank" rel="noopener"'}>${esc(label)}</a>`;
}

/* ---------- próximo episódio com nome (sem sinopse) ---------- */
const epBusy = new Set();
function epKey(it){
  const p = prog(it); if(!p || p.game) return null;
  const s = it.seasons[p.cur];
  if(it.source === 'tmdb' && String(it.sourceId||'').startsWith('tv/')){ const n = s.n != null ? s.n : +((/(\d+)/.exec(s.label||'')||[])[1] || p.cur + 1); return 'tmdb:' + n; }
  if(it.source === 'anilist' && s.ref) return 'ani:' + s.ref;
  return null;
}
async function ensureEp(it){
  const key = epKey(it); if(!key || epBusy.has(it.id)) return;
  if(it.epInfo && it.epInfo.key === key && Date.now() - it.epInfo.at < 3*864e5) return;
  epBusy.add(it.id);
  let eps = [];
  try{
    if(key.startsWith('tmdb:')){
      const d = await tmdb('/' + it.sourceId + '/season/' + key.slice(5));
      eps = (d.episodes || []).map(e => ({n: e.episode_number, name: e.name && !/^(Episódio|Episode) \d+$/i.test(e.name) ? e.name : '', rt: e.runtime || 0}));
    } else {
      const d = await anilist('query($id:Int){Media(id:$id){duration streamingEpisodes{title}}}', {id: +key.slice(4)});
      const m = d.Media || {};
      eps = (m.streamingEpisodes || []).map(x => { const mm = /(?:Episode|Episódio|Ep\.?)\s*(\d+)\s*[-–:]\s*(.+)/i.exec(x.title || ''); return mm ? {n: +mm[1], name: mm[2].trim(), rt: m.duration || 0} : null; }).filter(Boolean);
      if(!eps.length && m.duration) eps = [{n: 0, name: '', rt: m.duration}];
    }
  }catch(e){}
  it.epInfo = {key, at: Date.now(), eps};
  epBusy.delete(it.id); saveLocal(); if(ui.view === 'assistindo') render();
}
function nextEpTxt(it){
  const p = prog(it); if(!p || p.game || !it.epInfo || it.epInfo.key !== epKey(it)) return '';
  const n = p.watched + 1; if(p.eps && n > p.eps) return '';
  const e = it.epInfo.eps.find(x => x.n === n) || it.epInfo.eps.find(x => x.n === 0);
  if(!e) return '';
  return [`Próximo: E${n}`, e.n ? e.name : '', e.rt ? `${e.rt} min` : ''].filter(Boolean).join(' · ');
}
function heroExtras(it){
  ensureEp(it);
  const nx = nextEpTxt(it), ob = openBtn(it, 'hx', true);
  if(!nx && !ob) return '';
  return `<div class="herox">${nx ? `<span class="nxt">${esc(nx)}</span>` : ''}${ob}</div>`;
}

/* ---------- agenda ---------- */
function upcoming(){
  const out = [];
  db.items.filter(i => !['concluido','platinado','largado'].includes(i.status)).forEach(it => {
    if(it.airing && it.airing.at > Date.now() - 864e5) out.push({it, at: it.airing.at, what: `${it.title} – ${it.airing.label}`});
    if(it.type === 'filme' && it.release && Date.parse(it.release + 'T12:00:00') > Date.now() - 864e5) out.push({it, at: Date.parse(it.release + 'T12:00:00'), what: `${it.title} – estreia`});
  });
  return out.sort((a,b) => a.at - b.at);
}
const ymd = t => { const d = new Date(t); return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`; };
function gcalUrl(ev){
  const d1 = ymd(ev.at), d2 = ymd(ev.at + 864e5);
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(ev.what) + '&dates=' + d1 + '/' + d2 + '&details=' + encodeURIComponent([ev.it.platform, 'Minha Lista'].filter(Boolean).join(' · '));
}
async function exportIcs(){
  const evs = upcoming();
  if(!evs.length){ toast('Nenhum lançamento marcado nos próximos dias'); return; }
  const escI = t => String(t).replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const body = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Minha Lista//PT-BR','CALSCALE:GREGORIAN',
    ...evs.flatMap(ev => ['BEGIN:VEVENT', `UID:${ev.it.id}-${ymd(ev.at)}@minha-lista`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').slice(0,15)}Z`,
      `DTSTART;VALUE=DATE:${ymd(ev.at)}`, `DTEND;VALUE=DATE:${ymd(ev.at + 864e5)}`, `SUMMARY:${escI(ev.what)}`, `DESCRIPTION:${escI(ev.it.platform || '')}`, 'END:VEVENT']),
    'END:VCALENDAR'].join('\r\n');
  const file = new File([body], 'minha-lista-lancamentos.ics', {type:'text/calendar'});
  if(navigator.canShare && navigator.canShare({files:[file]})){ try{ await navigator.share({files:[file]}); return; }catch(e){ if(e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  toast(`${evs.length} ${evs.length===1?'lançamento':'lançamentos'} no arquivo`);
}

/* ---------- atalhos do ícone ---------- */
function currentHero(){
  const pinned = db.settings.heroId && db.items.find(i => i.id === db.settings.heroId && !['concluido','platinado','largado'].includes(i.status));
  return pinned || db.items.filter(i => i.status === 'assistindo').sort((a,b) => (b.updatedAt||0)-(a.updatedAt||0))[0];
}
function handleAct(){
  const p = new URLSearchParams(location.search); const act = p.get('act'); if(!act) return false;
  history.replaceState(null, '', location.pathname);
  if(act === 'add'){ ui.view = 'add'; ui.src = 'all'; render(); setTimeout(() => { const q = $('#sq'); if(q) q.focus(); }, 300); return true; }
  ui.view = 'assistindo'; render();
  if(act === 'dice') openDice();
  if(act === 'plus'){ const it = currentHero(); if(it && prog(it)) plusOne(it); else toast('Nada no destaque para dar +1'); }
  if(act === 'voice') setTimeout(() => startVoice(), 400);
  return true;
}

/* ---------- comando de voz ---------- */
const NUMW = {um:1, uma:1, dois:2, duas:2, tres:3, quatro:4, cinco:5, seis:6, sete:7, oito:8, nove:9, dez:10, onze:11, doze:12, treze:13, quatorze:14, catorze:14, quinze:15, vinte:20, meia:0.5};
const toNum = w => w == null ? 1 : /^\d+$/.test(w) ? +w : (NUMW[w] || null);
function matchItem(q){
  q = norm(q); if(!q) return null;
  const qt = q.split(' ').filter(w => w.length > 1);
  let best = null, bs = 0;
  db.items.forEach(it => {
    [norm(it.title), norm(it.original)].filter(Boolean).forEach(t => {
      let sc = t === q ? 100 : (t.startsWith(q) || q.startsWith(t)) ? 80 : (t.includes(q) || q.includes(t)) ? 65 : 0;
      if(!sc){ const tt = new Set(t.split(' ')); const hit = qt.filter(w => tt.has(w)).length; sc = qt.length ? Math.round(hit / Math.max(qt.length, tt.size) * 60) : 0; }
      if(['assistindo','pausado'].includes(it.status)) sc += 3;
      if(sc > bs){ bs = sc; best = it; }
    });
  });
  return bs >= 30 ? best : null;
}
function plusN(it, n){
  if(isGame(it)){ it.hours = (+it.hours||0) + n; logEv(it.id, 'h', n); if(['quero','pausado'].includes(it.status)) it.status = 'assistindo'; it.track = true; it.updatedAt = Date.now(); return `${it.title}: ${prog(it).label}`; }
  if(!it.track){ it.track = true; if(!(it.seasons||[]).length) it.seasons = [{label:'Temporada 1', eps:0, watched:0}]; }
  let done = 0;
  for(let i = 0; i < n; i++){ const p = prog(it); const s = it.seasons[p.cur]; if(+s.eps && (+s.watched||0) >= +s.eps) break; s.watched = (+s.watched||0) + 1; done++; }
  if(done) logEv(it.id, 'ep', done);
  if(['quero','pausado'].includes(it.status)) it.status = 'assistindo';
  it.updatedAt = Date.now();
  const np = prog(it);
  if(np.done){ it.status = 'concluido'; it.doneAt = Date.now(); logEv(it.id, 'done'); return `${it.title}: concluído`; }
  return `${it.title}: ${np.label}`;
}
function platIn(txt){
  const all = [...new Set([...(db.settings.platforms||[]), ...(db.settings.gamePlatforms||DEF_GPLAT), 'Netflix','Prime Video','Disney+','Max','Crunchyroll','Globoplay','Cinema'])];
  for(const p of all){ const np = norm(p); const m = new RegExp('\\s(na|no|pela|pelo|em)\\s(a\\s|o\\s)?' + np.replace(/ /g,'\\s') + '$').exec(txt); if(m) return {plat: p, rest: txt.slice(0, m.index).trim()}; }
  return {plat:'', rest: txt};
}
function voiceCmd(raw){
  const t = norm(raw).replace(/\bepisodios?\b|\beps?\b/g, 'episodio').replace(/\s+/g, ' ').trim();
  let m;
  const apply = (it, fn, msg) => { const undo = snapshotMany([it]); fn(it); save(); render(); if(ui.infoId) renderInfo(); toast(msg || `${it.title}: ${sname(it)}`, undo); };
  const notFound = q => { toast(`Não achei "${q}" na lista. Abrindo a busca.`); ui.view = 'add'; ui.src = 'all'; search(q); };
  if((m = /^(?:assisti|vi|terminei de ver)(?: mais)?(?: (\w+))?(?: episodio)? (?:de|do|da|em|no|na) (.+)$/.exec(t)) || (m = /^(?:mais|\+) ?(\w+)? ?(?:episodio)? (?:de|do|da|em|no|na) (.+)$/.exec(t))){
    const n = toNum(m[1]); const it = matchItem(m[2]);
    if(!n || n < 1) return toast(`Não entendi o número em "${raw}"`);
    if(!it) return notFound(m[2]);
    const undo = snapshotMany([it]); const msg = plusN(it, Math.round(n)); save(); render(); toast(msg, undo); return;
  }
  if((m = /^joguei(?: mais)?(?: (\w+))? horas? (?:de|do|da|em|no|na) (.+)$/.exec(t))){
    const n = toNum(m[1]); const it = matchItem(m[2]);
    if(!it) return notFound(m[2]);
    const undo = snapshotMany([it]); const msg = plusN(it, Math.max(1, Math.round(n || 1))); save(); render(); toast(msg, undo); return;
  }
  if((m = /^(?:terminei|acabei|zerei|conclui|finalizei|platinei)(?: de (?:ver|assistir|jogar))? (.+)$/.exec(t))){
    const it = matchItem(m[1]); if(!it) return toast(`Não achei "${m[1]}" na lista`);
    const plat = /^platinei/.test(t) && isGame(it);
    return apply(it, x => { x.status = plat ? 'platinado' : 'concluido'; x.updatedAt = x.doneAt = Date.now(); logEv(x.id, 'done'); });
  }
  if((m = /^(?:pausei|parei|parei de ver|larguei|desisti de)(?: de (?:ver|assistir|jogar))? (.+)$/.exec(t))){
    const it = matchItem(m[1]); if(!it) return toast(`Não achei "${m[1]}" na lista`);
    const largar = /^(larguei|desisti)/.test(t);
    apply(it, x => { x.status = largar ? 'largado' : 'pausado'; x.updatedAt = Date.now(); if(largar) x.dropAt = Date.now(); });
    if(largar){ const why = /enjoei|enjoo/.test(t) ? 'enjoei' : /cansei|cansado|cansativ/.test(t) ? 'cansei' : /ruim|chato|horrivel|pessimo/.test(t) ? 'ruim' : /tempo/.test(t) ? 'tempo' : '';
      if(why){ it.why = why; save(); } else setTimeout(() => askWhy(it), 1200); }
    return;
  }
  if((m = /^(?:comecei|comecei a (?:ver|assistir|jogar)|vou (?:ver|assistir|jogar)|to vendo|estou vendo|to jogando|estou jogando) (.+)$/.exec(t))){
    const {plat, rest} = platIn(m[1]); const it = matchItem(rest);
    if(!it){ ui.share = plat ? {name: rest, platform: plat} : null; return notFound(rest); }
    return apply(it, x => { x.status = 'assistindo'; if(plat) x.platform = plat; x.updatedAt = Date.now(); if(!isGame(x) && x.type !== 'filme' && (x.seasons||[]).length) x.track = true; });
  }
  if((m = /^(?:quero (?:ver|assistir|jogar)|adiciona|adicionar|coloca|bota|salva) (.+)$/.exec(t))){
    const {plat, rest} = platIn(m[1].replace(/ na (minha )?lista$/, '')); const it = matchItem(rest);
    if(!it){ ui.share = plat ? {name: rest, platform: plat} : null; return notFound(rest); }
    return apply(it, x => { x.status = 'quero'; x.order = queue().length; if(plat) x.platform = plat; x.updatedAt = Date.now(); });
  }
  if(t.length > 2){ const it = matchItem(t); if(it){ openInfo(it); return; } }
  toast(`Não entendi: "${raw}"`);
}
let rec = null;
function startVoice(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR){ toast('Este navegador não tem reconhecimento de voz'); return; }
  if(rec){ try{ rec.abort(); }catch(e){} }
  rec = new SR(); rec.lang = 'pt-BR'; rec.interimResults = true; rec.maxAlternatives = 1;
  const ov = $('#voice'); ov.classList.add('open');
  ov.innerHTML = `<div class="vbox"><div class="vdot"></div><p class="vlive">Pode falar…</p>
    <p class="note">Exemplos: "assisti mais 2 de Frieren" · "comecei Dark na Netflix" · "terminei Ruptura" · "joguei 3 horas de Hollow Knight" · "quero ver Duna"</p>
    <button class="btn sec" data-vstop="1">Cancelar</button></div>`;
  let final = '';
  rec.onresult = e => { let txt = ''; for(const r of e.results){ txt += r[0].transcript; if(r.isFinal) final = txt; } const l = ov.querySelector('.vlive'); if(l) l.textContent = txt; };
  rec.onerror = e => { ov.classList.remove('open'); if(e.error === 'not-allowed') toast('Libere o microfone para o app nas configurações do Chrome'); else if(e.error !== 'aborted' && e.error !== 'no-speech') toast('Não consegui ouvir agora'); };
  rec.onend = () => { ov.classList.remove('open'); rec = null; if(final.trim()) voiceCmd(final.trim()); };
  try{ rec.start(); }catch(e){ ov.classList.remove('open'); toast('Não consegui abrir o microfone'); }
}

/* ---------- cor do destaque puxada da capa ---------- */
const colBusy = new Set();
function coverColor(it){
  if(!it.poster || (it.color && it.colorFor === it.poster) || colBusy.has(it.id)) return;
  colBusy.add(it.id);
  loadImg(it.poster).then(im => {
    let col = null;
    if(im){ try{
      const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 24);
      const d = x.getImageData(0, 0, 24, 24).data; let R = 0, G = 0, B = 0, W = 0;
      for(let i = 0; i < d.length; i += 4){ const r = d[i], g = d[i+1], b = d[i+2]; const mx = Math.max(r,g,b), mn = Math.min(r,g,b); const sat = mx ? (mx - mn) / mx : 0; const w = sat * sat * (mx > 40 ? 1 : 0.2) + 0.01; R += r*w; G += g*w; B += b*w; W += w; }
      const r = R/W/255, g = G/W/255, b = B/W/255; const mx = Math.max(r,g,b), mn = Math.min(r,g,b); let h = 0;
      if(mx !== mn){ const dd = mx - mn; h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h = Math.round(h * 60); if(h < 0) h += 360; }
      const sat = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(mx + mn - 1));
      col = {h, s: Math.round(Math.max(0.45, Math.min(0.85, sat)) * 100)};
    }catch(e){} }
    it.color = col; it.colorFor = it.poster; colBusy.delete(it.id); saveLocal();
    if(col && ui.view === 'assistindo') render();
  });
}
function heroStyle(it){
  if(db.settings.coverColor === false){ return `--g1:hsl(${hash(it.title)%360} 45% 32%)`; }
  coverColor(it);
  const c = it.color && it.colorFor === it.poster ? it.color : null;
  if(!c) return `--g1:hsl(${hash(it.title)%360} 45% 32%)`;
  return `--g1:hsl(${c.h} ${c.s}% 34%);--hc:hsl(${c.h} ${Math.min(90, c.s + 10)}% 62%);--hcInk:#14111a;--hk:hsl(${c.h} ${c.s}% 72%)`;
}

/* ---------- escolher o destaque ---------- */
function openHeroPick(){
  const cand = db.items.filter(i => ['assistindo','pausado','quero'].includes(i.status))
    .sort((a,b) => (['assistindo','pausado','quero'].indexOf(a.status) - ['assistindo','pausado','quero'].indexOf(b.status)) || (b.updatedAt||0) - (a.updatedAt||0)).slice(0, 40);
  const cur = db.settings.heroId;
  pickFn = null;
  $('#pick').innerHTML = `<div class="box"><b class="hf">Destaque da tela inicial</b>
    <button class="hopt ${!cur ? 'on' : ''}" data-hero=""><span class="hauto">Auto</span><span><b>Automático</b><span class="note">Mostra o último que você mexeu</span></span></button>
    <div class="hlist">${cand.map(it => `<button class="hopt ${cur === it.id ? 'on' : ''}" data-hero="${esc(it.id)}"><span class="poster">${poster(it)}</span><span><b>${esc(it.title)}</b><span class="note">${esc([sname(it), prog(it) && prog(it).label].filter(Boolean).join(' · '))}</span></span></button>`).join('')}</div>
    <button class="btn sec wide" data-pcancel="1" style="margin-top:10px">Fechar</button></div>`;
  $('#pick').classList.add('open');
}
function setHero(id){
  db.settings.heroId = id || ''; save(); closePick(); render(); window.scrollTo(0,0);
  const it = id && db.items.find(i => i.id === id);
  toast(it ? `${it.title} fixado no destaque` : 'Destaque automático');
}

/* ---------- adicionar escolhendo o status ---------- */
let pickFn = null;
function openPick(title, game, fn){
  pickFn = fn;
  const opts = (game ? [['quero','Quero jogar'],['assistindo','Jogando'],['pausado','Pausado'],['concluido','Zerado']] : [['quero','Quero ver'],['assistindo','Assistindo'],['pausado','Pausado'],['concluido','Já vi']]);
  $('#pick').innerHTML = `<div class="box"><b class="hf">${esc(title)}</b><span class="note">Adicionar como:</span>
    <div class="opts">${opts.map(([k,n]) => `<button class="btn ${k==='quero'?'':'sec'}" data-pst="${k}"><span class="dot b-${k}"></span>${n}</button>`).join('')}</div>
    <button class="btn sec wide" data-pcancel="1">Cancelar</button></div>`;
  $('#pick').classList.add('open');
}
function openTagPick(){
  const tags = allTags();
  pickFn = null;
  $('#pick').innerHTML = `<div class="box"><b class="hf">Etiqueta para ${ui.tagPick.length} ${ui.tagPick.length===1?'título':'títulos'}</b>
    <div class="chips" style="flex-wrap:wrap;margin-top:10px">${tags.map(t => `<button class="chip" data-ptag="${esc(t)}">#${esc(t)}</button>`).join('') || '<span class="note">Nenhuma etiqueta ainda. Crie uma abaixo.</span>'}</div>
    <form class="sform" id="ptagform" style="margin:10px 0"><input class="inp" id="ptagq" placeholder="Nova etiqueta (ex.: ver junto)" autocomplete="off"><button class="btn">Criar</button></form>
    <button class="btn sec wide" data-pcancel="1">Cancelar</button></div>`;
  $('#pick').classList.add('open');
}
function applyTagBulk(tag){
  tag = tag.trim().replace(/^#/, ''); if(!tag) return;
  const list = db.items.filter(i => ui.tagPick.includes(i.id)); const undo = snapshotMany(list);
  list.forEach(it => { it.tags = [...new Set([...(it.tags||[]), tag])]; it.updatedAt = Date.now(); });
  closePick(); ui.sel = null; save(); render(); toast(`#${tag} em ${list.length} ${list.length===1?'título':'títulos'}`, undo);
}
function closePick(){ $('#pick').classList.remove('open'); pickFn = null; }
$('#pick').addEventListener('submit', e => { e.preventDefault(); if(e.target.id === 'ptagform') applyTagBulk($('#ptagq').value); });
$('#pick').addEventListener('click', e => {
  if(e.target.id === 'pick'){ closePick(); return; }
  const t = e.target.closest('button'); if(!t) return;
  if(t.dataset.pcancel){ closePick(); return; }
  if(t.dataset.hero !== undefined){ setHero(t.dataset.hero); return; }
  if(t.dataset.ptag){ applyTagBulk(t.dataset.ptag); return; }
  if(t.dataset.why){ const it = db.items.find(i => i.id === t.dataset.whyid); closePick(); if(it){ it.why = t.dataset.why; it.dropAt = it.dropAt || Date.now(); it.updatedAt = Date.now(); save(); render(); if(ui.infoId === it.id) renderInfo(); toast(`Motivo: ${whyName(it.why)}`); } return; }
  if(t.dataset.prof){ switchProfile(t.dataset.prof); return; }
  if(t.dataset.profman){ closePick(); closeInfo && $('#info').classList.contains('open') && closeInfo(); ui.view = 'ajustes'; render(); setTimeout(() => { const el = $('#profPanel'); if(el) el.scrollIntoView({block:'start'}); }, 30); return; }
  if(t.dataset.pst && pickFn){ const f = pickFn; closePick(); f(t.dataset.pst); }
});
function applyStatus(it, st){
  it.status = st; it.addedAt = it.updatedAt = Date.now();
  if(DONE(st)){ it.doneAt = Date.now(); logEv(it.id, 'done'); }
  if(st === 'quero') it.order = queue().length;
  if(isGame(it)) it.track = st === 'assistindo' || st === 'pausado';
  else if(it.type !== 'filme' && it.seasons && it.seasons.length){
    if(st === 'concluido'){ it.seasons.forEach(s => { if(+s.eps) s.watched = +s.eps; }); it.track = false; }
    else if(st === 'assistindo' || st === 'pausado') it.track = true;
  }
}
async function addAs(r, st, opts){
  opts = opts || {};
  const it = opts.item || (r.source === 'tmdb' ? await fromTmdb(r) : r.source === 'rawg' ? fromRawg(r) : r.source === 'wikidata' ? fromWiki(r) : await fromAnilist(r));
  Object.keys(it).forEach(k => { if(k[0] === '_') delete it[k]; });
  if(opts.anime) it.type = 'anime';
  if(opts.plat && !it.platform) it.platform = opts.plat;
  applyStatus(it, st);
  db.items.unshift(it); save(); render(); if(opts.after) opts.after();
  toast(`${it.title}: ${sname(it)}${st === 'assistindo' && it.track ? '. Ajuste o episódio em Editar' : ''}`, () => { dropItems([it.id]); save(); render(); if(opts.after) opts.after(); toast('Desfeito'); });
}
function pickAdd(r, btn, opts){
  const game = r.source === 'wikidata' || r.source === 'rawg';
  openPick(r.title, game, async st => {
    if(btn){ btn.disabled = true; btn.textContent = 'Adicionando…'; }
    try{ await addAs(r, st, opts); }
    catch(e){ toast(e.message); if(btn){ btn.disabled = false; btn.textContent = '+ Adicionar'; } }
  });
}

/* ---------- importação da Netflix ---------- */
function vImport(){
  const im = ui.imp;
  const how = `<div class="panel"><b>Importar histórico da Netflix</b>
    <ol class="note" style="padding-left:20px;margin:8px 0 0">
      <li>No navegador (não no app da Netflix), abra <a href="https://www.netflix.com/viewingactivity" target="_blank" rel="noopener">netflix.com/viewingactivity</a> e escolha o seu perfil.</li>
      <li>Role até o fim da página e toque em <b>Baixar tudo</b>. Vem um arquivo .csv.</li>
      <li>Volte aqui e escolha esse arquivo.</li></ol>
    <p style="margin-top:12px"><button class="btn wide" id="csvGo">Escolher arquivo da Netflix</button></p>
    ${!db.settings.tmdbKey.trim() ? '<p class="note" style="margin-top:10px">Sem a chave do TMDB a importação funciona, mas os títulos entram sem capa e sem total de episódios.</p>' : ''}</div>`;
  if(!im) return how;
  if(im.stage === 'running') return `<div class="panel"><b>Importando</b><p class="note">${im.done} de ${im.total} títulos. Pode deixar a tela aberta.</p>
    <div class="track" style="margin-top:10px;background:var(--s2)"><i style="width:${Math.round(im.done/im.total*100)}%"></i></div></div>`;
  const sel = im.rows.filter(r=>r.on).length;
  const fmt = d => d ? d.toLocaleDateString('pt-BR') : '';
  return `<div class="panel"><b>${im.rows.length} títulos no arquivo</b>
    <p class="note">Séries vistas nos últimos 30 dias entram como Assistindo, as outras como Pausado. Filmes entram como Concluído. Dá para mudar depois em cada título.</p>
    <p style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sec" data-impall="1">Marcar todos</button><button class="btn sec" data-impall="0">Desmarcar</button><button class="btn sec" id="impCancel">Cancelar</button></p></div>
    ${im.rows.map((r,i)=>`<button class="imp ${r.on?'on':''}" data-improw="${i}" aria-pressed="${r.on}"><span class="ck">${r.on?'✓':''}</span><span class="tx"><b>${esc(r.name)}</b>
      <span class="note">${esc(r.type==='filme' ? 'Filme · visto em '+fmt(r.last) : `Série · ${r.seasons.length} ${r.seasons.length===1?'temporada':'temporadas'} · ${r.count} ${r.count===1?'episódio':'episódios'} · último ${fmt(r.last)}`)}${r.exists ? ' · já está na lista' : ''}</span></span></button>`).join('')}
    <div class="sticky-act"><button class="btn wide" id="impRun" ${sel?'':'disabled'}>Importar ${sel} ${sel===1?'título':'títulos'}</button></div>`;
}
function parseCSV(text){
  const rows = []; let row = [], f = '', q = false;
  text = text.replace(/^﻿/, '');
  for(let i=0; i<text.length; i++){
    const c = text[i];
    if(q){ if(c === '"'){ if(text[i+1] === '"'){ f += '"'; i++; } else q = false; } else f += c; }
    else if(c === '"') q = true;
    else if(c === ','){ row.push(f); f = ''; }
    else if(c === '\n' || c === '\r'){ if(c === '\r' && text[i+1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if(f || row.length){ row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
const SEASON_RE = /^(temporada|season|parte|part|volume|vol\.|livro|book|cap[ií]tulo|chapter|s[ée]rie limitada|limited series|miniss[ée]rie|minis[ée]rie|miniseries|cole[cç][aã]o|collection|t\d+|s\d+)(\s|$)/i;
const EP_RE = /^(epis[oó]dio|episode|ep\.?)\s*\d+/i;
function parseNetflix(text){
  const rows = parseCSV(text);
  if(!rows.length) throw new Error('Arquivo vazio');
  const head = rows[0].map(h=>h.trim().toLowerCase());
  let ti = head.findIndex(h=>h==='title'||h==='título'||h==='titulo'), di = head.findIndex(h=>h==='date'||h==='data'||h.startsWith('start time'));
  let body = rows.slice(1);
  if(ti < 0){ ti = 0; di = 1; body = rows; }
  const dates = body.map(r => (r[di]||'').trim()).filter(Boolean);
  let order = 'dmy';
  const parts = dates.map(d => d.split(/[\/.\-]/).map(Number));
  if(dates.some(d => /^\d{4}-/.test(d))) order = 'ymd';
  else if(parts.some(p => p[0] > 12)) order = 'dmy';
  else if(parts.some(p => p[1] > 12)) order = 'mdy';
  const toDate = s => {
    const p = String(s||'').trim().split(/[\/.\-\sT]/).map(Number);
    if(p.length < 3 || p.slice(0,3).some(isNaN)) return null;
    let [d,m,y] = order === 'mdy' ? [p[1],p[0],p[2]] : order === 'ymd' ? [p[2],p[1],p[0]] : [p[0],p[1],p[2]];
    if(y < 100) y += 2000;
    const dt = new Date(y, m-1, d); return isNaN(dt) ? null : dt;
  };
  const map = new Map();
  for(const r of body){
    const full = (r[ti]||'').trim(); if(!full) continue;
    const seg = full.split(': ').map(s=>s.trim());
    const date = toDate(r[di]);
    const k = seg.findIndex((s,i) => i > 0 && i < seg.length - 1 && SEASON_RE.test(s));
    let name, season = null, ep = null;
    if(k > 0){ name = seg.slice(0,k).join(': '); season = seg[k]; ep = seg.slice(k+1).join(': '); }
    else {
      const e = seg.findIndex((s,i) => i > 0 && EP_RE.test(s));
      if(e > 0){ name = seg.slice(0,e).join(': '); season = 'Temporada 1'; ep = seg.slice(e).join(': '); }
      else name = full;
    }
    const key = norm(name);
    let g = map.get(key);
    if(!g){ g = {name, type: season ? 'serie' : 'filme', seasons: new Map(), count:0, last:null}; map.set(key, g); }
    if(season){
      g.type = 'serie';
      const n = /limit|minis/i.test(season) ? 1 : (parseInt((season.match(/\d+/)||[1])[0],10) || 1);
      let s = g.seasons.get(n); if(!s){ s = {n, label: season, eps: new Set()}; g.seasons.set(n, s); }
      if(!s.eps.has(ep)){ s.eps.add(ep); g.count++; }
    } else g.count++;
    if(date && (!g.last || date > g.last)) g.last = date;
  }
  const have = new Set(db.items.flatMap(it => [norm(it.title), norm(it.original)]).filter(Boolean));
  return [...map.values()].map(g => ({name:g.name, type:g.type, count:g.count, last:g.last,
    seasons:[...g.seasons.values()].sort((a,b)=>a.n-b.n).map(s=>({n:s.n, label:s.label, watched:s.eps.size})),
    exists: have.has(norm(g.name)), on: !have.has(norm(g.name))})).sort((a,b)=>(b.last||0)-(a.last||0));
}
async function importOne(r){
  const ts = r.last ? r.last.getTime() : Date.now();
  const recent = Date.now() - ts < 30*864e5;
  const status = r.type === 'filme' ? 'concluido' : (recent ? 'assistindo' : 'pausado');
  const base = newItem({type: r.type, title: r.name, platform:'Netflix', status, track: r.type !== 'filme', addedAt: ts, updatedAt: ts,
    seasons: r.type === 'filme' ? [] : r.seasons.map(s => ({label: s.label, eps: 0, watched: s.watched, n: s.n}))});
  if(!db.settings.tmdbKey.trim()) return base;
  try{
    const d = await tmdb('/search/multi', {query: r.name, include_adult:'false'});
    const want = r.type === 'filme' ? 'movie' : 'tv';
    const list = (d.results||[]).filter(x => x.media_type === 'movie' || x.media_type === 'tv');
    const hit = list.find(x => x.media_type === want) || list[0];
    if(!hit) return base;
    if(hit.media_type === 'movie'){
      return Object.assign(base, {type:'filme', track:false, seasons:[], title: hit.title || r.name, original: hit.original_title, year:(hit.release_date||'').slice(0,4), poster: hit.poster_path ? IMG+hit.poster_path : '', source:'tmdb', sourceId:'movie/'+hit.id});
    }
    const t = await tmdb('/tv/' + hit.id);
    const seasons = tvSeasons(t);
    const maxN = Math.max(0, ...r.seasons.map(cs => cs.n));
    seasons.forEach(s => { if(s.n < maxN && s.eps) s.watched = s.eps; });
    r.seasons.forEach(cs => { const m = seasons.find(s => s.n === cs.n); if(m && m.n === maxN) m.watched = Math.min(cs.watched, m.eps || cs.watched); });
    if(!r.seasons.some(cs => seasons.find(s => s.n === cs.n)) && seasons.length) seasons[0].watched = Math.min(r.count, seasons[0].eps || r.count);
    const anime = (t.genres||[]).some(g=>g.id===16) && t.original_language==='ja';
    return Object.assign(base, {type: anime ? 'anime' : 'serie', title: t.name || r.name, original: t.original_name, year:(t.first_air_date||'').slice(0,4), poster: t.poster_path ? IMG+t.poster_path : '', source:'tmdb', sourceId:'tv/'+hit.id, seasons: seasons.length ? seasons : base.seasons, airing: tvAiring(t)});
  }catch(e){ return base; }
}
async function runImport(){
  const rows = ui.imp.rows.filter(r => r.on);
  ui.imp.stage = 'running'; ui.imp.done = 0; ui.imp.total = rows.length; render();
  const out = []; let i = 0;
  const worker = async () => { while(i < rows.length){ const r = rows[i++]; out.push(await importOne(r)); ui.imp.done++; if(ui.view==='add' && ui.src==='netflix') render(); } };
  await Promise.all([worker(), worker(), worker()]);
  const have = new Set(db.items.map(it => it.source==='tmdb' ? it.sourceId : '').filter(Boolean));
  let added = 0;
  out.forEach(it => { if(it.source === 'tmdb' && have.has(it.sourceId)) return; if(it.sourceId) have.add(it.sourceId); db.items.push(it); added++; });
  save(); ui.imp = null; ui.view = 'lista'; ui.status = 'todos'; render();
  toast(`${added} ${added===1?'título importado':'títulos importados'} da Netflix`);
}

/* ---------- compartilhar ---------- */
const HOSTS = [['netflix','Netflix'],['crunchyroll','Crunchyroll'],['primevideo','Prime Video'],['amazon','Prime Video'],['disneyplus','Disney+'],['max.com','Max'],['hbomax','Max'],['globoplay','Globoplay'],['tv.apple','Apple TV+'],['paramountplus','Paramount+'],['youtube','YouTube'],['youtu.be','YouTube']];
function parseShare(p){
  const title = p.get('title')||'', text = p.get('text')||'', link = p.get('url')||'';
  const all = [title, text, link].join(' ');
  const url = link || (all.match(/https?:\/\/\S+/)||[''])[0];
  let host = '', path = '';
  try{ const u = new URL(url); host = u.hostname; path = u.pathname; }catch(e){}
  const hp = HOSTS.find(([h]) => host.includes(h)) || HOSTS.find(([h,n]) => new RegExp('(^|\\s)'+n.replace('+','\\+')+'(\\s|$|[!.,])','i').test(all));
  const platform = hp ? hp[1] : '';
  let name = '';
  const qm = all.match(/[“"«]([^”"»]{2,90})[”"»]/);
  if(qm) name = qm[1];
  if(!name){
    const clean = s => s.replace(/https?:\/\/\S+/g,' ').replace(/\s+/g,' ').trim();
    name = clean(text) || clean(title);
    name = name.replace(/^(estou\s+)?(vem\s+|venha\s+)?(assista|assistindo|assistir|confira|veja|ver|olha|check out|watch(ing)?)\b\s*(a |o |à |ao )?/i,'');
    name = name.replace(/\s+comigo\b.*$/i,'');
    name = name.replace(/\s+(na|no|em|on|at)\s+(a\s+)?(netflix|crunchyroll|prime video|amazon prime video|amazon|disney\+|disney plus|max|hbo max|globoplay|apple tv\+?|paramount\+|youtube)(\s|$|[!.,]).*$/i,'');
    name = name.replace(/[!.:,;\-–—|]+$/,'').trim();
  }
  if((!name || name.length > 80) && /crunchyroll/.test(host)){
    const slug = path.split('/').filter(Boolean).pop() || '';
    if(/[a-z]-[a-z]/i.test(slug)) name = slug.replace(/-/g,' ');
  }
  if(name.length > 80) name = name.slice(0,80);
  return {name, platform, anime: /crunchyroll/.test(host) || platform === 'Crunchyroll'};
}
function handleShare(){
  const p = new URLSearchParams(location.search);
  if(!p.has('share')) return false;
  history.replaceState(null, '', location.pathname);
  const sh = parseShare(p);
  ui.share = sh; ui.view = 'add';
  ui.src = sh.anime || !db.settings.tmdbKey.trim() ? 'anilist' : 'tmdb';
  if(sh.name){ search(sh.name); }
  else { ui.lastQ = ''; render(); toast('Não achei o nome no que foi compartilhado. Digite a busca.'); }
  return true;
}

/* ---------- detalhes do título ---------- */
function openInfo(it){ ui.noteOpen = false;
  ui.infoId = it.id; ui.dice = null;
  renderInfo(); $('#info').classList.add('open'); $('#info').scrollTop = 0; document.body.style.overflow = 'hidden';
  loadSim(it);
  if(!it.detailAt && ['tmdb','anilist'].includes(it.source)){
    fetchDetails(it).then(() => { if(ui.infoId === it.id) renderInfo(); }).catch(() => { if(ui.infoId === it.id){ ui.infoErr = true; renderInfo(); } });
  }
}
const simCache = {};
function simHtml(it){
  if(!['tmdb','anilist'].includes(it.source)) return '';
  const sc = simCache[it.id];
  if(!sc) return '<span class="lbl">Parecidos com este</span><p class="note">Carregando…</p>';
  if(sc === 'erro' || !sc.length) return '';
  return `<span class="lbl">Parecidos com este</span><div class="row-scroll">${sc.map((r, i) => { const has = db.items.find(x => x.source === r.source && x.sourceId === r.sourceId);
    return `<div class="mini"><button class="card" data-simpv="${i}" aria-label="Ver detalhes de ${esc(r.title)}"><span class="poster"><span class="ph" style="--h:${hash(r.title)%360};font-size:11px">${esc(r.title)}</span>${r.poster ? `<img src="${esc(r.poster)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>
      <div class="ct">${esc(r.title)}</div><div class="cm">${esc([r.kind, r.year].filter(Boolean).join(' · '))}</div></button>
      ${has ? '<span class="cm c-assistindo">Na lista</span>' : `<button class="btn sec simadd" data-sim="${i}">+ Adicionar</button>`}</div>`; }).join('')}</div>`;
}
async function loadSim(it){
  if(simCache[it.id] || !['tmdb','anilist'].includes(it.source)) return;
  try{
    if(it.source === 'tmdb'){
      const d = await tmdb('/' + it.sourceId + '/recommendations');
      simCache[it.id] = (d.results||[]).filter(x => x.media_type === 'movie' || x.media_type === 'tv' || !x.media_type).slice(0,10).map(x => tmdbRes(Object.assign({media_type: it.sourceId.split('/')[0] === 'movie' ? 'movie' : 'tv'}, x)));
    } else {
      const d = await anilist(`query($id:Int){Media(id:$id){recommendations(sort:RATING_DESC,perPage:10){nodes{mediaRecommendation{${AF}}}}}}`, {id: +it.sourceId});
      simCache[it.id] = ((d.Media && d.Media.recommendations && d.Media.recommendations.nodes) || []).map(n => n.mediaRecommendation).filter(Boolean).map(aniRes);
    }
  }catch(e){ simCache[it.id] = 'erro'; }
  if(ui.infoId === it.id) renderInfo();
}
async function addSim(r, btn){
  btn.disabled = true; btn.textContent = 'Adicionando…';
  try{
    const it = r.source === 'tmdb' ? await fromTmdb(r) : await fromAnilist(r);
    Object.keys(it).forEach(k => { if(k[0] === '_') delete it[k]; });
    it.status = 'quero'; it.addedAt = it.updatedAt = Date.now(); it.order = queue().length;
    db.items.unshift(it); save(); render(); renderInfo();
    toast(`${it.title}: no Quero ver`, () => { dropItems([it.id]); save(); render(); renderInfo(); toast('Desfeito'); });
  }catch(e){ toast(e.message); btn.disabled = false; btn.textContent = '+ Quero ver'; }
}
function closeInfo(){ ui.infoId = null; ui.dice = null; ui.infoErr = false; ui.pv = null; ui.dupView = false; ui.stats = null; $('#info').classList.remove('open'); if(!draft) document.body.style.overflow = ''; }
async function fetchDetails(it){
  if(it.source === 'tmdb'){
    const d = await tmdb('/' + it.sourceId, {append_to_response:'videos', include_video_language:'pt,en,null'});
    let ov = d.overview || '';
    if(!ov){ try{ ov = (await tmdb('/' + it.sourceId, {language:'en-US'})).overview || ''; }catch(e){} }
    const vids = ((d.videos && d.videos.results) || []).filter(v => v.site === 'YouTube' && /Trailer|Teaser/.test(v.type));
    const v = vids.find(v => v.iso_639_1 === 'pt') || vids[0];
    if(d.status && it.sourceId.startsWith('tv/')) it.showStatus = d.status;
    Object.assign(it, {overview: ov, genres: (d.genres||[]).map(g=>g.name), runtime: d.runtime || (d.episode_run_time||[])[0] || 0, trailer: v ? 'https://www.youtube.com/watch?v=' + v.key : ''});
  } else if(it.source === 'anilist'){
    const d = await anilist('query($id:Int){Media(id:$id){description(asHtml:false) genres duration status trailer{id site}}}', {id: +it.sourceId});
    const m = d.Media || {}; if(m.status) it.showStatus = m.status;
    Object.assign(it, {overview: String(m.description||'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/\n{3,}/g,'\n\n').trim(), genres: m.genres || [], runtime: m.duration || 0,
      trailer: m.trailer && m.trailer.site === 'youtube' ? 'https://www.youtube.com/watch?v=' + m.trailer.id : ''});
  }
  it.detailAt = Date.now(); save();
}
function fmtRun(it){
  const m = +it.runtime || 0; if(!m) return '';
  const t = m >= 60 ? `${Math.floor(m/60)}h${m%60 ? ' ' + (m%60) + 'min' : ''}` : `${m} min`;
  return it.type === 'filme' ? `Duração: ${t}` : isGame(it) ? '' : `Episódios de ${t}`;
}
function renderInfo(){
  const it = db.items.find(i => i.id === ui.infoId);
  if(!it){ closeInfo(); return; }
  const p = prog(it), a = airTxt(it), g = isGame(it);
  const loading = !it.detailAt && ['tmdb','anilist'].includes(it.source) && !ui.infoErr;
  const ov = it.overview ? `<p class="ov">${esc(it.overview)}</p>` : loading ? '<p class="note">Carregando sinopse…</p>' : `<p class="note">${ui.infoErr ? 'Não consegui buscar a sinopse agora.' : it.source === 'manual' ? 'Título cadastrado à mão: sem sinopse.' : 'Sem sinopse nessa base.'}</p>`;
  const act = p && it.status !== 'concluido' && it.status !== 'platinado' ? `<button class="btn" data-plus="${esc(it.id)}">${esc(g ? S().plusG : S().plus)}</button>`
    : it.status === 'assistindo' ? `<button class="btn" data-done="${esc(it.id)}">${esc(g ? S().doneG : S().done)}</button>`
    : (it.status === 'quero' || it.status === 'pausado') ? `<button class="btn" data-start="${esc(it.id)}">${g ? 'Comecei a jogar' : it.status === 'pausado' ? 'Voltei a ver' : 'Comecei a ver'}</button>` : '';
  $('#info').innerHTML = `<div class="shead"><b class="hf">Detalhes</b><button class="ibtn" data-close="1" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="itop"><span class="poster">${poster(it)}</span>
    <div class="f"><h3 class="hf">${esc(it.title)}</h3>
      ${it.original && it.original !== it.title ? `<span class="note">${esc(it.original)}</span>` : ''}
      <span class="meta">${esc(meta(it))}</span>
      <span class="pill"><span class="dot b-${esc(it.status)}"></span>${esc(sname(it))}${it.status === 'largado' && it.why ? ' · ' + esc(whyName(it.why).toLowerCase()) : ''}</span>
      ${showSt(it) ? `<span class="pill sst sst-${esc(showSt(it).replace(/ /g,'-'))}">Série ${esc(showSt(it))}</span>` : ''}
      ${it.status === 'largado' ? `<button class="linkbtn" data-whyask="${esc(it.id)}">${it.why ? 'Mudar o motivo' : 'Dizer por que largou'}</button>` : ''}
      ${it.rating ? `<span class="lst" style="font-size:15px">${'★'.repeat(it.rating)}</span>` : ''}</div></div>
  ${p ? `<div class="iprog"><div class="prow"><b>${esc(p.long)}</b><span class="meta">${p.eps ? `${p.watched} de ${p.eps}` : ''}</span></div><div class="track" style="margin-top:8px"><i style="width:${Math.round((p.eps?p.spct:p.pct)*100)}%"></i></div></div>` : ''}
  ${a ? `<p class="air">${esc(a)}${(() => { const ev = upcoming().find(e => e.it.id === it.id); return ev ? ` · <a href="${esc(gcalUrl(ev))}" target="_blank" rel="noopener">Pôr na agenda</a>` : ''; })()}</p>` : (() => { const ev = upcoming().find(e => e.it.id === it.id); return ev ? `<p class="air">${esc(ev.what)} em ${esc(new Date(ev.at).toLocaleDateString('pt-BR'))} · <a href="${esc(gcalUrl(ev))}" target="_blank" rel="noopener">Pôr na agenda</a></p>` : ''; })()}
  <div class="iact">${act}${openBtn(it)}${['assistindo','pausado','quero'].includes(it.status) ? `<button class="btn sec" data-pin="${esc(it.id)}">${db.settings.heroId === it.id ? 'Tirar do destaque' : 'Fixar no destaque'}</button>` : ''}<button class="btn sec" data-edit="${esc(it.id)}">Editar</button>${it.trailer ? `<a class="btn sec" href="${esc(it.trailer)}" target="_blank" rel="noopener">Trailer</a>` : ''}</div>
  ${(it.genres||[]).length ? `<div class="prov">${it.genres.slice(0,5).map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}
  ${(it.tags||[]).length ? `<div class="prov">${it.tags.map(x=>`<span class="chip">#${esc(x)}</span>`).join('')}</div>` : ''}
  <span class="lbl">Sinopse</span>${ov}
  ${fmtRun(it) ? `<p class="note">${esc(fmtRun(it))}</p>` : ''}
  ${it.note ? `<span class="lbl">Sua anotação</span><p class="ov">${esc(it.note)}</p>` : ''}
  ${(() => { const notes = (db.log||[]).filter(e => e.k === 'note' && e.id === it.id).sort((a,b) => b.t - a.t);
    return `<span class="lbl">Diário</span>${notes.map(n => `<div class="nrow"><span class="note">${esc(new Date(n.t).toLocaleDateString('pt-BR', {day:'2-digit', month:'short', year:'numeric'}))}</span><p class="ov">${esc(n.x)}</p><button class="linkbtn" data-notedel="${n.t}">Apagar</button></div>`).join('')}
    ${ui.noteOpen ? `<form id="noteForm" class="nform"><textarea class="inp" id="noteTx" rows="3" maxlength="500" placeholder="O que achou desse episódio, da partida, do final…"></textarea><div class="iact"><button class="btn">Salvar no diário</button><button class="btn sec" type="button" data-notecancel="1">Cancelar</button></div></form>`
      : `<button class="btn sec" data-noteopen="1">Anotar no diário</button>`}`; })()}
  ${simHtml(it)}
  <p style="margin-top:28px"><button class="btn danger wide" data-idel="${esc(it.id)}">${ui.delArm === it.id ? 'Toque de novo para excluir' : 'Excluir da lista'}</button></p>
  ${it.source === 'tmdb' ? '<p class="note" style="font-size:12px;margin-top:18px">Dados: TMDB</p>' : it.source === 'anilist' ? '<p class="note" style="font-size:12px;margin-top:18px">Dados: AniList (sinopse em inglês)</p>' : ''}`;
}

/* ---------- prévia de um título que ainda não está na lista ---------- */
function openPreview(r, plat){
  const back = ui.infoId ? {infoId: ui.infoId} : null;
  ui.infoId = null; ui.dice = null;
  ui.pv = {r, plat: plat || '', data: null, err: false, back};
  renderPreview(); $('#info').classList.add('open'); $('#info').scrollTop = 0; document.body.style.overflow = 'hidden';
  fetchPreview(r).then(d => { if(ui.pv && ui.pv.r === r){ ui.pv.data = d; renderPreview(); } })
    .catch(() => { if(ui.pv && ui.pv.r === r){ ui.pv.err = true; renderPreview(); } });
}
async function fetchPreview(r){
  if(r.source === 'tmdb'){
    const d = await tmdb(`/${r.mt}/${r.id}`, {append_to_response:'videos,watch/providers', include_video_language:'pt,en,null'});
    let ov = d.overview || '';
    if(!ov){ try{ ov = (await tmdb(`/${r.mt}/${r.id}`, {language:'en-US'})).overview || ''; }catch(e){} }
    const vids = ((d.videos && d.videos.results) || []).filter(v => v.site === 'YouTube' && /Trailer|Teaser/.test(v.type));
    const v = vids.find(v => v.iso_639_1 === 'pt') || vids[0];
    const wp = d['watch/providers'] && d['watch/providers'].results && d['watch/providers'].results.BR;
    const facts = [];
    if(r.mt === 'tv'){
      if(d.number_of_seasons) facts.push(`${d.number_of_seasons} ${d.number_of_seasons===1?'temporada':'temporadas'}`);
      if(d.number_of_episodes) facts.push(`${d.number_of_episodes} episódios`);
      const rt = (d.episode_run_time||[])[0]; if(rt) facts.push(`episódios de ${rt} min`);
      facts.push({'Returning Series':'em exibição','Ended':'finalizada','Canceled':'cancelada','In Production':'em produção'}[d.status] || '');
    } else if(d.runtime){ facts.push(d.runtime >= 60 ? `${Math.floor(d.runtime/60)}h${d.runtime%60 ? ' ' + d.runtime%60 + 'min' : ''}` : `${d.runtime} min`); }
    return {overview: ov, genres: (d.genres||[]).map(g => g.name), facts: facts.filter(Boolean), trailer: v ? 'https://www.youtube.com/watch?v=' + v.key : '',
      prov: normProv(wp && wp.flatrate), rent: normProv(wp && [...(wp.rent||[]), ...(wp.buy||[])]), original: d.original_title || d.original_name || '', vote: d.vote_count > 50 ? d.vote_average : 0};
  }
  if(r.source === 'anilist'){
    const d = await anilist('query($id:Int){Media(id:$id){description(asHtml:false) genres duration episodes status format averageScore studios(isMain:true){nodes{name}} trailer{id site}}}', {id: +r.sourceId});
    const m = d.Media || {};
    const facts = [m.episodes ? `${m.episodes} episódios` : '', m.duration ? `episódios de ${m.duration} min` : '',
      {FINISHED:'finalizado', RELEASING:'em exibição', NOT_YET_RELEASED:'ainda não lançado', CANCELLED:'cancelado', HIATUS:'em hiato'}[m.status] || '',
      ((m.studios && m.studios.nodes) || []).map(x => x.name).join(', ')];
    return {overview: String(m.description||'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/\n{3,}/g,'\n\n').trim(), genres: m.genres || [], facts: facts.filter(Boolean),
      trailer: m.trailer && m.trailer.site === 'youtube' ? 'https://www.youtube.com/watch?v=' + m.trailer.id : '', prov: [], rent: [], vote: m.averageScore ? m.averageScore / 10 : 0, en: true};
  }
  return {overview: '', genres: [], facts: [r.extra].filter(Boolean), trailer: '', prov: r.plats || [], rent: []};
}
function renderPreview(){
  const pv = ui.pv; if(!pv) return;
  const r = pv.r, d = pv.data;
  const has = db.items.find(x => x.source === r.source && x.sourceId === r.sourceId);
  const game = r.source === 'wikidata' || r.source === 'rawg';
  const ov = d ? (d.overview ? `<p class="ov">${esc(d.overview)}</p>` : `<p class="note">${game ? 'A base de jogos não traz sinopse.' : 'Sem sinopse nessa base.'}</p>`) : pv.err ? '<p class="note">Não consegui carregar os detalhes agora.</p>' : '<p class="note">Carregando…</p>';
  const head = `<div class="shead">${pv.back ? `<button class="ibtn" data-pvback="1" aria-label="Voltar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>` : ''}<b class="hf" style="flex:1">${pv.back ? '' : 'Detalhes'}</b><button class="ibtn" data-close="1" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`;
  $('#info').innerHTML = `${head}
  <div class="itop"><span class="poster"><span class="ph" style="--h:${hash(r.title)%360}">${esc(r.title)}</span>${r.poster ? `<img src="${esc(r.poster)}" alt="" onerror="this.remove()">` : ''}</span>
    <div class="f"><h3 class="hf">${esc(r.title)}</h3>
      ${d && d.original && d.original !== r.title ? `<span class="note">${esc(d.original)}</span>` : ''}
      <span class="meta">${esc([r.kind, r.year].filter(Boolean).join(' · '))}</span>
      ${d && d.vote ? `<span class="meta">Nota do público: ${String(Math.round(d.vote*10)/10).replace('.',',')}/10</span>` : ''}
      ${d && d.facts.length ? `<span class="meta">${esc(d.facts.join(' · '))}</span>` : ''}</div></div>
  <div class="iact">${has ? `<button class="btn" data-pvopen="${esc(has.id)}">Ver na minha lista</button>`
    : `<button class="btn" data-pvadd="1">+ Adicionar</button><button class="btn sec" data-pvedit="1">Adicionar e editar</button>`}
    ${d && d.trailer ? `<a class="btn sec" href="${esc(d.trailer)}" target="_blank" rel="noopener">Trailer</a>` : ''}</div>
  ${d && d.prov.length ? `<span class="lbl">${game ? 'Plataformas' : 'Onde assistir no Brasil (assinatura)'}</span><div class="prov" style="margin-top:0">${d.prov.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}
  ${d && !d.prov.length && d.rent.length ? `<span class="lbl">Para alugar ou comprar</span><div class="prov" style="margin-top:0">${d.rent.slice(0,5).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}
  ${d && d.genres.length ? `<div class="prov">${d.genres.slice(0,5).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}
  <span class="lbl">Sinopse${d && d.en ? ' (em inglês)' : ''}</span>${ov}
  <p class="note" style="font-size:12px;margin-top:18px">${r.source === 'tmdb' ? 'Dados: TMDB' : r.source === 'anilist' ? 'Dados: AniList' : 'Dados: Wikidata'}</p>`;
}
async function pvItem(){
  const pv = ui.pv, r = pv.r;
  const it = r.source === 'tmdb' ? await fromTmdb(r) : r.source === 'rawg' ? fromRawg(r) : r.source === 'wikidata' ? fromWiki(r) : await fromAnilist(r);
  if(pv.plat && !it.platform) it.platform = pv.plat;
  if(pv.data && pv.data.overview){ it.overview = pv.data.overview; it.genres = pv.data.genres; it.trailer = pv.data.trailer; it.detailAt = Date.now(); }
  return it;
}

/* ---------- estatísticas, retrospectiva e cards ---------- */
const MES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function yearStats(y){
  const inY = t => t && new Date(t).getFullYear() === y;
  const log = (db.log || []).filter(e => inY(e.t));
  const done = db.items.filter(i => DONE(i.status) && inY(i.doneAt));
  const months = Array.from({length:12}, (_, m) => ({m, ep:0, h:0, done:0}));
  log.forEach(e => { const m = new Date(e.t).getMonth(); if(e.k === 'ep') months[m].ep += e.n; if(e.k === 'h') months[m].h += e.n; if(e.k === 'done') months[m].done += 1; });
  const ep = log.filter(e => e.k === 'ep').reduce((a,e) => a + e.n, 0);
  const h = log.filter(e => e.k === 'h').reduce((a,e) => a + e.n, 0);
  const touched = new Set(log.map(e => e.id));
  done.forEach(i => touched.add(i.id));
  const act = db.items.filter(i => touched.has(i.id));
  const by = (arr, f) => { const o = {}; arr.forEach(i => { const k = f(i); if(k) o[k] = (o[k]||0) + 1; }); return Object.entries(o).sort((a,b) => b[1]-a[1]); };
  return {y, ep, h, done, months, plats: by(act, i => i.platform), types: by(act, i => TNAME[i.type]), act,
    top: done.slice().sort((a,b) => (b.rating||0)-(a.rating||0) || (b.doneAt||0)-(a.doneAt||0)).slice(0,5)};
}
const GOALK = {
  titulos:  ['títulos concluídos', S => S.done.length],
  filmes:   ['filmes', S => S.done.filter(i => i.type === 'filme').length],
  series:   ['séries', S => S.done.filter(i => i.type === 'serie').length],
  animes:   ['animes', S => S.done.filter(i => i.type === 'anime').length],
  jogos:    ['jogos zerados', S => S.done.filter(i => i.type === 'jogo').length],
  episodios:['episódios', S => S.ep],
  horas:    ['horas de jogo', S => S.h]
};
function goalRows(y, S1){
  S1 = S1 || yearStats(y);
  return (db.settings.goals || []).filter(g => g.y === y && GOALK[g.kind]).map(g => {
    const have = GOALK[g.kind][1](S1); const pct = Math.min(1, have / Math.max(1, g.target));
    let pace = '';
    const now = new Date();
    if(y === now.getFullYear() && have < g.target){
      const start = new Date(y, 0, 1), end = new Date(y + 1, 0, 1);
      const frac = (now - start) / (end - start); const expect = Math.round(g.target * frac);
      const monthsLeft = Math.max(1, 12 - now.getMonth());
      const per = Math.ceil((g.target - have) / monthsLeft);
      pace = have >= expect ? `No ritmo. Faltam ${g.target - have}.` : monthsLeft === 1 ? `Faltam ${g.target - have} até o fim do ano.` : `Abaixo do ritmo: o esperado hoje seria ${expect}. Dá ${per} por mês até dezembro.`;
    } else if(have >= g.target) pace = 'Meta batida!';
    else if(y < now.getFullYear()) pace = `Ficou em ${have} de ${g.target}.`;
    return {g, have, pct, pace, label: GOALK[g.kind][0]};
  });
}
function diaryDays(y){
  const byId = new Map(db.items.map(i => [i.id, i]));
  const ev = (db.log || []).filter(e => new Date(e.t).getFullYear() === y && byId.has(e.id)).sort((a,b) => b.t - a.t);
  const days = []; let cur = null;
  ev.forEach(e => {
    const d = new Date(e.t); const key = d.toDateString();
    if(!cur || cur.key !== key){ cur = {key, t: e.t, rows: [], agg: new Map()}; days.push(cur); }
    const it = byId.get(e.id);
    if(e.k === 'note'){ cur.rows.push({it, k:'note', x: e.x, t: e.t}); return; }
    if(e.k === 'done'){ cur.rows.push({it, k:'done', t: e.t}); return; }
    const ak = e.id + e.k; let row = cur.agg.get(ak);
    if(!row){ row = {it, k: e.k, n: 0, t: e.t}; cur.agg.set(ak, row); cur.rows.push(row); }
    row.n += e.n;
  });
  return days;
}
function diaryTxt(r){
  if(r.k === 'ep') return `${r.n} ${r.n === 1 ? 'episódio' : 'episódios'}`;
  if(r.k === 'h') return `${r.n} ${r.n === 1 ? 'hora' : 'horas'} de jogo`;
  if(r.k === 'done') return isGame(r.it) ? (r.it.status === 'platinado' ? 'Platinado' : 'Zerado') : 'Concluído';
  return '';
}
function dayLabel(t){
  const d = new Date(t), today = new Date(); const y = new Date(); y.setDate(today.getDate() - 1);
  if(d.toDateString() === today.toDateString()) return 'Hoje';
  if(d.toDateString() === y.toDateString()) return 'Ontem';
  return d.toLocaleDateString('pt-BR', {weekday:'short', day:'2-digit', month:'short'});
}
function openStats(){
  ui.infoId = null; ui.dice = null; ui.pv = null; ui.stats = {y: new Date().getFullYear(), card: null, tab: 'num', dn: 20};
  renderStats(); $('#info').classList.add('open'); $('#info').scrollTop = 0; document.body.style.overflow = 'hidden';
}
function bars(rows, max, fmt){ return rows.map(([k, v]) => `<div class="sbar"><span class="sk">${esc(k)}</span><span class="st"><i style="width:${max ? Math.max(4, Math.round(v/max*100)) : 0}%"></i></span><span class="sv">${esc(fmt ? fmt(v) : v)}</span></div>`).join(''); }
function renderStats(){
  const st = ui.stats; const y = st.y; const S1 = yearStats(y);
  const years = [...new Set([new Date().getFullYear(), ...(db.log||[]).map(e => new Date(e.t).getFullYear()), ...db.items.filter(i => i.doneAt).map(i => new Date(i.doneAt).getFullYear())])].sort((a,b) => b-a);
  const cur = db.items;
  const totals = {lista: cur.length, quero: cur.filter(i => i.status === 'quero').length, vendo: cur.filter(i => i.status === 'assistindo').length};
  const mmax = Math.max(1, ...S1.months.map(m => m.ep + m.h + m.done));
  const start = db.settings.logStart ? new Date(db.settings.logStart).toLocaleDateString('pt-BR') : '';
  $('#info').innerHTML = `<div class="shead"><b class="hf">Estatísticas</b><button class="ibtn" data-close="1" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="stabs">${[['num','Números'],['diario','Diário'],['metas','Metas']].map(([k, n]) => `<button class="${st.tab === k ? 'on' : ''}" data-stab="${k}" aria-pressed="${st.tab === k}">${n}</button>`).join('')}</div>
  <div class="chips">${years.map(v => `<button class="chip ${v===y?'on':''}" data-sy="${v}">${v}</button>`).join('')}</div>
  ${st.tab === 'diario' ? diaryHtml(y) : st.tab === 'metas' ? goalsHtml(y, S1) : `
  ${goalRows(y, S1).length ? `<div class="glist">${goalRows(y, S1).map(goalBar).join('')}</div>` : ''}
  <div class="kpis">
    <div class="kpi"><b class="hf">${S1.done.length}</b><span>títulos concluídos</span></div>
    <div class="kpi"><b class="hf">${S1.ep}</b><span>episódios marcados</span></div>
    <div class="kpi"><b class="hf">${S1.h}</b><span>horas de jogo</span></div>
    <div class="kpi"><b class="hf">${totals.lista}</b><span>títulos na lista (${totals.vendo} em andamento, ${totals.quero} na fila)</span></div>
  </div>
  <span class="lbl">Por mês</span>
  <div class="months">${S1.months.map(m => `<div class="mcol" title="${MES[m.m]}"><span class="mbar" style="height:${Math.round((m.ep + m.h + m.done)/mmax*100)}%"></span><span class="ml">${MES[m.m]}</span></div>`).join('')}</div>
  <p class="note" style="font-size:12px">Episódios, horas de jogo e conclusões somados em cada mês.</p>
  ${S1.plats.length ? `<span class="lbl">Onde você mais assistiu e jogou</span>${bars(S1.plats.slice(0,6), S1.plats[0][1])}` : ''}
  ${S1.types.length ? `<span class="lbl">Por tipo</span>${bars(S1.types, S1.types[0][1])}` : ''}
  ${(() => { const dr = db.items.filter(i => i.status === 'largado' && new Date(i.dropAt || i.updatedAt || 0).getFullYear() === y); if(!dr.length) return '';
    const m = {}; dr.forEach(i => { const k = whyName(i.why) || 'Sem motivo'; m[k] = (m[k]||0) + 1; });
    const rows = Object.entries(m).sort((a,b) => b[1]-a[1]);
    return `<span class="lbl">Por que você largou (${dr.length} ${dr.length === 1 ? 'título' : 'títulos'})</span>${bars(rows, rows[0][1])}`; })()}
  ${S1.top.length ? `<span class="lbl">Concluídos com as melhores notas</span><div class="row-scroll">${S1.top.map(it => `<div class="mini"><button class="card" data-sopen="${esc(it.id)}"><span class="poster">${poster(it)}</span><div class="ct">${esc(it.title)}</div><div class="cm">${it.rating ? '★'.repeat(it.rating) : esc(sname(it))}</div></button></div>`).join('')}</div>` : ''}
  <span class="lbl">Cards para compartilhar</span>
  <div class="iact"><button class="btn" data-card="year">Retrospectiva ${y}</button><button class="btn sec" data-card="now">Vendo agora</button></div>
  ${st.card ? `<div class="cardprev"><img src="${st.card.url}" alt="Prévia do card"><div class="iact"><button class="btn" data-cshare="1">Compartilhar</button><button class="btn sec" data-cdown="1">Baixar</button></div></div>` : st.busy ? '<p class="note">Montando o card…</p>' : ''}
  `}
  ${start ? `<p class="note" style="font-size:12px;margin-top:18px">Episódios e horas contam a partir de ${esc(start)}, quando o registro começou. Títulos concluídos antes disso só entram se você marcar de novo.</p>` : ''}`;
}
function goalBar(r){ return `<div class="goal"><div class="prow"><b>${r.have} de ${r.g.target} ${esc(r.label)}</b><span class="meta">${Math.round(r.pct*100)}%</span></div><div class="track"><i style="width:${Math.round(r.pct*100)}%"></i></div>${r.pace ? `<span class="note">${esc(r.pace)}</span>` : ''}</div>`; }
function goalsHtml(y, S1){
  const rows = goalRows(y, S1);
  const used = new Set(rows.map(r => r.g.kind));
  const free = Object.entries(GOALK).filter(([k]) => !used.has(k));
  return `${rows.length ? rows.map(r => `<div class="goalwrap">${goalBar(r)}<button class="linkbtn" data-gdel="${esc(r.g.id)}">Remover meta</button></div>`).join('') : `<p class="note">Nenhuma meta para ${y}. Exemplo: 30 filmes, 12 animes ou 100 horas de jogo.</p>`}
  ${free.length ? `<span class="lbl">Nova meta para ${y}</span>
  <form class="sform gform" id="goalForm"><input class="inp" id="gNum" type="number" min="1" max="9999" inputmode="numeric" placeholder="Qtd." required>
    <select class="inp" id="gKind">${free.map(([k, [n]]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select><button class="btn">Criar</button></form>` : ''}
  <p class="note" style="font-size:12px;margin-top:12px">As metas aparecem também no topo dos Números e no card da retrospectiva.</p>`;
}
function diaryHtml(y){
  const days = diaryDays(y); const st = ui.stats;
  if(!days.length) return `<div class="empty"><b class="hf">Diário vazio em ${y}</b>Cada episódio marcado, hora de jogo, conclusão e anotação aparece aqui, dia a dia. Para escrever, abra um título e toque em "Anotar no diário".</div>`;
  const show = days.slice(0, st.dn);
  return `<div class="diary">${show.map(d => `<div class="dday"><span class="lbl">${esc(dayLabel(d.t))}</span>
    ${d.rows.map(r => `<button class="drow" data-sopen="${esc(r.it.id)}"><span class="poster">${poster(r.it)}</span><span class="f"><b>${esc(r.it.title)}</b>${r.k === 'note' ? `<span class="dnote">${esc(r.x)}</span>` : `<span class="note">${esc(diaryTxt(r))}${r.k === 'done' && r.it.rating ? ' · ' + '★'.repeat(r.it.rating) : ''}</span>`}</span></button>`).join('')}</div>`).join('')}</div>
  ${days.length > show.length ? `<button class="btn sec wide" data-dmore="1">Mostrar mais dias</button>` : ''}`;
}
function loadImg(src){
  return new Promise(ok => { if(!src){ ok(null); return; } const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; setTimeout(() => ok(null), 6000); });
}
async function makeCard(kind){
  const cs = getComputedStyle(document.documentElement);
  const v = n => cs.getPropertyValue(n).trim();
  let bg = v('--bg'), ink = v('--ink'), acc = v('--acc'), mut = v('--mut'), s1 = v('--s1');
  if(/gradient/.test(s1)) s1 = v('--s2');
  const fh = v('--fh') || 'sans-serif', fb = v('--fb') || 'sans-serif';
  try{ await Promise.all([document.fonts.load(`700 60px ${fh}`), document.fonts.load(`400 30px ${fb}`)]); }catch(e){}
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0,0,W,H);
  const g = x.createRadialGradient(W*0.8, 0, 50, W*0.8, 0, 900); g.addColorStop(0, acc + '66'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0,0,W,H);
  const text = (t, X, Y, size, color, font, weight, maxW) => { x.fillStyle = color; x.font = `${weight||700} ${size}px ${font}`; let s = String(t); if(maxW) while(x.measureText(s).width > maxW && s.length > 3) s = s.slice(0, -2) + '…'; x.fillText(s, X, Y); };
  const drawPoster = async (it, X, Y, w, h) => {
    x.save(); x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, 18) : x.rect(X, Y, w, h); x.clip();
    const hue = hash(it.title) % 360; const pg = x.createLinearGradient(X, Y, X+w, Y+h); pg.addColorStop(0, `hsl(${hue} 55% 62%)`); pg.addColorStop(1, `hsl(${hue} 50% 24%)`); x.fillStyle = pg; x.fillRect(X, Y, w, h);
    const im = await loadImg(it.poster);
    if(im){ const r = Math.max(w/im.width, h/im.height); const iw = im.width*r, ih = im.height*r; x.drawImage(im, X + (w-iw)/2, Y + (h-ih)/2, iw, ih); }
    else { x.fillStyle = '#fff'; x.font = `700 ${Math.round(w/8)}px ${fh}`; x.fillText(it.title.slice(0, 14), X + 16, Y + h - 24); }
    x.restore();
  };
  text('Minha Lista', 70, 120, 44, mut, fh, 700);
  if(kind === 'year'){
    const y = ui.stats.y, S1 = yearStats(y);
    text(`Meu ${y}`, 70, 230, 110, ink, fh, 800, W - 140);
    const k = [[S1.done.length, 'concluídos'], [S1.ep, 'episódios'], [S1.h, 'horas de jogo']];
    k.forEach(([n, l], i) => { const X = 70 + i*320; text(n, X, 400, 96, acc, fh, 800); text(l, X, 450, 34, ink, fb, 600); });
    if(S1.plats.length) text(`Plataforma do ano: ${S1.plats[0][0]}`, 70, 540, 40, ink, fb, 600, W - 140);
    const gr = goalRows(y, S1); if(gr.length) text(gr.slice(0, 2).map(r => `Meta: ${r.have}/${r.g.target} ${r.label}`).join('  ·  '), 70, 595, 32, acc, fb, 700, W - 140);
    const top = S1.top.slice(0, 3); const pw = 300, ph = 450;
    text(top.length ? 'Os melhores' : 'Ainda sem concluídos neste ano', 70, 640, 40, mut, fb, 700);
    for(let i = 0; i < top.length; i++){ await drawPoster(top[i], 70 + i*(pw+20), 680, pw, ph); text(top[i].title, 70 + i*(pw+20), 1180, 30, ink, fb, 700, pw); if(top[i].rating) text('★'.repeat(top[i].rating), 70 + i*(pw+20), 1222, 30, '#f2b33d', fb, 700); }
  } else {
    text('Vendo agora', 70, 230, 100, ink, fh, 800, W - 140);
    const list = db.items.filter(i => i.status === 'assistindo').sort((a,b) => (b.updatedAt||0)-(a.updatedAt||0)).slice(0, 4);
    if(!list.length) text('Nada em andamento agora', 70, 330, 40, mut, fb, 600);
    const pw = 455, ph = 430;
    for(let i = 0; i < list.length; i++){
      const X = 70 + (i%2)*(pw+30), Y = 290 + Math.floor(i/2)*(ph+120);
      await drawPoster(list[i], X, Y, pw, ph);
      const p = prog(list[i]);
      text(list[i].title, X, Y + ph + 46, 34, ink, fb, 700, pw);
      text([p && p.label, list[i].platform].filter(Boolean).join(' · '), X, Y + ph + 88, 28, mut, fb, 600, pw);
    }
  }
  text(new Date().toLocaleDateString('pt-BR'), W - 260, H - 50, 28, mut, fb, 600);
  return new Promise(ok => { try{ c.toBlob(b => ok(b), 'image/png'); }catch(e){ ok(null); } });
}
async function buildCard(kind){
  ui.stats.busy = true; if(ui.stats.card) URL.revokeObjectURL(ui.stats.card.url); ui.stats.card = null; renderStats();
  let blob = await makeCard(kind);
  if(!blob){ toast('Não consegui montar o card com as capas. Tentando sem elas.'); const keep = db.items.map(i => i.poster); db.items.forEach(i => i.poster = ''); blob = await makeCard(kind); db.items.forEach((i, k) => i.poster = keep[k]); }
  ui.stats.busy = false;
  if(blob) ui.stats.card = {blob, url: URL.createObjectURL(blob), name: kind === 'year' ? `minha-lista-${ui.stats.y}.png` : 'minha-lista-vendo-agora.png'};
  renderStats();
}
async function shareCard(down){
  const c = ui.stats && ui.stats.card; if(!c) return;
  const file = new File([c.blob], c.name, {type:'image/png'});
  if(!down && navigator.canShare && navigator.canShare({files:[file]})){ try{ await navigator.share({files:[file]}); return; }catch(e){ if(e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = c.url; a.download = c.name; document.body.appendChild(a); a.click(); a.remove();
}

/* ---------- o que eu vejo hoje? ---------- */
const DICE_TIME = [['qualquer','Qualquer tempo'],['30','30 min'],['60','1 hora'],['120','2h ou mais']];
function openDice(){
  ui.infoId = null; ui.dice = {time:'qualquer', type:'todos', result:null, last:null};
  renderDice(); $('#info').classList.add('open'); $('#info').scrollTop = 0; document.body.style.overflow = 'hidden';
}
function dicePool(){
  const dz = ui.dice;
  return db.items.filter(it => ['quero','pausado','assistindo'].includes(it.status))
    .filter(it => dz.type === 'todos' || it.type === dz.type)
    .filter(it => {
      if(dz.time === '30') return it.type === 'serie' || it.type === 'anime' || isGame(it);
      if(dz.time === '60') return it.type !== 'filme' || (+it.runtime && +it.runtime <= 75);
      return true;
    });
}
function rollDice(){
  const pool = dicePool(); const dz = ui.dice;
  if(!pool.length){ dz.result = null; dz.empty = true; return; }
  dz.empty = false;
  const opts = pool.length > 1 ? pool.filter(i => i.id !== dz.last) : pool;
  const it = opts[Math.floor(Math.random() * opts.length)];
  dz.result = it.id; dz.last = it.id;
}
function renderDice(){
  const dz = ui.dice; const it = dz.result && db.items.find(i => i.id === dz.result);
  const p = it && prog(it);
  const types = [['todos','Tudo'], ...TYPES.map(([k,n]) => [k, n + 's'])];
  $('#info').innerHTML = `<div class="shead"><b class="hf">O que eu vejo hoje?</b><button class="ibtn" data-close="1" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <span class="lbl">Quanto tempo você tem?</span>
  <div class="chips" style="flex-wrap:wrap">${DICE_TIME.map(([k,n])=>`<button class="chip ${dz.time===k?'on':''}" data-dtime="${k}">${n}</button>`).join('')}</div>
  <span class="lbl">O quê?</span>
  <div class="chips" style="flex-wrap:wrap">${types.map(([k,n])=>`<button class="chip ${dz.type===k?'on':''}" data-dtype="${k}">${n}</button>`).join('')}</div>
  <p style="margin-top:14px"><button class="btn wide" data-roll="1">${it ? 'Sortear outro' : 'Sortear'}</button></p>
  <p class="note" style="margin-top:8px">Sorteia entre os títulos em Quero ver, Assistindo e Pausado (${dicePool().length} com esse filtro).</p>
  ${dz.empty ? '<div class="empty"><b class="hf">Nada nesse filtro</b>Troque o tempo ou o tipo.</div>' : ''}
  ${it ? `<div class="dres"><span class="poster">${poster(it)}</span><div class="f"><h3 class="hf">${esc(it.title)}</h3><span class="meta">${esc(meta(it))}</span>
      <span class="pill"><span class="dot b-${esc(it.status)}"></span>${esc(sname(it))}${p ? ' · ' + esc(p.label) : ''}</span>
      <button class="btn" data-go-it="${esc(it.id)}">${isGame(it) ? 'Vou jogar esse' : 'Vou ver esse'}</button>
      <button class="btn sec" data-info-it="${esc(it.id)}">Ver detalhes</button></div></div>` : ''}`;
}
$('#info').addEventListener('submit', e => {
  e.preventDefault();
  if(e.target.id === 'goalForm'){
    const n = Math.round(+$('#gNum').value), k = $('#gKind').value; if(!(n > 0) || !GOALK[k]) return;
    db.settings.goals = (db.settings.goals||[]).filter(g => !(g.y === ui.stats.y && g.kind === k)).concat({id: uid(), kind: k, target: n, y: ui.stats.y});
    db.settings.goalsAt = Date.now(); save(); renderStats(); toast('Meta criada'); return;
  }
  if(e.target.id === 'noteForm'){
    const it = db.items.find(i => i.id === ui.infoId); const x = ($('#noteTx').value||'').trim().slice(0, 500); if(!it || !x) return;
    logEv(it.id, 'note', 1, x); it.updatedAt = Date.now(); ui.noteOpen = false; save(); renderInfo(); toast('Anotado no diário');
  }
});
$('#info').addEventListener('click', e => {
  const t = e.target.closest('button'); if(!t) return;
  const ds = t.dataset, find = id => db.items.find(i => i.id === id);
  if(ds.close){ closeInfo(); return; }
  if(ds.pin){ const on = db.settings.heroId !== ds.pin; db.settings.heroId = on ? ds.pin : ''; save(); render(); renderInfo(); const it = find(ds.pin); toast(on ? `${it.title} fixado no destaque` : 'Destaque automático'); return; }
  if(ds.whyask){ const it = db.items.find(i => i.id === ds.whyask); if(it) askWhy(it); return; }
  if(ds.stab){ ui.stats.tab = ds.stab; if(ui.stats.card) URL.revokeObjectURL(ui.stats.card.url); ui.stats.card = null; renderStats(); return; }
  if(ds.dmore){ ui.stats.dn += 20; renderStats(); return; }
  if(ds.gdel){ db.settings.goals = (db.settings.goals||[]).filter(g => g.id !== ds.gdel); db.settings.goalsAt = Date.now(); save(); renderStats(); toast('Meta removida'); return; }
  if(ds.noteopen){ ui.noteOpen = true; renderInfo(); const el = $('#noteTx'); if(el) el.focus(); return; }
  if(ds.notecancel){ ui.noteOpen = false; renderInfo(); return; }
  if(ds.notedel){ const t0 = +ds.notedel; db.log = (db.log||[]).filter(e => !(e.k === 'note' && e.t === t0)); db.deleted = db.deleted || {}; db.deleted['note:' + t0] = Date.now(); save(); renderInfo(); toast('Anotação apagada'); return; }
  if(ds.sy){ ui.stats.y = +ds.sy; if(ui.stats.card) URL.revokeObjectURL(ui.stats.card.url); ui.stats.card = null; renderStats(); return; }
  if(ds.card){ buildCard(ds.card); return; }
  if(ds.cshare){ shareCard(false); return; }
  if(ds.cdown){ shareCard(true); return; }
  if(ds.sopen){ const it = find(ds.sopen); if(it) openInfo(it); return; }
  if(ds.merge !== undefined || ds.mergeall){
    const groups = findDupes(); const pick = ds.mergeall ? groups : [groups[+ds.merge]].filter(Boolean);
    const undo = snapshotMany(pick.flat()); pick.forEach(mergeGroup); save(); render(); renderDupes();
    toast(`${pick.length} ${pick.length===1?'grupo juntado':'grupos juntados'}`, () => { db.items = db.items.filter(i => !pick.flat().some(x => x.id === i.id)); undo(); renderDupes(); }); return;
  }
  if(ds.dupok !== undefined){ const g = findDupes()[+ds.dupok]; if(g){ db.settings.dupOk = [...(db.settings.dupOk||[]), g.map(i => i.id).sort().join('|')]; save(); render(); renderDupes(); } return; }
  if(ds.idel){
    if(ui.delArm !== ds.idel){ ui.delArm = ds.idel; renderInfo(); setTimeout(() => { if(ui.delArm === ds.idel){ ui.delArm = null; if(ui.infoId) renderInfo(); } }, 4000); return; }
    const it = find(ds.idel); ui.delArm = null; if(!it) return;
    const undo = snapshot(it);
    dropItems([it.id]); save(); closeInfo(); render(); toast(`${it.title}: excluído`, undo); return;
  }
  if(ds.pvback){ const b = ui.pv && ui.pv.back; ui.pv = null; if(b && b.infoId){ const it = find(b.infoId); if(it){ openInfo(it); return; } } closeInfo(); return; }
  if(ds.pvopen){ const it = find(ds.pvopen); ui.pv = null; if(it) openInfo(it); return; }
  if(ds.simpv){ const cur = db.items.find(i => i.id === ui.infoId); const r = cur && simCache[cur.id] && simCache[cur.id][+ds.simpv]; if(r) openPreview(r); return; }
  if(ds.pvadd){
    const pv = ui.pv; if(!pv) return;
    openPick(pv.r.title, pv.r.source === 'wikidata' || pv.r.source === 'rawg', async st => {
      try{ const it = await pvItem(); await addAs(pv.r, st, {item: it, after: () => { if(ui.pv) renderPreview(); }}); }catch(err){ toast(err.message); }
    });
    return;
  }
  if(ds.pvedit){
    t.disabled = true; t.textContent = 'Adicionando…';
    (async () => {
      try{
        const it = await pvItem();
        if(ds.pvedit){ closeInfo(); openEditor(it, true); return; }
        Object.keys(it).forEach(k => { if(k[0] === '_') delete it[k]; });
        it.status = 'quero'; it.addedAt = it.updatedAt = Date.now(); it.order = queue().length;
        db.items.unshift(it); save(); render(); renderPreview();
        toast(`${it.title}: ${isGame(it) ? 'no Quero jogar' : 'no Quero ver'}`, () => { dropItems([it.id]); save(); render(); if(ui.pv) renderPreview(); toast('Desfeito'); });
      }catch(err){ toast(err.message); renderPreview(); }
    })();
    return;
  }
  if(ds.plus){ const it = find(ds.plus); if(it) plusOne(it); return; }
  if(ds.done){ const it = find(ds.done); if(it) markDone(it); return; }
  if(ds.start){ const it = find(ds.start); if(it) startItem(it); return; }
  if(ds.edit){ const it = find(ds.edit); closeInfo(); if(it) openEditor(it, false); return; }
  if(ds.sim){ const it = db.items.find(i => i.id === ui.infoId); const r = it && simCache[it.id] && simCache[it.id][+ds.sim]; if(r) pickAdd(r, t, {after: () => { if(ui.infoId) renderInfo(); }}); return; }
  if(ds.start){ const it = find(ds.start); if(!it) return; it.next = false; const undo = snapshot(it); it.status = 'assistindo'; it.updatedAt = Date.now(); save(); render(); renderInfo(); toast(`${it.title}: ${sname(it)}`, undo); return; }
  if(ds.dtime){ ui.dice.time = ds.dtime; ui.dice.result = null; ui.dice.empty = false; renderDice(); return; }
  if(ds.dtype){ ui.dice.type = ds.dtype; ui.dice.result = null; ui.dice.empty = false; renderDice(); return; }
  if(ds.roll){ rollDice(); renderDice(); return; }
  if(ds.infoIt){ const it = find(ds.infoIt); if(it) openInfo(it); return; }
  if(ds.goIt){
    const it = find(ds.goIt); if(!it) return;
    const undo = snapshot(it);
    if(it.status !== 'assistindo') it.status = 'assistindo';
    it.updatedAt = Date.now(); save(); closeInfo(); ui.view = 'assistindo'; render(); window.scrollTo(0,0);
    toast(`${it.title}: bom proveito`, undo); return;
  }
});

/* ---------- editor ---------- */
function openEditor(it, isNew){
  draft = JSON.parse(JSON.stringify(it));
  if(isNew && ui.share && ui.share.platform && !draft.platform) draft.platform = ui.share.platform;
  draftNew = isNew; delArm = false;
  renderSheet();
  $('#sheet').classList.add('open');
  document.body.style.overflow = 'hidden';
  $('#sheet').scrollTop = 0;
}
function closeSheet(){ $('#sheet').classList.remove('open'); document.body.style.overflow = ''; draft = null; }
function renderSheet(){
  const d = draft;
  const g = isGame(d);
  const plats = (g ? (db.settings.gamePlatforms||DEF_GPLAT) : db.settings.platforms).slice();
  if(d.platform && !plats.includes(d.platform)) plats.unshift(d.platform);
  const gameProg = g && d.track ? `<div class="season" style="grid-template-columns:minmax(0,1fr) auto">
      <span><b>Horas jogadas</b></span>
      <div class="step"><button data-hm="1" aria-label="Menos 1 hora">−</button><span>${+d.hours||0}h</span><button data-hp="1" aria-label="Mais 1 hora">+</button></div>
      <span><b>Progresso</b><br><span class="note" style="font-size:12px">Porcentagem do jogo, se o jogo mostrar</span></span>
      <div style="display:flex;align-items:center;gap:6px"><input class="inp num" id="ePct" inputmode="numeric" value="${+d.pct||''}" placeholder="0" aria-label="Porcentagem concluída" style="width:70px">%</div></div>` : '';
  const totalEps = (d.seasons||[]).reduce((a,s)=>a+(+s.eps||0),0);
  const info = d.seasons && d.seasons.length ? `${d.seasons.length} ${d.seasons.length===1?'temporada':'temporadas'}${totalEps?` · ${totalEps} episódios`:''}` : '';
  const seasons = d.track ? `${(d.seasons||[]).map((s,i)=>`<div class="season">
      <input class="inp" data-sl="${i}" value="${esc(s.label)}" aria-label="Nome da temporada">
      <input class="inp num" data-se="${i}" inputmode="numeric" value="${+s.eps||''}" placeholder="?" aria-label="Total de episódios">
      <div class="step"><button data-sm="${i}" aria-label="Menos 1">−</button><span>${+s.watched||0}</span><button data-sp="${i}" aria-label="Mais 1">+</button></div>
      <div class="srm"><span>T${i+1} · total / assistidos</span><span><button data-sall="${i}">marcar todos</button> · <button data-srm="${i}">remover</button></span></div></div>`).join('')}
      <p><button class="btn sec wide" id="addSeason">Adicionar temporada</button></p>` : '';
  $('#sheet').innerHTML = `<div class="shead"><b class="hf">${draftNew ? 'Adicionar' : 'Editar'}</b><button class="ibtn" id="close" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="etop"><button class="card poster" id="pickImg" aria-label="Trocar capa">${poster(d)}</button>
    <div class="f"><input class="inp" id="eTitle" value="${esc(d.title)}" placeholder="Título" aria-label="Título">
      <select id="eType" aria-label="Tipo">${TYPES.map(([k,n])=>`<option value="${k}" ${d.type===k?'selected':''}>${n}</option>`).join('')}</select>
      <span class="note">${esc([d.year, info].filter(Boolean).join(' · '))}</span><span class="note" style="font-size:12px">Toque na capa para trocar por uma foto.</span></div></div>
  <span class="lbl">Status</span>
  <div class="chips" style="flex-wrap:wrap">${statusList(g).map(([k,n])=>`<button class="chip ${d.status===k?'on':''}" data-st="${k}"><span class="dot b-${k}"></span>${n}</button>`).join('')}</div>
  <span class="lbl">Plataforma</span>
  <select id="ePlat" aria-label="Plataforma"><option value="">Sem plataforma</option>${plats.map(p=>`<option ${d.platform===p?'selected':''}>${esc(p)}</option>`).join('')}</select>
  ${d._prov && d._prov.length ? `<div class="prov"><span class="note">${g ? 'Disponível em:' : 'Disponível no Brasil:'}</span>${d._prov.map(p=>`<button class="chip" data-prov="${esc(p)}">${esc(p)}</button>`).join('')}</div>` : ''}
  <span class="lbl">Nota</span>
  <div class="stars">${[1,2,3,4,5].map(n=>`<button data-star="${n}" class="${(d.rating||0)>=n?'on':''}" aria-label="${n} estrelas">★</button>`).join('')}</div>
  ${g ? `<div class="tog"><span><b>Acompanhar progresso</b><br><span class="note">Horas jogadas e porcentagem${d._avg ? `. Média para zerar: ${d._avg}h` : ''}</span></span><button class="sw ${d.track?'on':''}" id="eTrack" aria-label="Acompanhar progresso" aria-pressed="${!!d.track}"></button></div>${gameProg}` : ''}
  ${d.type !== 'filme' && !g ? `<div class="tog"><span><b>Acompanhar episódios</b><br><span class="note">Mostra temporada e episódio e libera o botão +1</span></span><button class="sw ${d.track?'on':''}" id="eTrack" aria-label="Acompanhar episódios" aria-pressed="${!!d.track}"></button></div>${seasons}` : ''}
  <span class="lbl">Etiquetas</span>
  <div class="chips" style="flex-wrap:wrap">${[...new Set([...allTags(), ...(d.tags||[])])].map(t => `<button class="chip ${(d.tags||[]).includes(t)?'on':''}" data-etag="${esc(t)}">#${esc(t)}</button>`).join('')}</div>
  <div class="sform" style="margin-top:6px"><input class="inp" id="eTagNew" placeholder="Nova etiqueta (ex.: ver junto)" autocomplete="off"><button class="btn sec" id="eTagAdd" type="button">Criar</button></div>
  <span class="lbl">Anotação</span>
  <textarea id="eNote" placeholder="${g ? 'Onde parei, chefe em que travei, o que achei...' : 'Onde parei, quem indicou, o que achei...'}" aria-label="Anotação">${esc(d.note)}</textarea>
  ${d.source === 'rawg' ? '<p class="note" style="font-size:12px">Dados do jogo: <a href="https://rawg.io" target="_blank" rel="noopener">RAWG</a></p>' : d.source === 'wikidata' ? '<p class="note" style="font-size:12px">Dados do jogo: <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a></p>' : ''}
  <div class="acts">${draftNew ? '' : `<button class="btn danger" id="del">${delArm ? 'Toque de novo para excluir' : 'Excluir'}</button>`}<button class="btn" id="saveIt">Salvar</button></div>`;
}
function syncDraft(){
  if(!draft) return;
  const g = id => document.getElementById(id);
  if(g('eTitle')) draft.title = g('eTitle').value;
  if(g('eType')) draft.type = g('eType').value;
  if(g('ePlat')) draft.platform = g('ePlat').value;
  if(g('eNote')) draft.note = g('eNote').value;
  if(g('ePct')){ const v = parseInt(g('ePct').value,10); draft.pct = isNaN(v) ? 0 : Math.max(0, Math.min(100, v)); }
  document.querySelectorAll('[data-sl]').forEach(el => draft.seasons[+el.dataset.sl].label = el.value);
  document.querySelectorAll('[data-se]').forEach(el => { const v = parseInt(el.value,10); draft.seasons[+el.dataset.se].eps = isNaN(v) ? 0 : Math.max(0,v); });
}
function saveDraft(){
  syncDraft();
  const d = draft;
  d.title = d.title.trim();
  if(!d.title){ toast('Coloque um título'); return; }
  if(d.type === 'filme') d.track = false;
  if(d.status === 'platinado' && d.type !== 'jogo') d.status = 'concluido';
  Object.keys(d).forEach(k => { if(k[0] === '_') delete d[k]; });
  d.updatedAt = Date.now();
  const prev = draftNew ? null : db.items.find(x => x.id === d.id);
  if(DONE(d.status) && (!prev || !DONE(prev.status))){ d.doneAt = Date.now(); logEv(d.id, 'done'); }
  const askDrop = d.status === 'largado' && (!prev || prev.status !== 'largado');
  if(askDrop) d.dropAt = Date.now();
  if(d.status !== 'largado'){ delete d.why; delete d.dropAt; }
  if(prev){
    const wOld = (prev.seasons||[]).reduce((a,x) => a + (+x.watched||0), 0), wNew = (d.seasons||[]).reduce((a,x) => a + (+x.watched||0), 0);
    if(wNew > wOld) logEv(d.id, 'ep', wNew - wOld);
    if((+d.hours||0) > (+prev.hours||0)) logEv(d.id, 'h', (+d.hours||0) - (+prev.hours||0));
  }
  if(draftNew){ d.addedAt = d.updatedAt; if(d.status === 'quero') d.order = queue().length; db.items.unshift(d); }
  else { const i = db.items.findIndex(x=>x.id===d.id); if(i>=0) db.items[i] = d; }
  save(); closeSheet(); toast(draftNew ? 'Adicionado' : 'Salvo');
  if(askDrop) setTimeout(() => askWhy(d), 250);
  if(draftNew){ ui.view = d.status==='assistindo' ? 'assistindo' : 'lista'; ui.share = null; ui.results = []; ui.lastQ = ''; }
  render();
}
const newItem = o => Object.assign({id:uid(), type:'serie', title:'', original:'', year:'', poster:'', source:'manual', sourceId:'', status:'quero', platform:'', rating:0, note:'', track:false, seasons:[], airing:null}, o);

/* ---------- APIs ---------- */
async function tmdb(path, params={}, tries=0){
  const k = db.settings.tmdbKey.trim();
  if(!k) throw new Error('Falta a chave do TMDB');
  const u = new URL('https://api.themoviedb.org/3' + path);
  u.searchParams.set('language','pt-BR');
  Object.entries(params).forEach(([a,b]) => u.searchParams.set(a,b));
  const h = {accept:'application/json'};
  if(k.length > 60) h.Authorization = 'Bearer ' + k; else u.searchParams.set('api_key', k);
  const r = await fetch(u, {headers:h});
  if(r.status === 401) throw new Error('Chave do TMDB inválida');
  if(r.status === 429 && tries < 3){ await new Promise(ok=>setTimeout(ok,1500)); return tmdb(path, params, tries+1); }
  if(!r.ok) throw new Error('TMDB respondeu ' + r.status);
  return r.json();
}
async function anilist(query, variables){
  for(let t=0; t<2; t++){
    const r = await fetch('https://graphql.anilist.co', {method:'POST', headers:{'Content-Type':'application/json', Accept:'application/json'}, body:JSON.stringify({query, variables})});
    if(r.status === 429){ const w = Math.min(65, +(r.headers.get('Retry-After')||30)); toast(`AniList pediu uma pausa, tentando em ${w}s`); await new Promise(ok=>setTimeout(ok, w*1000)); continue; }
    const j = await r.json().catch(()=>null);
    if(!r.ok || !j || j.errors) throw new Error('AniList: ' + ((j && j.errors && j.errors[0] && j.errors[0].message) || r.status));
    return j.data;
  }
  throw new Error('AniList indisponível agora');
}
const AF = 'id type format episodes seasonYear status title{romaji english} coverImage{large} nextAiringEpisode{episode airingAt}';
const Q_SEARCH = `query($q:String){Page(perPage:20){media(search:$q,type:ANIME,sort:SEARCH_MATCH,isAdult:false){${AF}}}}`;
const Q_MEDIA = `query($id:Int){Media(id:$id){${AF} relations{edges{relationType node{id type format}}}}}`;
const Q_BATCH = `query($ids:[Int]){Page(perPage:50){media(id_in:$ids){id episodes status nextAiringEpisode{episode airingAt}}}}`;
const aniTitle = m => (m.title && (m.title.english || m.title.romaji)) || 'Sem título';
const FMT = {TV:'Série de TV', TV_SHORT:'Curta', ONA:'Web', MOVIE:'Filme', OVA:'OVA', SPECIAL:'Especial', MUSIC:'Clipe'};

const tmdbRes = r => ({source:'tmdb', sourceId:r.media_type+'/'+r.id, mt:r.media_type, id:r.id,
  title:r.title||r.name, year:(r.release_date||r.first_air_date||'').slice(0,4), date:(r.release_date||r.first_air_date||''),
  kind: r.media_type==='movie' ? 'Filme' : ((r.genre_ids||[]).includes(16) && r.original_language==='ja' ? 'Anime' : 'Série'),
  extra: (r.original_title||r.original_name) !== (r.title||r.name) ? (r.original_title||r.original_name) : '',
  poster: r.poster_path ? IMG + r.poster_path : ''});
const aniRes = m => ({source:'anilist', sourceId:String(m.id), m, title:aniTitle(m), year:m.seasonYear||'', kind:FMT[m.format]||m.format||'', extra: m.episodes ? m.episodes+' ep' : (m.status==='RELEASING'?'Em exibição':''), poster:m.coverImage&&m.coverImage.large||''});
async function searchTmdb(q){
  const d = await tmdb('/search/multi', {query:q, include_adult:'false'});
  return (d.results||[]).filter(r=>r.media_type==='movie'||r.media_type==='tv').slice(0,20).map(tmdbRes);
}
async function searchAni(q){ const d = await anilist(Q_SEARCH, {q}); return d.Page.media.map(aniRes); }
async function search(q){
  ui.lastQ = q; ui.searching = true; ui.results = []; render();
  try{
    if(ui.src === 'all'){
      const jobs = [db.settings.tmdbKey.trim() ? searchTmdb(q) : Promise.resolve([]), searchAni(q), wikiGames(q)];
      const [a, b, c] = await Promise.allSettled(jobs);
      const tag = (res, group, gsrc) => (res.status === 'fulfilled' ? res.value : []).slice(0,5).map(x => Object.assign(x, {group, gsrc}));
      ui.results = [...tag(a,'Filmes e séries','tmdb'), ...tag(b,'Animes','anilist'), ...tag(c,'Jogos','rawg')];
      if([a,b,c].every(x => x.status === 'rejected')) throw new Error('Sem conexão com as bases agora');
    } else if(ui.src === 'rawg' && !db.settings.rawgKey.trim()){
      ui.results = await wikiGames(q);
    } else if(ui.src === 'rawg'){
      const k = db.settings.rawgKey.trim();
      const u = new URL('https://api.rawg.io/api/games'); u.searchParams.set('key', k); u.searchParams.set('search', q); u.searchParams.set('page_size', '20');
      const res = await fetch(u);
      if(res.status === 401 || res.status === 403) throw new Error('Chave do RAWG inválida');
      if(!res.ok) throw new Error('RAWG respondeu ' + res.status);
      const d = await res.json();
      ui.results = (d.results||[]).map(g => ({source:'rawg', sourceId:String(g.id), g, title:g.name, year:(g.released||'').slice(0,4), kind:'Jogo',
        extra: (g.platforms||[]).map(x=>x.platform && x.platform.name).filter(Boolean).slice(0,3).join(', '), poster: rawgImg(g.background_image)}));
    } else if(ui.src === 'tmdb'){
      ui.results = await searchTmdb(q);
    } else {
      ui.results = await searchAni(q);
    }
  }catch(e){ toast(e.message); }
  ui.searching = false; render();
}
/* jogos sem chave: Wikidata para nome/ano/plataforma, Steam para a capa */
const WIKI = 'https://www.wikidata.org/w/api.php';
const WIKI_PLAT = {'PlayStation 5':'PS5','PlayStation 4':'PS4','PlayStation 3':'PS3','Xbox Series X and Series S':'Xbox Series','Xbox Series X':'Xbox Series','Xbox One':'Xbox One','Xbox 360':'Xbox 360','Nintendo Switch':'Nintendo Switch','Nintendo Switch 2':'Nintendo Switch 2','Microsoft Windows':'PC (Steam)','Windows':'PC (Steam)','macOS':'PC (Steam)','Linux':'PC (Steam)','Android':'Celular','iOS':'Celular'};
const GAME_Q = new Set(['Q7889','Q4393107','Q1137109','Q865493','Q21125433','Q64170203','Q16070115']);
async function wikiGet(params){
  const u = new URL(WIKI); Object.entries(Object.assign({format:'json', origin:'*'}, params)).forEach(([a,b]) => u.searchParams.set(a,b));
  const r = await fetch(u); if(!r.ok) throw new Error('Wikidata respondeu ' + r.status); return r.json();
}
const claimIds = (e, p) => ((e.claims && e.claims[p]) || []).map(c => c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value).filter(Boolean);
const wLabel = e => { const l = e.labels || {}; return (l['pt-br'] || l.pt || l.en || Object.values(l)[0] || {}).value || ''; };
async function wikiGames(q){
  const found = await wikiGet({action:'wbsearchentities', search:q, language:'pt', uselang:'pt', type:'item', limit:'25'});
  const ids = (found.search||[]).map(x => x.id);
  if(!ids.length) return [];
  const ent = (await wikiGet({action:'wbgetentities', ids:ids.join('|'), props:'claims|labels', languages:'pt-br|pt|en'})).entities || {};
  const desc = Object.fromEntries((found.search||[]).map(x => [x.id, (x.description||'')]));
  const games = ids.map(id => ent[id]).filter(e => e && (claimIds(e,'P31').some(v => GAME_Q.has(v.id)) || /jogo eletr|video ?game|jogo de v[ií]deo/i.test(desc[e.id])));
  const platIds = [...new Set(games.flatMap(e => claimIds(e,'P400').map(v => v.id)))].slice(0,50);
  let plat = {};
  if(platIds.length){ const pe = (await wikiGet({action:'wbgetentities', ids:platIds.join('|'), props:'labels', languages:'en'})).entities || {}; plat = Object.fromEntries(Object.entries(pe).map(([k,v]) => [k, (v.labels && v.labels.en && v.labels.en.value) || ''])); }
  return games.map(e => {
    const steam = claimIds(e,'P1733')[0];
    const date = claimIds(e,'P577').map(v => v.time).filter(Boolean).sort()[0] || '';
    const plats = claimIds(e,'P400').map(v => plat[v.id]).filter(Boolean);
    return {source:'wikidata', sourceId:e.id, title:wLabel(e) || q, year:date.slice(1,5), kind:'Jogo', extra:plats.slice(0,3).join(', '),
      poster: steam ? `https://cdn.akamai.steamstatic.com/steam/apps/${encodeURIComponent(steam)}/library_600x900.jpg` : '',
      plats: [...new Set(plats.map(n => WIKI_PLAT[n] || n))]};
  });
}
function fromWiki(r){
  return newItem({type:'jogo', title:r.title, year:r.year, poster:r.poster, source:'wikidata', sourceId:r.sourceId, track:false, hours:0, pct:0, _prov:r.plats});
}
const rawgImg = u => u ? u.replace('/media/games/','/media/crop/600/400/games/').replace('/media/screenshots/','/media/crop/600/400/screenshots/') : '';
function fromRawg(r){
  const g = r.g;
  const prov = [...new Set((g.platforms||[]).map(x => x.platform && (RAWG_MAP[x.platform.name] || x.platform.name)).filter(Boolean))];
  return newItem({type:'jogo', title:g.name, year:(g.released||'').slice(0,4), poster:rawgImg(g.background_image), source:'rawg', sourceId:String(g.id), track:false, hours:0, pct:0, _prov:prov, _avg:g.playtime||0});
}
function normProv(list){ return [...new Set((list||[]).map(p=>PROV_MAP[p.provider_name]||p.provider_name))]; }
const tvSeasons = d => (d.seasons||[]).filter(s=>s.season_number>0).map(s=>({label:s.name||('Temporada '+s.season_number), eps:s.episode_count||0, watched:0, n:s.season_number}));
const tvAiring = d => d.next_episode_to_air && d.next_episode_to_air.air_date ? {label:`T${d.next_episode_to_air.season_number} E${d.next_episode_to_air.episode_number}`, at:Date.parse(d.next_episode_to_air.air_date+'T12:00:00')} : null;

async function fromTmdb(r){
  const d = await tmdb(`/${r.mt}/${r.id}`, {append_to_response:'watch/providers'});
  const wp = d['watch/providers'] && d['watch/providers'].results && d['watch/providers'].results.BR;
  const prov = normProv(wp && wp.flatrate);
  if(r.mt === 'movie') return newItem({type:'filme', title:d.title, original:d.original_title, year:(d.release_date||'').slice(0,4), release:(r.date && r.date.length === 10 ? r.date : d.release_date)||'', poster:d.poster_path?IMG+d.poster_path:r.poster, source:'tmdb', sourceId:r.sourceId, _prov:prov});
  const anime = (d.genres||[]).some(g=>g.id===16) && d.original_language==='ja';
  return newItem({type:anime?'anime':'serie', title:d.name, original:d.original_name, year:(d.first_air_date||'').slice(0,4), poster:d.poster_path?IMG+d.poster_path:r.poster,
    source:'tmdb', sourceId:r.sourceId, seasons:tvSeasons(d), airing:tvAiring(d), _prov:prov});
}
async function fromAnilist(r){
  const m = r.m;
  if(!ANI_OK.has(m.format)) return newItem({type:'anime', title:aniTitle(m), original:m.title.romaji, year:m.seasonYear||'', poster:m.coverImage.large, source:'anilist', sourceId:String(m.id),
    seasons:[{label:aniTitle(m), eps:m.episodes||0, watched:0, ref:m.id}]});
  const cache = {};
  const get = async id => cache[id] || (cache[id] = (await anilist(Q_MEDIA,{id})).Media);
  const rel = (n, type) => n.relations.edges.find(e => e.relationType===type && e.node.type==='ANIME' && ANI_OK.has(e.node.format));
  toast('Buscando as temporadas…');
  let node = await get(m.id); const seen = new Set([node.id]);
  for(let i=0; i<10; i++){ const e = rel(node,'PREQUEL'); if(!e || seen.has(e.node.id)) break; node = await get(e.node.id); seen.add(node.id); }
  const chain = [node];
  for(let i=0; i<15; i++){ const e = rel(chain[chain.length-1],'SEQUEL'); if(!e || chain.some(c=>c.id===e.node.id)) break; chain.push(await get(e.node.id)); }
  const first = chain[0];
  const live = chain.slice().reverse().find(c=>c.nextAiringEpisode);
  return newItem({type:'anime', title:aniTitle(first), original:first.title.romaji, year:first.seasonYear||'', poster:first.coverImage.large, source:'anilist', sourceId:String(m.id),
    seasons:chain.map(c=>({label:aniTitle(c), eps:c.episodes||0, watched:0, ref:c.id})),
    airing: live ? {label:`Ep ${live.nextAiringEpisode.episode}`, at:live.nextAiringEpisode.airingAt*1000, ref:live.id} : null});
}

async function refreshAll(manual){
  const active = db.items.filter(i => ['assistindo','quero','pausado'].includes(i.status));
  let n = 0;
  try{
    const refs = [...new Set(active.filter(i=>i.source==='anilist').flatMap(i=>(i.seasons||[]).map(s=>s.ref).filter(Boolean)))].slice(0,50);
    if(refs.length){
      const d = await anilist(Q_BATCH, {ids:refs});
      const by = Object.fromEntries(d.Page.media.map(x=>[x.id,x]));
      active.filter(i=>i.source==='anilist').forEach(it => {
        let air = null;
        const last = (it.seasons||[]).map(s => by[s.ref]).filter(Boolean).pop(); if(last && last.status) it.showStatus = last.status;
        (it.seasons||[]).forEach(s => { const x = by[s.ref]; if(!x) return; if(x.episodes && +s.eps !== x.episodes){ s.eps = x.episodes; n++; } if(x.nextAiringEpisode) air = {label:`Ep ${x.nextAiringEpisode.episode}`, at:x.nextAiringEpisode.airingAt*1000, ref:x.id}; });
        it.airing = air;
      });
    }
    if(db.settings.tmdbKey.trim()){
      for(const it of active.filter(i=>i.source==='tmdb' && i.sourceId.startsWith('tv/')).slice(0,25)){
        const d = await tmdb('/' + it.sourceId);
        it.showStatus = d.status || it.showStatus;
        const fresh = tvSeasons(d);
        fresh.forEach(f => { const old = (it.seasons||[]).find(s=>s.n===f.n); if(old){ if(f.eps && +old.eps !== f.eps){ old.eps = f.eps; n++; } } else { it.seasons.push(f); n++; } });
        it.airing = tvAiring(d);
      }
    }
    if(db.settings.tmdbKey.trim()){
      const skip = ['', 'Cinema', 'Outra', 'YouTube'];
      const todo = active.filter(i => i.source === 'tmdb' && !skip.includes(i.platform||'') && (!i.catAt || Date.now() - i.catAt > 20*3600e3)).slice(0, 20);
      for(const it of todo){
        try{
          const d = await tmdb('/' + it.sourceId + '/watch/providers');
          const now = normProv(d.results && d.results.BR && d.results.BR.flatrate);
          it.cat = {has: now.includes(it.platform), now}; it.catAt = Date.now();
        }catch(e){}
      }
    }
    db.settings.lastRefresh = Date.now(); save(); render();
    if(manual) toast(n ? `${n} ${n===1?'atualização':'atualizações'} de episódios` : 'Tudo em dia');
  }catch(e){ if(manual){ toast(e.message); render(); } }
}

/* ---------- imagens e backup ---------- */
function resizeImage(file){
  return new Promise((ok, no) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const w = 320, h = Math.round(img.height * w / img.width); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img,0,0,w,h); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .8)); };
    img.onerror = () => no(new Error('Imagem inválida')); img.src = url;
  });
}
async function exportJson(){
  const name = `minha-lista-${new Date().toISOString().slice(0,10)}.json`;
  const json = JSON.stringify({app:'minha-lista', version:3, exportedAt:new Date().toISOString(), items:db.items, settings:{platforms:db.settings.platforms, gamePlatforms:db.settings.gamePlatforms, skin:db.settings.skin, listLayout:db.settings.listLayout}}, null, 1);
  const done = () => { db.settings.lastBackup = Date.now(); save(); render(); toast('Backup feito'); };
  let file = null;
  try{ file = new File([json], name, {type:'application/json'}); }catch(e){}
  if(file && navigator.canShare && navigator.canShare({files:[file]})){
    try{ await navigator.share({files:[file], title:'Backup Minha Lista'}); done(); return; }
    catch(e){ if(e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], {type:'application/json'})); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href), 5000);
  done();
}
async function importJson(file){
  try{
    const d = JSON.parse(await file.text());
    if(!d || !Array.isArray(d.items)) throw 0;
    let add = 0, upd = 0;
    d.items.forEach(it => { if(!it || !it.id || !it.title) return; const i = db.items.findIndex(x=>x.id===it.id); if(i>=0){ db.items[i] = it; upd++; } else { db.items.push(it); add++; } });
    if(d.settings && Array.isArray(d.settings.platforms)) db.settings.platforms = [...new Set([...db.settings.platforms, ...d.settings.platforms])];
    save(); render(); toast(`${add} novos, ${upd} atualizados`);
  }catch(e){ toast('Arquivo de backup inválido'); }
}

/* ---------- deslizar a linha para a direita = +1 ---------- */
let sw = null, swiped = false;
$('#main').addEventListener('touchstart', e => {
  const row = e.target.closest('[data-swipe]'); if(!row || e.touches.length !== 1) return;
  sw = {row, id: row.dataset.swipe, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, lock: null};
}, {passive: true});
$('#main').addEventListener('touchmove', e => {
  if(!sw) return;
  const dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
  if(sw.lock === null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) sw.lock = Math.abs(dx) > Math.abs(dy) * 1.3 ? 'x' : 'y';
  if(sw.lock !== 'x') return;
  sw.dx = Math.max(0, Math.min(110, dx));
  sw.row.classList.add('swiping'); sw.row.classList.toggle('swok', sw.dx > 70);
  sw.row.querySelector('.lmain').style.transform = `translateX(${sw.dx}px)`;
}, {passive: true});
$('#main').addEventListener('touchend', () => {
  if(!sw) return;
  const s0 = sw; sw = null;
  const m = s0.row.querySelector('.lmain'); if(m) m.style.transform = '';
  s0.row.classList.remove('swiping','swok');
  if(s0.lock === 'x' && s0.dx > 70){ swiped = true; setTimeout(() => swiped = false, 400); const it = db.items.find(i => i.id === s0.id); if(it) plusOne(it); }
});

/* ---------- botão voltar do Android ----------
   Mantém sempre 1 passo extra no histórico. Voltar fecha o que estiver aberto, depois volta para a tela Assistindo,
   e só na tela inicial pede um segundo toque para sair. */
let exitArmed = false, exitTimer = null;
function pushGuard(){ try{ history.pushState({ml:'guard'}, ''); }catch(e){} }
function initBack(){
  try{ history.replaceState({ml:'root'}, ''); }catch(e){}
  pushGuard();
  window.addEventListener('popstate', () => {
    if(exitArmed){ return; }
    if($('#pick').classList.contains('open')){ closePick(); pushGuard(); return; }
    if(draft){ closeSheet(); pushGuard(); return; }
    if(ui.pv && ui.pv.back && ui.pv.back.infoId){ const it = db.items.find(i => i.id === ui.pv.back.infoId); ui.pv = null; if(it) openInfo(it); else closeInfo(); pushGuard(); return; }
    if($('#info').classList.contains('open')){ closeInfo(); pushGuard(); return; }
    if(ui.sel){ ui.sel = null; render(); pushGuard(); return; }
    if(ui.view !== 'assistindo'){ ui.view = 'assistindo'; render(); window.scrollTo(0,0); pushGuard(); return; }
    exitArmed = true;
    showExit();
    clearTimeout(exitTimer);
    exitTimer = setTimeout(() => { exitArmed = false; hideExit(); pushGuard(); }, 2500);
  });
}
function showExit(){ const t = $('#toast'); undoFn = null; t.textContent = 'Aperte voltar de novo para sair'; t.classList.remove('act'); t.classList.add('show','exit'); clearTimeout(tt); }
function hideExit(){ $('#toast').classList.remove('show','exit'); }

/* ---------- sincronizar entre aparelhos (GitHub Gist secreto) ---------- */
const GH = 'https://api.github.com';
const GFILE = 'minha-lista.json';
let syncTimer = null, syncing = false;
function ghHead(){ return {Authorization: 'Bearer ' + db.settings.syncToken, Accept: 'application/vnd.github+json'}; }
async function gh(path, opt){
  const r = await fetch(GH + path, Object.assign({headers: Object.assign(ghHead(), (opt && opt.body) ? {'Content-Type':'application/json'} : {})}, opt || {}));
  if(r.status === 401) throw new Error('Token do GitHub inválido ou expirado');
  if(r.status === 403 || r.status === 404) throw new Error('O token precisa da permissão "gist"');
  if(!r.ok) throw new Error('GitHub respondeu ' + r.status);
  return r.json();
}
function payload(){ return JSON.stringify({app:'minha-lista', v:1, at: Date.now(), items: db.items, deleted: db.deleted || {}, log: db.log || [],
  settings: {platforms: db.settings.platforms, gamePlatforms: db.settings.gamePlatforms, logStart: db.settings.logStart, dupOk: db.settings.dupOk || []}}); }
function mergeRemote(rem){
  if(!rem || !Array.isArray(rem.items)) return 0;
  const del = Object.assign({}, rem.deleted || {});
  Object.entries(db.deleted || {}).forEach(([k, t]) => { if(!del[k] || t > del[k]) del[k] = t; });
  const map = new Map();
  [...rem.items, ...db.items].forEach(it => { const o = map.get(it.id); if(!o || (it.updatedAt||0) > (o.updatedAt||0) || ((it.updatedAt||0) === (o.updatedAt||0) && db.items.includes(it))) map.set(it.id, it); });
  const before = JSON.stringify(db.items.map(i => [i.id, i.updatedAt]).sort());
  db.items = [...map.values()].filter(it => !(del[it.id] && del[it.id] >= (it.updatedAt||0)));
  db.deleted = del;
  const seen = new Set(); db.log = trimLog([...(rem.log||[]), ...(db.log||[])].filter(e => { const k = e.t + e.id + e.k; if(seen.has(k) || (e.k === 'note' && del['note:' + e.t])) return false; seen.add(k); return true; }).sort((a,b) => a.t - b.t));
  const rs = rem.settings || {};
  ['platforms','gamePlatforms','dupOk'].forEach(k => { if(Array.isArray(rs[k])) db.settings[k] = [...new Set([...(db.settings[k]||[]), ...rs[k]])]; });
  if((rs.goalsAt||0) > (db.settings.goalsAt||0)){ db.settings.goals = rs.goals || []; db.settings.goalsAt = rs.goalsAt; }
  if(rs.logStart && (!db.settings.logStart || rs.logStart < db.settings.logStart)) db.settings.logStart = rs.logStart;
  return before === JSON.stringify(db.items.map(i => [i.id, i.updatedAt]).sort()) ? 0 : 1;
}
const PFILE = 'minha-lista-perfis.json';
const GF = (id = PM.cur) => id === 'main' ? GFILE : `minha-lista-${id}.json`;
const metaPayload = () => JSON.stringify({app:'minha-lista', profiles: PM.profiles, gone: PM.gone || {}, at: PM.at || 0});
function mergeMeta(rm){
  if(!rm || !Array.isArray(rm.profiles)) return false;
  const before = JSON.stringify(PM.profiles);
  const gone = Object.assign({}, rm.gone || {}, PM.gone || {});
  const newer = (rm.at || 0) > (PM.at || 0);
  const map = new Map(PM.profiles.map(p => [p.id, p]));
  rm.profiles.forEach(p => { if(!map.has(p.id) || newer) map.set(p.id, Object.assign({}, map.get(p.id), p)); });
  PM.profiles = [...map.values()].filter(p => p.id === 'main' || !gone[p.id]);
  PM.gone = gone; if(newer) PM.at = rm.at;
  if(!PM.profiles.some(p => p.id === PM.cur)) PM.cur = 'main';
  saveMeta();
  return before !== JSON.stringify(PM.profiles);
}
async function findGist(){
  const list = await gh('/gists?per_page=100');
  const g = list.find(x => x.files && (x.files[GFILE] || x.files[PFILE]));
  if(g) return g.id;
  const made = await gh('/gists', {method:'POST', body: JSON.stringify({description:'Minha Lista (sincronização do app)', public:false, files:{[GF()]:{content: payload()}, [PFILE]:{content: metaPayload()}}})});
  return made.id;
}
async function readGistFile(f){ if(!f) return null; let txt = f.content; if(f.truncated && f.raw_url) txt = await (await fetch(f.raw_url)).text(); try{ return JSON.parse(txt); }catch(e){ return null; } }
async function syncNow(manual){
  if(!db.settings.syncToken || syncing) return;
  syncing = true; ui.syncMsg = 'Sincronizando…'; if(ui.view === 'ajustes') render();
  try{
    if(!db.settings.gistId) db.settings.gistId = await findGist();
    const g = await gh('/gists/' + db.settings.gistId);
    const files = g.files || {};
    const profChanged = mergeMeta(await readGistFile(files[PFILE]));
    const rem = await readGistFile(files[GF()]);
    const changed = mergeRemote(rem) || profChanged;
    const out = {[GF()]:{content: payload()}, [PFILE]:{content: metaPayload()}};
    Object.keys(PM.gone || {}).forEach(id => { if(files[GF(id)]) out[GF(id)] = null; });
    await gh('/gists/' + db.settings.gistId, {method:'PATCH', body: JSON.stringify({files: out})});
    db.settings.lastSync = Date.now(); ui.syncMsg = '';
    saveLocal(); render(); if(ui.infoId) renderInfo();
    if(manual) toast(changed ? 'Sincronizado: lista atualizada' : 'Sincronizado');
  }catch(e){ ui.syncMsg = e.message; if(manual) toast(e.message); if(ui.view === 'ajustes') render(); }
  syncing = false;
}
/* ---------- trocar de perfil ---------- */
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
async function readProfile(id){
  let d = load(id);
  try{ const s = shape(await IDB.get(IK(id))); if(s && s.savedAt >= (d.savedAt||0)) d = s; }catch(e){}
  return d;
}
function initDb(){
  if(!db.settings.logStart){ db.settings.logStart = Date.now(); saveLocal(); }
  if(!db.settings.cinemaAdded){ if(!db.settings.platforms.includes('Cinema')) db.settings.platforms.unshift('Cinema'); db.settings.cinemaAdded = true; saveLocal(); }
}
async function switchProfile(id){
  if(id === PM.cur || !PM.profiles.some(p => p.id === id)) return;
  for(let i = 0; syncing && i < 100; i++) await sleep(100);
  const pending = !!syncTimer; clearTimeout(syncTimer); syncTimer = null;
  if(pending && db.settings.syncToken){ await syncNow(false); }
  clearTimeout(saveTimer); saveTimer = null;
  try{ await writeNow(); }catch(e){}
  const keep = Object.fromEntries(SHARED.map(k => [k, db.settings[k]]));
  const look = {skin: db.settings.skin, platforms: db.settings.platforms, gamePlatforms: db.settings.gamePlatforms};
  PM.cur = id; saveMeta();
  db = await readProfile(id);
  const fresh = !db.savedAt && !db.items.length;
  if(fresh) Object.assign(db.settings, look, {cinemaAdded: true});
  Object.assign(db.settings, keep);
  initDb(); if(fresh) saveLocal();
  closePick(); closeInfo && $('#info').classList.contains('open') && closeInfo();
  Object.assign(ui, {view: db.items.some(i => i.status === 'assistindo') ? 'assistindo' : 'lista', status:'todos', type:'todos', plat:'', q:'', infoId:null});
  $('#q').value = '';
  applySkin(); render(); window.scrollTo(0, 0);
  toast(`Perfil: ${curProf().name}`);
  if(db.settings.syncToken) syncNow(false);
}
function profBadge(){
  const b = $('#profBtn'); if(!b) return;
  b.hidden = PM.profiles.length < 2; b.textContent = curProf().name;
}
function openProfPick(){
  pickFn = null;
  $('#pick').innerHTML = `<div class="box"><b class="hf">Trocar de perfil</b><span class="note">Cada perfil tem a própria lista.</span>
    <div class="opts">${PM.profiles.map(p => `<button class="btn ${p.id === PM.cur ? '' : 'sec'}" data-prof="${esc(p.id)}">${esc(p.name)}${p.id === PM.cur ? ' · em uso' : ''}</button>`).join('')}</div>
    <button class="btn sec wide" data-profman="1">${PM.profiles.length < 2 ? 'Criar perfil' : 'Gerenciar perfis'}</button></div>`;
  $('#pick').classList.add('open');
}
function addProfile(name){
  name = String(name||'').trim().slice(0, 24); if(!name){ toast('Dê um nome ao perfil'); return; }
  if(PM.profiles.some(p => norm(p.name) === norm(name))){ toast('Já existe um perfil com esse nome'); return; }
  PM.profiles.push({id: uid(), name}); PM.at = Date.now(); saveMeta(); scheduleSync(); render(); profBadge();
  toast(`Perfil "${name}" criado. Toque no nome do app para trocar.`);
}
async function delProfile(id){
  if(id === 'main') return;
  if(PM.cur === id) await switchProfile('main');
  PM.profiles = PM.profiles.filter(p => p.id !== id); PM.gone[id] = Date.now(); PM.at = Date.now(); saveMeta();
  try{ localStorage.removeItem(LK(id)); await IDB.del(IK(id)); }catch(e){}
  ui.prDel = null; scheduleSync(); render(); profBadge(); toast('Perfil apagado');
}

function scheduleSync(){ if(!db.settings.syncToken) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(false), 12000); }

/* ---------- eventos ---------- */
$('#nav').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; ui.view = b.dataset.v; render(); window.scrollTo(0,0); });
$('#q').addEventListener('input', e => { ui.q = e.target.value.trim(); render(); });
$('#diceBtn').addEventListener('click', () => openDice());
$('#micBtn').addEventListener('click', () => startVoice());
$('#brand').addEventListener('click', () => openProfPick());
$('#profBtn').addEventListener('click', () => openProfPick());
$('#voice').addEventListener('click', e => { if(e.target.closest('[data-vstop]') || e.target.id === 'voice'){ if(rec) try{ rec.abort(); }catch(x){} $('#voice').classList.remove('open'); } });
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible' && db.settings.syncToken && Date.now() - (db.settings.lastSync||0) > 60000) syncNow(false); });
$('#skinBtn').addEventListener('click', () => { const i = SKIN_ORDER.indexOf(db.settings.skin); setSkin(SKIN_ORDER[(i+1) % SKIN_ORDER.length]); });

$('#main').addEventListener('click', async e => {
  const t = e.target.closest('button'); if(!t) return;
  const find = id => db.items.find(i=>i.id===id);
  const ds = t.dataset;
  if(swiped){ swiped = false; return; }
  if(ui.sel && ds.open){ const id = ds.open; ui.sel.has(id) ? ui.sel.delete(id) : ui.sel.add(id); ui.selDelArm = false; render(); return; }
  if(ds.selmode){ ui.sel = ui.sel ? null : new Set(); ui.selDelArm = false; render(); return; }
  if(ds.selend){ ui.sel = null; render(); return; }
  if(ds.selall){ const vis = [...document.querySelectorAll('#main [data-open]')].map(b => b.dataset.open); const all = vis.every(id => ui.sel.has(id)); vis.forEach(id => all ? ui.sel.delete(id) : ui.sel.add(id)); render(); return; }
  if(ds.selst){ const ids = [...ui.sel]; openPick(`${ids.length} ${ids.length===1?'título':'títulos'}`, false, st => {
      const list = db.items.filter(i => ids.includes(i.id)); const undo = snapshotMany(list);
      list.forEach(it => { const was = it.status; it.status = st; it.updatedAt = Date.now(); if(st === 'quero') it.order = queue().length; if(DONE(st) && !DONE(was)){ it.doneAt = Date.now(); logEv(it.id, 'done'); } });
      ui.sel = null; save(); render(); toast(`${list.length} ${list.length===1?'título':'títulos'}: ${SNAME[st]}`, undo); }); return; }
  if(ds.seltag){ ui.tagPick = [...ui.sel]; openTagPick(); return; }
  if(ds.seldel){ if(!ui.selDelArm){ ui.selDelArm = true; render(); return; }
    const list = db.items.filter(i => ui.sel.has(i.id)); const undo = snapshotMany(list); dropItems(list.map(i => i.id)); ui.sel = null; ui.selDelArm = false; save(); render(); toast(`${list.length} ${list.length===1?'título excluído':'títulos excluídos'}`, undo); return; }
  if(ds.ftag !== undefined){ ui.tag = ds.ftag || ''; render(); return; }
  if(ds.stats){ openStats(); return; }
  if(ds.syncon){ const v = ($('#syncTok').value||'').trim(); if(!v){ toast('Cole o token'); return; } db.settings.syncToken = v; db.settings.gistId = ''; saveLocal(); syncNow(true); return; }
  if(ds.syncnow){ syncNow(true); return; }
  if(ds.forceup){ forceUpdate(); return; }
  if(ds.pradd){ addProfile($('#prNew').value); return; }
  if(ds.pruse){ switchProfile(ds.pruse); return; }
  if(ds.prren){ ui.prRen = ds.prren; ui.prDel = null; render(); const el = $('#prRenIn'); if(el){ el.focus(); el.select(); } return; }
  if(ds.prsave){ const v = ($('#prRenIn').value||'').trim().slice(0, 24); const p = PM.profiles.find(x => x.id === ds.prsave); if(p && v){ p.name = v; PM.at = Date.now(); saveMeta(); scheduleSync(); } ui.prRen = null; render(); profBadge(); return; }
  if(ds.prdel){ if(ui.prDel === ds.prdel) delProfile(ds.prdel); else { ui.prDel = ds.prdel; render(); } return; }
  if(ds.syncoff){ db.settings.syncToken = ''; db.settings.gistId = ''; db.settings.lastSync = 0; ui.syncMsg = ''; saveLocal(); render(); toast('Desconectado. A lista continua neste aparelho.'); return; }
  if(ds.dupes){ ui.infoId = null; ui.dice = null; ui.pv = null; ui.dupView = true; renderDupes(); $('#info').classList.add('open'); document.body.style.overflow = 'hidden'; return; }
  if(ds.plus){ const it = find(ds.plus); if(it) plusOne(it); }
  else if(ds.done){ const it = find(ds.done); if(it) markDone(it); }
  else if(ds.start){ const it = find(ds.start); if(it) startItem(it); }
  else if(ds.open){ const it = find(ds.open); if(it) openInfo(it); }
  else if(t.id === 'bkNow') exportJson();
  else if(ds.fs){ ui.status = ds.fs; render(); }
  else if(ds.src){ ui.src = ds.src; ui.results = []; ui.lastQ = ''; if(ds.src !== 'tmdb' && ds.src !== 'anilist') ui.share = null; render(); }
  else if(ds.go){ ui.view = ds.go; render(); }
  else if(ds.skin){ setSkin(ds.skin); }
  else if(ds.heroswap){ openHeroPick(); }
  else if(ds.ics){ exportIcs(); }
  else if(ds.cover){ db.settings.coverColor = db.settings.coverColor === false; save(); render(); }
  else if(ds.dice){ openDice(); }
  else if(ds.catswap){ const it = find(ds.catswap); if(it && it.cat){ const undo = snapshot(it); const to = it.cat.now[0]; it.platform = to; it.cat = {has:true, now: it.cat.now}; it.updatedAt = Date.now(); save(); render(); toast(`${it.title}: agora em ${to}`, undo); } }
  else if(ds.catok){ const it = find(ds.catok); if(it && it.cat){ it.catOk = JSON.stringify(it.cat.now); it.updatedAt = Date.now(); save(); render(); } }
  else if(ds.explat){ const ex = exState(); ex.plat = ds.explat; if(ds.explat === 'Cinema') ex.type = 'filme'; exLoad(false); }
  else if(ds.extype){ const ex = exState(); if(ex.type !== ds.extype){ ex.genre = ''; ex.kw = null; } ex.type = ds.extype;
    if(ex.plat === 'Cinema' && ds.extype !== 'filme'){ const pl = (db.settings.platforms||DEF_PLAT).filter(x => !['YouTube','Outra','Cinema'].includes(x)); ex.plat = pl[0] || 'Netflix'; }
    exLoad(false); }
  else if(ds.exhide){ db.settings.exHide = !db.settings.exHide; save(); render(); }
  else if(ds.exgplat !== undefined){ exState().gplat = ds.exgplat; exLoad(false); }
  else if(ds.exgsort){ exState().gsort = ds.exgsort; exLoad(false); }
  else if(ds.excsort){ exState().csort = ds.excsort; exLoad(false); }
  else if(ds.exsort){ exState().sort = ds.exsort; exLoad(false); }
  else if(ds.exmore){ exLoad(true); }
  else if(ds.exgenre !== undefined){ exState().genre = ds.exgenre; exLoad(false); }
  else if(ds.exkw){ const ex = exState(); ex.kw = ex.kw && ex.kw.q === ds.exkw ? null : {q: ds.exkw, label: ds.exkwl}; exLoad(false); }
  else if(ds.exkwclear){ const ex = exState(); ex.kw = null; ex.genre = ''; exLoad(false); }
  else if(ds.exf){ const ex = exState(); ex.fopen = !ex.fopen; render(); }
  else if(ds.exadd){ const r = ui.ex && ui.ex.results[+ds.exadd]; if(r) pickAdd(r, t, {plat: ui.ex.type === 'jogo' ? (ui.ex.gplat || '') : ui.ex.plat, anime: ui.ex.type === 'anime'}); }
  else if(ds.more){ ui.src = ds.more; search(ui.lastQ); }
  else if(ds.start){ const it = find(ds.start); if(it){ const undo = snapshot(it); it.status = 'assistindo'; it.next = false; it.updatedAt = Date.now(); save(); render(); window.scrollTo(0,0); toast(`${it.title}: ${sname(it)}`, undo); } }
  else if(ds.qup || ds.qdown){ moveQueue(ds.qup || ds.qdown, ds.qup ? -1 : 1); }
  else if(ds.qnext){ setNext(ds.qnext); }
  else if(ds.lay){ db.settings.listLayout = ds.lay; save(); render(); }
  else if(ds.improw){ const r = ui.imp.rows[+ds.improw]; r.on = !r.on; render(); }
  else if(ds.impall){ ui.imp.rows.forEach(r => r.on = ds.impall === '1'); render(); }
  else if(ds.pick){
    const r = ui.results[+ds.pick]; if(!r) return;
    openPreview(r, ui.share && ui.share.platform);
  }
  else if(ds.expv){ const r = ui.ex && ui.ex.results[+ds.expv]; if(r) openPreview(r, ui.ex.type === 'jogo' ? ui.ex.gplat : ui.ex.plat); }
  else if(t.id === 'manualGo') openEditor(newItem({}), true);
  else if(t.id === 'csvGo') $('#csvPick').click();
  else if(t.id === 'impCancel'){ ui.imp = null; render(); }
  else if(t.id === 'impRun') runImport();
  else if(t.id === 'rkSave'){ db.settings.rawgKey = $('#rk').value.trim(); save(); toast('Chave salva'); render(); }
  else if(t.id === 'tkSave'){ db.settings.tmdbKey = $('#tk').value.trim(); save(); toast('Chave salva'); render(); }
  else if(t.id === 'plSave'){ db.settings.platforms = [...new Set($('#pl').value.split('\n').map(s=>s.trim()).filter(Boolean))]; db.settings.gamePlatforms = [...new Set($('#gpl').value.split('\n').map(s=>s.trim()).filter(Boolean))]; save(); toast('Plataformas salvas'); render(); }
  else if(t.id === 'exp') exportJson();
  else if(t.id === 'imp') $('#jsonPick').click();
  else if(t.id === 'refresh'){ t.disabled = true; t.textContent = 'Atualizando…'; await refreshAll(true); }
  else if(t.id === 'install' && installEvt){ installEvt.prompt(); installEvt = null; render(); }
});
$('#main').addEventListener('change', e => {
  if(e.target.id === 'ft'){ ui.type = e.target.value; render(); }
  if(e.target.id === 'fp'){ ui.plat = e.target.value; render(); }
  if(e.target.id === 'fo'){ ui.sort = e.target.value; render(); }
});
$('#main').addEventListener('submit', e => { e.preventDefault(); if(e.target.id === 'kwform'){ const q = $('#kwq').value.trim(); const ex = exState(); ex.kw = q ? {q, label:q} : null; exLoad(false); return; } const q = $('#sq').value.trim(); if(q) search(q); });

$('#sheet').addEventListener('click', e => {
  const t = e.target.closest('button'); if(!t || !draft) return;
  syncDraft();
  const d = draft, ds = t.dataset;
  if(t.id === 'close'){ closeSheet(); return; }
  if(t.id === 'saveIt'){ saveDraft(); return; }
  if(t.id === 'del'){
    if(!delArm){ delArm = true; renderSheet(); return; }
    const gone = db.items.find(i=>i.id===d.id); const undo = gone ? snapshot(gone) : null;
    dropItems([d.id]); save(); closeSheet(); closeInfo(); render(); toast('Excluído', undo); return;
  }
  if(t.id === 'pickImg'){ $('#imgPick').click(); return; }
  if(ds.etag){ d.tags = d.tags || []; d.tags = d.tags.includes(ds.etag) ? d.tags.filter(x => x !== ds.etag) : [...d.tags, ds.etag]; }
  else if(t.id === 'eTagAdd'){ const v = ($('#eTagNew').value||'').trim().replace(/^#/, ''); if(!v) return; d.tags = [...new Set([...(d.tags||[]), v])]; }
  else if(ds.st) d.status = ds.st;
  else if(ds.prov){ d.platform = ds.prov; const key = isGame(d) ? 'gamePlatforms' : 'platforms'; if(!db.settings[key]) db.settings[key] = DEF_GPLAT.slice(); if(!db.settings[key].includes(ds.prov)){ db.settings[key].push(ds.prov); save(); } }
  else if(ds.star){ const n = +ds.star; d.rating = d.rating === n ? 0 : n; }
  else if(t.id === 'eTrack'){ d.track = !d.track; if(d.track && !isGame(d) && !d.seasons.length) d.seasons.push({label:'Temporada 1', eps:0, watched:0}); }
  else if(ds.hp){ d.hours = (+d.hours||0) + 1; if(d.status==='quero') d.status='assistindo'; }
  else if(ds.hm){ d.hours = Math.max(0, (+d.hours||0) - 1); }
  else if(t.id === 'addSeason') d.seasons.push({label:'Temporada ' + (d.seasons.length+1), eps:0, watched:0});
  else if(ds.sp){ const s = d.seasons[+ds.sp]; if(!(+s.eps) || s.watched < s.eps) s.watched = (+s.watched||0)+1; if(d.status==='quero') d.status='assistindo'; }
  else if(ds.sm){ const s = d.seasons[+ds.sm]; s.watched = Math.max(0,(+s.watched||0)-1); }
  else if(ds.sall){ const s = d.seasons[+ds.sall]; if(+s.eps) s.watched = +s.eps; }
  else if(ds.srm){ d.seasons.splice(+ds.srm,1); }
  else return;
  const y = $('#sheet').scrollTop; renderSheet(); $('#sheet').scrollTop = y;
});
$('#sheet').addEventListener('change', e => { if(e.target.id === 'eType' && draft){ syncDraft(); if(draft.status === 'platinado' && draft.type !== 'jogo') draft.status = 'concluido'; renderSheet(); } });
$('#imgPick').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if(!f || !draft) return;
  syncDraft();
  try{ draft.poster = await resizeImage(f); renderSheet(); }catch(err){ toast(err.message); }
});
$('#jsonPick').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if(f) importJson(f); });
$('#csvPick').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if(!f) return;
  try{ const rows = parseNetflix(await f.text()); if(!rows.length) throw new Error('Não achei títulos no arquivo'); ui.imp = {stage:'review', rows}; ui.view = 'add'; ui.src = 'netflix'; render(); window.scrollTo(0,0); }
  catch(err){ toast(err.message || 'Arquivo inválido'); }
});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if(ui.view==='ajustes') render(); });
document.addEventListener('keydown', e => { if(e.key !== 'Escape') return; if(draft) closeSheet(); else if(ui.infoId || ui.dice) closeInfo(); });
$('#toast').addEventListener('click', e => { if(e.target.id === 'undoBtn' && undoFn){ const f = undoFn; undoFn = null; $('#toast').classList.remove('show','act'); f(); } });

(async () => {
  try{
    const saved = shape(await IDB.get(IK()));
    if(saved && saved.savedAt >= (db.savedAt||0)) db = saved;
    else if(db.items.length) save();
  }catch(e){}
  if(PM.cur !== 'main' && !db.settings.syncToken){ try{ const m = shape(await IDB.get('db')) || load('main'); SHARED.forEach(k => { if(m.settings[k]) db.settings[k] = m.settings[k]; }); }catch(e){} }
  initDb();
  ui.view = db.items.some(i=>i.status==='assistindo') ? 'assistindo' : 'lista';
  applySkin();
  if(/[?&]u=\d/.test(location.search)) history.replaceState(null, '', location.pathname);
  if(!handleShare() && !handleAct()) render();
  initBack();
  if(db.settings.syncToken) syncNow(false);
  if(Date.now() - (db.settings.lastRefresh||0) > 6*3600e3 && db.items.length) refreshAll(false);
})();
async function forceUpdate(){
  toast('Baixando a versão nova…');
  try{ clearTimeout(saveTimer); saveTimer = null; await writeNow(); }catch(e){}
  try{ const regs = navigator.serviceWorker ? await navigator.serviceWorker.getRegistrations() : []; await Promise.all(regs.map(r => r.unregister())); }catch(e){}
  try{ const ks = await caches.keys(); await Promise.all(ks.filter(k => /^minha-lista-v/.test(k)).map(k => caches.delete(k))); }catch(e){}
  location.replace(location.pathname + '?u=' + Date.now());
}
/* quando um service worker novo assume, recarrega uma vez para usar os arquivos novos */
if('serviceWorker' in navigator){ let reloaded = false; const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if(!had || reloaded || draft) return; reloaded = true; try{ writeNow(); }catch(e){} location.reload(); }); }
function _state(){ return {db, ui, PM, switchProfile, syncNow}; }
if('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
}
