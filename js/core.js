/* =========================================================
   Núcleo del prototipo: estado de UI, enrutador, acciones,
   modales, toasts, menús y campos Material.
   No hay lógica de negocio ni backend: solo navegación.
   ========================================================= */
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = (n, cls = '') => `<i class="material-icons ${cls}">${n}</i>`;

/* ---------- Estado de interfaz (simulado, en memoria) ---------- */
const S = {
  role: 'Ayudante',
  sidebarCollapsed: false,
  jcardCollapsed: false,
  causas: clone(DATA.causas),
  sujetos: clone(DATA.sujetos),
  medidas: [],
  oficiosPend: clone(DATA.oficiosPend),
  oficiosDesp: clone(DATA.oficiosDesp),
  porFirmar: clone(DATA.porFirmar),
  expanded: {},
  search: '',
  t: null // estado de la pantalla de trámite
};
function resetTramite(id){
  S.t = { causa:id, tipoAct:'', act:'', contenido:'', guardado:false, aprobadoVP:false,
    reqOficio:false, reqPericial:false, deprecatorio:false, noAplica:false, ocultar:false, calificacion:false, notificarDesp:false,
    left:'act', right:'dg', openSuj:{}, pericialHecho:false, responsable:null, acusadorOk:false };
}
const user = () => DATA.usuarios[S.role];
const causa = id => S.causas.find(c => c.id === id) || S.causas[0];
const isInfraccion = c => c.tipoAccion === 'INFRACCIÓN DE VIOLENCIA';

/* ---------- Enrutador por hash ---------- */
const Routes = [];
function route(pattern, render){ Routes.push({ pattern, render }); }
const Router = {
  params: {}, query: {},
  go(path){ if (location.hash === '#' + path) this.render(); else location.hash = '#' + path; },
  start(){ window.addEventListener('hashchange', () => this.render()); this.render(); },
  render(){
    const raw = location.hash.slice(1) || '/login';
    const [path, qs] = raw.split('?');
    this.query = Object.fromEntries(new URLSearchParams(qs || ''));
    closePopover(); Modal.closeAll();
    for (const r of Routes){
      const m = path.match(r.pattern);
      if (m){ this.params = m.groups || {}; const html = r.render(this.params, this.query); $('#app').innerHTML = html; runMount(); ProtoNav.refresh(); return; }
    }
    this.go('/login');
  }
};
let mountQueue = [];
const onMount = fn => mountQueue.push(fn);
function runMount(){ const q = mountQueue; mountQueue = []; q.forEach(f => f()); }
function rerender(){ const st = $('.pane-content') ? $$('.pane-content').map(e => e.scrollTop) : []; const m = $('.main')?.scrollTop; const html = currentRoute(); $('#app').innerHTML = html; runMount(); $$('.pane-content').forEach((e,i)=> e.scrollTop = st[i]||0); if ($('.main') && m) $('.main').scrollTop = m; }
function currentRoute(){
  const [path] = (location.hash.slice(1) || '/login').split('?');
  for (const r of Routes){ const m = path.match(r.pattern); if (m) return r.render(m.groups || {}, Router.query); }
  return '';
}

/* ---------- Acciones (delegación de eventos) ---------- */
const A = {};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]');
  if (!t || t.disabled || t.classList.contains('disabled')) return;
  const fn = A[t.dataset.a];
  if (fn){ e.preventDefault(); e.stopPropagation(); fn(t, e); }
});
document.addEventListener('input', e => { const t = e.target.closest('[data-in]'); if (t && A[t.dataset.in]) A[t.dataset.in](t, e); });
document.addEventListener('change', e => { const t = e.target.closest('[data-ch]'); if (t && A[t.dataset.ch]) A[t.dataset.ch](t, e); });
A.go = t => Router.go(t.dataset.to);
A.mclose = () => Modal.close();
A.noop = () => {};

