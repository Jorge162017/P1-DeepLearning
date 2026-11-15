// Presentacion del PROYECTO FINAL: el modelo de Proyecto 1 ocupa una sola diapositiva.
// npm install pptxgenjs
// node presentacion/generar_presentacion.js          # PowerPoint editable
// node presentacion/generar_presentacion.js --pdf    # tambien PDF con Google Chrome
// CHROME_BIN permite indicar el ejecutable de Chrome en otro sistema.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
const pptxgen = require('pptxgenjs');

const RAIZ = path.resolve(__dirname, '..');
const URL = process.env.URL_SERVICIO || 'https://riesgo-transaccional.onrender.com/';
const REPO = 'https://github.com/Jorge162017/P1-DeepLearning';
const leer = (p) => JSON.parse(fs.readFileSync(path.join(RAIZ, p), 'utf8'));
const metricas = leer('Proyecto1/artefactos/causal_v2/resumen_metricas.json');
const verificacion = leer('evidencias/verificacion_render.json');
const casos = leer('Proyecto1/artefactos/causal_v2/casos_inferencia.json');
const K = { tinta: '14213D', rojo: 'D62839', verde: '1B998B', ambar: 'A86A0B',
  texto: '1B1F24', suave: '566273', fondo: 'EEF2F7', blanco: 'FFFFFF', borde: 'D5DBE3', hielo: 'CADCFC' };
const slides = [];
const head = 'Georgia';
const font = 'Arial';

// Una misma escena de objetos produce el PPTX y el PDF. No se mantienen dos
// versiones del contenido ni se convierten las diapositivas en imagenes raster.
function texto(s, value, x, y, w, h, size = 16, more = {}) {
  s.items.push({ type: 'text', value, x, y, w, h, size, color: K.texto, ...more });
}
function caja(s, x, y, w, h, color = K.fondo, radius = true) {
  s.items.push({ type: 'rect', x, y, w, h, color, radius });
}
function foto(s, archivo, x, y, w, h) {
  const ruta = path.join(RAIZ, archivo);
  const b = fs.readFileSync(ruta);
  let iw, ih;
  const png = b.subarray(1, 4).toString() === 'PNG';
  if (png) { iw = b.readUInt32BE(16); ih = b.readUInt32BE(20); }
  else {
    // JPEG: dimensiones de su marcador de inicio de cuadro, sin transformar la foto.
    let i = 2;
    const sof = new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1]; i += 2;
      if (marker === 0xd8 || marker === 0xd9) continue;
      if (sof.has(marker)) { ih = b.readUInt16BE(i + 3); iw = b.readUInt16BE(i + 5); break; }
      const longitud = b.readUInt16BE(i);
      if (longitud < 2) break;
      i += longitud;
    }
    if (!iw || !ih) throw new Error(`No se pudieron leer dimensiones de ${archivo}`);
  }
  const escala = Math.min(w / iw, h / ih);
  s.items.push({ type: 'image', ruta, mime: png ? 'image/png' : 'image/jpeg', x: x + (w - iw * escala) / 2,
    y: y + (h - ih * escala) / 2, w: iw * escala, h: ih * escala });
}
function nueva(title, speaker, segundos, notes) {
  const s = { title, speaker, segundos, notes, items: [], background: K.blanco };
  slides.push(s);
  texto(s, title, .5, .28, 7.9, .65, 25, { bold: true, family: head, color: K.tinta });
  caja(s, 8.6, .4, .9, .3);
  texto(s, speaker, 8.6, .42, .9, .24, 9, { align: 'center', bold: true, color: K.tinta });
  texto(s, 'Proyecto final · Un modelo de Deep Learning en producción', .5, 5.23, 8.5, .2, 8, { color: K.suave });
  texto(s, String(slides.length), 9, 5.23, .5, .2, 8, { align: 'right', color: K.suave });
  return s;
}
function tarjeta(s, x, y, w, titulo, cuerpo, color = K.tinta, h = 2.0) {
  caja(s, x, y, w, h);
  caja(s, x, y, .06, h, color, false);
  texto(s, titulo, x + .2, y + .18, w - .4, .4, 17, { color, bold: true });
  texto(s, cuerpo, x + .2, y + .78, w - .4, h - .9, 15);
}
function banda(s, mensaje, y = 4.6, color = K.tinta) {
  caja(s, .5, y, 9, .44, color);
  texto(s, mensaje, .7, y + .09, 8.6, .28, 12, { color: K.blanco, bold: true, link: mensaje.startsWith('https://') ? mensaje : undefined });
}
function paso(s, x, y, w, titulo, subtitulo, fondo = K.fondo) {
  caja(s, x, y, w, .72, fondo);
  texto(s, titulo, x + .12, y + .1, w - .24, .27, 14, { bold: true,
    color: fondo === K.tinta ? K.blanco : K.tinta });
  texto(s, subtitulo, x + .12, y + .4, w - .24, .23, 10,
    { color: fondo === K.tinta ? K.hielo : K.suave });
}

