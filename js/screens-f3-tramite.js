/* =========================================================
   P04 · Pantalla de trámite (F3, F4, F7, F8, F9)
   P20 · Histórico de actividades (pestaña del panel derecho)
   ========================================================= */
const PLANTILLA_AVOCO = `<p style="text-align:center"><b>UNIDAD JUDICIAL ESPECIALIZADA DE VIOLENCIA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR</b></p>
<p><b>VISTOS:</b> Avoco conocimiento de la presente causa en mi calidad de Jueza de esta Unidad Judicial, en virtud del sorteo de ley. En lo principal, de conformidad con lo dispuesto en los artículos 558 y 643 del Código Orgánico Integral Penal, y con el fin de precautelar la integridad física, psicológica y sexual de la víctima, se dispone el otorgamiento de las siguientes medidas de protección…</p>
<p>Notifíquese y cúmplase.-</p>`;
const PLANTILLA_CALIF = `<p><b>VISTOS:</b> Agréguese al proceso el escrito de acusación particular presentado. Por reunir los requisitos del artículo 434 del COIP, se califica la acusación particular presentada por la víctima…</p><p>Notifíquese.-</p>`;
const TERMINA_ETAPA = ['AUTO RESOLUTIVO', 'SENTENCIA', 'RESOLUCIÓN'];

route(/^\/causa\/(?<id>\w+)\/tramite$/, ({ id }) => {
  if (!S.t || S.t.causa !== id) resetTramite(id);
  const c = causa(id), t = S.t, u = user();
  onMount(mountSplit);
  return appbar() + `
  <div class="casebar">
    <button class="icon-btn" title="Volver" data-a="go" data-to="/bandeja/en-despacho">${ic('arrow_back', 'mi-18')}</button>
    <span><b>${c.id}</b> (${c.instancia})</span><span>${esc(DATA.unidad.corto)}</span><span>${esc(u.nombre)} · ${esc(u.cargo)}</span>
    <span class="right">${c.ingresado} · ${c.edad}</span></div>
  <div class="split">
    <section class="pane pane-l" id="paneL">
      <div class="tabs">${tab('left', 'act', 'Actividades')}${tab('left', 'vp', 'Vista Previa')}</div>
      <div class="pane-content">${t.left === 'act' ? actividades(c) : vistaPrevia(c)}</div>
    </section>
    <div class="gutter" id="gutter"></div>
    <section class="pane pane-r">
      <div class="tabs">${tab('right', 'dg', 'Datos Generales')}${tab('right', 'suj', 'Sujetos/Partes procesales')}${tab('right', 'hist', 'Histórico')}${tab('right', 'ctrl', 'Control')}</div>
      <div class="pane-content">${t.right === 'dg' ? datosGenerales(c) : t.right === 'suj' ? sujetosPanel() : historico(c, t.right === 'ctrl' ? 'Control' : 'Histórico de actividades')}</div>
    </section>
  </div>`;
});
function tab(side, k, label){ const on = S.t[side] === k; return `<div class="tab ${on ? 'active' : ''}" data-a="tab" data-side="${side}" data-k="${k}" style="font-size:14px">${label}</div>`; }
A.tab = t => { S.t[t.dataset.side] = t.dataset.k; rerender(); };
function mountSplit(){
  const g = $('#gutter'), L = $('#paneL'); if (!g) return;
  if (S.t.splitW) L.style.width = S.t.splitW;
  g.onmousedown = e => { e.preventDefault(); const tot = g.parentElement.getBoundingClientRect();
    const mv = ev => { const p = Math.min(80, Math.max(25, (ev.clientX - tot.left) / tot.width * 100)); L.style.width = p + '%'; S.t.splitW = p + '%'; };
    const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); };
    document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); };
}

