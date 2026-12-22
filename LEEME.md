# Remate: guía para subirlo (GitHub + Supabase)

Remate es una app para entrenar voleibol de sala con chavos de prepa, del primer toque al nivel competitivo. Se instala en el celular como Escuadra (PWA). Esta es la **versión 3.48.0** (el número se ve en la entrada, en *Ajustes → Acerca de Remate* y en *Novedades*): el núcleo (jugadores, niveles, ejercicios, entrenamientos y asistencia), **partidos con estadística en vivo, rotaciones, side-out y break point, mapa de saque y ataque y video**, **convocatoria**, **ayudantes** (capitán y asistente adulto), **pruebas físicas**, **insignias**, **planeador de temporada**, **avisos** (en la app, WhatsApp y notificación al celular), **reportes imprimibles**, tu **laboratorio** (salto vertical, visión de juego y coaching), **En casa** con tareas por jugador, tu lista privada de **Mejoras**, **equipos A y B**, **torneos de eliminación directa con cuadro**, **lectura de carteles desde una imagen**, **jugadores comodín**, **tu propio perfil de jugador**, **Gym** (rutinas de pesas según el objetivo y registro de cargas), **jugadores en varios equipos**, **manuales en PDF** para jugadores y entrenador (en *Ayuda*), **medir con video** (salto, salto en profundidad, 10 m y prueba T, sin apps de paga), **lista de asistencia con QR**, **captura del rival** con scouting automático, **calendario para todo** (entrenos, partidos, torneos, gym y laboratorio) y, desde la 3.8, **código abierto en hasta 3 lugares** (para que en iPhone no lo vuelvan a pedir), **gym de 1 a 6 días**, **entreno sugerido después del partido**, **alineación sugerida**, **reto del equipo**, **lista con QR abierta por ayudantes** **despegue y aterrizaje automáticos** en Medir con video y, desde la 3.9, **dibujos animados de cada ejercicio**, **Modo cancha parte por parte**, **recordatorios automáticos**, **carga semanal**, **videos de técnica** y **captura con dos celulares**, desde la 3.10, **azar y equipos de entrenamiento** (dado, 6 vs 6 y cascaritas parejas) desde la 3.11, **fecha de nacimiento** y **Remate Fit** (zona de adultos con gym, peso, medidas y pasos) desde la 3.12, **comida y recetas en Remate Fit** (plan en calorías, macros y porciones del SMAE, 40 recetas mexicanas, lista del súper, antes y después de entrenar y suplementos) y, desde la 3.13, **hora de los partidos**, **ligas con días y horarios fijos** (programar varios partidos de un jalón), **categorías por edad** y **rutinas de gym personalizables** (con sesión libre) y, desde la 3.14, **39 máquinas y poleas** de gym comercial, con su dibujo esquemático, desde la 3.15, **leer la báscula y los pasos desde una captura** y, desde la 3.16, **gráficas de todo en Remate Fit** (pasos, cardio, peso, gym, voleibol y comida por semana, mes, 3 meses o año), **corregir cualquier día**, **la semana de Google Fit de un jalón**, la **frase del día** y, desde la 3.17, **compartir o imprimir** rutinas de gym (también de menores y personalizadas), de Remate Fit y el plan de comida (PDF, texto para WhatsApp y enlace para que otro use la rutina) y, desde la 3.18, **Remate Fit a tu medida** (rutina por día de la semana, plantillas, armar por músculos, buscador con nombres del gym, ejercicios propios, temporizador de descanso, récords y regreso gradual) y, desde la 3.21, **Aprende** (teoría y práctica por fundamento o posición), la **Pizarra** de partido (tu equipo y el rival en la cancha, flechas, rotaciones y jugadas animadas) y **notificaciones con prueba y diagnóstico** (más recordatorio de gym, aviso por 2 faltas seguidas y resumen del lunes) y, desde la 3.22, **plan de entreno con un toque**, **panel del grupo**, **reporte para la familia** (para imprimir o mandar por WhatsApp) y **ranking con retos de la semana** y, desde la 3.23, **lesiones con regreso por fases**, **scouting en 1 minuto**, **video con dibujos** y **uso sin internet de verdad** y, desde la 3.24, **teoría visual** (infografías de zonas, rotación, posiciones, sistemas, recepción y fundamentos paso a paso) y, desde la 3.25, **Remate Fit con rutina que cambia cada semana** (pierna en días fijos), **42 ejercicios nuevos** de pantorrilla, tibial, antebrazo, trapecio y glúteo con su muñequito y **Cardio** (zonas, tu semana de cardio y cronómetro de intervalos) y, desde la 3.26, **Conoce a tus jugadores** (posición ideal, mente en la cancha, motivación, rol, cómo corregirlos y su retroalimentación sobre tus entrenos). Sin configurar nada, abre en **modo demo** con datos de ejemplo.