/* ---------- Modales ---------- */
const Modal = {
  stack: [],
  open(html, o = {}){
    const ov = document.createElement('div');
    ov.className = 'overlay' + (o.scrim === false ? ' no-scrim' : '');
    ov.style.zIndex = 1000 + this.stack.length * 10;
    ov.innerHTML = o.raw ? html : `<div class="modal ${o.cls || ''}" style="${o.w ? 'width:' + o.w + ';' : ''}${o.h ? 'height:' + o.h + ';' : ''}${o.style || ''}">${html}</div>`;
    if (o.closeOnScrim) ov.addEventListener('mousedown', e => { if (e.target === ov) this.close(); });
    $('#modals').appendChild(ov);
    this.stack.push({ el: ov, o });
    if (o.mount) o.mount(ov);
    const f = ov.querySelector('[autofocus]'); if (f) f.focus();
    return ov;
  },
  replace(html, o = {}){ const top = this.stack[this.stack.length - 1]; if (!top) return this.open(html, o); top.el.innerHTML = o.raw ? html : `<div class="modal ${o.cls || ''}" style="${o.w ? 'width:' + o.w + ';' : ''}${o.h ? 'height:' + o.h + ';' : ''}${o.style || ''}">${html}</div>`; top.o = o; if (o.mount) o.mount(top.el); return top.el; },
  close(){ closePopover(); const top = this.stack.pop(); if (top){ top.el.remove(); if (top.o.onClose) top.o.onClose(); } },
  closeAll(){ while (this.stack.length) { const t = this.stack.pop(); t.el.remove(); } },
  top(){ return this.stack[this.stack.length - 1]?.el; }
};
document.addEventListener('keydown', e => { if (e.key === 'Escape'){ if (popEl) closePopover(); } });

/* ---------- Toast (esquina superior derecha) ---------- */
function toast(title, msg, type = ''){
  const d = document.createElement('div');
  d.className = 'toast ' + type;
  d.innerHTML = `${ic(type === 'info' ? 'info' : type === 'error' ? 'error' : 'check')}<div class="tt">${esc(title)}</div><div class="tm">${esc(msg)}</div>`;
  d.onclick = () => d.remove();
  $('#toasts').appendChild(d);
  setTimeout(() => d.remove(), 4500);
}

/* ---------- Popover (select, autocompletar, menú kebab) ---------- */
let popEl = null, popAnchor = null;
function openPopover(anchor, html, o = {}){
  closePopover();
  const r = anchor.getBoundingClientRect();
  const p = document.createElement('div');
  p.className = 'popover ' + (o.cls || '');
  p.innerHTML = html;
  document.body.appendChild(p);
  const w = o.width || Math.max(r.width, 112);
  p.style.minWidth = w + 'px';
  if (o.maxWidth) p.style.maxWidth = o.maxWidth + 'px';
  let left = o.alignRight ? r.right - p.offsetWidth : r.left;
  left = Math.max(8, Math.min(left, innerWidth - p.offsetWidth - 8));
  let top = r.bottom + 2;
  if (top + p.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - p.offsetHeight - 2);
  p.style.left = left + 'px'; p.style.top = top + 'px';
  popEl = p; popAnchor = anchor;
  anchor.closest('.mfield')?.classList.add('open');
  return p;
}
function closePopover(){ if (popEl){ popEl.remove(); popAnchor?.closest('.mfield')?.classList.remove('open'); popEl = null; popAnchor = null; } }
document.addEventListener('mousedown', e => { if (popEl && !popEl.contains(e.target) && !(popAnchor && popAnchor.contains(e.target))) closePopover(); }, true);

/* Menú kebab: items = [{icon,label,a,data:{}}] */
function openMenu(anchor, items, o = {}){
  const html = items.map(it => `<div class="opt ${it.disabled ? 'disabled' : ''}" data-a="${it.disabled ? 'noop' : it.a}" ${Object.entries(it.data || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${it.icon ? ic(it.icon) : ''}${esc(it.label)}</div>`).join('');
  const p = openPopover(anchor, html, { cls: 'menu', alignRight: true, width: o.width || 160 });
  p.addEventListener('click', () => setTimeout(closePopover, 0));
}

