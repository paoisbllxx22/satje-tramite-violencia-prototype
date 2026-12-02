/* =========================================================
   P22 · Formato de boleta (auxilio / medidas) – documento A4
   N01 · Correo de confirmación al perito
   ========================================================= */
function qrSvg(size){
  // patrón pseudo-QR decorativo (no codifica datos)
  let cells = '', n = 25, seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#000"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#000"/>`;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ const inF = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16); if (!inF && rnd() > .52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges">${cells}${finder(0, 0)}${finder(18, 0)}${finder(0, 18)}</svg>`;
}
route(/^\/documento\/boleta$/, (p, q) => {
  const aux = q.tipo !== 'medidas';
  const victima = q.victima || 'MARÍA FERNANDA LÓPEZ CEVALLOS';
  const medidas = (S.medidas.filter(m => m.estado === 'APLICADA' && m.victima === victima).map(m => m.texto));
  const lista = medidas.length ? medidas : [DATA.medidasCOIP[1], DATA.medidasCOIP[2], ...(aux ? [DATA.medidasCOIP[3]] : [])];
  return `<div class="doc-viewer">
    <div style="width:210mm;margin:0 auto 12px;display:flex;gap:8px;align-items:center;color:#fff">
      <button class="btn btn-text" style="color:#fff" data-a="docBack">${ic('arrow_back')}Volver</button>
      <span style="font:400 13px var(--font)">${aux ? 'Boleta de Auxilio' : 'Medida de Protección'} - ${esc(victima)}.pdf</span>
      <span class="right"></span><button class="icon-btn" style="color:#fff" title="Imprimir" onclick="print()">${ic('print')}</button><button class="icon-btn" style="color:#fff" title="Descargar" data-a="noop">${ic('file_download')}</button></div>
    <div class="a4">
      <div style="display:flex;align-items:flex-start;justify-content:space-between">
        <div style="height:12mm;display:flex;align-items:center;gap:6px;border:1px solid #000;padding:0 8px;font:700 9pt var(--font-editor)">${ic('balance', 'mi-20')} FUNCIÓN JUDICIAL</div>
        <div style="width:20mm;height:20mm">${qrSvg('75.6')}</div></div>
      <div style="text-align:center;font-weight:bold;margin-top:2mm;text-transform:uppercase">${esc(DATA.unidad.nombre)}</div>
      <h1>${aux ? 'BOLETA DE AUXILIO – MEDIDAS DE PROTECCIÓN – VÁLIDA A NIVEL NACIONAL Y A TODA HORA' : 'MEDIDAS DE PROTECCIÓN – VÁLIDA A NIVEL NACIONAL Y A TODA HORA'}</h1>
      <p><b>N° de proceso:</b> 17232202600131 &nbsp;&nbsp;&nbsp; <b>Fecha de emisión:</b> Quito, 27 de noviembre de 2026</p>
      <p><b>FUNDAMENTO:</b> De conformidad con lo dispuesto en los artículos 11, 35, 66 y 78 de la Constitución de la República del Ecuador; artículo ${aux ? '558' : '558 (643)'} del Código Orgánico Integral Penal; y la Ley Orgánica Integral para Prevenir y Erradicar la Violencia contra las Mujeres.</p>
      <p><b>VÍCTIMA (PERSONA PROTEGIDA):</b> ${esc(victima)}<br><b>PERSONA AGRESORA:</b> CARLOS ANDRÉS MORA VERA</p>
      <p>Se ordena a los miembros de la Policía Nacional del Ecuador brindar el auxilio y la protección inmediata a la persona protegida, en cualquier lugar del territorio nacional y a cualquier hora, así como hacer cumplir las siguientes medidas de protección otorgadas:</p>
      <ol style="margin:0 0 8pt;padding-left:16pt">${lista.map(m => `<li style="margin-bottom:4pt;text-align:justify">${esc(m)}</li>`).join('')}</ol>
      <p>El incumplimiento de las medidas de protección constituye infracción penal de conformidad con el artículo 282 del Código Orgánico Integral Penal.</p>
      <div style="position:absolute;left:25mm;right:25mm;bottom:20mm;font-size:9pt;border-top:1px solid #000;padding-top:3mm;display:flex;gap:10px;align-items:center">
        <div style="border:1px solid #000;padding:2mm 3mm;font:700 8pt var(--font)">FIRMADO ELECTRÓNICAMENTE</div>
        <div>${esc(DATA.usuarios.Juez.nombre)}<br>JUEZ · Documento firmado electrónicamente · Verifique su validez escaneando el código QR</div></div>
    </div></div>`;
});
A.docBack = () => history.length > 1 ? history.back() : Router.go('/bandeja/en-despacho');

/* ---------- N01 · Correo de confirmación al perito ---------- */
route(/^\/notificacion\/correo-perito$/, () => `<div class="mail-wrap">
  <div style="width:600px;margin:0 auto 10px;font:400 12px Arial;color:#555">
    <div><b>De:</b> notificaciones@esatje.ejemplo &nbsp;·&nbsp; <b>Para:</b> DR. RAÚL ESPINOZA LEÓN (perito médico)</div>
    <div><b>Asunto:</b> Recepción de informe pericial · Proceso 17232202600118 · INFORME MÉDICO DE VIOLENCIA FÍSICA</div></div>
  <div style="width:600px;margin:0 auto;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.15)">
    <div style="height:72px;background:var(--color-navy-institucional);display:flex;align-items:center;gap:10px;padding:0 24px;color:#fff;font:700 16px Arial">${ic('account_balance')} Consejo de la Judicatura · e-SATJE</div>
    <div style="padding:24px;font:14px/22px Arial;color:#212121">
      <p style="margin-top:0">Estimado/a <b>DR. RAÚL ESPINOZA LEÓN</b>:</p>
      <p>Le confirmamos que su informe pericial fue recibido e incorporado a la causa. Este correo constituye constancia de la entrega.</p>
      <table style="width:100%;border-collapse:collapse;font:13px Arial;margin:16px 0">${[['N° de proceso', '17232202600118'], ['Tipo de informe', 'INFORME MÉDICO DE VIOLENCIA FÍSICA'], ['Unidad judicial', DATA.unidad.nombre], ['Fecha y hora de recepción', '27/11/2026 07:55'], ['Asignado a', DATA.usuarios.Ayudante.nombre]].map(([k, v]) => `<tr><td style="padding:8px 0;border-bottom:1px solid #E0E0E0;color:#757575;width:40%">${k}</td><td style="padding:8px 0;border-bottom:1px solid #E0E0E0">${esc(v)}</td></tr>`).join('')}</table>
      <div style="text-align:center;margin:24px 0 8px"><a style="display:inline-block;height:40px;line-height:40px;padding:0 24px;background:var(--color-primary);color:#fff;font:700 14px Arial;border-radius:3px;text-decoration:none" data-a="tramitarInforme">Ver la causa</a></div>
    </div>
    <div style="padding:16px 24px;font:11px Arial;color:#757575;border-top:1px solid #E0E0E0;text-align:center">Este es un mensaje automático, por favor no responda a este correo.<br>Consejo de la Judicatura · [Lema institucional]</div>
  </div></div>`);
A.tramitarInforme = () => { resetTramite('17232202600118'); S.t.right = 'hist'; Router.go('/causa/17232202600118/tramite'); };