> **¿Ya subiste una versión anterior?** Salta a la sección **0. Actualizar desde una versión anterior**.
>
> **3.48.0 (desde la 3.47.x):** SQL opcional `sql/v3.48-sync.sql` (también al final de `sql/instalar.sql`): agrega `updated_at` a cada tabla para la carga rápida; sin él la app funciona igual que antes. Buscador (`js/views/buscar.js`), Estado de la app (`js/views/estado.js`), Más por secciones con fijados, Reglas de mi liga (Ajustes), contador de cambios y tiempos en la captura, lección y reto «Reglas 2026», avisos de revisión del mes y reto de la semana (función `recordatorios` 3.48.0). Carpeta nueva `herramientas/` con las pruebas y la fuente de los manuales (no se instala en los celulares).
>
> **3.47.0 (desde la 3.46.x):** sin SQL. Reglamento 2026 (descargas oficiales y resumen de cambios) y Teoría actualizada. Archivos nuevos: `js/views/reglamento.js`, `js/content/reglamento.js` y `reglamento/cambios-2026.pdf`; cambian `js/content/teoria.js`, `js/content/coaching.js`, `js/views/teoria.js`, `js/views/mas.js`, `js/views/ayuda.js`, `js/main.js` y `js/icons.js`. La versión completa son 172 archivos.
>
> **3.46.2 (desde la 3.46.1):** sin SQL. Remate Fit hasta arriba en Más. Cambian `js/views/mas.js`, la versión, `sw.js`, LEEME y los manuales.
>
> **3.46.1 (desde la 3.46.0):** arreglo de la pantalla de Remate Fit que se recargaba sola. **SQL recomendado:** `sql/v3.46.1-fit-espacio.sql` (más espacio para el perfil de Remate Fit; sin él la app funciona, pero el menú del mes puede no caber). Cambian `js/store.js`, `js/views/fit.js`, `js/views/fit-mes.js`, `js/views/fit-comida.js` y `sql/instalar.sql`.
>
> **3.46.0 (desde la 3.45.x):** sin SQL. Revisión del mes, peso meta sin perder músculo, ajuste del plan, menú del mes que se arma solo cada lunes y lector de OKOK (vista Detalles) arreglado. Archivo nuevo: `js/views/fit-mes.js`; cambian `js/views/fit.js`, `js/views/fit-comida.js`, `js/views/fit-bascula.js` y `js/content/menu.js`. La versión completa son 168 archivos.
>
> **3.45.0 (desde la 3.44.x):** sin SQL. Tu rutina de Remate Fit en el calendario (Google Calendar día por día o archivo .ics). Cambian `js/views/fit.js` y `js/views/sheets-session.js`. La versión completa son 167 archivos.
>
> **3.44.0 (desde la 3.43.x):** sin SQL (el de la 3.41 sigue pendiente si no lo has corrido). Mapa muscular (Remate Fit y gym del equipo), zonas de enfoque, puntaje de fuerza relativo a tu peso y «Tu plan está listo». Archivos nuevos: `js/views/mapa-muscular.js` y `js/views/fit-fuerza.js`; cambian `js/content/fit.js`, `js/views/fit.js`, `js/views/gym.js` y `css/views.css`. La versión completa son 167 archivos.
>
> **3.43.0 (desde la 3.42.x):** sin SQL (el de la 3.41 sigue pendiente si no lo has corrido). Última tanda del plan: rachas, reto semanal por nivel y «cómo le fue a tu grupo» en el Inicio del jugador; calentamiento de pierna, carga total con tu Remate Fit y saltos de la semana en Fit. Archivos nuevos: `js/views/inicio-extra.js` y `js/views/fit-semana.js`; cambian `js/views/inicio.js`, `js/views/ranking.js`, `js/views/fit.js`, `js/content/gym.js` y `css/views.css`. La versión completa son 165 archivos.
>
> **3.42.0 (desde la 3.41.x):** sin SQL (si no has corrido el de la 3.41, sigue pendiente para los ayudantes). Metas por jugador, reporte del mes para las familias y video lado a lado. Las metas se guardan en los ajustes del grupo. Archivos nuevos: `js/views/metas.js` y `js/views/video-lado.js`; cambian `js/main.js`, `js/views/jugador.js`, `js/views/inicio.js`, `js/views/reportes.js`, `js/views/tecnica.js`, `js/views/mas.js` y `css/views.css`. La versión completa son 163 archivos.
>
> **3.41.0 (desde la 3.40.x): ⚠️ LLEVA SQL NUEVO.** Corre en Supabase (SQL Editor → pega todo → Run) el archivo `sql/v3.41-ayudantes.sql` (también quedó al final de `sql/instalar.sql`; es seguro correrlo más de una vez y no borra nada). Sin él, la app funciona igual que antes, pero los ayudantes no pueden dar el entreno, cambiar entrenos ni mandar avisos. Ayudantes con función (Lista y partidos, Da el entreno, Entrenador suplente o Personalizado) y Tanda 4 (15 ejercicios: pocos jugadores, calentamientos con balón y grupos de 20 o más). Archivos nuevos: `js/views/ayudantes.js`, `js/content/ex-tanda4.js` y `sql/v3.41-ayudantes.sql`; cambian `js/store.js`, `js/main.js`, `js/views/ajustes.js`, `js/views/asistir.js`, `js/views/avisos.js`, `js/views/court-mode.js`, `js/views/biblioteca.js`, `js/views/del-dia.js`, `js/views/sugerido.js`, `js/views/plan-toque.js`, `js/content/exercises.js` y `sql/instalar.sql`. La versión completa son 161 archivos.
>
> **3.40.0 (desde la 3.39.x):** sin SQL. Favoritos, más usados, filtro por número de jugadores, compartir ejercicio como imagen y diagrama paso a paso. Archivo nuevo: `js/views/biblioteca.js`; cambian `js/views/ejercicios.js`, `js/views/ejercicio.js`, `js/icons.js` y `css/views.css`. La versión completa son 158 archivos.
>
> **3.39.0 (desde la 3.38.x):** sin SQL. Alineaciones guardadas, las 6 rotaciones, rotaciones en la temporada y plan de saque. Las alineaciones se guardan en los ajustes del grupo (`groups.settings`, que ya existe). Archivo nuevo: `js/views/alineaciones.js`; cambian `js/main.js`, `js/views/partidos.js`, `js/views/partido-capture.js`, `js/views/partido-summary.js` y `css/views.css`. La versión completa son 157 archivos.
>
> **3.38.0 (desde la 3.37.x):** sin SQL. Programa «Desde cero» (8 clases y Torneo exprés de 4) y 11 ejercicios de iniciación. Archivos nuevos: `js/content/ex-cero.js`, `js/content/desde-cero.js` y `js/views/desde-cero.js`; cambian `js/main.js`, `js/icons.js`, `js/content/exercises.js`, `js/content/templates.js`, `js/views/sesiones.js`, `js/views/ejercicios.js`, `js/views/sesion.js`, `js/views/sheets-session.js`, `js/views/temporada.js`, `js/views/condiciones.js`, `js/views/del-dia.js`, `js/views/sugerido.js`, `js/views/plan-toque.js` y `css/views.css`. La versión completa son 156 archivos.
>
> **3.37.0 (desde la 3.36.x):** sin SQL. Varios grupos en la misma cuenta (Ajustes → «Tus grupos»). Archivo nuevo: `js/views/multigrupo.js`; cambian `js/store.js`, `js/views/ajustes.js`, `js/views/hoy.js`, `js/views/mas.js` y `css/views.css`. Los grupos nuevos se guardan en la tabla `groups` que ya existe. Con un solo grupo todo funciona igual que antes. La versión completa son 153 archivos.
>
> **3.36.0 (desde la 3.35.x):** sin SQL. Plantillas propias, voz en modo cancha, «Hoy tengo…» con ajuste a la asistencia y temporada conectada. Archivo nuevo: `js/views/condiciones.js`. Se guarda en los ajustes del equipo (`settings.my_templates`, `settings.cond`). La versión completa son 152 archivos.
>
> **3.35.0 (desde la 3.34.x):** sin SQL. Revisión de instalación (archivo nuevo `js/diagnostico.js`), sw.js que no mezcla versiones, y pantalla para la cancha al sol. La versión completa son 151 archivos. **Después de subir, abre Ajustes → «Revisar instalación».**
>
> **Subir sin errores con GitHub Desktop (recomendado):**
> 1. Instala GitHub Desktop en tu computadora (desktop.github.com) e inicia sesión con tu cuenta.
> 2. File → Clone repository → elige `remate` → Clone. Te crea una carpeta `remate` en tu computadora.
> 3. Descomprime el ZIP de «cambios» y copia su contenido **encima** de esa carpeta (acepta reemplazar). Las carpetas `js`, `css`, `manuales` se juntan solas.
> 4. En GitHub Desktop verás la lista de archivos cambiados: escribe «Remate 3.35.0» abajo a la izquierda → Commit to main → Push origin.
> 5. Espera 1 o 2 minutos y en Remate abre Ajustes → «Revisar instalación».
>
> **3.34.0 (desde la 3.33.x):** sin SQL. Progresión de cada ejercicio (`progressionOf` en exercises.js), peor rotación de los partidos al entreno (`weakRotation`, `rotationToNext` en plan-toque.js) y semana con un toque (`semanaSheet` en del-dia.js). Sin archivos nuevos; la versión completa son 150 archivos.
>
> **3.33.0 (desde la 3.32.x):** sin SQL. Marcador del ejercicio («¿Cómo salió?» en modo cancha, guardado en el plan: `b.res`) y modo cancha por grupo (también para el asistente o capitán en Asistir; solo ver). Sin archivos nuevos; la versión completa son 150 archivos. «remate-v3.33.0-cambios.zip» trae todo desde la 3.29.
>
> **3.32.0 (desde la 3.31.x):** sin SQL. Biblioteca, tanda 3: 24 ejercicios de Avanzado (Avanzado pasa de 27 a 51; la biblioteca llega a 121). Archivo nuevo: `js/content/ex-avanzado.js`. La versión completa son 150 archivos. «remate-v3.32.0-cambios.zip» trae lo de la 3.30, 3.31 y 3.32 juntos (para quien está en la 3.29).
>
> **3.31.0 (desde la 3.30.x):** sin SQL. Biblioteca, tanda 2: 24 ejercicios de Intermedio (Intermedio pasa de 37 a 61; la biblioteca de 73 a 97). Sube los archivos de «remate-v3.31.0-cambios.zip». Archivo nuevo: `js/content/ex-intermedio.js`. La versión completa son 149 archivos. **Si no subiste la 3.30.0**, sube también sus archivos (o la versión completa).
>
> **Cómo subir sin que se revuelvan las carpetas:** en GitHub entra primero a la carpeta (por ejemplo `js/views`) y ahí usa «Add file → Upload files» con los archivos de esa carpeta; o, desde la computadora, arrastra las carpetas completas (`js`, `css`, `manuales`) en la raíz.
>
> **3.30.0 (desde la 3.29.x):** sin SQL. Biblioteca, tanda 1: 24 ejercicios de Principiante (Principiante pasa de 28 a 52; la biblioteca de 49 a 73). Sube los archivos de «remate-v3.30.0-cambios.zip». Archivo nuevo: `js/content/ex-principiante.js`. La versión completa son 148 archivos.
>
> **3.29.0 (desde la 3.28.x):** sin SQL. Entreno del día por nivel (Principiante / Intermedio / Avanzado) en Ejercicios y en Hoy. Sube los archivos de «remate-v3.29.0-cambios.zip». Archivo nuevo: `js/views/del-dia.js`. La versión completa son 147 archivos. No guarda nada nuevo: el plan se pone en el entrenamiento como cualquier otro (y con `alt` si va en dos grupos).
>
> **3.28.0 (desde la 3.27.x):** sin SQL. Entreno con dos grupos (A que empieza, B avanzado) y biblioteca visual por Principiante / Intermedio / Avanzado. Sube los archivos de «remate-v3.28.0-cambios.zip». Archivo nuevo: `js/views/grupos.js`. La versión completa son 146 archivos. La división se guarda en los ajustes del equipo (`settings.split`, por entrenamiento, se borra sola a los 90 días) y el ejercicio distinto del grupo B en el bloque del plan (`alt: { ex }`); los planes viejos no cambian.
>
> **3.27.0 (desde la 3.26.x):** sin SQL. Kilos o libras al anotar el gym. Sube los archivos de «remate-v3.27.0-cambios.zip». Archivo nuevo: `js/peso.js`. La versión completa son 145 archivos. Los pesos se siguen guardando en kilos (si el jugador anotó en libras, la serie lleva `u: 'lb'`); la unidad que eligió para cada ejercicio se recuerda en su celular.

> **3.26.0 (desde la 3.25.x):** **sí lleva SQL**: en Supabase → SQL Editor pega y corre el bloque «REMATE · v3.26» del final de `sql/instalar.sql` (se puede correr varias veces; no borra nada). Crea la tabla `player_surveys` (tests y retroalimentación; cada jugador solo escribe y lee las suyas, el entrenador ve las de sus jugadores, los ayudantes no) y agrega «alcance de pie» y «envergadura» a las pruebas físicas. Mientras no lo corras, la app funciona igual y avisa que falta. Sube los archivos de «remate-v3.26.0-cambios.zip». Archivos nuevos: `js/content/perfiles.js`, `js/views/perfiles.js` y `js/views/conoceme.js`. La versión completa son 144 archivos.