/* ---------- Pestaña Actividades ---------- */
function actividades(c){
  const t = S.t;
  return `<div class="act-toolbar">
      <button class="btn btn-text" data-a="guardarAct" ${t.contenido.replace(/<[^>]*>|&nbsp;|\s/g, '') ? '' : 'disabled'} id="btnGuardar">${ic('save')}Guardar</button>
      ${F.sel({ id: 'tipoAct', label: 'Tipo actuación judicial', req: true, value: t.tipoAct, options: DATA.tiposActuacion, w: 260, onchange: 'onTipoAct', cls: 'f11' })}
      ${F.auto({ id: 'actJud', label: 'Actuación judicial', req: true, value: t.act, options: DATA.actuaciones[t.tipoAct] || [], w: 260, onchange: 'onAct', cls: 'f11', ph: t.tipoAct ? 'Escriba para buscar' : 'Seleccione el tipo' })}
    </div>
    <div class="act-checks">
      ${F.chk({ label: 'No aplica medida cautelar', accent: true, checked: t.noAplica, ch: 'tchk', data: { k: 'noAplica' } })}
      ${F.chk({ label: 'Ocultar', accent: true, checked: t.ocultar, ch: 'tchk', data: { k: 'ocultar' } })}
      ${F.chk({ label: 'Calificación', accent: true, checked: t.calificacion, ch: 'tchk', data: { k: 'calificacion' } })}
      ${F.chk({ label: 'Notificar despacho', accent: true, checked: t.notificarDesp, ch: 'tchk', data: { k: 'notificarDesp' } })}
    </div>
    <div class="upload"><label class="btn btn-text" style="height:30px;font-size:12px">${ic('attach_file')}Cargar archivo<input type="file" hidden data-ch="archivo"></label><span id="archivoNom">Ningún archivo seleccionado</span></div>
    <div style="padding:12px 16px">${editor({ id: 'edAct', html: t.contenido, inA: 'edInput', minH: 420 })}</div>`;
}
A.tchk = el => { S.t[el.dataset.k] = el.checked; };
A.archivo = el => { $('#archivoNom').textContent = el.files[0]?.name || 'Ningún archivo seleccionado'; };
A.edInput = el => { S.t.contenido = el.innerHTML; S.t.guardado = false; const b = $('#btnGuardar'); if (b) b.disabled = !el.textContent.trim(); };
A.onTipoAct = v => { S.t.tipoAct = v; S.t.act = ''; rerender(); };
A.onAct = v => {
  const c = causa(S.t.causa);
  if (TERMINA_ETAPA.includes(v) && !isInfraccion(c) && S.sujetos.some(s => !s.datosOk)){ S.t.act = ''; dlgP27(); return; }
  S.t.act = v;
  if (v.startsWith('AVOCO') && !S.t.contenido) S.t.contenido = PLANTILLA_AVOCO;
  if (v.startsWith('CALIFICACIÓN')){ if (!S.t.contenido) S.t.contenido = PLANTILLA_CALIF; rerender(); dlgP24(); return; }
  rerender();
};
A.guardarAct = () => {
  if (!S.t.tipoAct || !S.t.act){ if (!S.t.tipoAct) $('#f-tipoAct').classList.add('error'); if (!S.t.act) $('#f-actJud').classList.add('error'); toast('Advertencia', 'Seleccione el tipo de actuación y la actuación judicial', 'error'); return; }
  S.t.contenido = $('#edAct').innerHTML; S.t.guardado = true;
  toast('Exito', 'La actuación judicial se ha guardado correctamente');
};

/* ---------- Pestaña Vista Previa ---------- */
function vistaPrevia(c){
  const t = S.t, juez = S.role === 'Juez';
  const doc = t.contenido ? t.contenido : `<p style="text-align:center;color:#999;font-family:var(--font)">No existe una actuación guardada para previsualizar.</p>`;
  return `<div class="vp-toolbar">
      ${juez ? `<button class="btn btn-text" data-a="aprobar" ${t.guardado ? '' : 'disabled'}>${ic('check_circle')}Aprobar</button>`
             : `<button class="btn btn-text" data-a="aprobarVP" ${t.guardado ? '' : 'disabled'}>${ic('check_circle')}Aprobar</button>
                <button class="btn btn-text" data-a="enviarJuez" ${t.guardado ? '' : 'disabled'}>${ic('send')}Enviar proceso a juez</button>`}
      <span class="eb-sep"></span>
      ${F.chk({ label: 'Requiere oficio', accent: true, checked: t.reqOficio, ch: 'tchk', data: { k: 'reqOficio' } })}
      ${F.chk({ label: 'Requiere Informe Pericial', accent: true, checked: t.reqPericial, ch: 'reqPericial', disabled: !juez, tip: 'Seleccionar si la providencia requiere Informe Pericial' })}
      ${F.chk({ label: 'Deprecatorio/Comisión', accent: true, checked: t.deprecatorio, ch: 'tchk', data: { k: 'deprecatorio' } })}
    </div>
    <div class="preview-wrap"><div class="page">
      <div style="text-align:center;font-weight:bold;margin-bottom:4px">${esc(DATA.unidad.nombre.toUpperCase())}</div>
      <div style="text-align:center;margin-bottom:18px">No. proceso: ${c.id} · ${esc(t.tipoAct || '—')}: ${esc(t.act || '—')}</div>
      <div style="margin-bottom:12px">Quito, ${today()}, a las 09h30.</div>${doc}
      ${t.guardado ? `<div style="margin-top:48px;text-align:center">________________________________<br>${esc(DATA.usuarios.Juez.nombre)}<br>JUEZ</div>` : ''}
    </div></div>`;
}
A.reqPericial = el => { S.t.reqPericial = el.checked; if (el.checked && S.role === 'Juez') dlgP13(() => { S.t.pericialHecho = true; }); };