// 1. Objetivo del final, no una repeticion del experimento.
let s = nueva('De un modelo a un servicio público', 'Jorge', 20,
  'Nuestro proyecto final convierte la GRU del Proyecto 1 en un servicio web que se puede usar desde un navegador. '
  + 'Nos centraremos en qué entregamos, cómo lo desplegamos y cómo comprobamos su funcionamiento.');
s.background = K.tinta;
s.items = [];
texto(s, 'PROYECTO FINAL', .65, .6, 8.7, .35, 12, { color: K.hielo, bold: true });
texto(s, 'De un modelo a un\nservicio público', .65, 1.35, 8.7, 1.5, 34,
  { color: K.blanco, bold: true, family: head });
texto(s, 'API + interfaz web + despliegue + evidencias', .65, 3.12, 8.7, .5, 20, { color: K.hielo });
caja(s, .65, 3.8, 8.7, .42, K.verde);
texto(s, URL, .85, 3.88, 8.3, .25, 12, { color: K.blanco, bold: true, link: URL });
texto(s, 'Jorge López · Angel Herrarte', .65, 4.45, 8.7, .35, 16, { bold: true, color: K.blanco });
texto(s, 'Deep Learning y Sistemas Inteligentes · Universidad del Valle · noviembre 2026',
  .65, 5.05, 8.7, .35, 11, { color: K.hielo });

// 2. Problematica y supuestos de uso.
s = nueva('Qué resuelve y quién lo utiliza', 'Jorge', 40,
  'El usuario previsto es un analista que necesita priorizar transacciones para revisión. '
  + 'Recibe un puntaje de la transacción actual, acompañado por la versión del modelo. '
  + 'La política de revisión o bloqueo queda en el consumidor. La demo usa datos sintéticos, '
  + 'ventanas de una sola tarjeta y marcas de tiempo en días desde un origen fijo.');
tarjeta(s, .5, 1.25, 2.87, 'Problema', 'Priorizar transacciones que requieren revisión de fraude.');
tarjeta(s, 3.57, 1.25, 2.87, 'Usuario', 'Analista de fraude que consulta una transacción y su historia reciente.', K.verde);
tarjeta(s, 6.64, 1.25, 2.86, 'Decisión', 'Apoya la revisión. El servicio no bloquea compras automáticamente.', K.rojo);
texto(s, 'Supuestos del servicio', .5, 3.65, 9, .35, 16, { color: K.tinta, bold: true });
texto(s, 'Datos sintéticos · 1 a 20 eventos de una tarjeta · orden cronológico\nTiempo en días desde un origen fijo · ejecución en CPU',
  .5, 4.13, 9, .68, 15, { color: K.suave });

// 3. Planificacion real: separar trabajo realizado y cierre pendiente.
s = nueva('Qué hicimos para llevarlo a producción', 'Jorge', 40,
  'Dividimos el trabajo en dos etapas. El 11 de noviembre quedó el modelo con preparación causal, '
  + 'su validación, el cargador CPU y la API. El 13 quedaron la interfaz, Docker y la publicación en Render. '
  + 'Angel realizó la interfaz, el despliegue y toda la presentación. Antes de la entrega se cierra '
  + 'la evidencia fotográfica de uso y la entrega. La presentación oral ya fue realizada según el equipo.');
tarjeta(s, .5, 1.3, 4.35, '11 nov · Jorge',
  'Preparación causal y modelos\nCargador CPU y API\nPruebas y reproducción limpia', K.tinta, 2.4);
tarjeta(s, 5.15, 1.3, 4.35, '13 nov · Angel',
  'Interfaz web y Docker\nPublicación y registros en Render\nPresentación final', K.verde, 2.4);
texto(s, 'Cierre de entrega', .5, 4.0, 9, .35, 16, { bold: true, color: K.tinta });
texto(s, 'Presentación realizada · evidencia de uso incorporada · entrega antes del 15 nov, 23:59',
  .5, 4.5, 9, .5, 14, { color: K.suave });