> **3.25.0 (desde la 3.24.x):** sin SQL y sin cambios en Supabase. Sube los archivos de «remate-v3.25.0-cambios.zip». Archivos nuevos: `js/content/cardio.js`, `js/views/cardio.js` y `js/content/movimientos-fit.js`. La versión completa son 141 archivos. La rutina que cambia cada semana y la edad para las zonas de cardio se guardan en el perfil de Remate Fit (la tabla `fit_profiles` que ya existe); el cardio se sigue anotando como minutos del día, igual que antes. Las rutinas fijas y personalizadas no cambian.

> **3.24.0 (desde la 3.23.x):** sin SQL y sin cambios en Supabase. Sube los archivos de «remate-v3.24.0-cambios.zip». Archivo nuevo: `js/views/infografia.js`. La versión completa son 138 archivos. Las lecciones, los quizzes y el avance de cada jugador no cambian; solo se ven más visuales.

> **3.23.1 (arreglo):** sin SQL. El entrenador ahora tiene «Activar notificaciones» en Ajustes (hasta arriba: «Notificaciones en este celular»). La función `recordatorios` tiene una versión nueva (con CORS) para que «Estado de las notificaciones» pueda revisarla desde el celular: en Edge Functions → recordatorios → Code, pega `supabase/functions/recordatorios/index.ts` → Deploy (y deja «Verify JWT» apagado).

> **3.23.0 (desde la 3.22.x):** **sí lleva SQL**: en Supabase → SQL Editor pega y corre el bloque «REMATE · v3.23 — Lesiones» que está al final de `sql/instalar.sql` (o el archivo completo: se puede correr las veces que quieras y no borra nada). Crea la tabla `injuries`; solo la ven el entrenador y el propio jugador (los ayudantes no). Sin ese bloque todo lo demás funciona y Lesiones avisa que falta. Las funciones de Supabase no cambian. Sube los archivos de «remate-v3.23.0-cambios.zip». Archivos nuevos: `js/content/lesiones.js`, `js/views/lesiones.js`, `js/views/scout-rapido.js` y `js/views/video-dibujo.js`. La versión completa son 137 archivos. Para que la app se descargue completa sin internet no hay que hacer nada: al abrirla con internet después de subir los archivos, se guarda sola (Ajustes → Usar sin internet lo confirma).

> **3.22.0 (desde la 3.21.x):** sin SQL y sin cambios en las funciones de Supabase (el ranking y los retos de la semana se guardan en los ajustes del grupo). Sube los archivos de «remate-v3.22.0-cambios.zip». Archivos nuevos: `js/views/plan-toque.js`, `js/views/panel.js` y `js/views/ranking.js`. La versión completa son 133 archivos. Si no subiste la 3.21, este ZIP trae también lo de la 3.21 (incluido el arreglo de la captura de partidos); en ese caso haz también los pasos de las funciones de la 3.21.

> **3.21.0 (desde la 3.20.x):** sin SQL (las jugadas de la Pizarra se guardan en los ajustes del grupo). Sube los archivos de «remate-v3.21.0-cambios.zip». Archivos nuevos: `js/content/aprende.js`, `js/views/aprende.js` y `js/views/pizarra.js`. La versión completa son 130 archivos. **Además, en Supabase hay que actualizar 2 funciones** (no es SQL, es pegar código):
>
> 1. **`avisos`:** Edge Functions → `avisos` → Code → borra todo, pega `supabase/functions/avisos/index.ts` → Deploy. Esta sí lleva **«Verify JWT» encendido** (como ya la tenías). Sin esto, «Mandarme una prueba» te dice que la función es de antes de la 3.21.
> 2. **`recordatorios`:** primero revisa en Edge Functions si existe con ese nombre exacto. Si en su lugar ves una llamada `rapid-handler` (Supabase le pone un nombre al azar si no lo cambias al crearla), ábrela: si su código empieza con «Remate · función "recordatorios"», es esa. Bórrala (Details → Delete function) y crea una nueva: Deploy a new function → Via Editor → **nombre `recordatorios`** → pega `supabase/functions/recordatorios/index.ts` → Deploy → Details → **apaga «Verify JWT»** → Save. Si ya existe `recordatorios`, solo Code → pega → Deploy.
> 3. **Revisa que pg_cron la llame:** SQL Editor → `select jobname, schedule, active from cron.job;` Debe salir `remate-recordatorios`, `*/15 * * * *`, `true`. Si no sale nada, pega y corre `sql/recordatorios.sql` (es el mismo de la 3.9: no es SQL nuevo).
> 4. **En cada celular:** Ajustes → «Activar notificaciones» (en iPhone, primero instala Remate en la pantalla de inicio y ábrela desde ese ícono). Luego **«Mandarme una prueba»**: debe llegar en segundos.
> 5. **Si algo falla:** Ajustes → **«Estado de las notificaciones»** te dice qué pieza falta. Para ver si cron corre: `select status, return_message, start_time from cron.job_run_details order by start_time desc limit 5;` (debe decir `succeeded`; eso solo dice que cron hizo la llamada). Para ver qué contestó la función: `select status_code, content, created from net._http_response order by created desc limit 5;` → `200` y `{"ok":true,...}` es que todo bien; `404` es que la función no se llama `recordatorios`; `401` es que «Verify JWT» sigue encendido.

> **3.20.0 (desde la 3.19.x):** sin SQL (los convocados y «Entrena conmigo aparte» se guardan en los ajustes del grupo, que ya existen). Sube los archivos de «remate-v3.20.0-cambios.zip» (trae también lo de la 3.19, por si no la subiste). Archivo nuevo: `js/views/activo.js` (Modo activo y Circuito exprés). La versión completa son 127 archivos.

> **3.19.1:** arreglo de la hoja impresa del plan de comida (la lista del súper se encimaba con el pie). Sin SQL: sube los archivos de «remate-v3.19.1-cambios.zip». Si no subiste la 3.19.0, ese ZIP trae también todo lo de la 3.19.0.

> **3.19.0 (desde la 3.18.x):** sin SQL (el menú y los datos nuevos de la báscula se guardan en `fit_profiles` y `fit_logs`, que ya existen). Sube los archivos de «remate-v3.19.0-cambios.zip». Archivo nuevo: `js/content/menu.js`. La versión completa son 126 archivos. Si todavía no subiste la 3.18, sube primero la 3.18 o usa el ZIP completo.

> **3.18.0 (desde la 3.17.x):** sin SQL. Sube los archivos de «remate-v3.18.0-cambios.zip». Archivo nuevo: `js/content/musculos.js`. La versión completa son 125 archivos. Todo lo nuevo se guarda en el perfil de Remate Fit de cada adulto (la columna `data` que ya existe): sus días de la semana, su semana (voleibol y entrenos que da), sus ejercicios propios y el regreso gradual.

> **3.17.0 (desde la 3.16.x):** sin SQL. Sube los archivos de «remate-v3.17.0-cambios.zip». Archivos nuevos: `js/views/compartir.js` y `js/views/imprimir.js`. Si todavía no subiste la 3.16 (o la 3.15), sube mejor la versión completa (124 archivos). El enlace para usar una rutina lleva la rutina dentro del mismo enlace (no se guarda nada en Supabase); la rutina de Gym que alguien usa se guarda en su celular, como la que arma él.

> **3.16.0 (desde la 3.14.x o la 3.15.x):** sin SQL. Sube los archivos de «remate-v3.16.0-cambios.zip»; trae también lo de la 3.15, así que sirve aunque no hayas subido la 3.15. Archivos nuevos: `js/views/fit-graficas.js`, `js/views/frase.js` y `js/content/frases.js` (y `js/views/fit-bascula.js`, si no tenías la 3.15). El cardio se guarda en el mismo registro diario de los pasos (no hay tabla nueva). La frase del día se guarda por celular: si no la quieres, Ajustes → Pantalla. La versión completa son 122 archivos.

