/* =========================================================
   F1 · P01 Inicio de sesión · P02 Bandeja En Despacho · P03 Ver documentos
   F5 · P18 / P19 Detección temprana de riesgo
   F7 · P23 Notificar – documentos pendientes
   ========================================================= */

/* ---------- P01 · Inicio de sesión ---------- */
route(/^\/login$/, () => {
  onMount(() => $('#lg-user')?.focus());
  return `<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--color-bg-app)">
    <div style="text-align:center;margin-bottom:20px">
      <div style="font:300 34px var(--font);color:var(--color-primary)">e-SATJE</div>
      <div class="type-caption" style="color:var(--color-text-secondary)">Sistema Automático de Trámite Judicial Ecuatoriano · Trámite Web</div>
    </div>
    <form class="card" style="width:420px;padding:24px" onsubmit="return false">
      <div style="background:var(--info-bg);color:var(--info-text);padding:12px;border-radius:4px;margin-bottom:20px" class="type-label">
        <b>Importante:</b> Para ingresar al sistema su perfil debe estar habilitado por el administrador. Utilice las mismas credenciales de los servicios institucionales.
      </div>
      <div class="flex" style="gap:16px;margin-bottom:8px"><label for="lg-user" class="type-label" style="width:76px;text-align:right;color:var(--color-text-secondary)">Usuario</label>
        <div class="mfield" id="f-lg-user" style="width:280px;padding-top:0"><input id="lg-user" data-in="lgCheck" style="height:40px" autocomplete="off"></div></div>
      <div class="flex" style="gap:16px"><label for="lg-pass" class="type-label" style="width:76px;text-align:right;color:var(--color-text-secondary)">Contraseña</label>
        <div class="mfield" id="f-lg-pass" style="width:280px;padding-top:0"><input id="lg-pass" type="password" data-in="lgCheck" style="height:40px"></div></div>
      <div id="lg-err" class="type-label hidden" style="color:var(--color-warn);margin:6px 0 0 92px"></div>
      <div style="text-align:center;margin-top:24px"><button class="btn btn-primary" id="lg-btn" style="width:160px" data-a="login" disabled>Ingresar sesión</button></div>
    </form>
    <div class="type-label" style="color:var(--color-text-secondary);margin-top:16px;max-width:420px;text-align:center">Prototipo: el cargo se toma del usuario («juez», «secretario» o cualquier otro = Ayudante). Contraseña «error» = credenciales inválidas; usuario «sincargo» = cargo no habilitado.</div>
  </div>`;
});
A.lgCheck = () => { $('#lg-btn').disabled = !($('#lg-user').value && $('#lg-pass').value); $('#lg-err').classList.add('hidden'); $$('#f-lg-user,#f-lg-pass').forEach(f => f.classList.remove('error')); };
A.login = t => {
  const u = $('#lg-user').value.toLowerCase(), p = $('#lg-pass').value;
  t.innerHTML = '<span class="spinner"></span>'; t.disabled = true;
  setTimeout(() => {
    const err = $('#lg-err');
    if (p === 'error'){ err.textContent = 'Usuario o contraseña incorrectos.'; }
    else if (u.includes('sincargo')){ err.textContent = 'Su perfil no tiene un cargo habilitado. Solicite al administrador que habilite su perfil.'; }
    else {
      S.role = u.includes('juez') ? 'Juez' : u.includes('secre') ? 'Secretario' : 'Ayudante';
      Router.go('/inicio'); return;
    }
    err.classList.remove('hidden'); $$('#f-lg-user,#f-lg-pass').forEach(f => f.classList.add('error'));
    t.textContent = 'Ingresar sesión'; t.disabled = false;
  }, 700);
};

/* ---------- Inicio (paso 2: «causas asignadas») ---------- */
route(/^\/inicio$/, () => appbar() + `<div style="padding:32px;display:flex;gap:16px;flex-wrap:wrap">
  <div class="card" style="width:260px;padding:24px;cursor:pointer;text-align:center" data-a="go" data-to="/bandeja/en-despacho">
    <div style="color:var(--color-primary)">${ic('gavel', 'mi-48')}</div>
    <div class="type-button" style="margin-top:8px;color:var(--color-primary)">Causas asignadas</div>
    <div class="type-label" style="color:var(--color-text-secondary);margin-top:4px">Bandeja de trabajo de su judicatura</div>
  </div></div>`);

