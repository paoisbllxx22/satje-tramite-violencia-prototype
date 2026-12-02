/* =========================================================
   Modales y diálogos: P05 P06 P07 P08 P09 P10 P11 P12 P13 P14
   P15 P16 P17 P24 P25 P26 P27
   ========================================================= */

/* ---------- Patrones reutilizables ---------- */
/* Diálogo de confirmación «Trámite» (P14, P17): título Roboto 22, divisores, mensaje serif 16/700 */
function confirmTramite(msg, onOk, title = 'Trámite'){
  Modal.open(`<div class="cd-title">${title}</div><hr class="divider"><div class="cd-msg">${msg}</div><hr class="divider">
    <div class="cd-actions"><button class="btn btn-44 btn-cancel-surface" data-a="mclose">${ic('close')}Cancelar</button><button class="btn btn-44 btn-primary" data-a="cdOk">${ic('check')}Aceptar</button></div>`, { cls: 'confirm-dlg' });
  A.cdOk = () => { Modal.close(); onOk && onOk(); };
}
/* Alerta pequeña (P10, P24, P27) */
function alertDlg({ w = '260px', title = '', icon = '', iconColor = '', msg, onOk, titleStyle = '' }){
  Modal.open(`<div class="alert-dlg">${title ? `<div class="ad-title" style="${titleStyle}">${icon ? ic(icon, 'mi-16') + ' ' : ''}${title}</div>` : ''}
    ${icon && !title ? `<div style="text-align:center;color:${iconColor}">${ic(icon)}</div>` : ''}
    <div class="ad-msg">${msg}</div><div style="text-align:right"><button class="btn btn-primary btn-sm" data-a="adOk" autofocus>${ic('check')}Aceptar</button></div></div>`, { w });
  A.adOk = () => { Modal.close(); onOk && onOk(); };
}

/* ---------- P08 · Registro de medidas / Medidas Solicitadas ---------- */
let medMode = 'registro';
function openMedidas(mode, onCerrar){
  medMode = mode;
  Modal.open(`<div style="padding:20px 24px 8px;display:flex;align-items:center"><span class="type-legacy-serif">${mode === 'juez' ? 'Medidas Solicitadas' : 'Registro de medidas'}</span>
      <button class="btn btn-primary btn-32 right" data-a="agregarMedida">${ic('add')}Agregar medida</button></div>
    <div class="modal-body" style="padding:0 24px" id="medBody">${medidasTable()}</div>
    <div class="modal-actions"><button class="btn btn-primary" data-a="mclose">Cerrar</button></div>`, { w: '95vw', h: '95vh', onClose: onCerrar });
}
function medidasTable(){
  const juez = medMode === 'juez';
  if (!S.medidas.length) return `<table class="mtab-medidas" style="width:100%;border-collapse:collapse"><thead><tr><th>Medida</th><th>A favor de</th><th>En contra de</th><th>${juez ? 'Acciones' : 'Estado'}</th></tr></thead></table>
    <div style="padding:40px;text-align:center;color:var(--color-text-secondary);font-size:12px">No existen medidas registradas. Presione «AGREGAR MEDIDA».</div>`;
  return `<table class="mtab-medidas" style="width:100%;border-collapse:collapse"><thead><tr><th style="width:46%">Medida</th><th>A favor de</th><th>En contra de</th><th style="width:130px">${juez ? 'Acciones' : 'Estado'}</th></tr></thead><tbody>
    ${S.medidas.map(m => `<tr><td>${esc(m.texto)}</td><td>${esc(m.victima)} <b>(${esc(m.vtipo)})</b></td><td>${esc(m.agresor)} (PERSONA AGRESORA)</td>
      <td>${juez ? (m.estado === 'REGISTRADA' ? `<span style="margin-right:6px">REGISTRADA</span><button class="icon-btn s24" data-a="medMenu" data-id="${m.id}">${ic('more_vert')}</button>` : `<span class="st-${cap(m.estado)}">${m.estado}</span>`) : `<span class="st-${cap(m.estado)}">${m.estado}</span>`}</td></tr>`).join('')}</tbody></table>`;
}
const refreshMedidas = () => { const b = $('#medBody'); if (b) b.innerHTML = medidasTable(); };
A.medMenu = t => openMenu(t, [{ label: 'Aplicar', a: 'medDecidir', data: { id: t.dataset.id, acc: 'aplicar' } }, { label: 'Eliminar', a: 'medDecidir', data: { id: t.dataset.id, acc: 'eliminar' } }], { width: 80 });