> **3.15.0 (desde la 3.14.x):** sin SQL. Sube los archivos de «remate-v3.15.0-cambios.zip» (`js/views/fit-bascula.js` es nuevo). La versión completa son 119 archivos. Nota: no se puede leer Google Fit directo (Google cerró ese acceso a apps nuevas y lo apaga a fines de 2026; Health Connect solo funciona con apps instaladas de Android), por eso se lee una captura.
>
> **3.14.1:** dibujos esquemáticos de las máquinas. Sin SQL: sube los archivos de «remate-v3.14.1-cambios.zip» (`js/content/maquinas-dibujos.js` es nuevo). Son 118 archivos en la versión completa.
>
> **Para pasar a la 3.14.0 (desde la 3.13.0):** **no hay SQL**. Sube en un arrastre los archivos de «remate-v3.14.0-cambios.zip» (`js/content/maquinas.js` es nuevo). Si vienes de antes de la 3.13, primero sigue los pasos de la 3.13.0 (su SQL) y sube la versión completa (117 archivos: todo menos `js`, y luego `js`).
>
> **Para pasar a la 3.13.0 (lo haces tú, en este orden):**
> 1. **SQL:** en Supabase, SQL Editor → New query → pega **solo el último bloque** de `sql/instalar.sql`, el que empieza con «REMATE · v3.13» (también viene aparte como `remate-v3.13-sql.sql`) → Run. Agrega la hora de inicio y término de los partidos, los días y horarios de juego de los torneos y su categoría por edad. Los partidos que ya traían «Hora: 20:00» en la nota pasan solos a la hora nueva. Se puede correr las veces que quieras.
> 2. **GitHub en un arrastre:** los archivos de «remate-v3.13.0-cambios.zip» (son 28; tres son nuevos: `js/horarios.js`, `js/content/categorias.js` y `js/views/rutina-editor.js`). Si vienes de antes de la 3.12, sube la versión completa (116 archivos: todo menos `js`, y luego `js`).
> 3. **Opcional, funciones de Supabase:** para que la *suscripción* del calendario lleve la hora del partido y el recordatorio al celular llegue antes del partido (y no a las 8:00), reinstala `calendario` y `recordatorios`: Supabase → Edge Functions → la función → Code → pega su `index.ts` de `supabase/functions/` → Deploy (deja **apagado «Verify JWT»**, como estaba). Si no lo haces, todo sigue funcionando como antes; el botón «Agregar al calendario» ya lleva la hora sin esto.
> 4. Si subes los archivos antes del SQL no se rompe nada: no aparecen los campos de hora, horarios ni categoría del torneo. Las categorías en Jugadores y las rutinas personalizadas no necesitan el SQL.
>
> **Para pasar a la 3.12.0 (desde la 3.11.0):** **no hay SQL nuevo** (las comidas se guardan en `fit_logs`, que ya existe desde la 3.11). Sube en un arrastre los 15 archivos de «remate-v3.12.0-cambios.zip»: `js/content/nutricion.js`, `js/content/recetas.js` y `js/views/fit-comida.js` (nuevos), `js/views/fit.js`, `js/views/mas.js`, `js/views/ayuda.js`, `js/views/sheets-player.js`, `js/demo.js`, `js/icons.js`, `js/version.js`, `css/views.css`, `sw.js`, `LEEME.md` y los dos manuales de `manuales/`. Si vienes de antes de la 3.11, primero sigue los pasos de la 3.11.0 de abajo (el SQL) y sube la versión completa (ahora son 113 archivos: todo menos `js`, y luego `js`).
>
> **Para pasar a la 3.11.0 (lo haces tú, en este orden):**
> 1. **SQL:** en Supabase, SQL Editor → New query → pega **solo el último bloque** de `sql/instalar.sql`, el que empieza con «REMATE · v3.11» (o todo el archivo; se puede correr las veces que quieras) → Run. Agrega la fecha de nacimiento y el permiso de Remate Fit a cada jugador (con un candado: solo mayores de 18), y las tablas `fit_profiles` y `fit_logs` con sus permisos (cada adulto lo suyo; el entrenador, solo si se lo comparten).
> 2. **GitHub en dos partes** (son 110 archivos): 1) todo **menos** la carpeta `js` → Commit changes; 2) la carpeta `js` completa → Commit changes. O sube solo los archivos de «remate-v3.11.0-cambios.zip» en un arrastre.
> 3. Si subes los archivos antes del SQL, no se rompe nada: la ficha no pide la fecha de nacimiento y Remate Fit avisa que falta el SQL.
>
> **3.10.1:** arreglo de Pruebas físicas (el cuadro de la marca tapaba los nombres). Sin SQL: sube `css/views.css`, `js/version.js`, `sw.js`, `LEEME.md` y los dos manuales de `manuales/`.
>
> **Para pasar a la 3.10.0 (desde la 3.9.x):** no hay SQL. Sube solo los archivos que cambiaron: `js/views/azar.js` (nuevo), `js/main.js`, `js/icons.js`, `js/views/hoy.js`, `js/views/sesion.js`, `js/views/mas.js`, `js/views/ayuda.js`, `js/version.js`, `css/views.css`, `sw.js` y `LEEME.md`. Si vienes de antes de la 3.9, primero sigue los pasos de la 3.9.0 de abajo (ahora son 108 archivos).

> **Para pasar a la 3.9.0 (lo haces tú, en este orden):**
> 1. **SQL:** en Supabase, SQL Editor → New query → pega **todo** `sql/instalar.sql` → Run. Si ya corriste el de la 3.8, basta con el **último bloque**, el que empieza con «REMATE · v3.9». Agrega:
>    - `session_rpe` (el esfuerzo de 0 a 10 que cada jugador da a cada entreno),
>    - `tech_videos` (la ruta de cada video de técnica y tus comentarios) y la carpeta **privada** `tecnica` en Storage (máximo 45 MB por video, solo videos),
>    - la función `match_log_merge` (junta lo que capturan dos celulares) y la tabla `reminders_sent` (qué recordatorios ya se mandaron).
>    No cambia ni borra nada de lo que ya tienes.
> 2. **Función `recordatorios`:** Supabase → Edge Functions → Deploy a new function → Via Editor, nombre `recordatorios`, pega `supabase/functions/recordatorios/index.ts` → Deploy. En sus ajustes **apaga «Verify JWT»** (igual que `calendario`). Usa las mismas llaves de notificaciones que `avisos`; `avisos` no cambia.
> 3. **Programarla:** Database → Extensions → activa **pg_cron** y **pg_net**. Luego SQL Editor → pega `sql/recordatorios.sql` → Run. Desde ahí corre sola cada 15 minutos. Para revisar que corre: `select * from cron.job_run_details order by start_time desc limit 5;`
> 4. **GitHub en dos partes** (son 107 archivos y GitHub acepta 100 por vez): 1) todo **menos** la carpeta `js` → Commit changes; 2) la carpeta `js` completa → Commit changes.
>
> Si subes los archivos antes del SQL, no se rompe nada: Carga semanal y Videos de técnica muestran un aviso rojo, y «Dos celulares» avisa que falta el SQL. Sin la función o sin pg_cron, simplemente no salen los recordatorios automáticos (los avisos a mano siguen igual).
>
> **Sin SQL:** los dibujos de los ejercicios y el Modo cancha parte por parte funcionan en cuanto subes los archivos.
>
> **Límites del plan gratis que tocan esta versión:** Storage trae 1 GB en total y 5 GB de descarga al mes; cada video pesa hasta 45 MB. En *Más → Videos de técnica* ves cuánto llevas y borras los que ya revisaste.
>
> **(De la 3.8)** **Para pasar a la 3.8.0 hay SQL nuevo (código en varios celulares y lista con QR para ayudantes):** corre **tú** en Supabase el `sql/instalar.sql` de este ZIP (SQL Editor → New query → pega todo → Run). Es seguro aunque ya hayas corrido los anteriores. Si solo quieres correr lo nuevo, es el **último bloque** del archivo, el que empieza con «REMATE · v3.8». Lo que hace:
> - **Agrega 1 tabla privada** (`player_devices`): qué celulares o navegadores tienen abierto el código de cada jugador. Nadie la puede leer desde la app; solo la usan las funciones de la base de datos.
> - **Cambia `join_with_code`**: un código puede estar abierto en **hasta 3 lugares a la vez** (por ejemplo la app instalada en el iPhone, Safari y una tablet). Si entra en un cuarto, se cierra el más viejo. Antes, entrar en un lugar cerraba la sesión en el otro; por eso a los chavos con iPhone les pedía el código tan seguido.
> - **Cuando generas un código nuevo** a un jugador, se cierran todos sus lugares (como antes).
> - **Lista con QR para ayudantes:** agrega la función `can_open_qr` y un permiso para que, si tú lo eliges en *Ajustes*, el asistente o el capitán abran la lista con QR. Lo que abren queda a tu nombre.
> - Actualiza `check_in`, `my_player_ids` y las demás funciones de permisos para que reconozcan los 3 lugares. No borra datos.
>
> Si subes los archivos antes del SQL, no se rompe nada: el código sigue funcionando en un solo lugar (como en la 3.7) y *Ajustes* no te deja activar la lista con QR para ayudantes hasta que corras el SQL.
>
> **No necesitan SQL:** gym de 1 a 6 días, entreno sugerido, alineación sugerida, reto del equipo (se guarda en los ajustes del grupo), «Detectar solo» de Medir con video, el aviso para iPhone y la carga más rápida.
>
> **Subirlo en dos partes (son 101 archivos y GitHub acepta 100 por vez):** 1) arrastra **todo menos la carpeta `js`** y da *Commit changes*; 2) vuelve a *Add file → Upload files*, arrastra **la carpeta `js` completa** y da *Commit changes*. Hasta que termines la segunda parte, la app puede verse rara: es normal.
>
> **iPhone, para que no les pida el código otra vez:** que instalen Remate (Safari → Compartir → *Agregar a pantalla de inicio*) y lo abran siempre desde el ícono. En iPhone, Safari y la app instalada guardan la sesión por separado (así lo hace Apple) y los enlaces de WhatsApp abren Safari, no la app. Remate ahora lo explica con una franja cuando alguien entra por Safari. Lo seguirá pidiendo si borran el ícono, si borran los datos de Safari o si les generas un código nuevo.
>
> **(De la 3.7) Medir con video, la captura del rival, el calendario, el ícono nuevo y los manuales no necesitan SQL.** La lista con QR y la lectura del QR usan dos librerías gratuitas que se cargan de jsDelivr (como el lector de imágenes): necesitan internet, igual que marcar la llegada.
>
> **La función `calendario`** (la que entrega el calendario a los celulares) ya quedó instalada en tu Supabase. Si algún día la necesitas reinstalar: Supabase → Edge Functions → Deploy a new function → Via Editor, nombre `calendario`, pega `supabase/functions/calendario/index.ts` y, en sus ajustes, **apaga «Verify JWT»** (las apps de calendario no inician sesión; la protege el enlace secreto).
>
> **Archivos que ya no se usan:** `js/theme.js` y `js/video.js` (viven en `js/util.js`), `js/views/insignias.js` (vive en `js/views/card.js`), `js/content/dx.js` (vive en `js/court.js`) `js/views/novedades.js` (vive en `js/views/ayuda.js`) desde la 3.5, `js/radar.js` (vive en `js/views/ui.js`) y, desde la 3.6, `js/demo-lab.js` (vive en `js/demo.js`), `js/content/pruebas.js` (vive en `js/content/gym.js`), `js/views/partido.js` (vive en `js/views/partidos.js`) y `fonts/LICENSE-Atkinson.txt` y `fonts/LICENSE-BigShoulders.txt` (las dos viven en `fonts/LICENCIAS.txt`), y desde la 3.7 `icons/icon.svg` (el ícono ahora es la imagen PNG nueva). Si están en tu repositorio, no estorban; puedes borrarlos cuando quieras.

