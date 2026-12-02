/* =========================================================
   F2 · P32 Sorteos – Ingreso Normal (Ventanilla / Primera Acogida)
        P33 Ingreso de peticiones iniciales en línea (Abogado)
        P34 Solicitudes de otorgamiento o revisión de medidas (Fiscalía, Juntas, Ministerio)
   ========================================================= */
const ORIGEN = { tecnico: 'TÉCNICO DE VENTANILLA · MARCO ANTONIO VERA', abogado: 'AB. LUCÍA FERNANDA ORTEGA (LIBRE EJERCICIO)', inst: 'USUARIO INSTITUCIONAL' };
let P32 = null;
const p32Reset = () => P32 = { step: 1, tipo: '', sujetos: [], err: false, estado: '', clas: 'PERSONA NATURAL', tid: 'CÉDULA', nombre: '', ced: '' };

function instPage(title, inner, userTxt){
  return `<div class="inst-bg"><div class="inst-bar"><button class="icon-btn" data-a="go" data-to="/login" title="Salir">${ic('arrow_back')}</button>
    <span class="center">${esc(DATA.unidad.corto)}</span><span class="right" style="font:400 13px var(--font)">${ic('account_circle', 'mi-20')} ${esc(userTxt)}</span></div>
    <div class="inst-wrap"><div class="page-title">${title}</div>${inner}</div></div>`;
}
/* Formulario «Sujeto/Parte procesal» compartido (P32 paso 2 y P33 pestaña 2) */
function sujetoForm(st, tipos){
  return `<div class="sub-head">Sujeto/Parte procesal</div>
  <div style="display:flex;gap:32px;padding:24px;flex-wrap:wrap">
    <div><div class="type-label" style="color:var(--color-text-secondary);margin-bottom:6px">Tipo de sujeto<span class="req"> *</span></div>
      <div class="tlist">${tipos.map(t => `<div class="it ${st.tipo === t ? 'sel' : ''}" data-a="sfTipo" data-v="${t}">${t}</div>`).join('')}</div></div>
    <div style="flex:1;min-width:360px">
      ${F.sel({ id: 'sfClas', label: 'Clasificación de los Sujetos/Partes procesales', value: st.clas, options: ['PERSONA NATURAL', 'PERSONA JURÍDICA'], w: '100%', onchange: 'sfSet' })}
      ${F.sel({ id: 'sfTid', label: 'Tipo de identificación', value: st.tid, options: ['CÉDULA', 'PASAPORTE', 'RUC', 'SIN IDENTIFICACIÓN'], w: '100%', onchange: 'sfSet' })}
      ${F.input({ id: 'sfCed', label: 'Número de identificación', w: '100%', value: st.ced })}
      ${F.input({ id: 'sfNom', label: 'Nombre o razón social', req: true, w: '100%', value: st.nombre, err: st.err })}
    </div></div>
  <div class="foot-bar"><button class="btn btn-text" data-a="sfCancel">Cancelar</button><button class="btn btn-primary" data-a="sfAgregar">Agregar Sujeto/Parte procesal</button></div>
  ${st.sujetos.length ? `<table class="mtable"><thead><tr><th>Tipo</th><th>Clasificación</th><th>Identificación</th><th>Nombre o razón social</th><th style="width:60px"></th></tr></thead><tbody>
    ${st.sujetos.map((s, i) => `<tr><td style="font:700 12px var(--font)">${s.tipo}</td><td>${s.clas}</td><td>${s.tid} ${esc(s.ced)}</td><td style="text-transform:uppercase">${esc(s.nombre)}</td><td><button class="icon-btn s24 secondary" data-a="sfDel" data-i="${i}">${ic('delete')}</button></td></tr>`).join('')}</tbody></table>` : ''}`;
}
let SF = null; // estado del formulario activo (P32 o P33)
A.sfTipo = t => { SF.tipo = t.dataset.v; $$('.tlist .it').forEach(e => e.classList.toggle('sel', e.dataset.v === SF.tipo)); };
A.sfSet = (v, id) => { if (id === 'sfClas') SF.clas = v; else SF.tid = v; };
A.sfCancel = () => { SF.tipo = ''; SF.nombre = ''; SF.ced = ''; SF.err = false; rerender(); };
A.sfAgregar = () => {
  SF.nombre = $('#sfNom').value.trim(); SF.ced = $('#sfCed').value.trim();
  if (!SF.nombre || !SF.tipo){ SF.err = !SF.nombre; if (!SF.tipo) toast('Advertencia', 'Seleccione el tipo de sujeto', 'error'); return rerender(); }
  SF.sujetos.push({ tipo: SF.tipo, clas: SF.clas, tid: SF.tid, ced: SF.ced, nombre: SF.nombre });
  SF.tipo = ''; SF.nombre = ''; SF.ced = ''; SF.err = false; rerender(); toast('Exito', 'Sujeto/Parte procesal agregado');
};
A.sfDel = t => { SF.sujetos.splice(+t.dataset.i, 1); rerender(); };

