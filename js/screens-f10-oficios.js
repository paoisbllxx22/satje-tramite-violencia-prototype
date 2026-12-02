/* =========================================================
   F10 · P28 Pendientes de Oficio · P29 Redacción de Oficios
   P30 Despachar oficio con Actuación Judicial · P31 Advertencia de enlace
   P35 Por firmar – Oficios
   ========================================================= */
let P28tab = 'pend', P28q = '';
route(/^\/bandeja\/(?<k>pendientes-oficio|oficios)$/, ({ k }) => {
  P28tab = k === 'oficios' ? 'desp' : 'pend';
  const sec = S.role === 'Secretario';
  const pend = S.oficiosPend.filter(o => !P28q || o.proceso.includes(P28q));
  const desp = S.oficiosDesp.filter(o => !P28q || o.proceso.includes(P28q));
  const rows = P28tab === 'pend' ? pend : desp;
  return shell(`<div class="card">
    <div class="list-toolbar"><span class="ico">${ic('account_balance')}</span><div><div class="t1">${P28tab === 'pend' ? 'PENDIENTES DE OFICIO' : 'OFICIOS'}</div><div class="t2">${DATA.unidad.codigo} · ${esc(user().cargo)}</div></div></div>
    <div class="tabs" style="padding:0 16px"><div class="tab ${P28tab === 'pend' ? 'active' : ''}" style="font-size:13px" data-a="p28Tab" data-k="pend">Oficios Pendientes</div><div class="tab ${P28tab === 'desp' ? 'active' : ''}" style="font-size:13px" data-a="p28Tab" data-k="desp">Oficios despachados</div></div>
    <div class="flex" style="padding:8px 16px;gap:16px;flex-wrap:wrap;align-items:flex-end">
      ${F.input({ id: 'p28q', label: '', ph: 'Ingrese el número de juicio', w: 560, value: P28q })}
      <button class="btn btn-primary" data-a="p28Buscar">${ic('search')}Buscar</button>
      <button class="btn btn-text" style="font-size:13px;text-transform:none" data-a="p28Todos">${ic('visibility')}Listar todos</button>
      <button class="btn btn-text" style="font-size:13px;text-transform:none" data-a="p30Open">${ic('settings')}Vincular Oficio</button>
    </div>
    <table class="mtable"><thead><tr><th style="width:44px"></th><th>Número de proceso</th><th>Actuación</th><th>Fecha</th><th style="width:60px">Doc.</th><th style="width:50px"></th></tr></thead>
    <tbody>${rows.length ? rows.map(o => `<tr class="clickable"><td style="height:32px">${F.chk({ accent: true })}</td><td style="font-size:13px">${o.proceso}</td>
      <td style="font-size:13px;text-transform:uppercase">${esc(o.actuacion)} <b style="font:700 11px var(--font)">(${esc(o.sujeto)})</b></td><td style="font-size:13px">${o.fecha}</td>
      <td><button class="icon-btn s24" title="Documento" data-a="descargar" data-doc="Providencia ${o.proceso}">${ic('description')}</button></td>
      <td>${P28tab === 'pend' ? `<button class="icon-btn s24" data-a="p28Menu" data-id="${o.id}">${ic('more_vert')}</button>` : ''}</td></tr>`).join('')
      : `<tr><td colspan="6" style="text-align:center;color:var(--color-text-secondary);height:64px">${P28tab === 'pend' ? 'No existen oficios pendientes' : 'No existen oficios despachados'}</td></tr>`}</tbody></table>
    ${paginator(rows.length, 10, 'Registros por página:')}
  </div>`, k);
});
A.p28Tab = t => Router.go(t.dataset.k === 'pend' ? '/bandeja/pendientes-oficio' : '/bandeja/oficios');
A.p28Buscar = () => { P28q = $('#p28q').value.trim(); rerender(); };
A.p28Todos = () => { P28q = ''; rerender(); };
A.p28Menu = t => openMenu(t, [
  { icon: 'note_add', label: 'Crear Oficio', a: 'p29Open', data: { id: t.dataset.id } },
  ...(S.role === 'Secretario' ? [{ icon: 'person_add', label: 'Asignar oficio al ayudante', a: 'p28Asignar', data: { id: t.dataset.id } }] : []),
  { icon: 'restore', label: 'Recuperar proceso', a: 'p28Recuperar', data: { id: t.dataset.id } },
  { icon: 'delete', label: 'Eliminar', a: 'p28Eliminar', data: { id: t.dataset.id } }
], { width: 230 });
A.p28Asignar = t => {
  const id = t.dataset.id;
  dlgP15(f => { S.oficiosPend = S.oficiosPend.filter(o => o.id !== id); toast('Exito', 'Oficio asignado a ' + f); rerender(); });
};
A.p28Recuperar = () => toast('Exito', 'El proceso ha sido recuperado a su bandeja En Despacho');
A.p28Eliminar = t => { S.oficiosPend = S.oficiosPend.filter(o => o.id !== t.dataset.id); rerender(); toast('Exito', 'El pendiente de oficio ha sido eliminado'); };