Tiempo estimado: 25 minutos. Orden recomendado: 1) Supabase, 2) GitHub, 3) conectar las dos.

---

## 0. Actualizar desde una versión anterior

1. **Supabase primero:** SQL Editor → New query → pega **todo** `sql/instalar.sql` (el nuevo) → **Run**. No borra nada: solo agrega las tablas nuevas. Si lo corres dos veces no pasa nada.
2. **GitHub después:** arrastra **todo** el contenido de la carpeta nueva al repositorio, igual que la primera vez, y da **Commit changes**. Si son más de 100 archivos (la 3.9 tiene 107), súbelo en dos veces: primero todo menos la carpeta `js` y luego la carpeta `js`. GitHub reemplaza los archivos que cambiaron. El `config.js` de este ZIP ya trae la URL y la clave de tu proyecto Remate.
3. Abre la app y recarga dos veces (la primera baja la versión nueva). Si tus jugadores ya la tienen instalada, se actualiza sola la siguiente vez que la abran con internet.
   **El ícono nuevo (3.7, balón con rayo y «REMATE» dorado):** Android lo cambia solo después de unos días; en iPhone hay que borrar el acceso de la pantalla de inicio y volver a agregarlo.
4. Si actualizas los archivos antes de correr el SQL, no se rompe nada: Laboratorio, Partidos, En casa y Mejoras muestran un aviso rojo y no guardan hasta que corras el SQL.
5. Si probaste el **modo demo** en ese navegador, ve a **Ajustes → Reiniciar demo** para ver los ejemplos nuevos.
6. **Notificaciones al celular:** además del SQL, necesitan la función `avisos` en Supabase (la carpeta `supabase/functions/avisos` del ZIP). Si Claude la instaló por ti con la conexión a Supabase, no tienes que hacer nada. Si no: Supabase → **Edge Functions → Deploy a new function → Via Editor**, nombre `avisos`, pega el contenido de `index.ts` y da **Deploy**. Sin la función, los avisos igual aparecen en la app y por WhatsApp.

## 1. Supabase (la base de datos)

Crea un proyecto **nuevo y separado** de Escuadra y Brida: aquí habrá datos de menores de edad.

1. En supabase.com: **New project**. Ponle nombre `remate`, guarda la contraseña de la base de datos y elige una región cercana (por ejemplo East US).
2. Ve a **SQL Editor → New query**. Abre el archivo `sql/instalar.sql` (viene en esta carpeta), copia **todo** su contenido, pégalo y da **Run**. Debe terminar con *Success*. Si lo corres otra vez no pasa nada malo.
3. Ve a **Authentication → Sign In / Providers** (en versiones anteriores: *Providers*) y activa **Allow anonymous sign-ins**. Los jugadores entran con un código, sin correo; esa opción es la que lo permite. Si no la activas, el jugador verá un aviso al intentar entrar.
4. En esa misma sección, en **Email**, tienes *Confirm email*. Para tu cuenta de entrenador puedes dejarlo activado (te llega un correo) o desactivarlo mientras pruebas. Si usas confirmación, en **Authentication → URL Configuration** pon como *Site URL* la dirección de tu GitHub Pages (paso 2.4), para que el enlace del correo no apunte a localhost.
5. Ve a **Project Settings → API** (o *API Keys*). Copia dos cosas: **Project URL** y la clave **anon public** (si solo ves la nueva, usa la **publishable**). Las usarás en el paso 3. Esa clave es pública por diseño; lo que protege los datos es la seguridad por filas que instaló el SQL. **Nunca uses la clave `service_role` en la app.**

## 2. GitHub (para publicar la app)

1. Crea un repositorio nuevo, por ejemplo `remate`. Públicos funcionan gratis con GitHub Pages; uno privado necesita plan de pago.
2. Descomprime el ZIP en tu computadora. Entra a la carpeta y selecciona **todo lo que hay dentro** (index.html, css, js, fonts, icons, vendor, sql, etc.). Arrástralo a la página del repositorio (*uploading an existing file*) y da **Commit changes**. Tiene 99 archivos, justo debajo del límite de 100 por carga.
   Importante: `index.html` debe quedar en la raíz del repositorio, no dentro de otra carpeta.
3. En el repositorio: **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama **main**, carpeta **/ (root)** y guarda. En uno o dos minutos aparece la dirección, algo como `https://tuusuario.github.io/remate/`.
4. Esa es la dirección que abres en el celular. Si usas confirmación de correo, es la que pones como *Site URL* en Supabase.

## 3. Conectar las dos

1. En GitHub abre el archivo `config.js` y presiona el lápiz (editar).
2. Pega tu **Project URL** y tu clave **anon/publishable** entre las comillas:

   ```js
   export const CONFIG = {
     SUPABASE_URL: 'https://TUPROYECTO.supabase.co',
     SUPABASE_ANON_KEY: 'tu-clave-anon-o-publishable',
   };
   ```
3. **Commit changes**. Espera un minuto y abre la app. Ya debe mostrar **Soy jugador / Soy entrenador**.
4. En **Soy entrenador → Crear cuenta de entrenador** registra tu correo. Esa cuenta es la única que administra tu equipo.

## 4. Primera prueba (10 minutos, en el celular)

Marca cada paso. Si algo falla, anota **qué tocaste y qué mensaje salió**.