/* ---------- Campos Material ---------- */
const SEL = {};
const F = {
  /* select subrayado con flecha ▾ y lista desplegable con sombra */
  sel({ id, label, value = '', options = [], w = 260, req, onchange, disabled, err, ph = '', cls = '', upper = true }){
    SEL[id] = { options, onchange, value };
    const txt = value ? esc(value) : `<span class="ph">${esc(ph)}</span>`;
    return `<div class="mfield ${cls} ${disabled ? 'disabled' : ''} ${err ? 'error' : ''}" style="width:${typeof w === 'number' ? w + 'px' : w}" id="f-${id}">
      <label>${esc(label)}${req ? '<span class="req"> *</span>' : ''}</label>
      <div class="mselect-val" ${disabled ? '' : `data-a="selOpen" data-id="${id}"`} style="${upper ? '' : 'text-transform:none'}">${txt}</div>
      ${err ? `<div class="err-msg">${esc(err === true ? 'Campo obligatorio' : err)}</div>` : ''}</div>`;
  },
  /* autocompletar */
  auto({ id, label, value = '', options = [], w = 260, req, onchange, err, ph = '', cls = '' }){
    SEL[id] = { options, onchange, value, auto: true };
    return `<div class="mfield ${cls} ${err ? 'error' : ''}" style="width:${typeof w === 'number' ? w + 'px' : w}" id="f-${id}">
      <label>${esc(label)}${req ? '<span class="req"> *</span>' : ''}</label>
      <input value="${esc(value)}" placeholder="${esc(ph)}" data-in="autoFilter" data-a="autoOpen" data-id="${id}" autocomplete="off" style="text-transform:uppercase">
      ${err ? `<div class="err-msg">${esc(err === true ? 'Campo obligatorio' : err)}</div>` : ''}</div>`;
  },
  input({ id, label, value = '', w = 280, req, type = 'text', ph = '', readonly, disabled, hint, max, err, cls = '', inA = '', suffix = '' }){
    return `<div class="mfield ${cls} ${readonly ? 'readonly' : ''} ${disabled ? 'disabled' : ''} ${err ? 'error' : ''}" style="width:${typeof w === 'number' ? w + 'px' : w}" id="f-${id}">
      <label>${esc(label)}${req ? '<span class="req"> *</span>' : ''}</label>
      <input id="${id}" type="${type}" value="${esc(value)}" placeholder="${esc(ph)}" ${readonly ? 'readonly' : ''} ${disabled ? 'disabled' : ''} ${max ? `maxlength="${max}"` : ''} ${inA ? `data-in="${inA}"` : ''} autocomplete="off">
      ${suffix}
      ${hint || max ? `<div class="hint"><span>${esc(hint || '')}</span>${max ? `<span class="cnt">${String(value).length}/${max}</span>` : ''}</div>` : ''}
      ${err ? `<div class="err-msg">${esc(err === true ? 'Campo obligatorio' : err)}</div>` : ''}</div>`;
  },
  chk({ id = '', label = '', checked, accent, cls = '', a = '', ch = '', disabled, data = {}, tip = '' }){
    const d = Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ');
    return `<label class="mchk ${accent ? 'accent' : ''} ${cls}" ${tip ? `data-tip="${esc(tip)}"` : ''}><input type="checkbox" ${id ? `id="${id}"` : ''} ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} ${ch ? `data-ch="${ch}"` : ''} ${d}>${label ? `<span>${label}</span>` : ''}</label>`;
  },
  ro(label, value, cls = ''){ return `<div class="ro-field ${cls}"><div class="l">${esc(label)}</div><div class="v">${esc(value)}</div></div>`; }
};
A.selOpen = t => {
  const id = t.dataset.id, s = SEL[id];
  if (popAnchor === t){ closePopover(); return; }
  const html = s.options.map((o, i) => `<div class="opt ${o === s.value ? 'sel' : ''}" data-a="selPick" data-id="${id}" data-i="${i}">${esc(o)}</div>`).join('') || '<div class="opt disabled">Sin opciones</div>';
  openPopover(t, html, { maxWidth: 640 });
};
A.selPick = t => {
  const id = t.dataset.id, s = SEL[id], v = s.options[+t.dataset.i];
  s.value = v; closePopover();
  const f = $('#f-' + id);
  if (f){ f.classList.remove('error'); f.querySelector('.err-msg')?.remove(); const vEl = f.querySelector('.mselect-val'); if (vEl) vEl.textContent = v; const inp = f.querySelector('input'); if (inp) inp.value = v; }
  if (s.onchange && A[s.onchange]) A[s.onchange](v, id);
};
A.autoOpen = t => { if (popAnchor !== t) showAuto(t); };
A.autoFilter = t => showAuto(t);
function showAuto(inp){
  const id = inp.dataset.id, s = SEL[id], q = inp.value.trim().toUpperCase();
  const list = s.options.map((o, i) => [o, i]).filter(([o]) => !q || o.toUpperCase().includes(q));
  const html = list.map(([o, i]) => `<div class="opt" data-a="selPick" data-id="${id}" data-i="${i}">${esc(o)}</div>`).join('') || '<div class="opt disabled">Sin coincidencias</div>';
  openPopover(inp, html, { maxWidth: 640 });
  inp.focus();
}
const selVal = id => SEL[id]?.value || '';