/* Ayudante / Secretario: aprueba la vista previa → Registro de medidas (P08) */
A.aprobarVP = () => openMedidas('registro');
A.enviarJuez = () => {
  const c = causa(S.t.causa); c.de = S.role.toUpperCase() + ' - ENVÍO A JUEZ';
  toast('Exito', 'El proceso ha sido enviado al juez correctamente'); Router.go('/bandeja/en-despacho');
};

/* Juez: Aprobar → (P10/P11/P12) → P08 decisión → (P13/P14/P15) → P17 → P16 */
A.aprobar = () => {
  const c = causa(S.t.causa);
  if (S.t.act.startsWith('CALIFICACIÓN')) return dlgP26(() => dlgP17(() => firmaDialog({ onOk: finalizarFirma, onLater: firmarDespues })));
  if (isInfraccion(c)) return dlgP10(() => dlgP11(continuarAprobacion));
  continuarAprobacion();
};
function continuarAprobacion(){
  const pasoPericial = () => (S.t.reqPericial && !S.t.pericialHecho) ? dlgP13(() => { S.t.pericialHecho = true; aprobarFirmar(); }) : aprobarFirmar();
  if (S.t.act.startsWith('AVOCO') || S.medidas.length) openMedidas('juez', pasoPericial); else pasoPericial();
}
function aprobarFirmar(){ dlgP17(() => firmaDialog({ onOk: finalizarFirma, onLater: firmarDespues })); }
function finalizarFirma(){
  const c = causa(S.t.causa);
  const aplicadas = S.medidas.filter(m => m.estado === 'APLICADA');
  const victimas = [...new Set(aplicadas.map(m => m.victima))];
  const auxilio = v => aplicadas.some(m => m.victima === v && m.texto.includes('# 4 COIP'));
  c.docs = ['Acta de sorteo', ...(c.docs.includes('Informe') ? ['Informe'] : []), 'Decreto', ...victimas.map(v => (auxilio(v) ? 'Boleta de Auxilio - ' : 'Medida de Protección - ') + v)];
  c.notificar = true; c.de = 'JUEZ - APROBACIÓN';
  if (S.t.pericialHecho && S.t.reqPericial) S.oficiosPend.push(...DATA.oficiosPend.map(o => ({ ...o, id: o.id + 'n' + Date.now(), proceso: c.id })));
  toast('Exito', 'La actuación judicial ha sido aprobada y firmada electrónicamente');
  if (victimas.length) setTimeout(() => toast('Exito', `Se generaron y firmaron ${victimas.length} boleta(s): una por víctima`), 400);
  else setTimeout(() => toast('Información', 'Sin decisión sobre medidas: no se generaron boletas', 'info'), 400);
  Router.go('/bandeja/en-despacho');
}
function firmarDespues(){ toast('Información', 'La actuación quedó en su bandeja Por Firmar', 'info'); Router.go('/bandeja/en-despacho'); }

/* ---------- Panel derecho · Datos Generales ---------- */
function datosGenerales(c){
  const ch = S.t.tipoCambiado ? 'changed' : '';
  return `<div class="dg-grid">
    ${F.ro('Estado del proceso', 'EN TRÁMITE')}${F.ro('No. ingreso', '1')}
    ${F.ro('Fecha creación', c.ingresado)}${F.ro('No. de proceso', c.id)}
    ${F.ro('Instancia', 'PRIMERA INSTANCIA')}${F.ro('Materia', DATA.materia)}
    ${F.ro('Tipo acción', c.tipoAccion, ch)}${F.ro('Asunto', c.asunto, ch)}
    ${F.ro('Juez ponente', DATA.usuarios.Juez.nombre)}${F.ro('Secretario', DATA.usuarios.Secretario.nombre)}
  </div><div class="sec-head">Datos adicionales</div>
  <div class="dg-grid">${F.ro('Cuantía', '0.00')}${F.ro('No. cuerpos', '1')}${F.ro('No. fojas', '12')}${F.ro('Estado del juicio', 'ACTIVO')}</div>`;
}