- [ ] Entras como entrenador y ves la pantalla **Hoy**.
- [ ] En **Ajustes** eliges tus días y hora de entrenamiento.
- [ ] Agregas un jugador de prueba. Al guardar aparece su **código de 6 caracteres**.
- [ ] En otro celular (o ventana de incógnito) abres la app, eliges **Soy jugador** y escribes el código. Debe aparecer su tarjeta.
- [ ] Tú evalúas al jugador (botón **Evaluar**): en el celular del jugador aparece su radar.
- [ ] Creas un entrenamiento, aplicas una plantilla, lo **publicas** y el jugador lo ve en **Entrenos**.
- [ ] Pasas lista y el jugador ve su asistencia.
- [ ] El jugador pide un reto; a ti te aparece en **Hoy** para aprobarlo.
- [ ] Apagas el internet del celular, haces un cambio (por ejemplo, pasar lista) y lo vuelves a encender: arriba debe decir *por enviar* y luego desaparecer.
- [ ] Instalas la app: en Chrome, menú → *Agregar a pantalla principal*; en iPhone, Compartir → *Agregar a inicio*.
- [ ] **Partidos → Nuevo partido**. En *Captura* tocas un jugador y luego *Ace*: el marcador sube a 1-0. *Deshacer* lo regresa.
- [ ] Terminas el partido y el jugador ve el resultado y **solo sus números** en su sección *Partidos*.
- [ ] **Más → Laboratorio → Salto vertical → Mis datos**: anotas tu alcance de pie y registras una prueba.
- [ ] **Más → Reportes**: abres el reporte de un jugador, escribes un comentario y lo imprimes o guardas en PDF.
- [ ] El jugador abre **Inicio → Entrena en casa**, toca *La hice* en una rutina y tú lo ves en **Ejercicios → Para hacer en casa**.
- [ ] Tocas el **foco** de arriba, anotas una mejora y aparece en **Más → Mejoras de la app**.
- [ ] En un partido nuevo pones la **alineación** del set 1: la cancha muestra a los 6 y quién saca. Al terminar, el **Resumen** muestra side-out, break point y la tabla por rotación.
- [ ] Marcas a un jugador como **Capitán** en su ficha: en su celular aparece **Modo capitán** y puede pasar lista.
- [ ] En **Ajustes → Equipo de apoyo** invitas a un asistente; él elige **Soy asistente**, entra con su correo y el código, y solo ve **Asistir, Partidos, Avisos y Ejercicios**.
- [ ] Un jugador contesta **Voy** a un partido próximo y tú lo ves en la **Convocatoria**.
- [ ] Publicas un **aviso** desde **Hoy**: aparece en el Inicio de los jugadores. Si un jugador activó las notificaciones en Ajustes, le llega al celular.
- [ ] Un jugador abre **Inicio → Físico en el gym**, arma su rutina, toca *Registrar el día A*, anota pesos y guarda: tú lo ves en **Más → Gym**.
- [ ] En la ficha de un jugador marcas **También juega en** otro equipo: aparece al filtrar por ese equipo en **Jugadores**.
- [ ] En un entrenamiento que todavía no llega, *Pasar lista* te pregunta primero; si ya lo marcaste por error, *Regresar a Por hacer* lo deja pendiente.
- [ ] El día de un entrenamiento, *Hoy → Lista con QR → Abrir lista con QR*. Un jugador toca *Inicio → Marcar mi llegada → Escanear el QR*: en tu celular aparece en *Llegaron* en unos segundos.
- [ ] En la captura de un partido usas *Lo que hace el rival* (por ejemplo *Su saque → Dentro*, número y zona): en el *Resumen* y en la ficha del rival aparece *Lo que hizo* con el mapa de a dónde te sacan.
- [ ] *Más → Laboratorio → Medir con video*: eliges un video en cámara lenta, marcas despegue y aterrizaje y ves la altura. *Guía de pruebas* explica cada prueba.
- [ ] *Entrenos → Calendario en el celular → Mi calendario*: marcas lo que quieres y descargas el archivo; en un entrenamiento, *Agregar al calendario*.

Probar sin tocar Supabase: deja `config.js` vacío y abre la app, o usa **Probar el modo demo** en la pantalla de entrada. El demo guarda todo solo en ese navegador.

## 5. Cómo usarlo con tus grupos

