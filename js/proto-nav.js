/* =========================================================
   Navegador del prototipo (herramienta de revisión, NO forma parte del GUI
   especificado): cambia el rol y salta a cualquier flujo / pantalla.
   ========================================================= */
const ProtoNav = (() => {
  const C1 = '17232202600145', C3 = '17232202600131', C4 = '17232202600122';
  const inTramite = (id, fn, prep) => () => { resetTramite(id); prep && prep(); Router.go('/causa/' + id + '/tramite'); setTimeout(fn, 60); };
  const flows = [
    ['F1 · Ingreso y bandeja En Despacho', 'Todos', [['P01 Inicio de sesión', () => Router.go('/login')], ['P02 Bandeja En Despacho', () => Router.go('/bandeja/en-despacho')], ['P03 Ver documentos', () => { Router.go('/bandeja/en-despacho'); setTimeout(() => A.verDocs({ dataset: { id: C3 } }), 60); }]]],
    ['F2 · Sorteo e ingreso por origen', 'Externos', [['P32 Sorteos – Ingreso Normal', () => Router.go('/sorteos/ingreso')], ['P33 Peticiones iniciales en línea', () => Router.go('/oficina/peticion-inicial')], ['P34 Solicitud de medidas', () => Router.go('/oficina/solicitud-medidas')]]],
    ['F3 · Avoco y registro de medidas (borrador)', 'Ayudante', [['P04 Pantalla de trámite', inTramite(C1, () => {}), 'Ayudante'], ['P07 Vincular víctima/agresor/medidas', inTramite(C1, () => { openMedidas('registro'); A.agregarMedida(); }), 'Ayudante'], ['P08 Registro de medidas', inTramite(C1, () => openMedidas('registro')), 'Ayudante']]],
    ['F4 · Revisión y aprobación del Juez', 'Juez', [['P04 Trámite (modo Juez, borrador listo)', inTramite(C1, () => {}, prepBorrador), 'Juez'], ['P10 Alerta tipo de acción', inTramite(C1, () => dlgP10(() => dlgP11(() => {}))), 'Juez'], ['P11 Cambio tipo acción', inTramite(C1, () => dlgP11(() => {})), 'Juez'], ['P12 Confirmación (heredado)', inTramite(C1, () => { dlgP11(() => {}); P11.proc = Object.keys(PROC)[0]; P11.asunto = PROC[P11.proc][0]; dlgP12(); }), 'Juez'], ['P08 + P09 Medidas Solicitadas', inTramite(C1, () => openMedidas('juez'), prepMedidas), 'Juez'], ['P13 Equipo técnico pericial', inTramite(C1, () => dlgP13(() => {})), 'Juez'], ['P14 Confirmación pericial', inTramite(C1, () => confirmTramite('¿Seguro que desea solicitar el informe pericial seleccionado?. Se procederá al sorteo de los peritos respectivos.', () => {})), 'Juez'], ['P15 Listado de ayudantes', inTramite(C1, () => dlgP15(() => {})), 'Juez'], ['P17 Confirmación de aprobación', inTramite(C1, () => dlgP17(() => {})), 'Juez'], ['P16 Firma electrónica', inTramite(C1, () => firmaDialog({})), 'Juez']]],
    ['F5 · Detección temprana de riesgo', 'Todos', [['P18 Resumen de riesgo', () => { Router.go('/bandeja/en-despacho'); setTimeout(A.verMatriz, 60); }], ['P19 Indicadores', () => { Router.go('/bandeja/en-despacho'); setTimeout(() => { A.verMatriz(); A.verIndicadores({ dataset: { id: 's1' } }); }, 60); }]]],
    ['F6 · Boletas', 'Sistema', [['P22 Boleta de Auxilio', () => Router.go('/documento/boleta?tipo=auxilio')], ['P22 Boleta de Medidas de Protección', () => Router.go('/documento/boleta?tipo=medidas&victima=' + encodeURIComponent('ANA LUCÍA LÓPEZ CEVALLOS'))], ['P20 Histórico de actividades', inTramite(C3, () => {}, () => { S.t.right = 'hist'; })], ['P21 Adjuntar documentos', inTramite(C3, () => A.verAdjuntos({ dataset: { i: 0 } }), () => { S.t.right = 'hist'; })]]],
    ['F7 · Notificación', 'Secretario', [['P23 Notificar (fila expandida)', () => { S.expanded[C3] = true; Router.go('/bandeja/en-despacho'); }, 'Secretario'], ['P05 Tipificar persona agresora', inTramite(C3, () => dlgP05('s3'), () => { S.t.right = 'suj'; }), 'Secretario']]],
    ['F8 · Calificación acusación particular', 'Ayudante / Juez', [['P24 Aviso de acusador', inTramite(C4, () => { S.t.tipoAct = 'AUTO'; A.onAct('CALIFICACIÓN DE LA ACUSACIÓN PARTICULAR'); S.t.tipoAct = 'AUTO'; rerender(); }), 'Ayudante'], ['P25 Cierre sin acusador', inTramite(C4, () => { P05 = { acusador: true }; dlgP25(); }), 'Ayudante'], ['P26 Ratificación del asunto', inTramite(C4, () => dlgP26(() => {})), 'Juez']]],
    ['F9 · Datos adicionales', 'Todos', [['P05 Sujeto/Parte procesal', inTramite(C1, () => dlgP05('s1'), () => { S.t.right = 'suj'; })], ['P06 Datos adicionales', inTramite(C1, () => dlgP06('s1'), () => { S.t.right = 'suj'; })], ['P27 Error datos incompletos', inTramite(C3, () => dlgP27())]]],
    ['F10 · Oficios periciales', 'Secretario / Ayudante', [['P28 Pendientes de Oficio', () => Router.go('/bandeja/pendientes-oficio')], ['P29 Redacción de Oficios', () => { Router.go('/bandeja/pendientes-oficio'); setTimeout(() => A.p29Open({ dataset: { id: S.oficiosPend[0]?.id } }), 60); }], ['P30 Vincular oficio', () => { Router.go('/bandeja/pendientes-oficio'); setTimeout(A.p30Open, 60); }], ['P35 Por firmar – Oficios', () => Router.go('/bandeja/por-firmar')]]],
    ['F11 · Recepción de informe pericial', 'Titular', [['P03 Ver documentos (Informe)', () => { Router.go('/bandeja/en-despacho'); setTimeout(() => A.verDocs({ dataset: { id: '17232202600118' } }), 60); }], ['P20 Histórico (Visualizar documento)', inTramite('17232202600118', () => {}, () => { S.t.right = 'hist'; })], ['N01 Correo al perito', () => Router.go('/notificacion/correo-perito')]]]
  ];
  function prepBorrador(){ S.t.tipoAct = 'AUTO'; S.t.act = 'AVOCO CONOCIMIENTO Y OTORGAMIENTO DE MEDIDA'; S.t.contenido = PLANTILLA_AVOCO; S.t.guardado = true; S.t.left = 'vp'; prepMedidas(); }
  function prepMedidas(){ if (!S.medidas.length) [[0, 1], [0, 3], [1, 1]].forEach(([v, m], i) => { const sv = S.sujetos.filter(s => s.victima)[v]; S.medidas.push({ id: 'pm' + i, texto: DATA.medidasCOIP[m], victima: sv.nombre, vtipo: sv.tipo, agresor: 'CARLOS ANDRÉS MORA VERA', estado: 'REGISTRADA' }); }); }
  let open = false;
  const fab = document.createElement('button'); fab.id = 'proto-fab'; fab.innerHTML = ic('map', 'mi-18') + ' Mapa del prototipo';
  const panel = document.createElement('div'); panel.id = 'proto-panel'; panel.className = 'hidden';
  document.body.append(fab, panel);
  fab.onclick = () => { open = !open; panel.classList.toggle('hidden', !open); refresh(); };
  function refresh(){
    if (!open) return;
    panel.innerHTML = `<div style="font:500 13px var(--font)">Mapa del prototipo <span style="color:#90A4AE;font-weight:400">(no forma parte del sistema)</span></div>
      <h4>Rol activo</h4><div class="roles">${['Juez', 'Secretario', 'Ayudante'].map(r => `<button class="${S.role === r ? 'on' : ''}" data-r="${r}">${r}</button>`).join('')}</div>
      <div style="color:#90A4AE">Ciclo: F2 → F1 → F3 → F4 → (F6 + F10) → F7 · Transversales: F5, F8, F9</div>
      ${flows.map((f, fi) => `<h4>${f[0]} · ${f[1]}</h4>${f[2].map((s, si) => `<a data-f="${fi}" data-s="${si}">${s[0]}${s[2] ? ` <span style="color:#78909C">(${s[2]})</span>` : ''}</a>`).join('')}`).join('')}
      <h4>Credenciales de prueba</h4><div class="flow">Login: usuario «juez» / «secretario» / otro (Ayudante) · contraseña cualquiera («error» = inválida). Firma: cualquier dato («error» = falla).</div>`;
    panel.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { S.role = b.dataset.r; Router.render(); });
    panel.querySelectorAll('[data-f]').forEach(a => a.onclick = () => { const s = flows[+a.dataset.f][2][+a.dataset.s]; if (s[2]) S.role = s[2]; s[1](); refresh(); });
  }
  return { refresh };
})();