/* ---------- Panel derecho · Sujetos/Partes procesales (acordeón) ---------- */
function sujetosPanel(){
  const links = [['playlist_add_check', 'Datos adicionales', 'datosAd'], ['person', 'Representante', 'representante'], ['work', 'Abogados', 'abogados'], ['history', 'Histórico de medidas', 'histMedidas'], ['edit', 'Modificar sujeto procesal', 'modSujeto'], ['place', 'Datos para dirección', 'direccion'], ['contact_phone', 'Datos de contacto', 'contacto']];
  return S.sujetos.map(s => `<div class="acc-item ${S.t.openSuj[s.id] ? 'open' : ''}">
    <div class="acc-head" data-a="accToggle" data-id="${s.id}"><div><div class="tp">${esc(s.tipo)}</div><div class="nm">${esc(s.nombre)}</div>
      ${s.datosOk ? '' : `<div class="al">Se encuentra pendiente completar los datos adicionales de los sujetos procesales</div>`}</div><span class="chev">${ic('expand_more')}</span></div>
    <div class="acc-body">${links.filter(l => l[2] !== 'histMedidas' || s.victima).map(([i, l, a]) => `<a class="acc-link" data-a="${a}" data-id="${s.id}">${ic(i)}${l}</a>`).join('')}</div></div>`).join('');
}
A.accToggle = t => { S.t.openSuj[t.dataset.id] = !S.t.openSuj[t.dataset.id]; t.parentElement.classList.toggle('open'); };
const suj = id => S.sujetos.find(s => s.id === id);
A.modSujeto = t => dlgP05(t.dataset.id);
A.abogados = t => dlgP05(t.dataset.id, 'abog');
A.datosAd = t => dlgP06(t.dataset.id);
A.representante = t => simpleInfo('Representante', `<div style="color:var(--color-text-secondary)">${esc(suj(t.dataset.id).nombre)} no registra representante.</div>`);
A.direccion = t => simpleInfo('Datos para dirección', `<div class="dg-grid" style="padding:0">${F.ro('Provincia', 'PICHINCHA')}${F.ro('Cantón', 'QUITO')}${F.ro('Parroquia', 'IÑAQUITO')}${F.ro('Dirección', 'CALLE EJEMPLO N24-10')}</div>`);
A.contacto = t => { const s = suj(t.dataset.id); simpleInfo('Datos de contacto', `<div class="dg-grid" style="padding:0">${F.ro('Correo electrónico', s.correo || '—')}${F.ro('Teléfono', '09XXXXXXXX')}${F.ro('Casillero electrónico', '—')}${F.ro('Casillero judicial', '—')}</div>`); };
A.histMedidas = t => {
  const s = suj(t.dataset.id), ms = S.medidas.filter(m => m.victima === s.nombre);
  simpleInfo('Histórico de medidas', `<div class="type-caption" style="color:var(--color-text-secondary);margin-bottom:8px">${esc(s.nombre)} · ${esc(s.tipo)}</div>
    ${ms.length ? `<table class="mtab-medidas" style="width:100%;border-collapse:collapse"><thead><tr><th>Medida</th><th>En contra de</th><th>Estado</th></tr></thead><tbody>${ms.map(m => `<tr><td>${esc(m.texto)}</td><td>${esc(m.agresor)}</td><td class="st-${cap(m.estado)}">${m.estado}</td></tr>`).join('')}</tbody></table>` : '<div style="color:var(--color-text-secondary)">No existen medidas registradas para esta víctima.</div>'}`, '720px');
};
const cap = s => s.charAt(0) + s.slice(1).toLowerCase();
function simpleInfo(title, body, w = '520px'){ Modal.open(`<div class="modal-pad modal-body"><h2 class="modal-title">${title}</h2>${body}</div><div class="modal-actions"><button class="btn btn-primary" data-a="mclose">Cerrar</button></div>`, { w }); }