// 4. Unico resumen experimental; cumple modelo + hipotesis del enunciado.
s = nueva('Modelo reutilizado y validación resumida', 'Jorge', 65,
  'Reutilizamos B: una GRU de una capa con estado 64, sin cambiar la arquitectura. '
  + 'Antes de servirla corregimos una fuga: la ciudad base usaba transacciones futuras. '
  + 'Ahora utiliza solo las 19 previas, con la misma preparación al entrenar y predecir. '
  + 'Reentrenamos A, B y C. B obtuvo la mejor AUC-PR en validación. La hipótesis original de C '
  + 'exigía superar al mejor de A y B por al menos 0.02 y conservar la detección de B en dos mecanismos; '
  + 'no alcanzó el margen. Aunque C rindió algo mejor en prueba, no elegimos mirando prueba. '
  + 'El conjunto de prueba ya se usó en Proyecto 1: es una reevaluación, no una prueba inédita.');
texto(s, 'B: GRU de una capa, estado 64 → cabeza 32 → puntaje', .5, 1.17, 9, .4, 17,
  { color: K.tinta, bold: true });
const modelos = [['A · agregados', metricas.auc_pr.A.validacion, K.suave],
  ['B · servicio', metricas.auc_pr.B.validacion, K.verde],
  ['C · híbrido', metricas.auc_pr.C.validacion, K.suave]];
modelos.forEach(([titulo, valor, color], i) => {
  const x = .5 + i * 3.07;
  caja(s, x, 1.85, 2.86, 1.45);
  texto(s, titulo, x + .2, 2, 2.46, .3, 14, { bold: true, color });
  texto(s, valor.toFixed(3), x + .2, 2.42, 2.46, .6, 30, { bold: true, color, family: head });
});
texto(s, 'AUC-PR (average precision) en validación. C no alcanzó la mejora exigida de +0.02.',
  .5, 3.5, 9, .44, 13, { color: K.suave });
banda(s, 'Cambio para producción: ciudad base causal y preparación compartida entre entrenamiento e inferencia.');

// 5. Diagrama del sistema, incluida la preparacion/entrenamiento y monitoreo.
s = nueva('Arquitectura: entrenar fuera, servir en línea', 'Jorge', 50,
  'Fuera de línea generamos datos, preparamos ventanas, entrenamos y validamos. '
  + 'El resultado son pesos, escaladores, vocabularios y metadatos. '
  + 'En línea el cargador comprueba esos archivos y carga B una vez por proceso. '
  + 'FastAPI recibe la ventana y devuelve el puntaje; la misma aplicación sirve la interfaz. '
  + 'Docker empaqueta el servicio en Render. La operación se observa con health checks y registros JSON.');
caja(s, .5, 1.2, 3.2, 3.8);
texto(s, 'FUERA DE LÍNEA', .7, 1.38, 2.8, .3, 12, { bold: true, color: K.suave });
paso(s, .7, 1.95, 2.8, 'Datos y preparación causal', 'Generador sintético; ventanas de 20');
texto(s, '↓', 1.85, 2.68, .5, .3, 16, { align: 'center', color: K.suave });
paso(s, .7, 3.02, 2.8, 'Entrenamiento y validación', 'A, B y C; umbral en validación');
texto(s, '↓', 1.85, 3.75, .5, .3, 16, { align: 'center', color: K.suave });
paso(s, .7, 4.08, 2.8, 'Artefactos causal_v2', 'Pesos, escaladores, vocabularios', K.tinta);
texto(s, '→', 3.78, 4.3, .45, .35, 20, { color: K.tinta, bold: true });
caja(s, 4.35, 1.2, 5.15, 3.8, 'E7F5F3');
texto(s, 'EN LÍNEA · DOCKER EN RENDER', 4.55, 1.38, 4.75, .3, 12, { bold: true, color: K.verde });
paso(s, 4.55, 1.95, 2.1, 'Interfaz web', 'Navegador; mismo origen');
texto(s, '→', 6.69, 2.12, .45, .35, 20, { color: K.verde });
paso(s, 7.2, 1.95, 2.1, 'FastAPI', '/predict y /health', K.tinta);
texto(s, '↑', 7.95, 2.75, .5, .3, 16, { color: K.suave, align: 'center' });
paso(s, 7.2, 3.12, 2.1, 'Cargador B en CPU', 'Carga única; verifica integridad');
texto(s, '→', 4.6, 4.3, .4, .3, 16, { color: K.suave });
texto(s, 'Artefactos cargados al iniciar', 5.05, 4.4, 3.95, .3, 12, { color: K.suave });
texto(s, '↙', 6.65, 2.77, .45, .3, 18, { color: K.suave, align: 'center' });
texto(s, '↑', 7.95, 4.0, .5, .3, 16, { color: K.suave, align: 'center' });
paso(s, 4.55, 3.12, 2.1, 'Registros y salud', 'Logs de solicitudes y /health');