/* ---------- P29 · Redacción de Oficios ---------- */
A.p29Open = t => {
  const o = S.oficiosPend.find(x => x.id === t.dataset.id) || { proceso: '17232202600131', actuacion: 'INFORME SOCIAL', sujeto: 'MARÍA FERNANDA LÓPEZ CEVALLOS', perito: 'LCDA. SOFÍA ANDRADE PAZ', id: 'nuevo' };
  const cuerpo = `<p>Señor/a<br><b>${esc(o.perito)}</b><br>PERITO DEL EQUIPO TÉCNICO<br>Presente.-</p>
    <p>Se comunica que, mediante sorteo automático efectuado con fecha 27 de noviembre de 2026 a las 09h41, usted ha sido designado/a para elaborar el <b>${esc(o.actuacion)}</b> de <b>${esc(o.sujeto)}</b>, dentro del proceso N° <b>${o.proceso}</b> que se tramita en esta Unidad Judicial.</p>
    <p>Particular que comunico para los fines de ley.</p><p>Atentamente,</p>`;
  Modal.open(`<div style="display:flex;align-items:center;padding:12px 16px 12px 24px;border-bottom:1px solid var(--color-divider)">
      <span style="font:500 15px var(--font)">Redacción de Oficios</span>
      <button class="btn btn-text right" style="text-transform:none" data-a="p29Terminar" data-id="${o.id}" id="p29T" disabled>${ic('save')}Terminar oficio</button>
      <button class="btn btn-text" style="text-transform:none" data-a="mclose">${ic('cancel')}Cancelar</button></div>
    <div class="modal-body">
      <div style="padding:12px 24px;font:400 12px/18px var(--font);text-transform:uppercase"><b>Proceso:</b> ${o.proceso} · <b>Unidad:</b> ${esc(DATA.unidad.corto)} · <b>Sujeto:</b> ${esc(o.sujeto)}</div>
      <div style="background:var(--color-surface-muted);padding:12px 24px;display:flex;gap:32px;flex-wrap:wrap;align-items:flex-end">
        ${F.sel({ id: 'p29tipo', label: 'Tipo actuación judicial', req: true, value: '', options: ['OFICIO'], w: 320, onchange: 'p29Chk', cls: 'f11' })}
        ${F.sel({ id: 'p29act', label: 'Actuación judicial', req: true, value: '', options: DATA.actuaciones.OFICIO, w: 320, onchange: 'p29Chk', cls: 'f11' })}
        ${F.chk({ label: 'Marque si desea generar múltiples oficios con la providencia', cls: 'warn-text' })}
      </div>
      <div style="padding:16px 24px">${editor({ id: 'p29ed', html: cuerpo, minH: 320 })}</div>
    </div>`, { w: '96vw', h: '94vh' });
};
A.p29Chk = () => { $('#p29T').disabled = !(selVal('p29tipo') && selVal('p29act')); };
A.p29Terminar = t => {
  const o = S.oficiosPend.find(x => x.id === t.dataset.id);
  if (o){ S.oficiosPend = S.oficiosPend.filter(x => x !== o); S.porFirmar.push({ id: 'f' + Date.now(), proceso: o.proceso, providencia: 'OFICIO - ' + o.actuacion, fecha: today() }); }
  Modal.close(); toast('Exito', 'El oficio ha sido terminado. Verifique la bandeja Por Firmar.'); rerender();
};