/* ---------- P02 · Bandeja En Despacho ---------- */
route(/^\/bandeja\/en-despacho$/, () => {
  const list = S.causas.filter(c => !S.search || c.id.includes(S.search.replace(/\D/g, '')));
  return shell(`<div class="card">
    <div class="list-toolbar">
      <span class="ico">${ic('account_balance')}</span>
      <div style="min-width:0"><div class="t1">EN DESPACHO</div><div class="t2" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DATA.unidad.codigo} · ${esc(DATA.unidad.corto)} · ${esc(user().cargo)}</div></div>
      <button class="icon-btn secondary" title="Refrescar" data-a="refresh">${ic('refresh')}</button>
      <span class="count">${list.length} REGISTROS</span>
      <div class="right">${F.input({ id: 'buscar', label: '', ph: 'Buscar por número de causa ej. 10203201811111G', w: 260, value: S.search, cls: 'nolabel', suffix: `<span class="suffix" data-a="buscar">${ic('search')}</span>` })}</div>
    </div>
    ${list.length ? list.map(causaRow).join('') : `<div style="padding:48px;text-align:center;color:var(--color-text-secondary)">No existen causas que coincidan con la búsqueda.</div>`}
    ${paginator(list.length)}
  </div>`, 'en-despacho');
});
onMount(() => {});
A.refresh = () => { rerender(); toast('Exito', 'Bandeja actualizada'); };
A.buscar = () => { S.search = $('#buscar').value.trim(); rerender(); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'buscar') A.buscar(); });

function causaRow(c){
  const exp = S.expanded[c.id];
  const alerts = [];
  if (isInfraccion(c)) alerts.push('Recuerde cambiar el Tipo de Acción para poder continuar.');
  if (c.id === S.causas[0].id ? S.sujetos.some(s => !s.datosOk) : c.datosPend) alerts.push('Se encuentra pendiente completar los datos adicionales de los sujetos procesales');
  const sec = S.role === 'Secretario';
  return `<div class="crow ${exp ? 'expanded' : ''}">
    <div class="crow-head" data-a="toggleRow" data-id="${c.id}">
      <div style="flex:1;min-width:0">
        <div><a class="crow-num" data-a="tramitar" data-id="${c.id}">${c.id} (${c.instancia})</a><span class="crow-age">${c.edad}</span></div>
        <div class="crow-meta"><span>INSTANCIA: <b>PRIMERA INSTANCIA</b></span><span>MATERIA: <b>${esc(DATA.materia)}</b></span><span>TIPO ACCIÓN: <b>${esc(c.tipoAccion)}</b></span><span>ASUNTO: <b>${esc(c.asunto)}</b></span></div>
        ${alerts.map(a => `<div class="crow-alert">${esc(a)}</div>`).join('')}
      </div>
      <span class="crow-chev">${ic('expand_more')}</span>
    </div>
    <div class="crow-body">
      <div class="ingresado">Ingresado el ${c.ingresado}</div>
      <table class="act-table"><thead><tr><th>Vinculado</th><th>Actividad de sorteo</th><th>De</th><th>Documentos</th><th>Estado</th></tr></thead>
        <tbody><tr><td>${c.id}</td><td>${c.informe ? 'RECEPCIÓN DE INFORME PERICIAL' : c.notificar ? 'ACTUACIÓN APROBADA - POR NOTIFICAR' : 'SORTEO DE CAUSA'}</td><td>${esc(c.de)}</td>
          <td><a data-a="verDocs" data-id="${c.id}">${ic('visibility', 'mi-16')} Ver documentos</a></td><td class="state-received">Recibido</td></tr></tbody></table>
      ${sec && c.notificar ? notifyPanel(c) : ''}
      <div class="crow-actions">
        <button class="btn btn-primary" data-a="verDetalles" data-id="${c.id}">Ver detalles</button>
        <button class="btn btn-primary" data-a="tramitar" data-id="${c.id}">Tramitar</button>
        <button class="btn btn-primary" data-a="enviarA" data-id="${c.id}">Enviar a</button>
        ${c.matriz ? `<button class="btn btn-primary" data-a="verMatriz" data-id="${c.id}">Ver matriz de riesgo</button>` : ''}
      </div>
    </div></div>`;
}
A.toggleRow = (t, e) => { if (e.target.closest('.crow-num')) return; S.expanded[t.dataset.id] = !S.expanded[t.dataset.id]; t.closest('.crow').classList.toggle('expanded'); };
A.tramitar = t => { resetTramite(t.dataset.id); Router.go('/causa/' + t.dataset.id + '/tramite'); };
A.verDetalles = t => { resetTramite(t.dataset.id); S.t.right = 'dg'; Router.go('/causa/' + t.dataset.id + '/tramite'); };
A.enviarA = t => Modal.open(`<div class="modal-pad"><h2 class="modal-title">Enviar a</h2>
  <div class="type-label" style="color:var(--color-text-secondary);margin-bottom:12px">Causa ${t.dataset.id}</div>
  ${F.sel({ id: 'envA', label: 'Funcionario', w: '100%', options: DATA.funcionarios.map(f => f.rol + ': ' + f.nombre).concat(['JUEZ: ' + DATA.usuarios.Juez.nombre]), upper: true })}</div>
  <div class="modal-actions"><button class="btn btn-text btn-warn-text" data-a="mclose">${ic('close')}Cancelar</button><button class="btn btn-primary" data-a="enviarAOk">${ic('send')}Enviar</button></div>`, { w: '480px' });