/* ---------- P09 · Confirmación de medida ---------- */
A.medDecidir = t => {
  const m = S.medidas.find(x => x.id === t.dataset.id), acc = t.dataset.acc;
  Modal.open(`<div style="padding:24px;font:400 11px/16px var(--font);text-transform:uppercase">${esc(m.texto)}<br><br><b>¿Está seguro de ${acc} la medida a favor de ${esc(m.victima)}?</b></div>
    <div class="modal-actions"><button class="btn btn-text btn-sm" data-a="mclose">No</button><button class="btn btn-primary btn-sm" data-a="medOk" autofocus>Sí</button></div>`, { w: '560px', style: 'outline:2px solid var(--color-warn)' });
  A.medOk = () => { m.estado = acc === 'aplicar' ? 'APLICADA' : 'ELIMINADA'; Modal.close(); refreshMedidas(); toast('Exito', acc === 'aplicar' ? 'La medida ha sido aplicada' : 'La medida ha sido eliminada'); };
};

/* ---------- P07 · Vincular víctima / agresor / medidas ---------- */
let M7;
A.agregarMedida = () => {
  M7 = { v: new Set(), a: new Set(), tipo: '', m: new Set(), verAplicadas: false };
  Modal.open(p07Html(), { w: '900px' });
};
function p07Html(){
  const vict = S.sujetos.filter(s => s.victima), agr = S.sujetos.filter(s => s.agresor);
  const cat = M7.tipo === 'MEDIDAS COIP' ? DATA.medidasCOIP : M7.tipo === 'MEDIDAS ADMINISTRATIVAS' ? DATA.medidasAdm : [];
  const ok = M7.v.size && M7.a.size && M7.m.size;
  const aplicadas = S.medidas.filter(m => m.estado === 'APLICADA');
  return `<div style="padding:16px 24px 8px;font:500 13px var(--font);text-transform:uppercase">Vincular víctima / agresor / medidas</div>
  <div class="modal-body" style="padding:0 24px 8px">
    <div style="font:500 12px var(--font);cursor:pointer;display:flex;align-items:center;margin-bottom:8px" data-a="m7Apl">${ic(M7.verAplicadas ? 'expand_less' : 'expand_more', 'mi-18')}Ver medidas aplicadas</div>
    ${M7.verAplicadas ? `<div style="font-size:11px;text-transform:uppercase;border:1px solid var(--color-divider);padding:8px;margin-bottom:8px;color:var(--color-text-secondary)">${aplicadas.length ? aplicadas.map(m => '• ' + esc(m.texto) + ' → ' + esc(m.victima)).join('<br>') : 'No existen medidas aplicadas.'}</div>` : ''}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div><div class="block-head">Víctima</div><div class="vlist">${vict.map(s => F.chk({ label: `${esc(s.nombre)}<small>${s.tipo}</small>`, checked: M7.v.has(s.id), ch: 'm7v', data: { id: s.id } })).join('')}</div></div>
      <div><div class="block-head">Agresor</div><div class="vlist">${agr.map(s => F.chk({ label: `${esc(s.nombre)}<small>${s.tipo}</small>`, checked: M7.a.has(s.id), ch: 'm7a', data: { id: s.id } })).join('')}</div></div>
    </div>
    <div class="block-head" style="margin-top:16px">Medidas</div>
    <div style="padding:8px 0">${F.sel({ id: 'm7tipo', label: 'Seleccione el tipo de medida', req: true, value: M7.tipo, options: ['MEDIDAS COIP', 'MEDIDAS ADMINISTRATIVAS'], w: '100%', onchange: 'm7Tipo' })}</div>
    <div class="type-label" style="color:var(--color-text-secondary);margin-bottom:4px">Seleccione la Medida<span class="req"> *</span></div>
    <div class="mlist">${cat.length ? cat.map((m, i) => F.chk({ label: esc(m), checked: M7.m.has(m), ch: 'm7m', data: { m } })).join('') : '<div style="padding:16px;font-size:12px;color:var(--color-text-secondary)">Seleccione el tipo de medida.</div>'}</div>
  </div>
  <div class="modal-actions"><button class="btn btn-text" data-a="mclose">Cancelar</button><button class="btn btn-primary" data-a="m7Guardar" ${ok ? '' : 'disabled'} id="m7Btn">Guardar</button></div>`;
}
const m7Refresh = () => { const b = Modal.top().querySelector('.modal-body').scrollTop; Modal.top().querySelector('.modal').innerHTML = p07Html(); Modal.top().querySelector('.modal-body').scrollTop = b; };
const m7Btn = () => { $('#m7Btn').disabled = !(M7.v.size && M7.a.size && M7.m.size); };
A.m7Apl = () => { M7.verAplicadas = !M7.verAplicadas; m7Refresh(); };
A.m7v = el => { el.checked ? M7.v.add(el.dataset.id) : M7.v.delete(el.dataset.id); m7Btn(); };
A.m7a = el => { el.checked ? M7.a.add(el.dataset.id) : M7.a.delete(el.dataset.id); m7Btn(); };
A.m7m = el => { el.checked ? M7.m.add(el.dataset.m) : M7.m.delete(el.dataset.m); m7Btn(); };
A.m7Tipo = v => { M7.tipo = v; M7.m.clear(); m7Refresh(); };
A.m7Guardar = () => {
  M7.v.forEach(v => M7.a.forEach(a => M7.m.forEach(m => { const sv = suj(v), sa = suj(a);
    S.medidas.push({ id: 'm' + Math.random().toString(36).slice(2, 8), texto: m, victima: sv.nombre, vtipo: sv.tipo, agresor: sa.nombre, estado: 'REGISTRADA' }); })));
  Modal.close(); refreshMedidas(); toast('Exito', 'Los datos se han guardado correctamente');
};