/* ---------- P30 · Despachar oficio con Actuación Judicial ---------- */
let P30res = null;
A.p30Open = () => { P30res = null; Modal.open(p30Html(), { w: '1180px' }); };
function p30Html(){
  return `<div class="modal-pad" style="padding-bottom:8px"><h2 style="font:400 24px var(--font);margin:0 0 16px">Despachar oficio con Actuación Judicial</h2>
    <div class="flex" style="gap:24px;align-items:flex-end">
      ${F.input({ id: 'p30j', label: 'Juicio', w: 240, value: '17232202600131' }).replace('<input', '<input style="font-size:16px"')}
      ${F.input({ id: 'p30n', label: 'Nombre de Actuación Judicial', w: 240 }).replace('<input', '<input style="font-size:16px"')}
      <button class="icon-btn primary" style="width:36px;height:36px" data-a="p30Buscar" title="Buscar">${ic('search', 'mi-28')}</button></div></div>
  <div class="modal-body" style="padding:0 24px">${P30res === null ? `<div style="padding:32px;text-align:center;color:var(--color-text-secondary)">Ingrese el número de juicio o el nombre de la actuación y presione buscar.</div>` :
    P30res.length ? `<table class="mtable"><thead><tr>${['No. proceso', 'Tipo actuación', 'Actuación judicial', 'Fecha', 'Enlazar actuación judicial'].map(h => `<th style="font-size:15px">${h}</th>`).join('')}</tr></thead>
    <tbody>${P30res.map((r, i) => `<tr><td style="font-size:17px;height:64px">${r[0]}</td><td style="font-size:17px">${r[1]}</td><td style="font-size:17px">${r[2]}</td><td style="font-size:17px">${r[3]}</td>
      <td style="text-align:center"><button class="icon-btn" title="Enlazar" data-a="p31Open" data-i="${i}" style="color:#000">${ic('pan_tool')}</button></td></tr>`).join('')}</tbody></table>`
    : `<div style="padding:32px;text-align:center;color:var(--color-text-secondary)">Sin resultados</div>`}</div>
  <div class="modal-actions"><button class="btn btn-text" data-a="mclose">Cerrar</button></div>`;
}
A.p30Buscar = () => {
  const j = $('#p30j').value.trim(), n = $('#p30n').value.trim().toUpperCase();
  const all = [[j || '17232202600131', 'AUTO', 'AVOCO CONOCIMIENTO Y OTORGAMIENTO DE MEDIDA', '27/11/2026'], [j || '17232202600131', 'PROVIDENCIA', 'CONVOCATORIA A AUDIENCIA', '26/11/2026']];
  P30res = (j || n) ? all.filter(r => !n || r[2].includes(n)) : [];
  Modal.top().querySelector('.modal').innerHTML = p30Html();
  $('#p30j').value = j; $('#p30n').value = n;
};
/* ---------- P31 · Advertencia de enlace ---------- */
A.p31Open = t => {
  const r = P30res[+t.dataset.i];
  Modal.open(`<div style="padding:16px 16px 8px;font:700 11px var(--font);text-transform:uppercase">Advertencia</div>
    <div style="padding:4px 16px 16px;font-size:12px">¿Desea usted enlazar la providencia al oficio?</div>
    <div class="modal-actions"><button class="btn btn-text btn-warn-text btn-xs" style="font-size:11px" data-a="mclose">No</button><button class="btn btn-primary btn-xs" style="font-size:11px" data-a="p31Si">Sí</button></div>`, { w: '260px' });
  A.p31Si = () => {
    Modal.closeAll();
    S.oficiosPend.push({ id: 'v' + Date.now(), proceso: r[0], actuacion: 'INFORME PSICOLÓGICO', sujeto: 'CARLOS ANDRÉS MORA VERA', fecha: today(), perito: 'PSC. ANDRÉS VILLACÍS ROJAS' });
    toast('Exito', 'Se ha enlazado correctamente la providencia al oficio. Por favor, verifique bandeja pendiente de oficio.');
    P28tab = 'pend'; Router.go('/bandeja/pendientes-oficio'); rerender();
  };
};