// 6. Contrato que convierte al modelo en un servicio.
s = nueva('La API tiene un contrato claro', 'Angel', 45,
  'El consumidor envía transacciones de una misma tarjeta, de más antigua a más reciente. '
  + 'La última es la que se evalúa. Se acepta una ventana corta y categorías desconocidas. '
  + 'La respuesta es un puntaje y la versión del modelo, sin etiquetas ni decisión automática. '
  + 'Las entradas inválidas devuelven 422; health informa la disponibilidad. '
  + 'Ni entrenamos ni consultamos historial durante la petición.');
tarjeta(s, .5, 1.25, 4.35, 'POST /predict · entrada',
  '1 a 20 transacciones ordenadas\nTiempo, monto, rubro, canal y ciudad\nSin etiquetas de fraude', K.tinta, 2.6);
tarjeta(s, 5.15, 1.25, 4.35, 'Respuesta · salida',
  'Puntaje de riesgo entre 0 y 1\nVersión del modelo\nID de solicitud para revisar el registro', K.verde, 2.6);
texto(s, 'GET /health: disponibilidad  ·  422: entrada inválida  ·  /docs: contrato interactivo',
  .5, 4.17, 9, .46, 14, { color: K.suave });
banda(s, 'Una sola aplicación sirve la API y la interfaz: mismo origen, sin un segundo servicio.');

// 7. Demo concreta, con capturas para respaldo.
s = nueva('Demo del servicio público', 'Angel', 85,
  'DEMO: abrir el enlace antes de empezar para despertar Render si está suspendido. '
  + 'Mostrar una legítima y calcular, luego F3, y finalmente poner un monto negativo para mostrar el 422. '
  + 'Señalar puntaje, umbral de referencia, versión e ID de solicitud. '
  + 'El umbral es una referencia de validación, no un bloqueo automático. '
  + 'Si falla la conexión, usar las capturas. No afirmar que detecta todos los fraudes.');
foto(s, 'evidencias/capturas/render_inicio.png', .5, 1.17, 5.15, 3.25);
foto(s, 'evidencias/capturas/render_resultado_f3.png', 5.9, 1.2, 3.6, 1.0);
texto(s, '1. Elegir un ejemplo y calcular.\n\n2. Consultar puntaje, versión e ID.\n\n3. Corregir un monto inválido (422).',
  5.9, 2.5, 3.6, 1.85, 15);
banda(s, URL, 4.6);

// 8. Evidencia de ingenieria, no repetir metricas de entrenamiento.
s = nueva('Cómo comprobamos que funciona', 'Angel', 45,
  'La suite completa pasa 140 pruebas. Verificamos instalación desde cero y ejecución en Linux con Docker. '
  + 'En el servicio público los seis casos guardados reproducen sus puntajes dentro de 1e-6. '
  + 'La mediana de 280 milisegundos incluye la red del cliente; no es la inferencia pura. '
  + 'Las capturas y los logs están en el repositorio. La foto muestra a una persona usando la interfaz; no se le atribuye un puntaje ilegible.');
const estadisticas = [['140', 'Pruebas automáticas aprobadas'], ['6 / 6', 'Casos dentro de tolerancia 1e-6'],
  [`${Math.round(verificacion.latencia_cliente_ms.mediana)} ms`, 'Mediana cliente–servicio, con red']];
estadisticas.forEach(([v, etiqueta], i) => {
  const x = .5 + i * 3.07;
  caja(s, x, 1.25, 2.86, 1.7);
  texto(s, v, x + .2, 1.45, 2.46, .6, 30, { family: head, bold: true, color: i === 1 ? K.verde : K.tinta });
  texto(s, etiqueta, x + .2, 2.2, 2.46, .5, 13, { color: K.suave });
});
texto(s, 'Código, pruebas, capturas y registros en GitHub.', .5, 3.35, 6.25, .7, 17,
  { color: K.tinta, bold: true });