/* ---------- P20 · Histórico de actividades ---------- */
function historicoItems(c){
  const items = [{ t: 'ACTA DE SORTEO', f: c.ingresado, ini: 'SISTEMA', fin: 'SISTEMA', docs: false },
                 { t: 'CARÁTULA', f: c.ingresado, ini: 'SISTEMA', fin: 'SISTEMA', docs: false }];
  if (c.notificar || c.docs.some(d => /Boleta|Medida de/.test(d))) items.unshift({ t: 'AVOCO CONOCIMIENTO Y OTORGAMIENTO DE MEDIDA', f: '27/11/2026 08:12', ini: DATA.usuarios.Ayudante.nombre, fin: DATA.usuarios.Juez.nombre, docs: true, boletas: c.docs.filter(d => /Boleta|Medida de/.test(d)) });
  if (c.informe) items.unshift({ t: 'INFORME MÉDICO DE VIOLENCIA FÍSICA', f: '27/11/2026 07:55', ini: 'DR. RAÚL ESPINOZA LEÓN (EQUIPO TÉCNICO)', fin: '—', docs: true, informe: true });
  return items;
}
function historico(c, title){
  const items = historicoItems(c);
  return `<div class="sec-head">${title}<button class="icon-btn s24 secondary right" title="Refrescar" data-a="refreshHist">${ic('refresh')}</button></div>
  ${items.map((it, i) => `<div class="hist-item">
    <div class="hist-ico"><i class="material-icons" title="Visualizar documento" data-a="verAdjuntos" data-i="${i}">visibility</i><i class="material-icons" title="Documento" data-a="verAdjuntos" data-i="${i}">description</i></div>
    <div style="flex:1;min-width:0"><div class="hist-t">${it.t}</div>
      <div class="hist-m"><b>FECHA INGRESO:</b> ${it.f} (${i === 0 ? 'hace 3 horas' : c.edad})</div>
      <div class="hist-m"><b>USUARIO INICIA:</b> ${esc(it.ini)} · <b>TERMINA:</b> ${esc(it.fin)}</div>
      ${it.docs ? `<span class="chip-docs">Documentos</span>` : ''}</div>
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">${F.chk({ label: 'Visible (S)', checked: true, cls: 's16', data: {} }).replace('<span>', '<span style="font-size:11px">')}
      <button class="icon-btn s24 secondary" data-a="histMenu" data-i="${i}">${ic('more_vert')}</button></div></div>`).join('')}
  <a class="more-link" data-a="verMas">${ic('visibility', 'mi-18')}Ver más…</a>`;
}
A.refreshHist = () => toast('Exito', 'Histórico actualizado');
A.verMas = t => { t.outerHTML = `<div class="more-link" style="color:var(--color-text-secondary)">No existen más registros</div>`; };
A.histMenu = t => openMenu(t, [{ icon: 'folder_open', label: 'Ver/Actualizar documentos', a: 'verAdjuntos', data: { i: t.dataset.i } }, { icon: 'visibility', label: 'Visualizar documento', a: 'verAdjuntos', data: { i: t.dataset.i } }], { width: 220 });

/* ---------- P21 · Adjuntar documentos ---------- */
A.verAdjuntos = t => {
  const c = causa(S.t.causa), it = historicoItems(c)[+t.dataset.i];
  let docs = [[it.t + '.pdf', '84 KB']];
  if (it.boletas) docs = docs.concat(it.boletas.map(b => [b, '112 KB']));
  if (it.informe) docs = [['Informe médico de violencia física.pdf', '1.2 MB'], ['Anexo fotográfico.pdf', '3.4 MB'], ['Certificado médico.pdf', '210 KB']];
  Modal.open(`<div class="modal-pad" style="padding-bottom:8px"><div style="font:400 15px var(--font);margin-bottom:12px">Adjuntar documentos</div>
    <div class="dg-grid" style="padding:0;grid-template-columns:1fr 1fr">${F.ro('Número de proceso', c.id).replace('class="v"', 'class="v" style="font-size:11px"')}${F.ro('Actividad', it.t).replace('class="v"', 'class="v" style="font-size:11px"')}</div>
    <div style="margin-top:12px" id="adjList">${docs.map(([n, s]) => adjRow(n, s)).join('')}</div></div>
    <div class="modal-actions" style="justify-content:space-between"><label class="btn btn-text" style="font-size:12px;text-transform:none">${ic('note_add')}Nuevo<input type="file" hidden data-ch="nuevoAdj"></label><button class="btn btn-text btn-32" style="font-size:12px" data-a="mclose">Cerrar</button></div>`, { w: '560px' });
};
const adjRow = (n, s) => `<div class="doc-row" style="height:32px"><span class="name" style="font:700 11px var(--font)">${esc(n)}</span><span style="font-size:11px;color:var(--color-text-secondary)">${s}</span>
  <button class="icon-btn s24 secondary" title="Editar" data-a="noop">${ic('edit', 'mi-20')}</button><button class="icon-btn s24 secondary" title="Descargar" data-a="descargar" data-doc="${esc(n)}">${ic('file_download', 'mi-20')}</button></div>`;
A.nuevoAdj = el => { const f = el.files[0]; if (f){ $('#adjList').insertAdjacentHTML('beforeend', adjRow(f.name, Math.round(f.size / 1024) + ' KB')); toast('Exito', 'Documento adjuntado correctamente'); } };
