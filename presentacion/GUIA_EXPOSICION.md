# Guía de exposición — Proyecto final

10 diapositivas; tiempo orientativo: 7 min 55 s, incluida la demo.
El experimento de Proyecto 1 se resume únicamente en la diapositiva 4.
La autoría de todas las diapositivas sigue a cargo de Angel; las etiquetas indican quién expone.

## 1. De un modelo a un servicio público

**Jorge · 20 segundos.**

Nuestro proyecto final convierte la GRU del Proyecto 1 en un servicio web que se puede usar desde un navegador. Nos centraremos en qué entregamos, cómo lo desplegamos y cómo comprobamos su funcionamiento.

## 2. Qué resuelve y quién lo utiliza

**Jorge · 40 segundos.**

El usuario previsto es un analista que necesita priorizar transacciones para revisión. Recibe un puntaje de la transacción actual, acompañado por la versión del modelo. La política de revisión o bloqueo queda en el consumidor. La demo usa datos sintéticos, ventanas de una sola tarjeta y marcas de tiempo en días desde un origen fijo.

## 3. Qué hicimos para llevarlo a producción

**Jorge · 40 segundos.**

Dividimos el trabajo en dos etapas. El 11 de noviembre quedó el modelo con preparación causal, su validación, el cargador CPU y la API. El 13 quedaron la interfaz, Docker y la publicación en Render. Angel realizó la interfaz, el despliegue y toda la presentación. Antes de la entrega se cierra la evidencia fotográfica de uso y la entrega. La presentación oral ya fue realizada según el equipo.

## 4. Modelo reutilizado y validación resumida

**Jorge · 65 segundos.**

Reutilizamos B: una GRU de una capa con estado 64, sin cambiar la arquitectura. Antes de servirla corregimos una fuga: la ciudad base usaba transacciones futuras. Ahora utiliza solo las 19 previas, con la misma preparación al entrenar y predecir. Reentrenamos A, B y C. B obtuvo la mejor AUC-PR en validación. La hipótesis original de C exigía superar al mejor de A y B por al menos 0.02 y conservar la detección de B en dos mecanismos; no alcanzó el margen. Aunque C rindió algo mejor en prueba, no elegimos mirando prueba. El conjunto de prueba ya se usó en Proyecto 1: es una reevaluación, no una prueba inédita.

## 5. Arquitectura: entrenar fuera, servir en línea

**Jorge · 50 segundos.**

Fuera de línea generamos datos, preparamos ventanas, entrenamos y validamos. El resultado son pesos, escaladores, vocabularios y metadatos. En línea el cargador comprueba esos archivos y carga B una vez por proceso. FastAPI recibe la ventana y devuelve el puntaje; la misma aplicación sirve la interfaz. Docker empaqueta el servicio en Render. La operación se observa con health checks y registros JSON.

## 6. La API tiene un contrato claro

**Angel · 45 segundos.**

El consumidor envía transacciones de una misma tarjeta, de más antigua a más reciente. La última es la que se evalúa. Se acepta una ventana corta y categorías desconocidas. La respuesta es un puntaje y la versión del modelo, sin etiquetas ni decisión automática. Las entradas inválidas devuelven 422; health informa la disponibilidad. Ni entrenamos ni consultamos historial durante la petición.

## 7. Demo del servicio público

**Angel · 85 segundos.**

DEMO: abrir el enlace antes de empezar para despertar Render si está suspendido. Mostrar una legítima y calcular, luego F3, y finalmente poner un monto negativo para mostrar el 422. Señalar puntaje, umbral de referencia, versión e ID de solicitud. El umbral es una referencia de validación, no un bloqueo automático. Si falla la conexión, usar las capturas. No afirmar que detecta todos los fraudes.

## 8. Cómo comprobamos que funciona

**Angel · 45 segundos.**

La suite completa pasa 140 pruebas. Verificamos instalación desde cero y ejecución en Linux con Docker. En el servicio público los seis casos guardados reproducen sus puntajes dentro de 1e-6. La mediana de 280 milisegundos incluye la red del cliente; no es la inferencia pura. Las capturas y los logs están en el repositorio. La foto muestra a una persona usando la interfaz; no se le atribuye un puntaje ilegible.

## 9. Operación y límites conocidos

**Angel · 55 segundos.**

Hoy contamos con health checks, registros con fecha, ID, estado, duración y versión, sin guardar transacciones. La detección de deriva y la revisión periódica con etiquetas se dejan como propuesta; no están implementadas. El plan gratuito se suspende si no se usa y necesita despertar. Los datos son sintéticos, el puntaje no está calibrado y F4 no se detecta. Estas limitaciones acotan el uso a demostración y priorización, no a bloquear compras de un banco.

## 10. Conclusión: el modelo ya se puede utilizar

**Angel · 30 segundos.**

Entregamos un servicio público que reproduce las predicciones del modelo, valida las entradas y permite rastrear su operación. Recomendamos mantenerlo como demostración y señal de priorización. Para un uso bancario necesitamos validación con datos reales, calibración y monitoreo de deriva. Con esto cerramos y quedamos atentos a preguntas. Ambos debemos poder responder sobre todo el sistema.

## Reproducción

Instalar pptxgenjs y ejecutar desde la raíz:

```bash
node presentacion/generar_presentacion.js --pdf
```

El PDF se exporta con Google Chrome en modo headless y un perfil temporal aislado.
Indicar `CHROME_BIN` si Chrome no está en la ruta habitual de macOS.
PowerPoint y PDF se construyen a partir de la misma escena; las notas se incluyen en el PPTX.
Si no se dispone de Chrome, omitir `--pdf` y exportar el PowerPoint desde una herramienta de presentaciones.
