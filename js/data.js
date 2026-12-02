/* Datos de ejemplo (ficticios) – solo para poblar la interfaz. Sin lógica de negocio. */
const DATA = {
  unidad: {
    codigo: '17232',
    nombre: 'Unidad Judicial Especializada de Violencia contra la Mujer o Miembros del Núcleo Familiar con sede en el cantón Quito',
    corto: 'UNIDAD JUDICIAL DE VIOLENCIA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR'
  },
  usuarios: {
    Juez:       { nombre: 'DRA. ELENA MARGARITA SALAZAR PONCE', corto: 'ELENA SALAZAR', cargo: 'JUEZ' },
    Secretario: { nombre: 'AB. JORGE LUIS NARVÁEZ TAPIA', corto: 'JORGE NARVÁEZ', cargo: 'SECRETARIO' },
    Ayudante:   { nombre: 'AB. DANIELA PAOLA RUIZ MENA', corto: 'DANIELA RUIZ', cargo: 'AYUDANTE JUDICIAL' }
  },
  materia: 'VIOLENCIA CONTRA LA MUJER Y FAMILIA COIP',
  causas: [
    { id:'17232202600145', instancia:'1', edad:'hace 14 horas', ingresado:'26-11-2026 18:42', tipoAccion:'INFRACCIÓN DE VIOLENCIA', asunto:'VIOLENCIA FÍSICA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR', origen:'PRIMERA ACOGIDA', matriz:true, datosPend:true, de:'PRIMERA ACOGIDA - SORTEO', docs:['Acta de sorteo','Informe'] },
    { id:'17232202600139', instancia:'1', edad:'hace 1 día', ingresado:'26-11-2026 09:15', tipoAccion:'INFRACCIÓN DE VIOLENCIA', asunto:'VIOLENCIA PSICOLÓGICA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR', origen:'VENTANILLA', matriz:false, datosPend:false, de:'VENTANILLA - SORTEO', docs:['Acta de sorteo'] },
    { id:'17232202600131', instancia:'1', edad:'hace 2 días', ingresado:'25-11-2026 11:03', tipoAccion:'CONTRAVENCIONES DE VIOLENCIA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR', asunto:'159 CONTRAVENCIONES DE VIOLENCIA INC. 1', origen:'PRIMERA ACOGIDA', matriz:true, datosPend:false, notificar:true, de:'JUEZ - APROBACIÓN', docs:['Acta de sorteo','Informe','Decreto','Boleta de Auxilio - MARÍA FERNANDA LÓPEZ CEVALLOS','Medida de Protección - ANA LUCÍA LÓPEZ CEVALLOS'] },
    { id:'17232202600122', instancia:'1', edad:'hace 4 días', ingresado:'23-11-2026 15:27', tipoAccion:'DELITOS DE VIOLENCIA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR', asunto:'VIOLENCIA FÍSICA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR', origen:'FISCALÍA', matriz:false, datosPend:false, calificacion:true, de:'FISCALÍA - SOLICITUD', docs:['Acta de sorteo','Petición de calificación de acusación particular'] },
    { id:'17232202600118', instancia:'1', edad:'hace 6 días', ingresado:'21-11-2026 10:48', tipoAccion:'CONTRAVENCIONES DE VIOLENCIA CONTRA LA MUJER O MIEMBROS DEL NÚCLEO FAMILIAR', asunto:'159 CONTRAVENCIONES DE VIOLENCIA INC. 3', origen:'VENTANILLA', matriz:false, datosPend:false, informe:true, de:'EQUIPO TÉCNICO - INFORME PERICIAL', docs:['Informe','Registro de providencia'] }
  ],
  sujetos: [
    { id:'s1', tipo:'VÍCTIMA DIRECTA', nombre:'MARÍA FERNANDA LÓPEZ CEVALLOS', ced:'1700000017', correo:'mf.lopez@correo.ec', clasif:'PERSONA NATURAL', tipoId:'CÉDULA', datosOk:false, victima:true },
    { id:'s2', tipo:'VÍCTIMA INDIRECTA', nombre:'ANA LUCÍA LÓPEZ CEVALLOS', ced:'1700000025', correo:'', clasif:'PERSONA NATURAL', tipoId:'CÉDULA', datosOk:true, victima:true },
    { id:'s3', tipo:'PERSONA AGRESORA', nombre:'CARLOS ANDRÉS MORA VERA', ced:'1700000033', correo:'', clasif:'PERSONA NATURAL', tipoId:'CÉDULA', datosOk:true, agresor:true },
    { id:'s4', tipo:'DENUNCIANTE', nombre:'ROSA ELVIRA CEVALLOS JARA', ced:'1700000041', correo:'', clasif:'PERSONA NATURAL', tipoId:'CÉDULA', datosOk:true }
  ],
  tiposLitigante: ['PERSONA PROCESADA','VÍCTIMA O DENUNCIANTE','PERSONA CONTRAVENTORA','VÍCTIMA DIRECTA','VÍCTIMA INDIRECTA','PERSONA AGRESORA','OTRO INTERVINIENTE','DENUNCIANTE'],
  tiposAcusador: ['PERSONA PROCESADA','VÍCTIMA','VÍCTIMA DIRECTA','VÍCTIMA DIRECTA/ACUSADOR PARTICULAR','VÍCTIMA INDIRECTA/ACUSADOR PARTICULAR'],
  tiposActuacion: ['AUTO','PROVIDENCIA','DECRETO','SENTENCIA','RESOLUCIÓN','OFICIO','RAZÓN'],
  actuaciones: {
    'AUTO':['AVOCO CONOCIMIENTO Y OTORGAMIENTO DE MEDIDA','CALIFICACIÓN DE LA ACUSACIÓN PARTICULAR','AUTO RESOLUTIVO','AUTO DE SUSPENSIÓN DE AUDIENCIA','AUTO DE REVOCATORIA DE MEDIDAS'],
    'PROVIDENCIA':['PROVIDENCIA GENERAL','CONVOCATORIA A AUDIENCIA'],
    'DECRETO':['DECRETO GENERAL'],
    'SENTENCIA':['SENTENCIA'],
    'RESOLUCIÓN':['RESOLUCIÓN','RESOLUCIÓN DE MEDIDAS'],
    'OFICIO':['INFORME MÉDICO','INFORME PSICOLÓGICO','INFORME SOCIAL'],
    'RAZÓN':['RAZÓN DE NOTIFICACIÓN']
  },
  medidasCOIP: [
    'ART. 558 # 1 COIP - PROHIBICIÓN A LA PERSONA PROCESADA DE CONCURRIR A DETERMINADOS LUGARES O REUNIONES',
    'ART. 558 # 2 COIP - PROHIBICIÓN A LA PERSONA PROCESADA DE ACERCARSE A LA VÍCTIMA, TESTIGOS Y A DETERMINADAS PERSONAS, EN CUALQUIER LUGAR DONDE SE ENCUENTREN',
    'ART. 558 # 3 COIP - PROHIBICIÓN A LA PERSONA PROCESADA DE REALIZAR ACTOS DE PERSECUCIÓN O DE INTIMIDACIÓN A LA VÍCTIMA O A MIEMBROS DEL NÚCLEO FAMILIAR POR SÍ MISMO O A TRAVÉS DE TERCEROS',
    'ART. 558 # 4 COIP - EXTENSIÓN DE UNA BOLETA DE AUXILIO A FAVOR DE LA VÍCTIMA O DE MIEMBROS DEL NÚCLEO FAMILIAR',
    'ART. 558 # 5 COIP - ORDEN DE SALIDA DE LA PERSONA PROCESADA DE LA VIVIENDA O MORADA, SI LA CONVIVENCIA IMPLICA UN RIESGO PARA LA SEGURIDAD FÍSICA, PSÍQUICA O SEXUAL DE LA VÍCTIMA O TESTIGO',
    'ART. 558 # 6 COIP - REINTEGRO AL DOMICILIO A LA VÍCTIMA O TESTIGO Y SALIDA SIMULTÁNEA DE LA PERSONA PROCESADA, CUANDO SE TRATE DE UNA VIVIENDA COMÚN',
    'ART. 558 # 7 COIP - PRIVACIÓN A LA PERSONA PROCESADA DE LA CUSTODIA DE LA VÍCTIMA NIÑA, NIÑO O ADOLESCENTE O PERSONA CON DISCAPACIDAD',
    'ART. 558 # 8 COIP - SUSPENSIÓN DEL PERMISO DE TENENCIA O PORTE DE ARMAS DE LA PERSONA PROCESADA SI LO TIENE O RETENCIÓN DE LAS MISMAS',
    'ART. 558 # 9 COIP - ORDENAR EL TRATAMIENTO RESPECTIVO AL QUE DEBEN SOMETERSE LA PERSONA PROCESADA O LA VÍCTIMA Y SUS HIJOS MENORES DE DIECIOCHO AÑOS, SI ES EL CASO',
    'ART. 558 # 10 COIP - SUSPENSIÓN INMEDIATA DE LA ACTIVIDAD CONTAMINANTE O QUE SE ENCUENTRA AFECTANDO AL AMBIENTE',
    'ART. 558 # 11 COIP - ORDEN DE DESALOJO DE LAS PERSONAS QUE SE ENCUENTREN EN EL INMUEBLE',
    'ART. 558 # 12 COIP - FIJACIÓN DE UNA PENSIÓN QUE PERMITA LA SUBSISTENCIA DE LAS PERSONAS PERJUDICADAS POR LA AGRESIÓN'
  ],
  medidasAdm: [
    'MEDIDA ADMINISTRATIVA - EMISIÓN DE BOLETA DE AUXILIO',
    'MEDIDA ADMINISTRATIVA - ORDEN DE RESTRICCIÓN DE ACERCAMIENTO A LA VÍCTIMA',
    'MEDIDA ADMINISTRATIVA - PROHIBICIÓN DE PROFERIR AMENAZAS EN FORMA DIRECTA O INDIRECTA',
    'MEDIDA ADMINISTRATIVA - INSERCIÓN DE LA VÍCTIMA EN PROGRAMAS DE PROTECCIÓN',
    'MEDIDA ADMINISTRATIVA - ACOMPAÑAMIENTO DE LA POLICÍA NACIONAL PARA EL REINGRESO AL DOMICILIO'
  ],
  riesgo: [
    { id:'s1', nombre:'MARÍA FERNANDA LÓPEZ CEVALLOS', tipo:'VÍCTIMA DIRECTA', nivel:'Alto', contexto:'VIOLENCIA EN LA PAREJA' },
    { id:'s2', nombre:'ANA LUCÍA LÓPEZ CEVALLOS', tipo:'VÍCTIMA INDIRECTA', nivel:'Medio', contexto:'VIOLENCIA INTRAFAMILIAR' },
    { id:'s5', nombre:'JOSÉ DAVID MORA LÓPEZ', tipo:'VÍCTIMA INDIRECTA', nivel:'Bajo', contexto:'VIOLENCIA INTRAFAMILIAR' }
  ],
  indicadores: [
    ['¿La violencia ha aumentado en frecuencia o gravedad en los últimos meses?', true],
    ['¿La persona agresora la ha amenazado de muerte?', true],
    ['¿La persona agresora tiene acceso a armas?', false],
    ['¿Ha intentado estrangularla o asfixiarla?', true],
    ['¿La persona agresora controla sus actividades diarias?', true],
    ['¿La ha agredido estando embarazada?', false],
    ['¿La persona agresora consume alcohol o drogas de forma frecuente?', true],
    ['¿Ha incumplido medidas de protección anteriores?', false],
    ['¿Usted cree que la persona agresora es capaz de matarla?', true]
  ],
  funcionarios: [
    { rol:'INICIADO POR', nombre:'DANIELA PAOLA RUIZ MENA' },
    { rol:'INICIADO POR', nombre:'MIGUEL ÁNGEL TORRES ARIAS' },
    { rol:'SECRETARIO', nombre:'JORGE LUIS NARVÁEZ TAPIA' }
  ],
  oficiosPend: [
    { id:'o1', proceso:'17232202600131', actuacion:'INFORME SOCIAL', sujeto:'MARÍA FERNANDA LÓPEZ CEVALLOS', fecha:'27/11/2026', perito:'LCDA. SOFÍA ANDRADE PAZ', tipo:'social' },
    { id:'o2', proceso:'17232202600131', actuacion:'INFORME PSICOLÓGICO', sujeto:'MARÍA FERNANDA LÓPEZ CEVALLOS', fecha:'27/11/2026', perito:'PSC. ANDRÉS VILLACÍS ROJAS', tipo:'psicológico' },
    { id:'o3', proceso:'17232202600131', actuacion:'INFORME MÉDICO', sujeto:'CARLOS ANDRÉS MORA VERA', fecha:'27/11/2026', perito:'DR. RAÚL ESPINOZA LEÓN', tipo:'médico' }
  ],
  oficiosDesp: [
    { proceso:'17232202600098', actuacion:'INFORME MÉDICO', sujeto:'LUISA MARÍA PAREDES ORTIZ', fecha:'20/11/2026' }
  ],
  porFirmar: [
    { id:'f1', proceso:'17232202600109', providencia:'OFICIO - INFORME SOCIAL', fecha:'26/11/2026' },
    { id:'f2', proceso:'17232202600109', providencia:'OFICIO - INFORME PSICOLÓGICO', fecha:'26/11/2026' }
  ],
  datosAdicionales: [
    ['Condición de discapacidad',['NINGUNA','FÍSICA','INTELECTUAL','PSICOSOCIAL','AUDITIVA','VISUAL']],
    ['Nivel de instrucción',['NINGUNO','PRIMARIA','SECUNDARIA','SUPERIOR','POSGRADO']],
    ['Estado civil',['SOLTERO/A','CASADO/A','UNIÓN DE HECHO','DIVORCIADO/A','VIUDO/A']],
    ['Autoidentificación étnica',['MESTIZO/A','INDÍGENA','AFROECUATORIANO/A','MONTUBIO/A','BLANCO/A','OTRO']],
    ['Relación con la persona agresora',['CÓNYUGE','EX CÓNYUGE','CONVIVIENTE','EX CONVIVIENTE','PADRE/MADRE','HIJO/A','OTRO FAMILIAR']],
    ['Contexto de violencia',['VIOLENCIA EN LA PAREJA','VIOLENCIA INTRAFAMILIAR','VIOLENCIA EN EL ÁMBITO PÚBLICO']],
    ['Situación de embarazo',['NO','SÍ','NO APLICA']]
  ],
  instituciones: {
    'JUNTA CANTONAL': { nombre:'JUNTA CANTONAL DE PROTECCIÓN DE DERECHOS (EJEMPLO)', ruc:'1760000000001', dir:'AV. EJEMPLO N10-20 Y CALLE MODELO', correo:'junta.cantonal@ejemplo.gob.ec' },
    'FISCAL': { nombre:'FISCALÍA ESPECIALIZADA EN VIOLENCIA DE GÉNERO N° 3 (EJEMPLO)', ruc:'1760000000002', dir:'CALLE MODELO E4-15', correo:'fiscalia.vg3@ejemplo.gob.ec' },
    'TENENCIA POLÍTICA': { nombre:'TENENCIA POLÍTICA PARROQUIAL (EJEMPLO)', ruc:'1760000000003', dir:'PLAZA CENTRAL S/N', correo:'tenencia@ejemplo.gob.ec' },
    'COMISARÍA': { nombre:'COMISARÍA NACIONAL DE POLICÍA (EJEMPLO)', ruc:'1760000000004', dir:'AV. PRINCIPAL 123', correo:'comisaria@ejemplo.gob.ec' },
    'INTENDENCIA': { nombre:'INTENDENCIA GENERAL DE POLICÍA (EJEMPLO)', ruc:'1760000000005', dir:'AV. SECUNDARIA 456', correo:'intendencia@ejemplo.gob.ec' }
  }
};