texto(s, 'Instalación aislada  →  Docker Linux  →  Servicio público\nLos puntajes esperados se contrastan después de exportar y desplegar.',
  .5, 4.13, 6.25, .75, 13, { color: K.suave });
foto(s, 'evidencias/capturas/uso_externo.jpg', 7.05, 3.15, 2.45, 1.8);
texto(s, 'Foto de uso aportada el 14 nov', 6.95, 4.98, 2.55, .17, 8, { color: K.suave, align: 'center' });

// 9. Operacion real vs propuesta, sin prometer monitoreo inexistente.
s = nueva('Operación y límites conocidos', 'Angel', 55,
  'Hoy contamos con health checks, registros con fecha, ID, estado, duración y versión, sin guardar transacciones. '
  + 'La detección de deriva y la revisión periódica con etiquetas se dejan como propuesta; no están implementadas. '
  + 'El plan gratuito se suspende si no se usa y necesita despertar. '
  + 'Los datos son sintéticos, el puntaje no está calibrado y F4 no se detecta. '
  + 'Estas limitaciones acotan el uso a demostración y priorización, no a bloquear compras de un banco.');
tarjeta(s, .5, 1.25, 4.35, 'Implementado',
  '/health y health check de Render\nLogs: fecha, ID, estado, duración y versión\nSin almacenar transacciones', K.verde, 2.35);
tarjeta(s, 5.15, 1.25, 4.35, 'Límites',
  'Datos sintéticos y puntaje no calibrado\nF4 (goteo lento): no se detecta\nRender Free se suspende sin uso', K.rojo, 2.35);
texto(s, 'Propuesto para una siguiente etapa', .5, 3.94, 9, .35, 16, { color: K.tinta, bold: true });
texto(s, 'Monitoreo de deriva y desempeño con etiquetas reales; recalibrar o reentrenar cuando corresponda.',
  .5, 4.45, 9, .55, 14, { color: K.suave });

// 10. Decision que debe poder tomar el comite.
s = nueva('Conclusión: el modelo ya se puede utilizar', 'Angel', 30,
  'Entregamos un servicio público que reproduce las predicciones del modelo, valida las entradas y permite rastrear su operación. '
  + 'Recomendamos mantenerlo como demostración y señal de priorización. '
  + 'Para un uso bancario necesitamos validación con datos reales, calibración y monitoreo de deriva. '
  + 'Con esto cerramos y quedamos atentos a preguntas. Ambos debemos poder responder sobre todo el sistema.');
caja(s, .5, 1.25, 9, 1.35, K.tinta);
texto(s, 'Servicio público, reproducible y verificable.', .75, 1.62, 8.5, .6, 25,
  { family: head, color: K.blanco, bold: true });
texto(s, 'Recomendación', .5, 2.97, 9, .35, 17, { bold: true, color: K.verde });
texto(s, 'Mantener B como demostración y apoyo a la revisión.\nAntes de un uso bancario: datos reales, calibración y monitoreo de deriva.',
  .5, 3.45, 9, .8, 17);
texto(s, `Abrir demo: ${URL}`, .5, 4.45, 9, .25, 11, { color: K.verde, bold: true, link: URL });
texto(s, `Repositorio: ${REPO}`, .5, 4.83, 9, .25, 11, { color: K.suave, link: REPO });