/* ---------- Shell: App bar + panel lateral de judicaturas ---------- */
function appbar(){
  const u = user();
  return `<header class="appbar">
    <button class="icon-btn" data-a="toggleSidebar" title="Menú">${ic('menu')}</button>
    <div class="appbar-user">${esc(u.nombre)}<small>${esc(u.cargo)}</small></div>
    <div class="right flex">
      <button class="icon-btn" title="Notificaciones" data-a="bell" style="position:relative">${ic('notifications')}<span class="badge">3</span></button>
      <button class="icon-btn" title="Información" data-a="info">${ic('info_outline')}</button>
      <button class="icon-btn" title="Pantalla completa" data-a="fullscreen">${ic('fullscreen')}</button>
      <button class="icon-btn" title="Salir" data-a="logout">${ic('exit_to_app')}</button>
    </div></header>`;
}
function sidebar(active){
  const items = [
    ['en-despacho', 'En Despacho', 'inbox', S.causas.length],
    ['por-firmar', 'Por Firmar', 'edit', S.porFirmar.length],
    ['control', 'Control', 'playlist_add_check', 0],
    ['pendientes-oficio', 'Pendientes de Oficio', 'assignment_late', S.oficiosPend.length],
    ['oficios', 'Oficios', 'description', S.oficiosDesp.length]
  ];
  return `<aside class="sidebar">
    <div class="jcard ${S.jcardCollapsed ? 'collapsed' : ''}">
      <div class="jcard-head" data-a="toggleJcard">
        <div class="jcard-ico">${ic('account_balance')}<span class="num">${DATA.unidad.codigo}</span></div>
        <div><div class="jcard-name">${esc(DATA.unidad.corto)}</div>
          <div class="jcard-cargo">${esc(user().cargo)}</div>
          ${S.role === 'Ayudante' ? `<div class="jcard-reempl">Usted está reemplazando a: MIGUEL ÁNGEL TORRES ARIAS</div>` : ''}</div>
      </div>
      <nav class="jcard-menu">${items.map(([k, l, i, n]) => `<a class="jmenu-item ${active === k ? 'active' : ''}" data-a="go" data-to="/bandeja/${k}">${ic(i)}${l}<span class="count">${n || ''}</span></a>`).join('')}</nav>
    </div></aside>`;
}
function shell(content, active){
  return appbar() + `<div class="layout ${S.sidebarCollapsed ? 'collapsed' : ''}">${sidebar(active)}<main class="main">${content}</main></div>`;
}
A.toggleSidebar = () => { S.sidebarCollapsed = !S.sidebarCollapsed; $('.layout')?.classList.toggle('collapsed', S.sidebarCollapsed); };
A.toggleJcard = () => { S.jcardCollapsed = !S.jcardCollapsed; $('.jcard')?.classList.toggle('collapsed', S.jcardCollapsed); };
A.fullscreen = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); };
A.logout = () => Router.go('/login');
A.bell = t => openMenu(t, [
  { icon: 'gavel', label: 'Nueva causa sorteada 17232202600145', a: 'go', data: { to: '/bandeja/en-despacho' } },
  { icon: 'assignment', label: 'Oficios pendientes de elaborar', a: 'go', data: { to: '/bandeja/pendientes-oficio' } },
  { icon: 'description', label: 'Informe pericial recibido 17232202600118', a: 'go', data: { to: '/bandeja/en-despacho' } }
], { width: 320 });
A.info = () => Modal.open(`<div class="modal-pad"><h2 class="modal-title">e-SATJE · Trámite Web</h2><p style="margin:0;color:var(--color-text-secondary)">Módulo de trámite de causas de violencia contra la mujer o miembros del núcleo familiar.<br>Prototipo de interfaz y navegación (sin lógica de negocio).</p></div><div class="modal-actions"><button class="btn btn-primary" data-a="mclose">Cerrar</button></div>`, { w: '420px' });