- **Cada jugador tiene un código** que tú le das. Se usa en un celular a la vez. Si cambia de celular o el código se compartió, abre su ficha, **Código de acceso → Código nuevo**: el celular anterior pierde el acceso.
- **Antes de dar de alta a un menor**, pide autorización por escrito a madre, padre o tutor y marca la casilla en su ficha. Remate no guarda teléfono, domicilio, fotos ni apellidos completos: usa nombre o apodo.
- **El nivel solo sube con el examen** (botón *Examen* en la ficha). Las fases de cada habilidad te avisan cuándo conviene presentarlo: aparece como *Listo* en **Hoy** y en **Jugadores**.
- **Publicar un entrenamiento** lo hace visible para los jugadores. Al pasar lista, el entrenamiento queda como hecho y publicado, para que cada quien vea su asistencia.
- **Modo cancha** (dentro de un entrenamiento) es un cronómetro por bloques con aviso sonoro que mantiene la pantalla encendida.
- **Descargar asistencia (Excel)** está en Ajustes. También hay respaldo en archivo.
- **Partidos:** toca al jugador y luego lo que hizo (saque, recepción 0 a 3, ataque, bloqueo, defensa). Con el *marcador automático* cada ace, remate, bloqueo o error suma el punto solo. Cuando un set llega a 25 (15 el decisivo) con diferencia de 2, aparece *Cerrar set*. Si alguien más lleva el marcador oficial, tú puedes capturar solo las acciones.
- **Laboratorio** (en *Más*): solo tú lo ves. Programa de salto de 12 semanas (2 sesiones por semana), entrenador de visión de juego y bitácora de coaching.
- **Tus polainas de 5 kg por tobillo** se usan solo en ejercicios de fuerza de cadera sin impacto. Nunca para saltar.
- **Reportes** (en *Más*): por jugador y del grupo, listos para imprimir o guardar en PDF.
- **En casa**: 22 ejercicios opcionales (físico, técnica con balón y sin balón) y 3 rutinas listas, con la dosis según el nivel de cada jugador. Registrar lo que hicieron es opcional; tú ves quién entrena en casa.
- **Mejoras** (el foco de arriba o *Más → Mejoras de la app*): tu lista privada. Marca como *Lista para pedir* lo que quieras en la siguiente versión, toca *Copiar* y pégalo en el chat.
- **Rotaciones:** al empezar cada set, *Poner alineación* (zonas 1 a 6, líbero y quién saca). La cancha de la captura sigue la rotación sola y registra los cambios. Con eso el resumen te dice **side-out** (puntos ganados recibiendo), **break point** (ganados sacando) y la **rotación más débil**.
- **Marcar zona:** enciéndelo en la captura y, después de un saque o un ataque, toca dónde cayó. El resumen y la lista de partidos muestran el **mapa** del equipo o de cada jugador.
- **Video:** en el resumen del partido pega el enlace de YouTube (puede ser *No listado*) o Drive y agrega **marcas** con su minuto. En YouTube, la marca abre el video justo ahí. También puedes poner video a cada ejercicio.
- **Convocatoria:** los partidos próximos aparecen a tus jugadores con *Voy / En duda / No voy*. Tú ves quién falta por contestar y puedes recordarles por WhatsApp. Los partidos de un torneo se confirman una sola vez, en el torneo.
- **Hoja para la mesa** (en un partido, ícono de impresora): una hoja por set con las posiciones I a VI como las ve tu banca, el líbero y el orden de saque. Si recibes primero, tu primer saque es de la posición II y la hoja lo dice. Define antes las alineaciones de todos los sets (cada set nuevo se prellena con el anterior), imprímela o compártela por WhatsApp. Los jugadores necesitan número de playera.
- **Scouting de rivales** (*Partidos → Scouting de rivales*, o desde el resumen de un partido): ficha privada por rival con sistema, rotación débil, a dónde sacan, jugadores clave (por número y posición), fortalezas, debilidades y plan. Abajo, lo que dicen tus partidos contra ellos: historial, side-out, break point, tu rotación más débil y dónde caen tus saques y ataques. Solo tú la ves (se guarda en tu perfil). Anota por número; evita datos personales o de salud de jugadores de otros equipos.
- **Calendario en el celular** (*Entrenos* del jugador o *Entrenamientos* para ti): activa el enlace del equipo y avisa a tus jugadores. Con *Suscribirme* (iPhone) o *Google Calendar* les llegan los entrenamientos publicados, partidos y torneos con aviso, y los cambios se actualizan solos en unas horas. En Google la primera suscripción es más fácil desde una computadora (Otros calendarios → Desde URL). También hay *Descargar calendario (.ics)*, que no se actualiza solo. Si el enlace se compartió de más, *Cambiar enlace*.
- **Calentamiento preventivo**: 3 versiones de 10 minutos (tobillo, rodilla y hombro) que se turnan por semana. Al crear entrenamientos con plantilla reemplazan al calentamiento dinámico; en uno que ya existe aparece la sugerencia de cambiarlo. Se apaga en *Ajustes → Entrenamientos*.
- **Torneos** (*Partidos → Nuevo torneo*): nombre, sede, fechas y rama (femenil, varonil o mixto). *Elegir convocados* sugiere a los de esa rama; los convocados confirman desde su celular y tú ves quién va, quién no, quién falta y quién no fue convocado, con aviso y recordatorio por WhatsApp. Agrega los partidos del torneo (o asigna uno existente desde *Editar partido*), escribe la tabla de posiciones (tu fila se llena con *Usar mis partidos*; los puntos los pones según las reglas del torneo) y al final pon el lugar. En *Partidos* filtras por rama. En *Hoy* te aviso cuando un torneo empieza en menos de 2 semanas y faltan respuestas.
- **Ayudantes:** el **capitán** (*Ajustes → Equipo de apoyo → Elegir capitanes*, o la casilla en la ficha del jugador) entra con su mismo código; el **asistente adulto** entra con correo y el código de invitación de *Ajustes → Equipo de apoyo*. Los dos pasan lista y capturan partidos; nunca ven notas, evaluaciones, reportes, pruebas de otros ni tu laboratorio. Lo que capturan queda a tu nombre. Puedes quitarles el acceso cuando quieras.
- **Pruebas físicas** (*Jugadores → Pruebas físicas*): salto (con *Medir con video* o My Jump), velocidad de 10 m, alcance de remate, agilidad (prueba T), plancha y estatura. Captura rápida para todo el equipo y gráfica de avance por jugador; cada jugador ve solo las suyas. La tarjeta del jugador muestra una mini gráfica de salto, 10 m y plancha (la línea sube cuando mejora). En *Ajustes → Entrenamientos* eliges cada cuántas semanas medir (10 por defecto) y *Hoy* te lo recuerda.
- **Mejoras:** las ideas sugeridas que ya están dentro de Remate se marcan como «Ya está» y no se copian al pedir cambios.
- **Tarea de casa:** en la ficha del jugador o en *En casa*, elige rutinas o ejercicios y cuántas veces por semana. El jugador la ve arriba de todo en su sección *En casa*.
- **Planear temporada** (*Entrenamientos*): bloques de 3 a 6 semanas con enfoque y una o dos plantillas que se alternan. *Crear entrenamientos* los pone en tus días de entrenamiento sin tocar los que ya existen.
- **Insignias:** se ganan solas por constancia y logros (racha de asistencia, semanas entrenando en casa, retos, aces, recepciones perfectas, salto...). Las ven el jugador y tú.
- **¿Qué dice mi radar?** (botón en la tarjeta del jugador): explicación detallada de su radar. Dice en qué fase va cada habilidad según tu última evaluación, cuántas cumple para el siguiente nivel, qué cambió desde la evaluación anterior, su plan (las 2 o 3 habilidades donde más le falta) y, por habilidad, qué hace hoy, qué sigue, consejos, ejercicios, rutinas de casa y retos. Desde la ficha del jugador, *Ver la explicación que recibe* te muestra exactamente lo que él lee.
- **Teoría** (*Entrenos* del jugador; *Entrenamientos* o *Más* para ti): 24 lecciones de 3 a 5 minutos en 4 módulos (reglas FIVB 2025-2028, fundamentos técnicos, posiciones y sistemas, táctica), con diagramas de cancha y un quiz al final de cada una. Cada módulo tiene un examen de 10 preguntas al azar: con 8 o más, el jugador te pide su **reto de teoría** y lo apruebas en *Hoy* o en *Ruta* (ves su calificación). También hay glosario y *Situaciones de partido* para practicar decisiones. El avance de cada quiz se guarda en el celular de cada jugador. Para compartir una lección, ábrela y toca el ícono de compartir.
- **Antes y después** (ficha del jugador): elige dos fechas de evaluación (por defecto la primera y la última) y ves los dos radares encimados, el cambio por habilidad, el nivel y la asistencia del periodo. Escribe un comentario para la familia (se imprime, no se guarda) y toca *Imprimir o guardar PDF*. Para que funcione, evalúa al inicio y al final de la temporada.
- **Equipos A y B** (*Ajustes → Equipos*): toca *Separar en equipos A y B* (o *Agregar equipo*) y ponles nombre, por ejemplo «CETAC A» y «CETAC B», con su rama. En la ficha de cada jugador eliges su equipo; al crear un partido eliges *Tu equipo*. En **Jugadores** y **Partidos** filtras por equipo, la lista de partidos dice «CETAC A vs rival», la hoja para la mesa y el calendario llevan el nombre del equipo, y cada jugador ve la convocatoria de su equipo. En un torneo marcas cuáles de tus equipos juegan. Si solo tienes un equipo, no cambia nada.
- **Eliminación directa** (*Nuevo torneo → Formato*): *Armar cuadro* con los partidos de la primera ronda en orden y los que **pasan directo**; Remate arma semifinales y final como en los carteles (Ganador P1 vs Ganador P2...). Toca al equipo que ganó cada partido y avanza solo; si te equivocas, tocar a otro ganador limpia lo que dependía de él. En los partidos de tus equipos sale *Capturar*: crea el partido ligado al cuadro y, al terminarlo, el ganador se marca solo. Al final aparece el **campeón**.
- **Leer de una imagen** (*Partidos → Torneos → Leer de una imagen*): sube la foto o captura del cartel, del rol de juegos o del cuadro. El lector corre **en tu celular** (gratis, sin claves y la imagen no sale del celular); la primera vez descarga unos 5 MB y después queda guardado. Propone nombre, rama, formato, fecha, sede, partidos con hora y pases directos, y reconoce a tus equipos aunque el cartel diga «CETACA». **Siempre revisa** antes de *Crear*: con letras decoradas se puede equivocar (puedes corregir cada nombre, quitar o agregar partidos, o corregir el texto leído y *Volver a analizar*). Crea el torneo con su cuadro (o tabla) y **tus** partidos de la primera ronda, ya ligados. Con *Solo crear mis partidos* no crea torneo. Si no tienes imagen, también puedes pegar el texto. Tip: una captura de pantalla nítida y derecha se lee mejor que una foto chueca.
- **Jugadores comodín** (ficha del jugador → *Editar datos* → *También juega bien de*): marca las otras posiciones que juega bien. En la lista sale *Comodín* y el filtro de posición lo encuentra en todas. En su tarjeta y en *¿Qué dice mi radar?* aparecen botones para ver la línea punteada con cada posición o con *Todas* (pide lo más exigente de sus posiciones). **El nivel y el examen se siguen decidiendo con la posición principal**, para que subir de nivel signifique lo mismo para todos.
- **Mi perfil de jugador** (*Más → Mi perfil de jugador*, o *Jugadores → Yo también juego*): crea tu ficha (no pide autorización ni código) o elige la tuya si ya te habías agregado. Al entrar ves Remate como jugador **y sí puedes usarlo**: tu tarjeta y radar, Teoría con tu propio avance, En casa con registro, retos, convocatorias. Arriba sale *Estás en tu perfil de jugador* con *Volver a entrenador*. Cuentas como un jugador más (lista, alineación, captura y asistencia); tus retos te los apruebas tú en *Hoy*. Es distinto de *Ver como jugador*, que es solo vista previa.
- **Gym** (*Más → Gym*, *Ejercicios → Físico en el gym*; el jugador lo ve en su *Inicio*): cada jugador arma su rutina contestando seis preguntas (qué quiere lograr: saltar más, fuerza general, remate y saque, cuidar tobillos, rodillas y hombros, rapidez o volver después de una pausa; si está en pretemporada, temporada o semana de partido; días; minutos; experiencia; y qué hay en su gym). Remate arma los días A, B, C con calentamiento, series, repeticiones, descanso y «te sobran 2» (un peso con el que todavía podría hacer 2 más), y propone qué días ir según tus días de entreno. Al registrar anota peso y repeticiones, y Remate sugiere cuándo subir. Si hay partido en los próximos días, avisa hasta qué día hacer pierna. Trae 48 ejercicios explicados y una sección **Llegar bien** (cuándo ir, sueño, agua, comida y suplementos). Tú ves quién va al gym, sus cargas y quién reportó molestia, y desde su ficha le **asignas una rutina** (o a varios desde *Armar rutina*). Se oculta para los jugadores en *Ajustes → Entrenamientos*. La rutina que arma el jugador vive en su celular; la que tú asignas y sus sesiones, en la nube.
- **Jugadores en varios equipos** (ficha del jugador → *Editar datos* → *También juega en*): además de su equipo principal, marca los otros donde juega (por ejemplo varonil y mixto). Sale en la lista de cada uno, ve y contesta la convocatoria de los partidos de todos y en la alineación sale primero en el equipo de ese partido. Cada partido sigue siendo de un solo equipo.
- **Regresar a Por hacer** (en un entrenamiento hecho): por si pasaste lista por error. Borra esa lista y lo deja pendiente. Si pasas lista de un entrenamiento que todavía no llega, Remate te pregunta antes; si le quitas todas las marcas, regresa solo.
- **Manuales** (*Ayuda*, arriba): dos PDF con imágenes en la carpeta `manuales/`. Tus jugadores ven el **Manual del jugador** y tú ves los dos. *Abrir PDF* lo abre y *Mandar por WhatsApp* manda el enlace. Si cambias algo grande de la app, pide que se actualicen.
- **Volver a estudiar la teoría**: en *Teoría → Para practicar*, **Repaso general** trae 20 preguntas mezcladas de los 4 módulos (5 de cada uno) con tu resultado por módulo; **Mis errores** junta las preguntas que fallaste en quizzes, exámenes y repasos hasta que las contestes bien; y **Empezar de nuevo** (abajo) borra el avance de Teoría de ese celular para estudiar todo otra vez. Los retos ya aprobados no se borran.
- **Versiones:** cada versión nueva cambia el número en `js/version.js` y el nombre de la caché en `sw.js`. Al abrir la app después de subirla, aparece una vez el aviso *Remate se actualizó* con enlace a **Novedades** (*Más → Novedades* o *Ajustes → Acerca de Remate*).
- **Medir con video** (*Más → Laboratorio*, *Salto vertical → Pruebas*, *Pruebas físicas*; el jugador en *Mis pruebas físicas*): elige la prueba (CMJ, con brazos, desde sentadilla, bloqueo, remate, salto en profundidad, 10 m o prueba T), graba en cámara lenta o elige el video, y avanza cuadro por cuadro (−10, −1, *Lento*, +1, +10, la barra y el zoom tocando el video). Marca *Despegue* y *Aterrizaje* (en el salto en profundidad también *Contacto*; en las de tiempo *Salida* y *Llegada*). Si el video se ve en cámara lenta, elige *×4* (120 cps) o *×8* (240 cps) en *Velocidad del video*; si no, Remate te avisa que el vuelo es demasiado largo. Guarda cada intento y luego *En mi laboratorio* (método «Video en Remate») o *En las pruebas de un jugador*. El jugador lo manda por WhatsApp. La pestaña *Guía de pruebas* explica cada prueba, cómo grabar, qué tan preciso es y las fuentes.
- **Lista con QR** (*Hoy* o el entrenamiento, solo el día del entreno): *Abrir lista con QR* (queda abierta lo que elijas y, como mínimo, hasta que termina el entreno). Tu celular muestra un QR y un código de 6 números que cambian cada 20 segundos, con la pantalla encendida. Cada jugador toca *Inicio → Marcar mi llegada → Escanear el QR* (dentro de Remate; si no lee, escribe el código) y queda **presente**, o **retardo** si llega después de la hora de inicio más la tolerancia (*Ajustes → Entrenamientos*, 10 minutos de inicio). Tú ves en vivo *Faltan* y *Llegaron*; *Cerrar lista* puede poner falta a los que no llegaron. Si un jugador ya estaba con retardo o presente, escanear otra vez no lo cambia.
- **Captura del rival** (*Captura* del partido, panel *Lo que hace el rival*): *Su saque* (dentro, ace o error), *Su ataque* (punto, en juego o error) con su número de playera y la zona de **tu** cancha a donde fue, *Otros errores suyos* (recepción, red o invasión, otro) y *Punto sin error nuestro*. Los números salen de tu ficha del rival y de los que ya anotaste. Si lo último que capturaste fue un error de tu jugador que ya le dio el punto al rival, Remate no lo suma otra vez. En el *Resumen* y en la ficha del rival (*Lo que capturaste del rival*) ves sus saques dentro, aces, eficiencia de ataque, a dónde te sacan y atacan, quién ataca y quién saca; *Pasar a mi ficha* agrega las zonas de saque y los atacantes a tu scouting.
- **Calendario para todo:** *Agregar al calendario* en cada entrenamiento, partido, torneo, rutina de gym (sus días cada semana hasta que termina el bloque) y en el programa de salto (tus 2 días hasta la semana 12). Baja un archivo .ics (y, si es uno solo, también *Google Calendar*). En *Calendario en el celular → Mi calendario* eliges qué juntar en un solo archivo: entrenos, partidos y torneos, tu gym, el laboratorio, las pruebas físicas o tu tarea de casa, con el aviso que quieras.
- **Avisos:** *Hoy → Avisar al equipo*. El aviso aparece en el Inicio de los jugadores y ayudantes, se puede mandar por WhatsApp y llega como notificación a quien la activó en *Ajustes* (en iPhone, con la app instalada en la pantalla de inicio). Al cambiar la fecha u hora de un entrenamiento publicado, Remate te ofrece avisar.