/* ---------- P32 · Sorteos – Ingreso Normal ---------- */
route(/^\/sorteos\/ingreso$/, () => {
  if (!P32) p32Reset(); SF = P32;
  const steps = ['Datos del proceso', 'Partes procesales', 'Documentos-Anexos'];
  const stepper = `<div class="stepper">${steps.map((s, i) => { const n = i + 1, cls = n === P32.step ? 'active' : n < P32.step ? 'done' : 'disabled';
    return `${i ? '<div class="step-line"></div>' : ''}<div class="step ${cls}" ${n < P32.step ? `data-a="p32Step" data-n="${n}"` : ''}><span class="circ">${n < P32.step ? '✓' : n}</span>${s}</div>`; }).join('')}</div>`;
  let body = '';
  if (P32.step === 1) body = `<div style="padding:24px;display:grid;grid-template-columns:1fr 1fr;gap:8px 32px">
      ${F.input({ id: 'o1', label: 'Oficina de sorteo', value: 'OFICINA DE SORTEOS - ' + DATA.unidad.codigo, w: '100%', readonly: true })}${F.input({ id: 'o2', label: 'Fecha de ingreso', value: today(), w: '100%', readonly: true })}
      ${F.sel({ id: 'o3', label: 'Provincia', req: true, value: 'PICHINCHA', options: ['PICHINCHA', 'GUAYAS', 'AZUAY'], w: '100%' })}${F.sel({ id: 'o4', label: 'Cantón', req: true, value: 'QUITO', options: ['QUITO', 'RUMIÑAHUI', 'MEJÍA'], w: '100%' })}
      ${F.sel({ id: 'o5', label: 'Origen', value: 'VENTANILLA', options: ['VENTANILLA', 'PRIMERA ACOGIDA', 'PRIMERA ACOGIDA CON PRE-INGRESO'], w: '100%' })}${F.input({ id: 'o6', label: 'Número de fojas', value: '4', w: '100%' })}
      <div style="grid-column:1/3">${F.input({ id: 'o7', label: 'Detalle de la denuncia', w: '100%', ph: 'Breve descripción de los hechos' })}</div></div>
    <div class="foot-bar"><button class="btn btn-text" data-a="go" data-to="/login">Cancelar</button><button class="btn btn-primary" data-a="p32Next">Siguiente</button></div>`;
  else if (P32.step === 2) body = sujetoForm(P32, DATA.tiposLitigante) + `<div class="foot-bar" style="background:#fff;border-top:1px solid var(--color-divider)"><button class="btn btn-text" data-a="p32Prev">Anterior</button><button class="btn btn-primary" data-a="p32Next" ${P32.sujetos.length ? '' : 'disabled'}>Siguiente</button></div>`;
  else body = P32.estado === 'sorteada' ? `<div style="padding:48px;text-align:center"><span style="color:var(--color-state-received)">${ic('check_circle', 'mi-48')}</span>
      <div style="font:400 20px var(--font);margin:8px 0">Causa sorteada</div>
      <div class="type-body">N° de proceso <b>17232202600151</b> · Tipo de acción <b>INFRACCIÓN DE VIOLENCIA</b></div>
      <div class="type-label" style="color:var(--color-text-secondary);margin-top:4px">Enviada a la bandeja del Ayudante judicial vinculado al juez con el aviso de cambio de tipo de acción.</div>
      <div style="margin-top:24px" class="flex gap8" ><span class="grow"></span><button class="btn btn-text" data-a="descargar" data-doc="Acta de sorteo">${ic('arrow_downward')}Acta de sorteo</button><button class="btn btn-primary" data-a="p32Nuevo">Nuevo ingreso</button><span class="grow"></span></div></div>`
    : `<div class="sub-head">Documentos-Anexos</div><div style="padding:24px">
      <label style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;border:2px dashed var(--color-divider);padding:32px;cursor:pointer;color:var(--color-text-secondary)">${ic('cloud_upload', 'mi-48')}<span>Seleccione o arrastre los documentos (PDF)</span><input type="file" hidden multiple data-ch="p32Files"></label>
      <div id="p32list" style="margin-top:12px"><div class="doc-row">${ic('picture_as_pdf')}<span class="name">Denuncia.pdf</span><span style="font-size:11px;color:var(--color-text-secondary)">220 KB</span></div></div></div>
    <div class="foot-bar"><button class="btn btn-text" data-a="p32Prev">Anterior</button><button class="btn btn-primary" data-a="p32Sortear" ${P32.estado ? 'disabled' : ''}>${P32.estado === 'sorteando' ? '<span class="spinner"></span> Sorteando…' : 'Sortear'}</button></div>`;
  return instPage('Sorteos – Ingreso Normal', `<div class="cat-band"><b>Catálogo seleccionado:</b> ${esc(DATA.materia)} – INFRACCIÓN DE VIOLENCIA – VIOLENCIA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR</div>${stepper}${body}`, ORIGEN.tecnico);
});
A.p32Next = () => { P32.step++; rerender(); };
A.p32Prev = () => { P32.step--; rerender(); };
A.p32Step = t => { P32.step = +t.dataset.n; rerender(); };
A.p32Files = el => [...el.files].forEach(f => $('#p32list').insertAdjacentHTML('beforeend', `<div class="doc-row">${ic('picture_as_pdf')}<span class="name">${esc(f.name)}</span><span style="font-size:11px;color:var(--color-text-secondary)">${Math.round(f.size / 1024)} KB</span></div>`));
A.p32Sortear = () => { P32.estado = 'sorteando'; rerender(); setTimeout(() => { P32.estado = 'sorteada'; rerender(); toast('Exito', 'La causa ha sido sorteada correctamente'); }, 1400); };
A.p32Nuevo = () => { p32Reset(); rerender(); };