A.enviarAOk = () => { Modal.close(); toast('Exito', 'La causa ha sido enviada correctamente'); };

/* ---------- P03 · Ver documentos ---------- */
A.verDocs = t => {
  const c = causa(t.dataset.id);
  Modal.open(`<div style="padding:20px 0 0"><div style="font:400 16px var(--font);padding:0 20px 12px">Ver Documentos</div>
    <div>${c.docs.map((d, i) => `<div class="doc-row">${ic('insert_drive_file')}<span class="name" title="${esc(d)}">${esc(d)}</span>
      <button class="icon-btn s24 primary" title="Descargar" data-a="descargar" data-doc="${esc(d)}">${ic('arrow_downward')}</button></div>`).join('')}</div></div>
    <div class="modal-actions" style="padding-top:16px"><button class="btn btn-primary" data-a="mclose">Cerrar</button></div>`, { w: '380px' });
};
A.descargar = t => {
  const d = t.dataset.doc;
  if (/Boleta de Auxilio|Medida de Protección/i.test(d)){ Modal.closeAll(); Router.go('/documento/boleta?tipo=' + (/Auxilio/.test(d) ? 'auxilio' : 'medidas') + '&victima=' + encodeURIComponent(d.split(' - ')[1] || '')); return; }
  const old = t.innerHTML; t.innerHTML = '<span class="spinner dark"></span>';
  setTimeout(() => { t.innerHTML = old; toast('Exito', 'Se descargó «' + d + '» en PDF'); }, 900);
};

/* ---------- P23 · Notificar – documentos pendientes (solo Secretario) ---------- */
function notifyPanel(c){
  const docs = ['Auto de avoco conocimiento y otorgamiento de medida', 'Boleta de Auxilio - MARÍA FERNANDA LÓPEZ CEVALLOS', 'Medida de Protección - ANA LUCÍA LÓPEZ CEVALLOS'];
  return `<div class="notify-panel"><div class="np-head">${ic('notifications_active', 'mi-18')}&nbsp;Documentos pendientes de notificar</div>
    ${docs.map(d => `<div class="doc-row" style="font-size:14px">${ic('picture_as_pdf')}<span class="name">${esc(d)}</span>
      <button class="icon-btn s24 secondary" title="Ver" data-a="descargar" data-doc="${esc(d)}">${ic('visibility')}</button>
      <button class="icon-btn s24 primary" title="Descargar" data-a="descargar" data-doc="${esc(d)}">${ic('arrow_downward')}</button></div>`).join('')}
    <div class="flex" style="justify-content:flex-end;gap:8px;padding:12px">
      <button class="btn btn-primary" data-a="tramitar" data-id="${c.id}">Tramitar</button>
      <button class="btn btn-primary" data-a="notificar" data-id="${c.id}">${ic('send')}Notificar</button></div></div>`;
}
A.notificar = t => {
  const id = t.dataset.id;
  firmaDialog({ titulo: 'Notificación', onOk: () => {
    const c = causa(id); c.notificar = false; c.de = 'SECRETARIO - NOTIFICACIÓN';
    toast('Exito', 'Los documentos han sido notificados correctamente'); rerender();
  } });
};

