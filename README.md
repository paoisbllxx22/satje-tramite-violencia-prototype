# e-SATJE · Trámite Web — prototipo navegable (solo front)

Recreación de la interfaz y la navegación descritas en
*SATJE – Trámite de causas de violencia: flujos, pantallas y design system*.
No tiene backend ni lógica de negocio: los datos son ficticios y viven en memoria (se reinician al recargar).

## Cómo abrirlo
- **Windows:** doble clic en `levantar.bat` → abre `http://localhost:8765/#/login`.
- **Cualquier sistema:** `python -m http.server 8765` en esta carpeta y abrir `http://localhost:8765/#/login`.
- También funciona abriendo `index.html` directamente.

Requiere internet solo para cargar Roboto y Material Icons.

## Flujos incluidos
| Flujo | Rol | Pantallas |
|---|---|---|
| F1 · Ingreso y bandeja En Despacho | Todos | P01, P02, P03 |
| F2 · Sorteo e ingreso por origen | Ventanilla, Abogado, Instituciones | P32, P33, P34 |
| F3 · Avoco y registro de medidas (borrador) | Ayudante / Secretario | P04, P05, P06, P07, P08, P20 |
| F4 · Revisión y aprobación del Juez | Juez | P04, P07–P17 |
| F5 · Detección temprana de riesgo | Todos | P18, P19 |
| F6 · Boletas de auxilio y medidas | Sistema / Juez | P08, P16, P20, P21, P22 |
| F7 · Notificación | Secretario | P23, P04, P05, P16 |
| F8 · Calificación de acusación particular | Ayudante / Juez | P24, P05, P25, P26, P16 |
| F9 · Datos adicionales | Todos | P05, P06, P27 |
| F10 · Oficios periciales | Secretario / Ayudante | P28, P29, P30, P31, P35, P16 |
| F11 · Recepción de informe pericial | Titular de la causa | P03, P20, P21, N01 |

Todo vive en una sola SPA. Las pantallas de F2 (`#/sorteos/ingreso`, `#/oficina/peticion-inicial`,
`#/oficina/solicitud-medidas`) representan sistemas externos y no se enlazan desde el menú del Trámite Web.

## Uso
- **Login (P01):** usuario `juez`, `secretario` o cualquier otro (= Ayudante judicial); contraseña cualquiera.
  `error` como contraseña muestra credenciales inválidas; usuario `sincargo` muestra cargo no habilitado.
- **Firma electrónica (P16):** cualquier dato; `error` en contraseña o PIN simula fallo.
- **Mapa del prototipo** (botón abajo a la izquierda): cambia de rol y salta a cualquier flujo F1–F11 o pantalla P01–P35 / N01.
  No forma parte del sistema especificado.

## Estructura
| Archivo | Contenido |
|---|---|
| `css/styles.css` | Tokens del design system (color, tipografía, elevación) y componentes |
| `js/core.js` | Enrutador por hash, modales, toasts, menús, campos Material, app bar y panel lateral |
| `js/data.js` | Datos de ejemplo ficticios |
| `js/screens-f1-bandeja.js` | P01, P02, P03, P18, P19, P23 |
| `js/screens-f3-tramite.js` | P04 (Actividades, Vista Previa, Datos Generales, Sujetos), P20, P21 |
| `js/screens-dialogs.js` | P05–P17, P24–P27 |
| `js/screens-f10-oficios.js` | P28–P31, P35 |
| `js/screens-f2-sorteo.js` | P32, P33, P34 |
| `js/screens-docs.js` | P22 (boleta A4), N01 (correo al perito) |
| `js/proto-nav.js` | Mapa del prototipo |

Los estilos heredados que el documento describe (diálogo PrimeFaces de P12, banda DESTINO `#00FF00` de P11,
títulos serif de P08/P14) se reprodujeron tal cual, como pide el documento.