/* paginador Material */
function paginator(total, per = 10, label = 'Items per page:'){
  const to = Math.min(total, per);
  return `<div class="paginator"><div class="pg-size">${label} <span class="sel">${per}</span></div>
    <span>${total ? 1 : 0} – ${to} of ${total}</span>
    <button class="icon-btn" disabled>${ic('first_page')}</button><button class="icon-btn" disabled>${ic('chevron_left')}</button>
    <button class="icon-btn" ${total > per ? '' : 'disabled'}>${ic('chevron_right')}</button><button class="icon-btn" ${total > per ? '' : 'disabled'}>${ic('last_page')}</button></div>`;
}

/* Editor enriquecido tipo CKEditor */
function editor({ id = 'editor', html = '', readonly = false, minH = 320, inA = '' }){
  const b = (i, t) => `<button class="eb-btn" title="${t}" data-a="noop">${ic(i)}</button>`;
  return `<div class="editor ${readonly ? 'readonly' : ''}" style="min-height:${minH}px">
    <div class="editor-bar">
      <button class="eb-btn" title="Fuente HTML" data-a="noop" style="font-size:11px">${ic('code')}&nbsp;Fuente HTML</button><span class="eb-sep"></span>
      <span class="eb-sel" style="width:80px">Formato</span><span class="eb-sel" style="width:110px">Fuente</span><span class="eb-sel" style="width:60px">Tamaño</span><span class="eb-sep"></span>
      <button class="eb-btn" data-a="exec" data-cmd="bold"><b>B</b></button><button class="eb-btn" data-a="exec" data-cmd="italic"><i>I</i></button><button class="eb-btn" data-a="exec" data-cmd="underline"><u>U</u></button>
      ${b('format_color_text', 'Color de texto')}<span class="eb-sep"></span>
      ${b('format_align_left', 'Izquierda')}${b('format_align_center', 'Centrar')}${b('format_align_right', 'Derecha')}${b('format_align_justify', 'Justificar')}<span class="eb-sep"></span>
      ${b('format_list_numbered', 'Lista numerada')}${b('format_list_bulleted', 'Viñetas')}<span class="eb-sep"></span>
      ${b('image', 'Imagen')}${b('table_chart', 'Tabla')}${b('fullscreen', 'Pantalla completa')}
    </div>
    <div class="editor-canvas" id="${id}" ${readonly ? '' : 'contenteditable="true"'} ${inA ? `data-in="${inA}"` : ''}>${html}</div></div>`;
}
A.exec = t => document.execCommand(t.dataset.cmd);

const today = () => '27/11/2026';