/* ---------- P10 · Alerta de cambio de tipo de acción ---------- */
function dlgP10(next){
  Modal.open(`<div style="padding:16px;text-align:center"><span style="color:var(--color-warn)">${ic('warning')}</span>
    <div style="font:700 11px/16px var(--font);margin:8px 0 16px">Para continuar se debe cambiar el tipo de acción.</div>
    <div style="text-align:right"><button class="btn btn-primary btn-sm" data-a="p10Ok" autofocus>${ic('check')}Aceptar</button></div></div>`, { w: '260px' });
  A.p10Ok = () => { Modal.close(); next(); };
}

/* ---------- P11 · Cambio tipo acción (contenido heredado) ---------- */
const PROC = {
  'CONTRAVENCIONES DE VIOLENCIA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR': ['159 CONTRAVENCIONES DE VIOLENCIA INC. 1', '159 CONTRAVENCIONES DE VIOLENCIA INC. 2', '159 CONTRAVENCIONES DE VIOLENCIA INC. 3', '159 CONTRAVENCIONES DE VIOLENCIA INC. 4'],
  'DELITOS DE VIOLENCIA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR': ['VIOLENCIA FÍSICA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR', 'VIOLENCIA PSICOLÓGICA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR', 'VIOLENCIA SEXUAL CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR'],
  'ACCIÓN PENAL PÚBLICA': ['FEMICIDIO', 'VIOLENCIA SEXUAL CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR']
};
let P11;
function dlgP11(next){
  P11 = { proc: '', asunto: '', recurso: '[-1] NO RECURSO', guardado: false, next };
  Modal.open(p11Html(), { w: '850px' });
}
function p11Html(){
  const c = causa(S.t.causa), code = s => `<code style="color:#C7254E;background:#F9F2F4;font:10px Menlo,Consolas,monospace;padding:1px 4px;border-radius:3px">${s}</code>`;
  const sel = (id, opts, v, dis) => `<select data-ch="p11Sel" data-k="${id}" ${dis ? 'disabled' : ''} style="height:20px;width:470px;border:1px solid #A6C9E2;font:10px var(--font);background:${dis ? '#F0F0F0' : '#fff'};border-radius:2px">${opts.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  const row = (l, ctl) => `<div style="display:flex;align-items:center;gap:12px;margin:6px 0"><span style="width:150px;font:700 10px var(--font)">${l}</span>${ctl}</div>`;
  return `<div style="padding:20px 24px 0"><h2 class="type-dialog-title" style="margin:0 0 12px">Cambio de tipo acción</h2>
    <div style="font:400 11px/18px var(--font);color:var(--color-text-primary)">Seleccione la configuración de ${code('DESTINO')}. Si el procedimiento de destino es ${code('Cogep')} se mostrará el procedimiento/flujo correspondiente; la causa empezará desde el ${code('inicio')} del flujo procesal.</div>
    <div style="border:1px solid var(--color-warn);padding:6px 10px;margin:10px 0;font:700 11px var(--font)">Los cambios que realice con esta opción serán auditados (usuario, fecha y hora).</div>
    <div style="background:var(--color-legacy-destino);color:#000;height:20px;line-height:20px;padding:0 8px;font:700 11px/20px var(--font)">DESTINO</div>
    <div style="padding:8px 0">
      ${row('Materia', sel('materia', [DATA.materia], DATA.materia, true))}
      ${row('Instancia', sel('instancia', ['PRIMERA INSTANCIA'], 'PRIMERA INSTANCIA', true))}
      ${row('Tipo procedimiento <span style="color:var(--color-warn)">*</span>', sel('proc', ['-- SELECCIONE --', ...Object.keys(PROC)], P11.proc, false))}
      ${row('Asunto <span style="color:var(--color-warn)">*</span>', sel('asunto', ['-- SELECCIONE --', ...(PROC[P11.proc] || [])], P11.asunto, !P11.proc))}
      ${row('Recurso', sel('recurso', ['[-1] NO RECURSO'], P11.recurso, false))}
      <div style="font:400 10px var(--font);color:var(--color-text-secondary);margin:6px 0 0 162px">Nota: la instancia no puede ser cambiada.</div>
      <div style="margin:10px 0 0 162px;display:flex;align-items:center;gap:10px"><button style="height:24px;padding:0 10px;border:1px solid #bce8f1;background:var(--info-bg);color:var(--info-text);font:700 11px var(--font);border-radius:3px;cursor:pointer" data-a="p11Guardar">Guardar cambios</button>
        ${P11.guardado ? `<span style="font:700 11px var(--font);color:var(--color-state-received)">✓ Cambios guardados: ${esc(c.tipoAccion)}</span>` : ''}${P11.err ? `<span style="font:700 11px var(--font);color:var(--color-warn)">${P11.err}</span>` : ''}</div>
    </div></div>
    <div class="modal-actions"><button class="btn btn-text btn-warn-text" data-a="mclose">${ic('close')}Cancelar</button><button class="btn btn-primary" data-a="p11Aceptar">${ic('check')}Aceptar</button></div>`;
}
const p11Refresh = () => { Modal.top().querySelector('.modal').innerHTML = p11Html(); };
A.p11Sel = el => { const v = el.value.startsWith('--') ? '' : el.value; P11[el.dataset.k] = v; if (el.dataset.k === 'proc') P11.asunto = ''; P11.err = ''; p11Refresh(); };
A.p11Guardar = () => { if (!P11.proc || !P11.asunto){ P11.err = 'Seleccione el tipo de procedimiento y el asunto.'; return p11Refresh(); } dlgP12(); };
A.p11Aceptar = () => { if (!P11.guardado){ P11.err = 'Debe guardar los cambios antes de aceptar.'; return p11Refresh(); } Modal.close(); P11.next && P11.next(); };

/* ---------- P12 · Confirmación de cambio de materia (diálogo heredado PrimeFaces) ---------- */
function dlgP12(){
  Modal.open(`<div class="pf-dlg"><div class="pf-head">Confirmación<span class="x" data-a="mclose">✕</span></div>
    <div class="pf-body">${ic('warning')}<span>¿Está seguro de ejecutar el cambio de Materia?</span></div>
    <div class="pf-foot"><button class="pf-btn yes" data-a="p12Si">${ic('check')}Sí</button><button class="pf-btn" data-a="mclose">${ic('close')}No</button></div></div>`, { raw: true });
}
A.p12Si = () => {
  const c = causa(S.t.causa); c.tipoAccion = P11.proc; c.asunto = P11.asunto; S.t.tipoCambiado = true; P11.guardado = true;
  Modal.close(); p11Refresh(); rerender(); toast('Exito', 'El cambio de tipo de acción se registró y quedó auditado');
};

/* ---------- P13 · Requiere equipo técnico para informe pericial ---------- */
let P13;
function dlgP13(next){ P13 = { tab: 'sortear', sel: {}, amp: {}, next }; Modal.open(p13Html(), { w: '700px', onClose: () => { if (!P13.done){ S.t.reqPericial = false; rerender(); } } }); }
function p13Html(){
  const sujs = S.sujetos.filter(s => s.victima || s.agresor), tipos = ['Médico', 'Psicológico', 'Social'];
  const any = Object.values(P13.tab === 'sortear' ? P13.sel : P13.amp).some(Boolean);
  const body = P13.tab === 'sortear' ? `<table class="mtable"><thead>
      <tr><th rowspan="2" style="vertical-align:bottom">Sujetos Procesales</th><th colspan="3" style="text-align:center;height:28px;font-size:11px">Tipo de Informe</th></tr>
      <tr>${tipos.map(t => `<th style="width:70px;text-align:center;height:28px;font-size:11px">${t}</th>`).join('')}</tr></thead>
      <tbody>${sujs.map(s => `<tr><td><div style="font-size:13px">${esc(s.nombre)}</div><div style="font:700 11px var(--font);text-transform:uppercase;color:var(--color-text-secondary)">${s.tipo}</div></td>
        ${tipos.map(t => `<td style="text-align:center">${F.chk({ accent: true, checked: P13.sel[s.id + t], ch: 'p13chk', data: { k: s.id + t, m: 'sel' } })}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    : `<table class="mtable"><thead><tr><th style="width:40px"></th><th>Sujeto procesal</th><th>Informe conocido</th><th>Perito</th></tr></thead><tbody>
      ${[['s1', 'INFORME PSICOLÓGICO', 'PSC. ANDRÉS VILLACÍS ROJAS'], ['s3', 'INFORME MÉDICO', 'DR. RAÚL ESPINOZA LEÓN']].map(([id, inf, per]) => `<tr><td>${F.chk({ accent: true, checked: P13.amp[id + inf], ch: 'p13chk', data: { k: id + inf, m: 'amp' } })}</td><td style="font-size:13px">${esc(suj(id).nombre)}</td><td style="font-size:12px">${inf}</td><td style="font-size:12px">${per}</td></tr>`).join('')}</tbody></table>
      <div class="type-label" style="color:var(--color-text-secondary);margin-top:8px">La ampliación se dispone al mismo perito, sin nuevo sorteo.</div>`;
  return `<div style="padding:20px 24px 8px" class="type-section">Requiere equipo técnico para informe pericial</div>
    <div class="tabs" style="padding:0 24px"><div class="tab ${P13.tab === 'sortear' ? 'active' : ''}" style="height:40px;width:130px" data-a="p13Tab" data-k="sortear">Sortear</div><div class="tab ${P13.tab === 'amp' ? 'active' : ''}" style="height:40px;width:130px" data-a="p13Tab" data-k="amp">Ampliación</div></div>
    <div class="modal-body" style="padding:8px 24px">${body}</div>
    <div class="modal-actions"><button class="btn btn-primary" data-a="p13Cancel">Cancelar</button><button class="btn btn-primary" id="p13Ok" data-a="p13Aceptar" ${any ? '' : 'disabled'}>Aceptar</button></div>`;
}
A.p13Tab = t => { P13.tab = t.dataset.k; Modal.top().querySelector('.modal').innerHTML = p13Html(); };
A.p13chk = el => { P13[el.dataset.m][el.dataset.k] = el.checked; $('#p13Ok').disabled = !Object.values(P13[P13.tab === 'sortear' ? 'sel' : 'amp']).some(Boolean); };
A.p13Cancel = () => Modal.close();
/* P14 → sorteo → P15 */
A.p13Aceptar = () => confirmTramite('¿Seguro que desea solicitar el informe pericial seleccionado?. Se procederá al sorteo de los peritos respectivos.', () => {
  toast('Exito', P13.tab === 'sortear' ? 'Se realizó el sorteo de los peritos del equipo técnico' : 'Se dispuso la ampliación del informe');
  dlgP15(f => { P13.done = true; S.t.responsable = f; Modal.close(); toast('Exito', 'Responsable de oficios asignado: ' + f); P13.next && P13.next(); });
});

/* ---------- P15 · Listado de ayudantes judiciales ---------- */
let P15;
function dlgP15(onAsignar, title = 'Listado de ayudantes judiciales'){
  P15 = { q: '', sel: null, onAsignar };
  Modal.open(`<div class="modal-pad" style="padding-bottom:0"><h2 class="type-dialog-title" style="margin:0 0 12px">${title}</h2>
    ${F.input({ id: 'p15q', label: 'Ingrese el nombre del ayudante', w: '100%', max: 12, inA: 'p15Buscar', hint: 'Máximo 12 caracteres' }).replace('<input', '<input style="font-size:16px"')}
    <div class="card" style="margin-top:12px" id="p15tab">${p15Table()}</div></div>
    <div class="modal-actions" style="padding-top:16px"><button class="btn btn-text btn-warn-text" data-a="mclose">${ic('close')}Cancelar</button><button class="btn btn-primary" id="p15Ok" data-a="p15Asignar" disabled>${ic('check')}Asignar</button></div>`, { w: '660px' });
}
function p15Table(){
  const list = DATA.funcionarios.filter(f => !P15.q || f.nombre.includes(P15.q.toUpperCase()));
  return `<table class="mtable"><thead><tr><th style="width:70px;font-size:11px">Opción</th><th style="font-size:11px">Nombre</th></tr></thead><tbody>
    ${list.map(f => `<tr><td>${F.chk({ accent: true, checked: P15.sel === f.nombre, ch: 'p15Sel', data: { n: f.nombre } })}</td><td style="font-size:13px;text-transform:uppercase">${f.rol}: ${esc(f.nombre)}</td></tr>`).join('') || '<tr><td colspan="2" style="color:var(--color-text-secondary)">Sin resultados</td></tr>'}
    </tbody></table>${paginator(list.length, 5).replace('class="paginator"', 'class="paginator" style="height:48px;font-size:11px"')}`;
}
A.p15Buscar = el => { P15.q = el.value; const c = el.closest('.mfield').querySelector('.cnt'); if (c) c.textContent = el.value.length + '/12'; $('#p15tab').innerHTML = p15Table(); };
A.p15Sel = el => { P15.sel = el.checked ? el.dataset.n : null; $('#p15tab').innerHTML = p15Table(); $('#p15Ok').disabled = !P15.sel; };
A.p15Asignar = () => { const f = P15.sel; Modal.close(); P15.onAsignar(f); };

/* ---------- P17 · Confirmación de aprobación ---------- */
function dlgP17(next){ confirmTramite('¿Está seguro de aprobar la actuación judicial?', next); }

/* ---------- P16 · Datos para firmar el documento (ICERT-EC) ---------- */
function firmaDialog({ onOk, onLater, titulo = '' } = {}){
  Modal.open(`<div style="padding:20px 24px 8px;font:400 16px var(--font)">Datos para firmar el documento${titulo ? ' · ' + titulo : ''}</div>
    <div style="display:flex;gap:24px;padding:8px 24px 8px;align-items:center">
      <div style="width:200px;height:140px;flex:none;border:1px solid var(--color-divider);border-radius:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:#fafafa">
        <span style="color:var(--color-navy-institucional)">${ic('verified_user', 'mi-48')}</span>
        <div style="font:700 18px var(--font);color:var(--color-navy-institucional);letter-spacing:.04em">ICERT-EC</div>
        <div style="font:400 10px/13px var(--font);color:var(--color-text-secondary);padding:0 10px">Entidad de Certificación – Consejo de la Judicatura</div></div>
      <div style="flex:1">
        ${F.input({ id: 'fUser', label: 'Ingrese el usuario', w: 220, ph: 'ej. 1700000000/PN/3', cls: 'f10' })}
        ${F.input({ id: 'fPass', label: 'Ingrese su contraseña', w: 220, type: 'password', cls: 'f10' })}
        ${F.input({ id: 'fPin', label: 'Ingrese su pin', w: 220, type: 'password', cls: 'f10' })}
        <div id="fErr" class="hidden" style="color:var(--color-warn);font-size:12px">Usuario, contraseña o PIN incorrectos. La actuación no cambió de estado.</div>
      </div></div>
    <div class="modal-actions"><button class="btn btn-primary btn-32" style="font-size:12px" data-a="fLater">Firmar después</button><button class="btn btn-text btn-warn-text btn-32" style="font-size:12px" data-a="mclose">Cancelar</button><button class="btn btn-primary btn-32" style="font-size:12px;min-width:90px" data-a="fOk" id="fOkBtn">Aceptar</button></div>`, { w: '540px', mount: () => $('#fUser').focus() });
  A.fLater = () => { Modal.close(); onLater ? onLater() : toast('Información', 'El documento quedó en su bandeja Por Firmar', 'info'); };
  A.fOk = t => {
    const u = $('#fUser').value, p = $('#fPass').value, n = $('#fPin').value;
    ['fUser', 'fPass', 'fPin'].forEach(id => $('#f-' + id).classList.toggle('error', !$('#' + id).value));
    if (!u || !p || !n) return;
    t.innerHTML = '<span class="spinner"></span>'; t.disabled = true;
    setTimeout(() => {
      if (p === 'error' || n === 'error'){ t.textContent = 'Aceptar'; t.disabled = false; $('#fErr').classList.remove('hidden'); ['fPass', 'fPin'].forEach(id => $('#f-' + id).classList.add('error')); return; }
      Modal.close(); onOk && onOk();
    }, 1000);
  };
}

/* ---------- P05 · Sujeto/Parte procesal ---------- */
let P05;
function dlgP05(id, tab = 'gen', acusador = false){
  P05 = { id, tab, acusador };
  Modal.open(`<div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px;max-width:96vw">
      <div class="modal" style="width:1200px;max-width:96vw;max-height:84vh" id="p05">${p05Inner()}</div>
      <button class="btn btn-raised-text" data-a="p05Cerrar">Cerrar</button></div>`, { raw: true });
}
function p05Tipos(){
  const c = causa(S.t?.causa);
  if (P05.acusador || S.t?.act?.startsWith('CALIFICACIÓN')) return DATA.tiposAcusador;
  if (c.tipoAccion.startsWith('CONTRAVENCIONES')) return DATA.tiposLitigante.filter(t => t !== 'PERSONA PROCESADA');
  if (c.tipoAccion.startsWith('DELITOS') || c.tipoAccion.startsWith('ACCIÓN')) return DATA.tiposLitigante.filter(t => t !== 'PERSONA CONTRAVENTORA');
  return DATA.tiposLitigante;
}
function p05Inner(){
  const s = suj(P05.id), big = 'p05f';
  const gen = `<div style="padding:24px 32px">
      <div style="display:flex;gap:24px;flex-wrap:wrap">
        ${F.sel({ id: 'p05tipo', label: 'Tipo', req: true, value: s.tipo, options: p05Tipos(), w: 345, cls: big })}
        ${F.sel({ id: 'p05clas', label: 'Clasificación de los Sujetos/Partes procesales', req: true, value: s.clasif, options: ['PERSONA NATURAL', 'PERSONA JURÍDICA'], w: 345, cls: big })}
        ${F.sel({ id: 'p05tid', label: 'Tipo de identificación', req: true, value: s.tipoId, options: ['CÉDULA', 'PASAPORTE', 'RUC', 'SIN IDENTIFICACIÓN'], w: 345, cls: big })}
      </div>
      <div style="display:flex;gap:24px;flex-wrap:wrap;margin-top:8px">
        ${F.input({ id: 'p05ced', label: 'Cédula', value: s.ced, w: 515, cls: big })}
        ${F.input({ id: 'p05nom', label: 'Nombre o razón social', req: true, value: s.nombre, w: 560, readonly: true, cls: big })}
      </div>
      ${F.input({ id: 'p05mail', label: 'Correo electrónico', value: s.correo, w: '100%', type: 'email', cls: big })}
      <div class="flex" style="justify-content:space-between;margin-top:12px">${F.chk({ label: '<span style="font-size:18px">¿Es representante?</span>', cls: 's22' })}
        <button class="btn btn-primary btn-sm" style="font-size:11px" data-a="p05DatosAd">Datos adicionales</button></div>
    </div>`;
  const abog = `<div style="padding:24px 32px"><table class="mtable"><thead><tr><th>Nombre</th><th>Matrícula</th><th>Casillero electrónico</th></tr></thead>
      <tbody>${s.victima ? `<tr><td>AB. VALERIA SOFÍA CHÁVEZ ROSALES</td><td>17-2015-000</td><td>vchavez@ejemplo.ec</td></tr>` : `<tr><td>DEFENSORÍA PÚBLICA (ASIGNACIÓN DE OFICIO)</td><td>—</td><td>defensoria@ejemplo.gob.ec</td></tr>`}</tbody></table></div>`;
  return `<div style="height:80px;background:var(--color-navy-institucional);color:#fff;display:flex;align-items:center;padding:0 32px;font:500 22px var(--font);border-radius:4px 4px 0 0;flex:none">Sujeto/Parte procesal</div>
    <div class="tabs" style="padding:0 16px;flex:none">
      <div class="tab ${P05.tab === 'gen' ? 'active' : ''}" style="height:60px;font-size:15px;text-transform:uppercase" data-a="p05Tab" data-k="gen">${ic('person')}Datos generales</div>
      <div class="tab ${P05.tab === 'abog' ? 'active' : ''}" style="height:60px;font-size:15px;text-transform:uppercase" data-a="p05Tab" data-k="abog">${ic('work')}Abogados</div></div>
    <div class="modal-body">${P05.tab === 'gen' ? gen : abog}</div>
    <div style="height:48px;background:var(--color-surface-muted);display:flex;align-items:center;justify-content:flex-end;padding:0 24px;flex:none;border-top:1px solid var(--color-divider)">
      <button class="btn btn-primary" data-a="p05Guardar">${ic('save')}Guardar</button></div>`;
}
A.p05Tab = t => { P05.tab = t.dataset.k; $('#p05').innerHTML = p05Inner(); };
A.p05DatosAd = () => dlgP06(P05.id);
A.p05Guardar = () => {
  const s = suj(P05.id); s.tipo = selVal('p05tipo') || s.tipo; s.clasif = selVal('p05clas') || s.clasif; s.tipoId = selVal('p05tid') || s.tipoId;
  const m = $('#p05mail'); if (m) s.correo = m.value;
  if (s.tipo.includes('ACUSADOR')) S.t.acusadorOk = true;
  toast('Exito', 'Los datos se han guardado correctamente'); if (S.t) rerender();
};
A.p05Cerrar = () => {
  if (P05.acusador && !S.t.acusadorOk) return dlgP25();
  Modal.close();
};

/* ---------- P06 · Datos adicionales ---------- */
function dlgP06(id){
  const s = suj(id); s.da = s.da || {};
  if (s.datosOk && !Object.keys(s.da).length) DATA.datosAdicionales.forEach(([v, o]) => s.da[v] = o[0]);
  const vals = { ...s.da };
  Modal.open(`<div class="block-head" style="height:32px;border-radius:4px 4px 0 0;padding:0 16px">Datos adicionales</div>
    <div class="modal-body" style="padding:16px 24px">
      <div style="font:700 11px var(--font);text-transform:uppercase">Información adicional</div>
      <div style="font:400 12px var(--font);color:var(--color-text-secondary);margin-bottom:12px;text-transform:uppercase">${esc(s.nombre)} · ${esc(s.tipo)}</div>
      ${DATA.datosAdicionales.map(([v, o], i) => `<div style="margin-bottom:8px">${F.sel({ id: 'da' + i, label: v, value: vals[v] || '', options: o, w: '100%', ph: 'Seleccione', cls: 'f11' })}</div>`).join('')}
    </div>
    <div class="modal-actions"><button class="btn btn-primary btn-xs" data-a="mclose">Cancelar</button><button class="btn btn-primary btn-xs" data-a="p06Guardar" data-id="${id}">Guardar</button></div>`, { w: '520px' });
}
A.p06Guardar = t => {
  const s = suj(t.dataset.id); let ok = true; const da = {};
  DATA.datosAdicionales.forEach(([v], i) => { const val = selVal('da' + i); if (!val){ ok = false; $('#f-da' + i).classList.add('error'); } da[v] = val; });
  if (!ok) return toast('Advertencia', 'Complete todas las variables con un valor del catálogo', 'error');
  s.da = da; s.datosOk = true; Modal.close(); toast('Exito', 'Los datos adicionales se han guardado correctamente');
  if (S.t) rerender();
};

/* ---------- P24 · Aviso de selección de acusador ---------- */
function dlgP24(){
  alertDlg({ w: '300px', title: 'eSatje', msg: 'Seleccione el sujeto procesal ‘víctima directa’ o ‘víctima indirecta’ que presentó la acusación particular', onOk: () => dlgP05(S.sujetos.find(s => s.victima).id, 'gen', true) });
}
/* ---------- P25 · Confirmación de cierre sin acusador (variante destructiva) ---------- */
function dlgP25(){
  Modal.open(`<div style="padding:20px 24px 8px;font:400 16px var(--font)">Confirmación</div>
    <div style="padding:8px 24px 16px" class="type-body">Recuerde que es obligatorio seleccionar al menos un Acusador Particular ¿Está seguro que desea cerrar?</div>
    <div class="modal-actions"><button class="btn btn-text btn-warn-text" data-a="p25Si">Sí</button><button class="btn btn-primary" data-a="mclose" autofocus>No</button></div>`, { w: '420px' });
}
A.p25Si = () => { Modal.close(); Modal.close(); S.t.tipoAct = ''; S.t.act = ''; S.t.contenido = ''; rerender(); };

/* ---------- P26 · Ratificación del asunto ---------- */
function dlgP26(next){
  const c = causa(S.t.causa), opts = PROC[c.tipoAccion] || [c.asunto];
  Modal.open(`<div class="modal-pad"><h2 class="modal-title">Ratificación del asunto</h2>
    <div class="type-label" style="color:var(--color-text-secondary);margin-bottom:12px">Ratifique el asunto actual o elija otro de la lista.</div>
    ${F.sel({ id: 'p26', label: 'Asunto', value: c.asunto, options: opts.includes(c.asunto) ? opts : [c.asunto, ...opts], w: '100%' })}</div>
    <div class="modal-actions"><button class="btn btn-primary" data-a="p26Ok">Aceptar</button></div>`, { w: '480px' });
  A.p26Ok = () => { c.asunto = selVal('p26') || c.asunto; Modal.close(); next(); };
}
/* ---------- P27 · Error por datos adicionales incompletos ---------- */
function dlgP27(){
  alertDlg({ w: '280px', title: 'ERROR', icon: 'info', titleStyle: 'color:var(--color-primary);font:700 12px var(--font)', msg: '<span style="font-weight:400">Se encuentran pendientes completar datos adicionales de los sujetos procesales.</span>', onOk: () => rerender() });
}