/* ---------- P35 · Por firmar – Oficios ---------- */
let P35tab = 'ofi', P35sel = new Set();
route(/^\/bandeja\/por-firmar$/, () => {
  const rows = P35tab === 'ofi' ? S.porFirmar : [];
  const all = rows.length && rows.every(r => P35sel.has(r.id)), some = rows.some(r => P35sel.has(r.id));
  onMount(() => { const t = $('#p35all'); if (t) t.indeterminate = some && !all; });
  return shell(`<div class="card">
    <div class="list-toolbar"><span class="ico">${ic('account_balance')}</span><div><div class="t1">PROVIDENCIAS/ACTUACIONES</div><div class="t2">${DATA.unidad.codigo} · ${esc(DATA.unidad.corto)} · ${esc(user().cargo)}</div></div></div>
    <div class="tabs" style="padding:0 16px">${[['raz', 'Razones de notificación'], ['actas', 'Actas/Razones'], ['ofi', 'Oficios']].map(([k, l]) => `<div class="tab ${P35tab === k ? 'active' : ''}" style="font-size:13px" data-a="p35Tab" data-k="${k}">${l}</div>`).join('')}</div>
    <div style="padding:12px 16px"><button class="btn btn-primary btn-32" style="width:72px;font-size:12px" data-a="p35Firmar" ${some ? '' : 'disabled'}>Firmar</button></div>
    <table class="mtable"><thead><tr><th style="width:80px">${F.chk({ id: 'p35all', accent: true, checked: all, ch: 'p35All' })} <span style="font-size:11px">Todos</span></th><th style="font-size:11px">Número proceso</th><th style="font-size:11px">Providencia</th><th style="font-size:11px">Fecha</th><th style="font-size:11px">Documento</th><th style="font-size:11px">Acciones</th></tr></thead>
    <tbody>${rows.length ? rows.map(r => `<tr><td>${F.chk({ accent: true, checked: P35sel.has(r.id), ch: 'p35Sel', data: { id: r.id } })}</td><td style="font-size:12px">${r.proceso}</td><td style="font-size:12px;text-transform:uppercase">${esc(r.providencia)}</td><td style="font-size:12px">${r.fecha}</td>
      <td><button class="icon-btn s24" style="color:#000" title="Ver PDF" data-a="descargar" data-doc="${esc(r.providencia)}">${ic('picture_as_pdf', 'mi-20')}</button></td>
      <td><button class="icon-btn s24" data-a="p35Menu" data-id="${r.id}">${ic('more_vert')}</button></td></tr>`).join('')
      : `<tr><td colspan="6" style="text-align:center;color:var(--color-text-secondary);height:64px">No existen documentos pendientes de firma</td></tr>`}</tbody></table>
    ${paginator(rows.length, 50, 'Registros por página:')}</div>`, 'por-firmar');
});
A.p35Tab = t => { P35tab = t.dataset.k; P35sel.clear(); rerender(); };
A.p35All = el => { S.porFirmar.forEach(r => el.checked ? P35sel.add(r.id) : P35sel.delete(r.id)); rerender(); };
A.p35Sel = el => { el.checked ? P35sel.add(el.dataset.id) : P35sel.delete(el.dataset.id); rerender(); };
A.p35Menu = t => openMenu(t, [{ icon: 'delete', label: 'Eliminar', a: 'p35Del', data: { id: t.dataset.id } }], { width: 140 });
A.p35Del = t => { S.porFirmar = S.porFirmar.filter(r => r.id !== t.dataset.id); P35sel.delete(t.dataset.id); rerender(); toast('Exito', 'El oficio ha sido eliminado de la lista Por firmar'); emptyCheck(); };
A.p35Firmar = () => firmaDialog({ titulo: P35sel.size + ' oficio(s)', onOk: () => {
  const n = P35sel.size;
  S.porFirmar.filter(r => P35sel.has(r.id)).forEach(r => S.oficiosDesp.push({ proceso: r.proceso, actuacion: r.providencia.replace('OFICIO - ', ''), sujeto: '—', fecha: today() }));
  S.porFirmar = S.porFirmar.filter(r => !P35sel.has(r.id)); P35sel.clear(); rerender();
  toast('Exito', n + ' oficio(s) firmado(s) y enviado(s) a la bandeja del perito'); emptyCheck();
} });
function emptyCheck(){ if (!S.porFirmar.length) setTimeout(() => toast('Información', 'No existen documentos pendientes de firma', 'info'), 300); }