/* ---------- P33 · Ingreso de peticiones iniciales en línea ---------- */
let P33 = null;
const p33Reset = () => P33 = { tab: 1, max: 1, v: { prov: '', cant: '', mat: '', tipo: '', asunto: '' }, errs: {}, tipo: '', sujetos: [], clas: 'PERSONA NATURAL', tid: 'CÉDULA', nombre: '', ced: '', err: false, enviada: false };
route(/^\/oficina\/peticion-inicial$/, () => {
  if (!P33) p33Reset(); SF = P33;
  const tabs = ['Datos del proceso', 'Sujetos/Partes procesales', 'Documentos-Anexos'];
  const v = P33.v, e = P33.errs;
  let body;
  if (P33.tab === 1) body = `<div style="padding:24px;display:grid;grid-template-columns:repeat(2,590px);gap:8px 32px;max-width:100%">
      ${F.sel({ id: 'p33prov', label: 'Provincia', req: true, value: v.prov, options: ['PICHINCHA', 'GUAYAS', 'AZUAY', 'MANABÍ'], w: '100%', onchange: 'p33Set', err: e.prov, cls: 'p33f' })}
      ${F.sel({ id: 'p33cant', label: 'Cantón', req: true, value: v.cant, options: ['QUITO', 'RUMIÑAHUI', 'MEJÍA', 'CAYAMBE'], w: '100%', onchange: 'p33Set', err: e.cant, cls: 'p33f' })}
      ${F.sel({ id: 'p33mat', label: 'Materia', req: true, value: v.mat, options: [DATA.materia], w: '100%', onchange: 'p33Set', err: e.mat, cls: 'p33f' })}
      ${F.sel({ id: 'p33tipo', label: 'Tipo de acción', req: true, value: v.tipo, options: ['CONTRAVENCIONES DE VIOLENCIA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR'], w: '100%', onchange: 'p33Set', err: e.tipo, cls: 'p33f' })}
      <div style="grid-column:1/3">${F.auto({ id: 'p33asunto', label: 'Seleccione un asunto de la lista', req: true, value: v.asunto, options: ['159 CONTRAVENCIONES DE VIOLENCIA INC. 1', '159 CONTRAVENCIONES DE VIOLENCIA INC. 2', '159 CONTRAVENCIONES DE VIOLENCIA INC. 3', '159 CONTRAVENCIONES DE VIOLENCIA INC. 4'], w: '100%', onchange: 'p33Set', err: e.asunto, cls: 'p33f' })}</div></div>
    <div class="foot-bar"><button class="btn btn-primary" data-a="p33Cont">Continuar</button></div>`;
  else if (P33.tab === 2) body = sujetoForm(P33, ['PERSONA CONTRAVENTORA', 'VÍCTIMA DIRECTA', 'VÍCTIMA INDIRECTA', 'DENUNCIANTE', 'OTRO INTERVINIENTE']) + `<div class="foot-bar" style="background:#fff;border-top:1px solid var(--color-divider)"><button class="btn btn-primary" data-a="p33Tab" data-n="3" ${P33.sujetos.length ? '' : 'disabled'}>Continuar</button></div>`;
  else body = P33.enviada ? `<div style="padding:48px;text-align:center"><span style="color:var(--color-state-received)">${ic('check_circle', 'mi-48')}</span><div style="font:400 20px var(--font);margin:8px 0">Petición inicial enviada y sorteada</div><div class="type-body">N° de proceso <b>17232202600152</b> · Tipo de acción <b>INFRACCIÓN DE VIOLENCIA</b></div><div style="margin-top:20px"><button class="btn btn-primary" data-a="p33Nuevo">Nueva petición</button></div></div>`
    : `<div style="padding:24px"><label style="display:flex;flex-direction:column;align-items:center;gap:8px;border:2px dashed var(--color-divider);padding:32px;cursor:pointer;color:var(--color-text-secondary)">${ic('cloud_upload', 'mi-48')}<span>Adjunte la petición inicial firmada electrónicamente (PDF)</span><input type="file" hidden></label></div>
    <div class="foot-bar"><button class="btn btn-primary" data-a="p33Enviar">Enviar</button></div>`;
  return `<header class="appbar"><button class="icon-btn" data-a="go" data-to="/login">${ic('arrow_back')}</button><span class="type-appbar" style="margin-left:8px">Oficina de Gestión Judicial Electrónica</span><span class="right" style="padding-right:12px;font-size:13px">${ic('account_circle', 'mi-20')} ${ORIGEN.abogado}</span></header>
  <div style="padding:16px"><div class="card"><div class="page-title">Ingreso de peticiones iniciales</div>
    <div class="tabs upper" style="padding:0 16px">${tabs.map((t, i) => `<div class="tab ${P33.tab === i + 1 ? 'active' : ''} ${i + 1 > P33.max ? 'disabled' : ''}" ${i + 1 <= P33.max ? `data-a="p33Tab" data-n="${i + 1}"` : ''}>${t}</div>`).join('')}</div>${body}</div></div>`;
});
const P33K = { p33prov: 'prov', p33cant: 'cant', p33mat: 'mat', p33tipo: 'tipo', p33asunto: 'asunto' };
A.p33Set = (val, id) => { P33.v[P33K[id]] = val; delete P33.errs[P33K[id]]; };
A.p33Cont = () => { const e = {}; Object.entries(P33.v).forEach(([k, v]) => { if (!v) e[k] = true; }); P33.errs = e; if (!Object.keys(e).length){ P33.tab = 2; P33.max = Math.max(P33.max, 2); } rerender(); };
A.p33Tab = t => { P33.tab = +t.dataset.n; P33.max = Math.max(P33.max, P33.tab); rerender(); };
A.p33Enviar = () => { P33.enviada = true; rerender(); toast('Exito', 'La petición inicial ha sido enviada y sorteada'); };
A.p33Nuevo = () => { p33Reset(); rerender(); };