// Renderizadores comunes.
const escape = (t) => String(t).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function html() {
  return `<!doctype html><html lang="es"><meta charset="utf-8"><title>Proyecto final</title>
<style>@page{size:10in 5.625in;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0}
.slide{position:relative;width:10in;height:5.625in;overflow:hidden;break-after:page;page-break-after:always;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.slide:last-child{break-after:auto;page-break-after:auto}.t{position:absolute;white-space:pre-wrap;line-height:1.16;overflow:visible}
</style><body>` + slides.map((s) => `<section class="slide" style="background:#${s.background}">` + s.items.map((b) => {
    const pos = `left:${b.x}in;top:${b.y}in;width:${b.w}in;height:${b.h}in;`;
    if (b.type === 'rect') return `<div style="position:absolute;${pos}background:#${b.color};border-radius:${b.radius ? '.07in' : '0'}"></div>`;
    if (b.type === 'image') return `<img alt="Captura del servicio público" style="position:absolute;${pos}" src="data:${b.mime};base64,${fs.readFileSync(b.ruta).toString('base64')}">`;
    const contenido = b.link ? `<a href="${escape(b.link)}" style="display:block;color:inherit;text-decoration:none">${escape(b.value)}</a>` : escape(b.value);
    return `<div class="t" style="${pos}font-family:${b.family || font};font-size:${b.size}pt;color:#${b.color};font-weight:${b.bold ? 'bold' : 'normal'};text-align:${b.align || 'left'}">${contenido}</div>`;
  }).join('') + '</section>').join('') + '</body></html>';
}
async function main() {
  const pres = new pptxgen();
  pres.defineLayout({ name: 'FINAL', width: 10, height: 5.625 });
  pres.layout = 'FINAL';
  pres.author = 'Jorge López y Angel Herrarte';
  pres.title = 'Proyecto final: de un modelo a un servicio público';
  pres.subject = 'API, interfaz, despliegue y validación de un servicio de Deep Learning';
  pres.lang = 'es-GT';
  pres.theme = { headFontFace: head, bodyFontFace: font };
  slides.forEach((scena) => {
    const slide = pres.addSlide();
    slide.background = { color: scena.background };
    scena.items.forEach((b) => {
      const pos = { x: b.x, y: b.y, w: b.w, h: b.h };
      if (b.type === 'rect') slide.addShape(b.radius ? pres.ShapeType.roundRect : pres.ShapeType.rect,
        { ...pos, radius: .07, rectRadius: .07, fill: { color: b.color }, line: { color: b.color, transparency: 100 } });
      else if (b.type === 'image') slide.addImage({ path: b.ruta, ...pos });
      else slide.addText(b.value, { ...pos, fontFace: b.family || font, fontSize: b.size,
        color: b.color, bold: !!b.bold, align: b.align || 'left', valign: 'top', margin: 0,
        breakLine: false, paraSpaceAfterPt: 0, fit: 'resize', transparency: 0,
        ...(b.link ? { hyperlink: { url: b.link } } : {}) });
    });
    slide.addNotes(`${scena.speaker} · ${scena.segundos} s\n${scena.notes}`);
  });
  const pptx = path.join(__dirname, 'presentacion_final.pptx');
  await pres.writeFile({ fileName: pptx });
  console.log(`Escrito ${path.relative(RAIZ, pptx)} (${slides.length} diapositivas)`);
  const duracion = slides.reduce((t, s) => t + s.segundos, 0);
  const notas = ['# Guía de exposición — Proyecto final', '',
    `10 diapositivas; tiempo orientativo: ${Math.floor(duracion / 60)} min ${duracion % 60} s, incluida la demo.`,
    'El experimento de Proyecto 1 se resume únicamente en la diapositiva 4.',
    'La autoría de todas las diapositivas sigue a cargo de Angel; las etiquetas indican quién expone.', '',
    ...slides.flatMap((s, i) => [`## ${i + 1}. ${s.title}`, '', `**${s.speaker} · ${s.segundos} segundos.**`, '', s.notes, '']),
    '## Reproducción', '', 'Instalar pptxgenjs y ejecutar desde la raíz:', '', '```bash',
    'node presentacion/generar_presentacion.js --pdf', '```', '',
    'El PDF se exporta con Google Chrome en modo headless y un perfil temporal aislado.',
    'Indicar `CHROME_BIN` si Chrome no está en la ruta habitual de macOS.',
    'PowerPoint y PDF se construyen a partir de la misma escena; las notas se incluyen en el PPTX.',
    'Si no se dispone de Chrome, omitir `--pdf` y exportar el PowerPoint desde una herramienta de presentaciones.', ''];
  fs.writeFileSync(path.join(__dirname, 'GUIA_EXPOSICION.md'), notas.join('\n'));
  if (process.argv.includes('--pdf')) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'p1-presentacion-'));
    const entrada = path.join(tmp, 'diapositivas.html');
    fs.writeFileSync(entrada, html());
    const chrome = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    const pdf = path.join(__dirname, 'presentacion_final.pdf');
    const proceso = spawnSync(chrome, ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      `--user-data-dir=${path.join(tmp, 'perfil')}`, '--no-pdf-header-footer', `--print-to-pdf=${pdf}`,
      pathToFileURL(entrada).href], { encoding: 'utf8', timeout: 60000 });
    if (proceso.error || proceso.status !== 0) throw new Error(proceso.error?.message || proceso.stderr);
    console.log(`Escrito ${path.relative(RAIZ, pdf)}`);
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