/* ---------- Control (sin especificación: bandeja vacía) ---------- */
route(/^\/bandeja\/control$/, () => shell(`<div class="card"><div class="list-toolbar"><span class="ico">${ic('account_balance')}</span><div><div class="t1">CONTROL</div><div class="t2">${DATA.unidad.codigo} · ${esc(user().cargo)}</div></div><span class="count right">0 REGISTROS</span></div>
  <div style="padding:48px;text-align:center;color:var(--color-text-secondary)">No existen registros.</div>${paginator(0)}</div>`, 'control'));

/* ---------- P18 · Detección temprana de riesgos – resumen ---------- */
A.verMatriz = () => Modal.open(matrizResumen(), { w: '660px', h: '490px' });
function matrizResumen(){
  return `<div style="padding:20px 24px 12px;font:400 18px var(--font);text-transform:uppercase">Detección temprana de riesgos</div><hr class="divider">
  <div class="modal-body" style="padding:0 24px"><table class="mtable"><thead><tr><th>Nombres de la víctima</th><th>Nivel de riesgo</th><th style="width:90px;text-align:center">Indicador</th></tr></thead>
  <tbody>${DATA.riesgo.map(v => `<tr><td><div style="font:400 12px var(--font);text-transform:uppercase">${esc(v.nombre)}</div><div style="font:700 11px var(--font)">${v.tipo}</div></td>
    <td><span class="risk ${v.nivel}">${v.nivel}</span></td>
    <td style="text-align:center"><button class="icon-btn s24 secondary" title="Ver indicadores" data-a="verIndicadores" data-id="${v.id}">${ic('bookmark')}</button></td></tr>`).join('')}</tbody></table></div>
  <div class="modal-actions"><button class="btn btn-primary" data-a="mclose">Cerrar</button></div>`;
}
/* ---------- P19 · Indicadores marcados ---------- */
A.verIndicadores = t => {
  const v = DATA.riesgo.find(r => r.id === t.dataset.id);
  Modal.replace(`<div style="padding:20px 24px 12px;font:400 18px var(--font);text-transform:uppercase">Detección temprana de riesgos</div><hr class="divider">
    <div style="padding:12px 24px 0;font:500 14px var(--font);text-transform:uppercase">${esc(v.contexto)}</div>
    <div style="padding:0 24px;font:400 11px var(--font);color:var(--color-text-secondary)">${esc(v.nombre)} · ${v.tipo}</div>
    <div class="modal-body" style="padding:0 24px"><table class="mtable"><thead><tr><th style="font-size:11px">Indicador</th><th style="font-size:11px;text-align:right;width:140px">Marca del indicador</th></tr></thead>
    <tbody>${DATA.indicadores.map(([q, m], i) => `<tr><td style="font-size:13px;height:48px">${esc(q)}</td><td style="text-align:right">${(v.nivel === 'Bajo' ? i % 4 === 0 : v.nivel === 'Medio' ? m && i % 2 : m) ? ic('check', 'mi-20') : ''}</td></tr>`).join('')}</tbody></table></div>
    <div class="modal-actions"><button class="btn btn-primary" style="width:72px" data-a="volverMatriz" title="Volver">${ic('arrow_back')}</button><button class="btn btn-primary" data-a="mclose">Cerrar</button></div>`, { w: '660px', h: '490px' });
};
A.volverMatriz = () => Modal.replace(matrizResumen(), { w: '660px', h: '490px' });