/* ---------- P34 · Presentación de solicitudes de otorgamiento o revisión de medidas ---------- */
let P34 = { tab: 2, tipo: '', inst: null, sujetos: [], enviada: false };
route(/^\/oficina\/solicitud-medidas$/, () => {
  const tabs = ['Datos del proceso', 'Sujetos/Partes procesales', 'Documentos-Anexos'];
  const i = P34.inst;
  let body;
  if (P34.tab === 1) body = `<div style="padding:24px;display:grid;grid-template-columns:1fr 1fr;gap:8px 32px">${F.input({ id: 'q1', label: 'Materia', value: DATA.materia, w: '100%', readonly: true })}${F.input({ id: 'q2', label: 'Tipo de acción', value: 'SOLICITUD DE OTORGAMIENTO O REVISIÓN DE MEDIDAS', w: '100%', readonly: true })}${F.sel({ id: 'q3', label: 'Asunto', value: 'OTORGAMIENTO DE MEDIDAS DE PROTECCIÓN', options: ['OTORGAMIENTO DE MEDIDAS DE PROTECCIÓN', 'REVISIÓN JUDICIAL DE MEDIDAS ADMINISTRATIVAS'], w: '100%' })}</div><div class="foot-bar"><button class="btn btn-primary" data-a="p34Tab" data-n="2">Continuar</button></div>`;
  else if (P34.tab === 2) body = `<div class="sub-head">Sujeto/Parte procesal</div><div style="padding:24px">
      ${F.sel({ id: 'p34tipo', label: 'Tipo', req: true, value: P34.tipo, options: Object.keys(DATA.instituciones), w: 400, onchange: 'p34Tipo' })}
      ${i ? `<div class="inst-card" style="margin-top:16px">${ic('account_balance')}<div style="flex:1"><div class="n">INSTITUCIÓN ${esc(P34.tipo)}</div><div class="n" style="font-weight:400;margin:2px 0 4px">${esc(i.nombre)}</div>
        <div class="d">RUC: ${i.ruc}<br>Dirección: ${esc(i.dir)}<br>Correo: ${esc(i.correo)}</div></div>
        <button class="icon-btn s24 secondary" title="Editar" data-a="p34Edit">${ic('edit')}</button><button class="icon-btn s24 secondary" title="Eliminar" data-a="p34Del">${ic('delete')}</button></div>` : `<div class="type-label" style="color:var(--color-text-secondary);margin-top:12px">Al elegir el tipo, los datos de la institución se precargan.</div>`}
      ${P34.sujetos.length ? `<table class="mtable" style="margin-top:16px"><thead><tr><th>Tipo</th><th>Institución</th><th>RUC</th></tr></thead><tbody>${P34.sujetos.map(s => `<tr><td style="font-weight:700;font-size:12px">${s.tipo}</td><td>${esc(s.nombre)}</td><td>${s.ruc}</td></tr>`).join('')}</tbody></table>` : ''}
    </div><div class="foot-bar" style="height:56px"><button class="btn btn-text" data-a="p34Del">Cancelar</button><button class="btn btn-primary" data-a="p34Agregar" ${i ? '' : 'disabled'}>Agregar Sujeto/Parte procesal</button>${P34.sujetos.length ? `<button class="btn btn-primary" data-a="p34Tab" data-n="3">Continuar</button>` : ''}</div>`;
  else body = P34.enviada ? `<div style="padding:48px;text-align:center"><span style="color:var(--color-state-received)">${ic('check_circle', 'mi-48')}</span><div style="font:400 20px var(--font);margin:8px 0">Solicitud enviada y sorteada</div><div class="type-body">N° de proceso <b>17232202600153</b> · Tipo de acción <b>INFRACCIÓN DE VIOLENCIA</b></div></div>`
    : `<div class="sub-head">Documentos-Anexos</div><div style="padding:24px"><label style="display:flex;flex-direction:column;align-items:center;gap:8px;border:2px dashed var(--color-divider);padding:32px;cursor:pointer;color:var(--color-text-secondary)">${ic('cloud_upload', 'mi-48')}<span>Adjunte la solicitud y sus anexos (PDF)</span><input type="file" hidden></label></div><div class="foot-bar"><button class="btn btn-primary" data-a="p34Enviar">Sortear</button></div>`;
  return instPage('Presentación de solicitudes de otorgamiento o revisión de medidas', `<div class="tabs upper" style="padding:0 16px">${tabs.map((t, k) => `<div class="tab ${P34.tab === k + 1 ? 'active' : ''}" data-a="p34Tab" data-n="${k + 1}">${t}</div>`).join('')}</div>${body}`, ORIGEN.inst);
});
A.p34Tab = t => { P34.tab = +t.dataset.n; rerender(); };
A.p34Tipo = v => { P34.tipo = v; P34.inst = DATA.instituciones[v]; rerender(); };
A.p34Del = () => { P34.tipo = ''; P34.inst = null; rerender(); };
A.p34Edit = () => toast('Información', 'Los datos institucionales se editan desde el perfil de la institución', 'info');
A.p34Agregar = () => { P34.sujetos.push({ tipo: P34.tipo, ...P34.inst }); P34.tipo = ''; P34.inst = null; rerender(); toast('Exito', 'Sujeto/Parte procesal agregado'); };
A.p34Enviar = () => { P34.enviada = true; rerender(); toast('Exito', 'La solicitud ha sido sorteada correctamente'); };