## 6. Cómo cambiar niveles, exámenes y ejercicios

Los números de Remate son **propuestas de partida**, no verdades científicas: cuántos aciertos de 10 piden los exámenes, cuántos minutos dura cada ejercicio, qué fase pide cada nivel. Ajústalos a tu grupo.

| Qué quieres cambiar | Archivo (en GitHub, lápiz para editar) |
|---|---|
| Fases pedidas por nivel y criterios de examen | `js/content/levels.js` |
| Retos y sus puntos XP (incluye los de teoría) | `js/content/challenges.js` |
| Lecciones de teoría, quiz y glosario | `js/content/teoria.js` |
| Descripción de cada fase de cada habilidad | `js/content/skills.js` |
| Plantillas de entrenamiento | `js/content/templates.js` |
| Ejercicios incluidos | `js/content/ex-*.js` |
| Ejercicios de tu laboratorio de salto | `js/content/lab-ex.js` |
| Programa de salto (series, repeticiones, topes de saltos) | `js/content/lab-salto.js` |
| Situaciones de visión de juego | `js/content/vision.js` |
| Autoevaluación y guías de coaching | `js/content/coaching.js` |
| Ejercicios y rutinas para casa | `js/content/casa.js` |
| Ideas sugeridas en Mejoras | `js/content/ideas.js` |
| Pruebas físicas y cómo medirlas | `js/content/gym.js` (al principio) |
| Guía de Medir con video (cada prueba, cómo grabar, fuentes) | `js/content/gym.js` (`TEST_GUIDE`, después de las pruebas físicas) |
| Ejercicios de gym, objetivos, series y descansos | `js/content/gym.js` |
| Calentamientos preventivos (A, B y C) | `js/content/ex-fisico.js` (ejercicios `ca-01` a `ca-03`) |
| Insignias y sus escalones | `js/badges.js` |

Los **ejercicios propios** no necesitan editar archivos: se crean desde la pantalla **Ejercicios → Ejercicio propio** y se guardan en tu cuenta.

## 7. De dónde sale la información

La app incluye una pantalla **Ayuda** con las fuentes y sus enlaces. Resumen:

- Fases de aprendizaje (iniciación, adquisición, consolidación, refinamiento): modelo LTAD de la federación de voleibol de Luxemburgo (flvb.lu/federation/ltad).
- Salto con pliometría en voleibolistas: Ramirez-Campillo et al., *J Sports Sci Med*, 2020 (metaanálisis).
- Medición de salto con el celular: metaanálisis de validez y confiabilidad de *My Jump*, 2023.
- Entrenar la toma de decisiones: metaanálisis en voleibol, 2020.
- Fuerza en menores: declaración de posición de la NSCA, 2009.
- Lesiones frecuentes en jóvenes: Children's Hospital Colorado.
- Reglas: FIVB 2025-2028 (y las pruebas de reglas de la FIVB para 2026, publicadas por NORCECA).
- Estadística de partido: escala de recepción 0 a 3 y eficiencia de ataque, las medidas más comunes en voleibol.
- Prueba de agilidad T: Pauole y colaboradores, *J Strength Cond Res*, 2000 (protocolo en topendsports.com).
- Medir con video: Balsalobre-Fernández, Glaister y Lockey, *J Sports Sci*, 2015 (validación de My Jump con tiempo de vuelo a 120 cps); metaanálisis de My Jump, 2023; Flanagan y Comyns, *Strength Cond J*, 2008, e índice de fuerza reactiva de Flanagan, Ebben y Jensen, *J Strength Cond Res*, 2008; Romero-Franco y cols., *Eur J Sport Sci*, 2017 (sprint con video del celular). La altura sale de la física del tiro vertical: g × t² ÷ 8.
- Lista con QR: qrcode-generator (licencia MIT) y jsQR (licencia Apache 2.0), cargadas de jsDelivr; código de 6 números con HMAC-SHA256 que cambia cada 20 segundos. Diseño propio de Remate.
- Gym: consenso internacional de fuerza en jóvenes (Lloyd y cols., *Br J Sports Med*, 2014); NSCA sobre potencia en voleibol y fuerza en temporada; nórdico de isquiotibiales (van Dyk y cols., 2019); entrenamiento neuromuscular para el ligamento cruzado (Petushek y cols., 2019); escala de «te sobran» (Zourdos y cols., 2016); sueño (Academia Americana de Medicina del Sueño, 2016); comida del deportista adolescente (Sports Dietitians Australia, 2014); bebidas y suplementos (Academia Americana de Pediatría, 2011 y 2016). Las rutinas son propuesta de Remate sobre esas fuentes.
- Notificaciones: Web Push con una función de Supabase (Edge Functions).
- Leer de una imagen: Tesseract.js (github.com/naptha/tesseract.js, licencia Apache 2.0), el motor Tesseract compilado para el navegador; los datos del español se descargan de jsDelivr. La forma de reconocer partidos, horarios y pases directos es propia de Remate.

Los ejercicios y plantillas son creación de Remate sobre esas bases. No sustituyen a un médico ni a un entrenador titulado.

## 8. Límites del plan gratuito de Supabase (lo que te puede pasar)

- **50,000 usuarios activos al mes, 500 MB de base de datos.** Para un equipo de prepa sobra: cada jugador ocupa del orden de decenas de KB por temporada (cálculo propio de Remate, no de Supabase).
- **Máximo 2 proyectos activos** en el plan gratuito. Si ya tienes Escuadra y Brida, para crear Remate tendrás que pausar uno o usar otra cuenta.
- **El proyecto se pausa tras 1 semana sin uso.** En vacaciones puede pasar; se reactiva desde el panel de Supabase.
- **30 altas de jugador por hora desde la misma conexión** (límite de entradas anónimas por IP). Si todo el equipo entra el mismo día con el wifi de la escuela, que lo hagan en dos tandas o con datos del celular.
- **Correos de confirmación:** el servidor de correo incluido de Supabase envía muy pocos por hora. Por eso conviene desactivar *Confirm email* mientras pruebas.

## 9. Un consejo para pedirme cambios

Cuando algo no se vea o no funcione, dime: **la pantalla donde estabas, qué tocaste y qué esperabas**; si puedes, una captura. Y si quieres un cambio de contenido (por ejemplo, otro examen para el nivel 3), dime el nivel, la habilidad y el número que quieres. Con eso lo resuelvo a la primera.
