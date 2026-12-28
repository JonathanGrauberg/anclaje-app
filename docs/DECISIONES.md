# Decisiones

Registro de decisiones tomadas ante ambigüedades del documento original. La más simple que sirva,
salvo que se indique lo contrario.

## Proyecto

- **Carpeta**: el proyecto vive en la raíz de `Sentir-app/` (la carpeta en la que se abrió la sesión)
  en vez de crear una subcarpeta `sentir/`. El nombre del paquete es `sentir`.
- **Versiones**: Next.js 16.4, Prisma 7.10 (la 8 está en RC; se elige la última estable), Tailwind 4,
  Zod 4, React 19.
- **Framer Motion → `motion`**: Framer Motion se renombró a `motion` (mismo equipo y API,
  `import { motion } from "motion/react"`).
- **Cache Components desactivado**: Next 16 lo trae activado por defecto, pero obliga a envolver en
  `<Suspense>` toda lectura de cookies/sesión. Como toda la app es privada y por usuario, no aporta y
  complica; se desactivó (`next.config.ts`). Se puede adoptar más adelante ruta por ruta.
- **Modo oscuro**: sigue la preferencia del sistema (`prefers-color-scheme`). Todavía no hay selector
  manual.
- **Proxy (ex middleware)**: solo hace un chequeo optimista de la cookie de sesión. La verificación
  real de sesión y rol está en cada layout (`requirePatient` / `requireProfessional`) y en cada Server
  Action (`patientForAction`).
- **Horas en formato 24 h** ("18:05"), más natural en Argentina que "6:05 p. m.".
- **shadcn/ui**: los componentes se escriben a mano en `src/components/ui` siguiendo el patrón de
  shadcn (Radix + Tailwind + `cva`), así se pueden ajustar al estilo cálido de la app. Se puede seguir
  usando `npx shadcn add` para sumar componentes (hay `components.json`).

## Base de datos

- **Postgres local**: hay `docker-compose.yml` (puerto 5433). Como en esta máquina no hay Docker, hay
  además `npm run db:up`, que crea un cluster propio con los binarios de PostgreSQL instalados en
  `.pgdata/` (puerto 5433, auth `trust` solo en localhost). Así no se toca el Postgres del sistema
  (puerto 5432) ni hace falta su contraseña.
- **ShareState**: en vez de una tabla aparte, cada entrada compartible (`JournalEntry`,
  `EmotionEntry`, `CbtRecord`) tiene los mismos tres campos: `visibility`, `intention`, `sharedAt`.
  Es más simple de consultar y de filtrar por privacidad. Los enums `Visibility` y `ShareIntention`
  son los mismos para todas.
- **IDs de la rueda**: los nodos de `EmotionNode` usan slugs estables (`miedo`, `miedo.ansioso`,
  `miedo.ansioso.preocupado`) para que el seed sea idempotente y los registros no se rompan si se
  re-ejecuta. El texto visible está en `label`.
- **Renombrar nodos a futuro**: `EmotionNodeOverride (professionalId, nodeId, label)` permite que una
  profesional renombre un nodo para sus pacientes sin tocar el nodo base. Todavía no tiene UI.
- **Emociones del diario**: el diario vincula nodos de la rueda sin intensidad
  (`JournalEntryEmotion`). Si se quiere intensidad, se registra con la rueda.
- **Emociones del autorregistro**: `CbtRecordEmotion` guarda `intensityBefore` (paso 3) e
  `intensityAfter` (paso 6) por emoción, más zonas del cuerpo.
- **Temas de sesión**: se cifran (`textEnc`) porque son texto libre del paciente.

## Cifrado

- AES-256-GCM con IV aleatorio de 12 bytes. Formato del texto cifrado:
  `v<versión>:<iv b64>:<tag b64>:<datos b64>`.
- Claves en `ENCRYPTION_KEYS` como `versión:clave_base64` separadas por coma
  (ej.: `1:abc...,2:def...`) y la clave activa en `ENCRYPTION_KEY_VERSION`. Se descifra con la
  versión indicada en el propio texto, así rotar es agregar una clave nueva y cambiar la activa.
  Generar una clave: `npm run gen:key`.
- Los títulos de las entradas del diario también se cifran.

## Auth

- **Better Auth** en vez de Auth.js: NextAuth v5 sigue en beta y su proveedor de credenciales
  desaconseja email + contraseña. Better Auth trae email/contraseña, magic link, rate limiting y
  campos extra (rol) listos, con adaptador de Prisma.
- **Registro público = paciente**. Las cuentas profesionales y de admin se crean por seed (o, a
  futuro, desde el panel de admin). El rol no se puede elegir desde el formulario
  (`input: false`).
- **Magic link**: en desarrollo el link se imprime en la consola del servidor. Falta configurar un
  proveedor de email para producción (fase 4, junto con el resumen por email).
- **Rate limiting**: el de Better Auth, en memoria, con reglas más estrictas para ingreso,
  registro y magic link. Para varias instancias en producción conviene pasarlo a la DB o Redis.

## Diario

- **Editor**: textarea con barra de formato que escribe markdown simple (`**negrita**`, `- listas`,
  `1. listas`, `## títulos`) y vista previa. El render es propio y escapa HTML (sin
  `dangerouslySetInnerHTML` de input crudo), sin sumar un editor pesado.
- **Autoguardado**: la entrada se crea como borrador (`isDraft = true`) en el primer autoguardado
  (cada ~1,5 s después de dejar de escribir). Los borradores nunca son visibles para la profesional.

## Rueda

- La configuración por defecto de visibilidad sale de `SharingDefaults` del paciente (rueda:
  compartido). Se puede cambiar por entrada antes de guardar.
- Al registrar emociones de la rueda se puede elegir intención, igual que en el resto.
- Zonas del cuerpo: chips (no silueta) en esta fase. Se guardan como slugs **por registro** (no por
  emoción): pedirlas por cada emoción hacía el registro más lento que 15 segundos.
- **Interacción**: tocar una familia o una secundaria abre el anillo siguiente; tocar una terciaria la
  elige. Para quedarse en un nivel intermedio ("es Miedo, no sé más fino") se toca el centro de la
  rueda o el botón "Es esto: …". Tocar de nuevo la familia abierta la cierra.
- **Layout**: el segundo anillo se abre centrado en la familia (45–50° por sector) y el tercero
  centrado en la secundaria, como pétalos. Sin nada abierto, la rueda se ve más grande y "se aleja"
  al abrir un anillo.
- **Accesibilidad**: cada sector es un botón (Tab + Enter/Espacio, Escape vuelve un nivel), con
  `aria-pressed`/`aria-expanded`, región `aria-live` y la búsqueda por texto como alternativa.
- La intensidad arranca en 5 para que el registro sea rápido.

## Autorregistro TCC

- El borrador vive en el servidor (cifrado) desde el primer paso: "Empezar" crea un `CbtRecord` en
  `DRAFT` y se autoguarda en cada cambio y cada cambio de paso (`currentStep`), así se puede retomar
  desde otro dispositivo.
- Para terminarlo se piden como mínimo situación y pensamiento; el resto es opcional.
- Un autorregistro terminado queda de solo lectura (se puede cambiar quién lo ve o borrarlo).
- Una profesional solo ve autorregistros `COMPLETE` y compartidos; `sharedAt` se fija al terminar.
- La creencia antes/después arranca "sin marcar" (no se inventa un 50 %).

## Compartir sin vínculo

- Si el paciente todavía no tiene profesional vinculada, igual puede marcar entradas como
  "compartidas": se le avisa que la verá cuando se vincule. Al aceptar el consentimiento (fase 2)
  conviene mostrar cuántas entradas compartidas hay y permitir revisarlas.

## Vinculación (fase 2)

- Al desvincularse, la profesional pierde acceso a **todas** las entradas del paciente (pasadas y
  futuras). Lo que ella haya escrito en sus notas clínicas propias se conserva, porque es su
  registro profesional (puede editar notas viejas, no crear nuevas sin vínculo activo).
- Las devoluciones que el paciente ya recibió siguen visibles para él después de desvincularse.
- Códigos de invitación: 8 caracteres sin ambiguos (sin 0/O, 1/I/L), de un solo uso, 7 días.
  Se reclaman con un `updateMany` condicional dentro de una transacción para que no se usen dos
  veces. Probar códigos está limitado a 10 intentos cada 10 minutos por paciente (límite en memoria:
  en producción con varias instancias conviene Redis).
- El link `/vincular/CODIGO` es público: muestra quién invita y el consentimiento. Para aceptar hay
  que entrar o crear cuenta; ingresar/registrarse aceptan `?next=` (solo rutas internas, sin `//`).
- Re-vincularse con la misma profesional reactiva el `CareLink` existente y guarda la nueva versión y
  fecha de consentimiento.
- **El texto del consentimiento es un borrador** (`src/lib/consent.ts`, versión `2026-10-v1`): lo
  tiene que revisar la profesional y asesoría legal. Si cambia, se sube la versión.

## Panel profesional (fase 2)

- "Pide atención" = entradas compartidas con intención "Me gustaría una devolución" que todavía no
  tienen devolución de esta profesional + tareas vencidas + intensidades ≥ 8 en registros compartidos
  de los últimos 7 días. Lo que tiene alerta de intensidad va primero.
- Un paciente puede tener varias profesionales: cada una ve solo sus propias devoluciones, notas y
  tareas. El plan de calma es uno por paciente y lo editan todas las profesionales vinculadas.
- Las fichas del plan tienen autor: la profesional edita y borra las suyas, el paciente las suyas.
  La profesional puede reordenar todas (el orden es el que ve el paciente).
- La profesional puede marcar temas de "para la próxima sesión" como hablados (queda auditado).
- Auditoría: se registra `view` al abrir la ficha (con la pestaña) y cada entrada compartida, y
  `create`/`update`/`delete` de devoluciones, notas, fichas del plan, tareas, invitaciones y temas.
  Del lado del paciente se audita aceptar el consentimiento y desvincularse.
- Leer una devolución (en "Devoluciones" o debajo de la entrada) la marca como leída; la profesional
  ve "leída hoy, 18:58" o "todavía no la leyó".
- Respuestas rápidas: no se cifran (son plantillas de la profesional, sin datos del paciente).

## Biblioteca y evaluaciones (fase 3)

- **Formato de evaluación único** (`AssessmentDoc`, `src/lib/validation/assessment.ts`): lo usan el
  armador, el guardado, la exportación/importación JSON (`format: "sentir.assessment"`) y las
  plantillas. Las `key` del documento son los ids de preguntas, opciones y subescalas en la DB; al
  duplicar, versionar o importar se regeneran.
- Guardar un borrador reemplaza sus preguntas (borra y re-crea): mientras es borrador no tiene
  respuestas atadas. **Una versión publicada no se modifica nunca**: para cambiarla se crea la versión
  N+1 (copia en borrador); al publicarla, la anterior queda archivada. Las asignaciones nuevas usan la
  última publicada; las respuestas quedan atadas a la versión que respondieron.
- Las secciones se modelan como preguntas tipo "Título / texto informativo" (INFO); el modelo
  `AssessmentSection` queda sin usar.
- **Bloque Likert** = preguntas Likert consecutivas con el mismo `blockKey` y opciones compartidas
  (editar las opciones de una cambia todo el bloque). El paciente ve el bloque en una sola pantalla.
- Puntaje: el valor invertido es `mín + máx − valor`; el ítem crítico se evalúa sobre el valor
  **sin invertir** (lo que eligió el paciente); los rangos son inclusivos. El paciente ve su puntaje
  solo si la evaluación lo habilita (por defecto no).
- Ítem crítico: al enviar, el paciente ve su plan de calma y las líneas de ayuda con un texto
  tranquilo; la profesional ve "Ítem crítico en una evaluación" primero en "Pide atención".
- Las respuestas las ve **solo la profesional que asignó** la evaluación (se audita cada vista).
- Asignación única o recurrente (cada 7/14/30 días): al completar una recurrente se programa la
  próxima; la profesional puede cancelarla. Si se desvinculan, deja de aparecerle al paciente.
- **Plantillas PHQ-9 y GAD-7 sin redacción de ítems**: traen estructura, opciones 0–3, rangos e
  ítem crítico (PHQ-9 ítem 9 ≥ 1) con textos `TODO`. Publicar está bloqueado mientras haya `TODO`
  en preguntas, opciones o instrucciones. Se muestra aviso de licencias/autorización.
- "Importar PDF" se interpretó como **resultado externo**: test tomado fuera de la app con
  instrumento, fecha, puntaje, interpretación, notas (cifradas) y PDF/imagen escaneado opcional. El
  paciente no lo ve.
- Archivos: capa `src/lib/storage` con driver local (`storage/`, fuera del repo) y S3/R2 pendiente
  (fase 4). Máx. 10 MB; el tipo se detecta por los primeros bytes (PDF, PNG, JPG, WEBP), no por la
  extensión. Se sirven solo por `/api/files/...` con permiso verificado en cada pedido,
  `Cache-Control: no-store`, CSP `default-src 'none'` y `X-Frame-Options: SAMEORIGIN` (para el visor
  embebido).
- En el celular el PDF se abre con un botón (los navegadores móviles no muestran PDFs embebidos); en
  pantallas grandes se ve embebido.
- Los recursos de la biblioteca (títulos, fichas de texto) **no se cifran**: son material de la
  profesional, sin datos del paciente. Abrirlo marca la asignación como vista.

- **Archivar en vez de borrar:** una evaluación con respuestas no se borra (es historia clínica).
  Se archiva: sale de la lista, no se puede asignar y se cortan sus asignaciones activas (al
  paciente no le aparece más como pendiente). Las respuestas siguen en la ficha de cada paciente y
  en "Respuestas". Desarchivar no reactiva asignaciones.
- **Respuestas de todos los pacientes en un solo lugar** (`/pro/evaluaciones?vista=respuestas`):
  filtros por evaluación, paciente y "sin revisar / con ítem crítico". Solo respuestas de
  evaluaciones que asignó esa profesional a pacientes con vínculo activo. Ver la lista queda en la
  auditoría (`AssessmentResponseList`).

## Patrones, avisos y datos (fase 4)

- **Gráficos**: una serie por gráfico, color primario (las emociones llevan además el punto de
  color de la rueda, nunca solo color), tooltip y siempre "Ver como tabla". Períodos 30 días /
  3 meses / 1 año; más de un mes se agrupa por semana. Días sin registros quedan como hueco (no se
  inventan valores). Todo en hora de Buenos Aires. Textos sin juicio: "no hay valores buenos ni
  malos".
- La profesional ve una pestaña **Patrones** con los mismos gráficos **solo de lo compartido**
  (`sharedEmotionWhere`) y la evolución de puntajes de las evaluaciones **que ella asignó**.
- Para la demo, el seed agrega ~2 meses de registros de la rueda a Sofía (sin textos).
- **PWA**: manifest + íconos generados del logo. El service worker **no cachea nada con datos**:
  solo la página "Sin conexión" e íconos; las navegaciones van siempre a la red. Si no hay red se
  muestra esa página con el 911 y el 135.
- **Avisos push**: solo recordatorios para el paciente, opt-in, un dispositivo o varios. Como mucho
  uno por día, en la hora y días que elige (ventana de 2 h por si el cron se atrasa). El texto es
  genérico y amable, rota entre tres, y **nunca incluye datos del paciente** (se ve en la pantalla
  bloqueada). Sin rachas ni "hace N días que no registrás". Suscripciones vencidas (404/410) se
  borran solas.
- **Resumen por email** de la profesional (diario / semanal los lunes / nunca, por defecto nunca),
  desde las 8. Solo cuenta cosas (devoluciones pedidas, evaluaciones sin revisar, ítems críticos,
  intensidad alta, tareas vencidas) **sin nombres ni contenido**. Si no hay nada, no se manda.
- Tareas programadas por HTTP (`/api/cron/[job]`, `Authorization: Bearer CRON_SECRET`, comparación
  en tiempo constante) para no depender de la plataforma. Son idempotentes (`lastSentAt`,
  `lastDigestAt`): se marca antes de enviar para no reintentar en loop.
- Emails por SMTP genérico (nodemailer): sirve con cualquier proveedor. Sin `SMTP_URL` en dev van a
  la consola; en producción es un error.
- **Exportar mis datos** (Ley 25.326, derecho de acceso): JSON (`format: "sentir.patient-export"`)
  y PDF legible, descifrados y con nombres de emociones. Incluye todo lo que el paciente escribió o
  recibió (rueda, diario, autorregistros, temas, devoluciones, plan de calma, tareas, material,
  cuestionarios). **No incluye** las notas clínicas (son de la profesional) ni los resultados
  externos (el paciente no los ve en la app). Queda en el AuditLog.
- **Borrar cuenta**: solo pacientes, con contraseña + escribir "BORRAR". Se borra todo en cascada
  (incluidas las notas clínicas y devoluciones sobre ese paciente) y los archivos asociados. Quedan
  los registros de auditoría de accesos de la profesional (solo ids). **A revisar con asesoría
  legal**: la profesional puede tener obligación de conservar su historia clínica (Ley 26.529) por
  fuera de la app. Las cuentas profesionales se dan de baja con el equipo.
- Storage S3/R2 implementado (`STORAGE_DRIVER=s3`): bucket privado, cifrado en reposo (SSE AES256),
  los archivos se siguen sirviendo solo por `/api/files` con permisos.
- **Accesibilidad**: axe (WCAG 2.1 AA) corre en E2E sobre todas las pantallas en claro y oscuro.
  Arreglos: el verde primario pasó de `#46756a` a `#426f64` (contraste 4.4 → 4.8 sobre el verde
  suave), el link del logo usa su texto visible como nombre, y la búsqueda de la rueda no apunta a
  una lista que no existe. Falta una pasada manual con lector de pantalla.
- E2E: el ingreso tiene límite de 5 intentos por minuto, así que los tests ingresan una vez por rol
  y reusan la sesión (`e2e/.auth`, fuera de git).

## Administración y despliegue

- **El admin no ve datos clínicos.** El panel `/admin` muestra solo conteos agregados, cuentas
  profesionales, líneas de ayuda, plantillas y el log de auditoría (quién, qué tipo de dato, cuándo;
  nunca contenido). De los pacientes la auditoría muestra un id corto, no el nombre. Si un admin
  también atiende, tiene perfil profesional y usa `/pro` con las mismas reglas que cualquier
  profesional (solo sus pacientes vinculados).
- **Cuentas del equipo con contraseña temporal.** El registro público solo crea pacientes. Las
  profesionales las crea un admin (o `npm run crear:usuario`, para el primer admin): se genera una
  contraseña temporal que se muestra una sola vez y se pasa por un canal seguro; se cambia en
  Ajustes. El admin puede generar una nueva (cierra las sesiones de esa profesional); no aplica a
  otros admins. No se envía por email a propósito: el email no es un canal seguro para eso.
- **Baja de profesionales: manual por ahora.** Borrar una profesional borraría en cascada sus
  vínculos, devoluciones y notas; antes hay que decidir qué pasa con sus pacientes. Queda fuera del
  panel hasta definir el proceso.
- **Plantillas del sistema:** el admin sube un JSON de Sentir y queda publicada como plantilla
  (`ownerId = null`). Las profesionales hacen una copia propia al usarla, así que borrar la
  plantilla no afecta esas copias. No se puede borrar si alguien la respondió directamente.
- **Seed:** los usuarios demo (contraseña conocida) solo se cargan si la base es local, salvo
  `SEED_DEMO=true`. En producción el seed carga solo rueda, distorsiones, líneas y plantillas.
- **Migraciones con URL directa:** con un pooler (Neon/Supabase) las migraciones van por
  `DIRECT_DATABASE_URL`; la app usa `DATABASE_URL` (con pooler).

## Turnos, historia clínica y emails

- **Turnera sencilla.** La psicóloga carga turnos (sueltos o semanales, hasta 6 meses) desde
  `/pro/agenda` o desde la ficha del paciente. El paciente los ve en el inicio y en "Mis turnos" y
  puede tocar "No puedo ir": el turno queda cancelado y en la agenda se ve "Avisó que no puede
  venir". Sin reprogramación por parte del paciente (lo arreglan entre ellos). Al desvincularse se
  cancelan los turnos futuros. El turno no guarda contenido clínico (fecha, modalidad, lugar/link).
- **Historia clínica = ficha + evolución.** La ficha (`ClinicalRecord`, una por profesional y
  paciente) tiene motivo de consulta, antecedentes, medicación, diagnóstico, plan y contacto de
  emergencia, todo cifrado. La evolución son las notas clínicas que ya existían. Solo la ve su
  autora (ni el paciente ni el admin), cada cambio y cada descarga del PDF quedan en la auditoría.
  **Pendiente legal:** la Ley 26.529 pide que la historia clínica sea inalterable; hoy las notas se
  pueden editar y borrar. Antes de usarlo como historia clínica oficial, revisar con asesoría si
  hace falta guardar versiones en vez de editar.
- **Avisos y resumen por email, apagados** (`NEXT_PUBLIC_NOTIFICATIONS`). El código queda; se
  prenden cuando se decida (y más adelante, WhatsApp). Los emails propios de la cuenta (recuperar
  contraseña, link para entrar) siguen: son necesarios y entran en el plan gratis de Resend.
- **Recuperar contraseña:** link de un solo uso que vence en 1 hora; al usarlo se cierran las otras
  sesiones. La pantalla no dice si el email tiene cuenta (para no revelar quién usa la app).

## Urgencias

- Las líneas de ayuda están en `prisma/data/crisis-lines.json` (seed) y en la tabla `CrisisLine`,
  editables desde **/admin → Líneas de ayuda**. **Verificar los números antes de usar en producción.**
- Una línea puede tener un **WhatsApp** opcional (se abre con `wa.me`). Se sumó el Hospital Escuela
  de Salud Mental de Paraná (tel. y WhatsApp de hesm.gob.ar/contacto). No se le puso "24 h" porque
  la página no lo dice. El seed ya no se saltea si hay líneas: agrega solo las que falten por
  nombre (no pisa lo editado en el admin; si se borra una del seed, vuelve al correr el seed).
  Siempre tiene que quedar al menos una activa (no se puede borrar ni desactivar la última).

## Nombre: de "Sentir" a ".anclaje"

- La app se llama **Anclaje** ("Sentir" ya existía). En el logo y en el ícono de la pantalla de
  inicio se escribe **.anclaje** (con punto, en minúscula); en las frases, "Anclaje".
- Los JSON exportados ahora dicen `anclaje.assessment` / `anclaje.patient-export` y los archivos
  terminan en `.anclaje.json`. Al importar se sigue aceptando `sentir.assessment`.
- Se dejan igual, porque no los ve nadie: el usuario y la base local (`sentir`), los emails demo
  (`@demo.sentir.test`), la contraseña demo y el nombre de la carpeta del proyecto.
- **Logo:** un faro minimalista sobre el agua, en el verde de la app. La luz es un círculo
  naranja, el mismo que hace de punto en ".anclaje". La torre está partida por un hueco (la
  franja del faro), así funciona sobre cualquier fondo. Las formas están en `src/lib/brand.ts`
  y las usan el logo, los íconos PNG y el de la pestaña (`src/app/icon.tsx`).
- **Carga:** `LighthouseLoader` muestra el faro con la luz girando, en los `loading.tsx` de
  `/app`, `/pro` y `/admin`. Si la persona pidió menos movimiento, la luz queda quieta.

## Pacientes sin la app y calendario de la agenda

- **Paciente "sin la app":** la profesional puede cargar un paciente que no tiene cuenta, desde
  "Agregar paciente" o al dar un turno ("+ Paciente nuevo, sin la app"). Sirve para usar Anclaje
  como agenda e historia clínica también con pacientes ocasionales.
  - Es un `PatientProfile` con `userId` null y `managedById` = la profesional. Tiene un
    `CareLink` ACTIVE sin consentimiento (`consentVersion` y `consentAcceptedAt` en null): no hay
    nada compartido que ver, solo lo que carga ella.
  - El contacto (teléfono o mail) se guarda cifrado en `contactEnc`.
  - Su ficha muestra solo "Historia clínica". En listados y agenda lleva la marca "Sin la app".
- **Invitarlo:** desde su ficha, "Invitar a la app" genera un código con `Invitation.patientId`.
  Cuando la persona acepta con su cuenta (nueva o existente), `mergeManagedPatient` pasa a esa
  cuenta los turnos, la ficha, la evolución, las tareas, etc., y borra el perfil provisorio.
  Si ya había una ficha con esa profesional, se completan solo los campos vacíos.
  - Al aceptar, ve sus turnos en la app. Las notas clínicas siguen siendo solo de la profesional.
- **Calendario:** la agenda tiene un calendario del mes armado en el servidor (links `?dia=` y
  `?mes=`, sin JavaScript). Los días con turnos llevan un punto. Al elegir un día se listan sus
  turnos y el formulario propone ese día a las 9.
- **Dar de baja** (paciente sin la app, desde su ficha): se cancelan sus turnos futuros. Si no
  tiene historia clínica (ficha ni notas) se borra del todo. Si tiene, se archiva (`CareLink`
  REVOKED): la historia se conserva (Ley 26.529) y aparece en "Agregar paciente → Dados de baja",
  desde donde se puede reactivar.

## Marca, panel de uso e ingreso con Google (nov 2026)

- **Marca:** el dorado de la luz y del punto es `#fcc107` (el mismo de webi y .budgets). El punto
  delante de "anclaje" es el punto de la tipografía, de tamaño normal, en dorado (igual que
  .budgets; antes era un círculo del alto de la "x"). Manual de marca y logos en `docs/marca`
  (se regeneran con `scripts/generar-marca.py`).
- **Panel de admin (Resumen):** solo números agregados, separados en profesionales y pacientes:
  cuentas, activos en 7 y 30 días, pacientes sin la app, uso de los últimos 30 días y altas por mes.
  De los pacientes **no** se lista nadie (ni nombre ni email): saber que alguien hace terapia es un
  dato sensible y el admin no lo necesita para controlar el uso. Las profesionales sí se listan
  una por una (email, matrícula, pacientes con y sin la app, último uso).
- **"Activo"** = abrió la app en el período. Se guarda solo `user.lastLoginAt` (al iniciar sesión)
  y `user.lastActiveAt` (como mucho una escritura por hora, en `requireUser`). No se registra qué
  pantallas mira ni cuánto tiempo.
- **Google, solo profesionales:** quien se registra con Google queda con rol `PROFESSIONAL` (hook
  `user.create.before` cuando la ruta es `/callback/…`) y antes de entrar al panel completa su
  matrícula en `/alta-profesional` (jurisdicción + número, con declaración jurada). Un paciente no
  puede sumar Google a su cuenta (hook `account.create.before`). Una profesional que ya tenía
  email y contraseña puede entrar con Google si es el mismo email.
- **Matrícula única:** `@@unique([licenseJurisdiction, licenseNumber])`, con el número normalizado
  a dígitos (así "M.P. 1.234" y "1234" son la misma). Si ya existe, no deja darse de alta y pide
  escribir al equipo.
- **Verificación:** el alta con Google queda "Sin verificar" (`verifiedAt` null) pero puede usar la
  app desde el primer momento (confianza + declaración jurada). El admin ve el aviso en el Resumen
  y la marca como verificada desde Profesionales después de chequear con el colegio. Las cuentas
  que crea el admin nacen verificadas. No hay verificación automática: los colegios no tienen una
  API pública unificada.

## Deploy en Vercel

- Vercel corre `vercel-build` en vez de `build`: aplica las migraciones pendientes
  (`prisma migrate deploy`, por la conexión directa), corre el seed (idempotente: rueda,
  distorsiones, plantillas y líneas que falten; sin usuarios demo porque la base no es localhost)
  y recién después compila. Así la base de producción nunca queda atrasada respecto del código.

## Mails de turnos, bienvenida y vinculación · landing (nov 2026)

- **Recordatorio de turno:** Vercel Cron llama a `/api/cron/turnos` una vez por día a las 10 (13 UTC)
  y manda un mail por cada turno de mañana. Al paciente con la app, a su mail de la cuenta; al que
  no la tiene, solo si la profesional cargó un mail en el contacto (se busca dentro del texto
  cifrado). Cada turno se marca con `reminderSentAt` antes de enviar: no se repite aunque el cron
  corra dos veces. La profesional lo apaga para todos (`appointmentReminders`) y cada paciente para
  sí (`appointmentEmails`). No depende de `NEXT_PUBLIC_NOTIFICATIONS`: solo de SMTP y `CRON_SECRET`.
- **Bienvenida:** al crear una profesional desde el admin o al completar el alta con Google. Nunca
  lleva la contraseña temporal (esa la pasa el admin por otro canal).
- **Vinculación:** cuando un paciente acepta la invitación, la profesional recibe un aviso **sin el
  nombre del paciente**, igual que el resumen: el mail no es un canal seguro para eso.
- Los mails fallidos de bienvenida/vinculación no frenan la acción (`sendEmailQuietly`).
- **Landing (`/`):** pública e indexable (el resto sigue `noindex`). Quien tiene sesión va directo a
  su inicio. No promete cifrado "de punta a punta" ni que "nadie puede leerlo": dice lo que es
  verdad (cifrado AES-256 en reposo, comparte el paciente, el admin no ve nada clínico, auditoría).
- **Interesados (`Lead`):** el formulario de la landing guarda nombre, mail, WhatsApp, provincia y
  mensaje, con consentimiento explícito, campo trampa contra bots y límite por IP. Avisa por mail a
  los admins y se gestiona en /admin/interesados. Por ahora el alta de profesionales sigue siendo
  manual (admin) hasta que estén Google y los planes.
- **Favicon:** `src/app/icon.svg` sin fondo, verde en modo claro y blanco en modo oscuro (media query
  dentro del SVG). El ícono de iPhone y los de la PWA siguen con fondo crema, que es lo que piden.
- **WhatsApp:** sin la API de Meta (cobra cada mensaje que inicia la app) ni bots no oficiales
  (contra las reglas, riesgo de bloqueo del número). La app arma un link `wa.me` con el texto escrito
  y la profesional lo manda desde su número: recordar turno, avisar cancelación, mandar invitación.
  El texto no lleva nada clínico. Si el paciente sin la app tiene celular en su contacto, abre su
  chat; si no (o si usa la app, que no guarda teléfono), WhatsApp deja elegir el chat.
- **Datos personales en Ajustes:** paciente (nombre) y profesional (nombre visible y matrícula) los
  corrigen ellos mismos. Si la profesional cambia la matrícula, vuelve a "sin verificar" (completar la provincia que el admin no cargó, con el mismo número, no cuenta como cambio). El email no
  se cambia desde la app (es el usuario de ingreso): por ahora lo hace el equipo a pedido.
- **Avisos de seguridad:** al cambiar datos personales o la contraseña (desde Ajustes o con
  "olvidé mi contraseña") llega siempre un mail y un aviso al celular, sin opción de apagarlos:
  "si no fuiste vos…" lleva a cambiar la contraseña (o a recuperarla, si lo que cambió fue la
  contraseña). Cambiar o recuperar la contraseña cierra las sesiones abiertas en otros lados.
- **Celular:** se carga en Datos personales con el país aparte y la cantidad de números controlada
  (Argentina: 10, área sin 0 + número sin 15; si se cuelan el 0 o el 15, se sacan solos). Se guarda
  cifrado (`User.phoneEnc`) y ya listo para wa.me (549… en Argentina). El del paciente lo ve su
  profesional en la ficha y lo usan los botones de WhatsApp; el de la profesional no lo ven los
  pacientes. Opcional para todos.
- **Honorarios:** cada profesional tiene su lista de precios (arranca una sola vez con valores de
  referencia de noviembre de 2026, que edita, borra o amplía; editables directo en la grilla, se
  guardan solos). En la ficha de cada paciente puede poner un precio especial por servicio (vacío
  = el de la lista). "Registrar cobro" (en Honorarios y en la ficha) propone el último servicio que
  se le cobró a ese paciente y su precio; el monto se puede cambiar. Montos en pesos enteros. Es
  solo de la profesional: el paciente no ve nada. No hay texto libre en los cobros (el concepto es
  el nombre del servicio o "Otro"), así no se cuelan detalles clínicos sin cifrar. Si el paciente
  borra su cuenta, el cobro queda sin paciente (es el registro contable de ella); un paciente sin
  la app con cobros se archiva en vez de borrarse. Por ahora no hay "pendiente de cobro" (haría
  falta marcar asistencia en los turnos).
- **Landing con fotos (nov 2026):** hero a pantalla completa con el consultorio verde, el faro 3D y
  la forma redondeada oscura (recursos del diseño, en `public/landing/` como WebP); tarjetas
  "Para vos" / "Para tus pacientes" con su living; sección de seguridad con el sillón. Las fotos
  son decorativas (`alt=""`). Los originales están en la carpeta de trabajo "Utilidades landing".
- **Lanzamiento gratis (nov 2026):** la landing muestra "Gratis hasta el 30 de noviembre · quedan N
  días" en el hero y un contador en #probar. La fecha vive en `FREE_UNTIL` de `src/lib/launch.ts`
  (inclusive, hora de Buenos Aires); pasada la fecha, el contador desaparece solo. El link para
  difundir es `/#probar`, que lleva directo al formulario.
- **Imagen al compartir (nov 2026):** `src/app/opengraph-image.jpg` (1200×630, ~80 KB para que
  WhatsApp la muestre) con el consultorio, el faro 3D, el logo blanco y el lema. Es estática, sin
  fecha, así no queda vieja cuando termine el período gratis. `metadataBase` sale de
  `NEXT_PUBLIC_APP_URL`. Si se cambia la imagen, WhatsApp puede tardar en refrescar su caché.
- **Diseño "nuevo" en prueba (nov 2026):** el lado paciente tiene un segundo diseño (fondo más
  claro, bloques de color grandes en dorado/salvia/verde, bordes más redondos, dibujos 2D del
  sillón, el cuaderno, el faro y la planta en `src/components/illustrations`, y barra de abajo con
  la rueda en el medio). Se prende por navegador con `/diseno?v=nuevo` y se apaga con
  `/diseno?v=clasico` (cookie `anclaje-diseno`); nadie más lo ve. Los colores son variables
  `--block-*` en `globals.css`, con su versión oscura. Por ahora cambia el inicio y la barra; las
  demás pantallas toman el fondo y los bordes nuevos. Si queda, se pasa a ser el diseño por defecto.
- **Rueda con colores más vivos (nov 2026):** los seis colores de familia pasan de pastel a tonos
  más saturados del mismo matiz, y los niveles 2 y 3 se aclaran menos (25 % y 45 % en vez de 35 % y
  60 %). Se mantiene el texto oscuro con contraste AA. El seed (que corre en cada deploy) actualiza
  los colores en la base.
- **Diseño "nuevo", segunda vuelta:** sin el "+" grande (no todas las terapias usan la rueda): la
  barra es una pastilla chica flotante y solo la sección actual muestra su nombre. Las pantallas
  internas usan `PageHeader` con `tone` (sage/sun/forest/night) que en el diseño nuevo se dibuja
  como encabezado de color; las `Card` pierden el borde y ganan sombra. Todo con la variante de
  Tailwind `nuevo:`, así el diseño actual y el lado profesional no cambian.
- **El diseño nuevo pasa a ser el predeterminado (nov 2026):** todas las pacientes ven el diseño
  nuevo. Quien prefiera el anterior puede volver con `/diseno?v=clasico` (guarda la cookie
  `anclaje-diseno=clasico` en ese navegador) y regresar con `/diseno?v=nuevo` (la borra). El
  diseño clásico queda en el código por ahora; si nadie lo usa, se puede borrar más adelante.
- **No decimos si un email tiene cuenta (nov 2026):** al ingresar, el error es "El email o la
  contraseña no coinciden"; al pedir link o recuperar la contraseña, el mensaje es el mismo exista
  o no la cuenta, con la sugerencia de revisar cómo está escrito. Decir "este mail no existe"
  dejaría averiguar quién se atiende con una psicóloga en Anclaje (dato sensible). Para que no
  lleguen links inútiles, el link de ingreso solo se manda si el email tiene cuenta (la
  recuperación de contraseña ya lo hacía), y un link vencido vuelve a /ingresar con un aviso.
- **Diseño nuevo también en el panel profesional (nov 2026):** misma cookie y misma variante
  `nuevo:` que el lado paciente. Barra lateral verde noche con la sección actual en dorado, inicio
  con un bloque dorado (saludo, próximo turno, cuántos pacientes piden atención y el sillón) y
  encabezados de color en cada sección. La ficha del paciente tiene su cabecera en salvia suave.
  Las tarjetas con alerta (intensidad alta, ítem crítico) conservan el borde rojo.
- **Landing: "Lo que ve tu paciente" (nov 2026):** casi todas las profesionales preguntan qué ve
  el paciente. Sección con tres capturas reales de la app (inicio, rueda, próxima sesión) con la
  paciente de ejemplo, en marco de celular; en mobile se deslizan de costado. Las capturas se
  sacan con Playwright + Edge contra el local (390×844 a 2x, webp) y viven en `public/landing/`.
  Si cambia el diseño, hay que volver a sacarlas.
- **Modo claro por defecto, oscuro a elección (nov 2026):** antes el modo seguía al sistema. Ahora
  todos ven el claro (queda mejor con la marca) y hay un botón sol/luna en el encabezado del
  paciente y en la barra del panel. La elección se guarda en el navegador (`localStorage`,
  `anclaje-modo`) y un script en `<head>` la aplica antes de pintar. La variante `dark:` de
  Tailwind y los tokens oscuros dependen de `data-mode="dark"` en `<html>`.
- **Barra del paciente con muesca (nov 2026):** barra verde noche flotante; la sección activa sube
  en un círculo dorado y la barra tiene un recorte (máscara radial) que lo sigue con un resorte
  (`motion`, respeta "reducir movimiento"). Debajo del círculo va el nombre de la sección.
- **Landing: seis pantallas del paciente + "Y vos, desde tu panel" (nov 2026):** se suman
  autorregistro, plan de calma y tareas/evaluaciones, y un bloque que explica qué controla cada
  uno (qué se comparte, tareas, plan de calma, evaluaciones con puntaje automático, devoluciones)
  con la captura del resultado de una evaluación. Sobre los tests decimos "puntaje automático
  incluido" y aclaramos con asterisco que el PHQ-9 y el GAD-7 vienen con puntuación y rangos, pero
  el texto de los ítems lo pone la profesional (no podemos publicarlo). No se promete que sea
  parte de un plan pago o gratis hasta definir los planes.
- **Paciente de ejemplo "Sofía (DEMO)" y "Ver como paciente" (nov 2026):** casi todas las
  profesionales preguntan qué ve el paciente. Cada profesional tiene, la primera vez que entra al
  panel, una paciente demo con dos semanas de registros (rueda, autorregistro, diario privado y
  compartido, temas, tareas, plan de calma y una devolución). Se crea una sola vez
  (`ProfessionalProfile.demoCreatedAt`): si la borra, no vuelve. La usuaria demo no tiene
  contraseña y su mail es `demo-<id>@demo.anclaje.invalid` (dominio reservado): `sendEmail` nunca
  le escribe. "Ver la app como paciente" (`/demo/ver`) no cambia de sesión: pone una cookie con el
  id de la demo y `requirePatient` / `patientForContentAction` la aceptan solo si la paciente es
  `isDemo` y tiene vínculo activo con quien la pide (se verifica en cada request). Las acciones de
  cuenta, vínculos y notificaciones siguen usando `patientForAction`, que rechaza la demo. En la
  demo no se muestran los Ajustes ni "Salir". Las demos no cuentan en las métricas del admin, y no
  tienen que contar para el límite de pacientes cuando haya planes.
- **Landing: botón de Ayuda (nov 2026):** bloque que explica el botón de Ayuda con la captura del
  panel abierto. Se nombran las líneas nacionales (911, SAME 107, Asistencia al Suicida 135 en
  CABA/GBA y 0800-345-1435 en todo el país); el Hospital Escuela de Paraná figura como ejemplo de
  línea local, siempre con su zona aclarada, así nadie de otra provincia cree que es la suya.
- **Precios en la landing (nov 2026):** "Gratis hasta el X" se leía raro sin precio. Ahora el hero
  dice "Obtené la app gratis hasta el 30 de noviembre" y abajo "Desde diciembre, $20.000 por mes",
  y hay una sección de planes: 1 mes ($20.000/mes), 6 meses ($18.000/mes, −10 %, $108.000) y 1 año
  ($15.000/mes, −25 %, $180.000). Mientras dura el período gratis los precios van tachados con
  "Gratis hasta el 30 de noviembre"; después se muestran normales. Los tres planes incluyen todo
  (sin límite de pacientes anunciado). Los precios viven en `PLANS` de `src/lib/launch.ts`.
  Todavía no hay cobro: no se pide tarjeta.
- **Quien se suma hasta el 30 de noviembre, gratis para siempre (nov 2026):** corrige la entrada
  anterior: no es "gratis hasta el 30 y después pagás". Las primeras profesionales (casi seguro
  conocidas) son las testers y el arranque del boca a boca: no pagan nunca. Quien se sume desde el
  1 de diciembre paga según los planes. Si se anotan demasiadas de golpe, la idea es poner un tope
  de cupos (por cantidad), no cambiar la fecha. Al cobrar, el criterio para "gratis para siempre"
  es la fecha de alta de la cuenta, o la del pedido en el formulario (`Lead.createdAt`) si la
  cuenta se creó después a partir de ese pedido.
- **Mensaje de acceso para WhatsApp (admin):** al crear una profesional o generarle una contraseña
  nueva, el panel ofrece "Copiar mensaje para WhatsApp" con usuario, contraseña temporal, link para
  ingresar y el pedido de cambiarla en Ajustes → Contraseña (`src/lib/admin-messages.ts`). Solo se
  copia al portapapeles: no se arma un link `wa.me` porque la contraseña quedaría en una URL. La vista
  previa en pantalla muestra la contraseña tapada. El mail de bienvenida sigue sin llevarla.
- **Alta propia de profesionales (nov 2026):** "Crear cuenta" tiene dos pestañas, "Soy paciente" y
  "Soy psicóloga/o" (`/registrarse?tipo=profesional`). La profesional carga nombre y apellido, cómo
  la ven sus pacientes, mail, contraseña y matrícula con declaración jurada, y entra directo al
  panel. Igual que con Google, queda "sin verificar" hasta que el admin revisa la matrícula; al admin
  le llega un mail con cada alta. Reemplaza al "Dejanos tus datos y te damos el acceso": la landing
  manda a crear la cuenta y el formulario de interesados queda como "¿Preferís que te escribamos?".
  Desde /admin/interesados se le manda a cada interesado, desde Anclaje, el mail con el link para
  crear su cuenta (o se copia el mismo mensaje para WhatsApp). Se descartó un link personal por
  interesado: más pasos para el admin sin ganar nada (la matrícula se verifica igual).
  El alta la crea el servidor (no el `signUp` público de Better Auth, que siempre crea pacientes) y
  después el cliente inicia sesión con la contraseña elegida.
- **"Crear cuenta" arranca en psicóloga/o:** sin `?tipo=` ni `?next=`, `/registrarse` muestra el
  alta de profesionales; los pacientes llegan casi siempre con la invitación (`?next=/vincular/…`),
  que abre la de paciente, o eligen "Paciente". Las dos opciones son tarjetas grandes con ícono
  bajo "¿Quién sos?", para que no se complete la equivocada sin darse cuenta.
- **Paciente → profesional (admin):** si alguien se registró como paciente siendo profesional, en
  /admin/profesionales el admin escribe su email exacto (no se listan pacientes) y la cuenta pasa a
  `PROFESSIONAL`: se borra su perfil de paciente, se cierran sus sesiones y le llega un mail. Al
  volver a entrar con la misma contraseña carga su matrícula en `/alta-profesional` y queda "sin
  verificar". Solo si la cuenta está vacía (sin vínculos, registros, evaluaciones, tareas ni turnos);
  si no, que cree otra cuenta con otro email, así no se pierde ni se mueve nada clínico.
- **Más datos en el admin:** el Resumen suma interesados (anotados, mail enviado, ya con cuenta),
  profesionales "gratis para siempre", las últimas altas, el uso de 30 días por función y los avisos
  activados. Cada profesional tiene su ficha (`/admin/profesionales/[id]`) con cantidades: pacientes
  con y sin la app, invitaciones, turnos, tests, evaluaciones, tareas, materiales, devoluciones,
  notas e historias (solo cuántas), servicios y cobros (cuántos, nunca montos: es su ingreso). Nunca
  se muestra quiénes son los pacientes ni contenido. La demo no cuenta.
- **SEO básico (nov 2026):** `robots.txt` deja recorrer solo la landing (bloquea `/app/`, `/pro/`,
  `/admin/`, `/api/`, `/demo/`, `/vincular/`…, con `$` y `/` para no bloquear `/apple-icon`) y
  apunta al `sitemap.xml`, que por ahora tiene solo la landing. La landing lleva título con lo que
  se busca ("App para psicólogas, psicólogos y sus pacientes"), canonical y datos estructurados
  schema.org (`SoftwareApplication` con funciones y precios en ARS, `Organization`, `WebSite`).
  Todo toma la URL de `NEXT_PUBLIC_APP_URL` (`src/lib/site.ts`): al pasar a un dominio propio,
  alcanza con cambiar esa variable (y `BETTER_AUTH_URL`).
- **Fichas repetidas (nov 2026):** si una profesional carga a alguien "sin la app" y esa persona
  ya está vinculada con su cuenta, los turnos de la ficha sin app no le aparecen al paciente (pero
  el recordatorio por mail sí le llega, al email del contacto). Se detecta por email del contacto
  igual al de la cuenta, o por nombre completo igual (sin tildes ni mayúsculas, al menos dos
  palabras), solo entre pacientes con vínculo activo con ella (`findDuplicatePatients`). Se avisa en
  las dos fichas y con la marca "Repetido: unilo" en la lista. No se unen solas: la profesional
  toca "Invitar a la app" en la ficha sin app y el paciente carga el código desde su cuenta (así
  acepta él que esos datos pasen a su cuenta); `mergeManagedPatient` mueve todo y borra la ficha.
- **Suscripciones con Mercado Pago (nov 2026):** quien se sumó hasta `FREE_UNTIL` (fecha de alta,
  o la del pedido en el formulario si la cuenta se creó después) o tiene `freeForever` (lo marca el
  admin en la ficha de la profesional) no paga nunca. El resto tiene **14 días de prueba sin tarjeta**
  desde el alta; después, suscripción en Mercado Pago con los planes de `PLANS` (1, 6 o 12 meses,
  débito del total del período). Se usa el "preapproval **con plan asociado**" (como .budgets; el "sin plan" con pago pendiente
  fallaba en las pruebas y obligaba a pedir el email de la cuenta de MP): por cada combinación de
  plan, precio y días gratis se crea una vez un `preapproval_plan` (tabla `MpPlan`, se crea sola) y
  la profesional va al checkout del plan con `external_reference` = su id. No se le pide ningún
  email: paga en MP con tarjeta o dinero en cuenta. Si le quedan días de prueba (o de un plan
  cancelado), el plan lleva esos días como `free_trial`, así no pierde días. La fila
  `Subscription` se crea cuando MP avisa (webhook o vuelta a /plan con `preapproval_id`), y solo si
  la suscripción es de un plan nuestro y de una profesional que existe. El estado se trae siempre
  de la API de MP (`/api/mercadopago/webhook`, con firma `x-signature` verificada si hay
  `MP_WEBHOOK_SECRET`); el aviso solo dispara la consulta, así que no se puede falsificar un pago.
  Planes y suscripciones guardan de qué cuenta de MP son (huella del token, `account`): solo
  cuentan las de la cuenta configurada, así al pasar de prueba a producción lo de prueba queda como
  historial. El débito automático no admite efectivo; un pago único por período (Checkout Pro) queda para
  después. Sin acceso (prueba vencida, pago pendiente, cancelado y ya pasó lo pagado) se bloquea
  **solo el panel**: `requireProfessional` manda a /plan y `professionalForAction` rechaza las
  acciones. Sus pacientes siguen usando la app, no se borra nada y desde /plan puede bajar las
  historias clínicas. Si cancela, usa el panel hasta el próximo débito. El admin no ve montos de lo
  que ella cobra; sí el plan que nos paga. Sin `MP_ACCESS_TOKEN` no se bloquea a nadie.

- **Subir archivo desde la ficha (nov 2026):** botón "Subir archivo" arriba en la ficha del
  paciente (en el celular abre cámara, galería o archivos). Dos destinos: **para el paciente** va
  a la Biblioteca de la profesional y se le asigna (lo ve en la app); **solo para mí** queda en
  Historia → Archivos (`PatientFile`, título cifrado, solo lo ve su autora con vínculo activo, y
  cada vista se audita). Los archivos van a R2, no a la base.

- **Tiempos en las evaluaciones (nov 2026):** mientras el paciente responde se registra cuánto
  tiempo tuvo cada pregunta en pantalla (`Answer.seconds`, lo mide el cliente, tope de 30 min por
  guardado y sin contar el tiempo afuera), cuántas veces cambió la respuesta (`Answer.changes`, lo
  cuenta el servidor; los textos no) y cuántas veces salió de la app y por cuánto
  (`AssessmentResponse.awayCount/awaySeconds`, con `visibilitychange`). La profesional lo ve en
  "Cómo lo respondió" y como marcas por pregunta: "lenta" = al menos el triple de la mediana y
  20 s, con 4 preguntas medidas o más; "cambió varias veces" = 2 o más. Son datos orientativos,
  no afectan el puntaje y el paciente no los ve. Sin límite de tiempo por ahora.

- **Accesibilidad opcional (nov 2026):** página pública `/accesibilidad` (botón con el ícono de
  accesibilidad al lado de la luna, en la app del paciente y en el panel; link en ingresar y
  registrarse). Opciones: tamaño de letra (normal, grande 112,5 %, muy grande 125 %), más
  contraste, letra más fácil de leer (Atkinson Hyperlegible, solo se descarga si se elige),
  subrayar enlaces y sin animaciones (CSS + `MotionConfig` en el layout raíz). Igual que el modo
  oscuro: se guarda en el navegador y se aplica con atributos `data-*` en `<html>` antes de
  pintar. **Sin nada elegido la app se ve exactamente igual**: ninguna regla aplica. No hay modo
  daltonismo aparte porque la rueda ya muestra el nombre de cada emoción además del color.

- **Comunidad, la biblioteca colaborativa (nov 2026):** en `/pro/comunidad` las profesionales
  comparten material (link, PDF, imagen o texto, con fuente o cita, categoría y etiquetas). Queda
  **en revisión** hasta que lo aprueba el admin en `/admin/comunidad` (más adelante, un rol de
  comité: la revisión está en una sola acción, `reviewCommunityItem`). Para no publicarlo hay que
  dejar un comentario, que ve la autora; a ella le llega un mail con el resultado y al equipo, uno
  por cada aporte nuevo. Lo publicado lo ven todas las profesionales (no los pacientes) y cada una
  lo puede **copiar a su Biblioteca** para asignarlo: el archivo se duplica, así borrar la copia no
  borra el original. Al proponer se confirma que es material propio, de acceso abierto o un link a
  la fuente, sin datos de pacientes: no se suben libros ni artículos pagos. No es contenido
  clínico, por eso no se cifra. Los archivos van a R2 (`community/`), no a la base.

## Acceso elegido a mano por el admin (2026-11-26)

- En la ficha de cada profesional, un selector "Acceso" con cuatro opciones excluyentes:
  **Según su pago** (lo normal: gratis si se sumó en el lanzamiento; si no, 14 días de prueba y
  después su plan), **VIP / cortesía** (gratis para siempre, con todo: conocidas, testers),
  **Prueba de cobros** (sin gratis ni días de prueba, para probar Mercado Pago con cuentas propias)
  y **Sin acceso** (corta el panel a mano).
- "Sin acceso" gana sobre todo (incluso un plan pago o el gratis) y vale aunque Mercado Pago no esté
  configurado. No borra nada: sus pacientes siguen usando la app y ella puede descargar las
  historias clínicas desde /plan. No se le ofrece pagar.
- No hay plan "free" limitado: 14 días de prueba con todo y después pago. Un free con todo hace que
  nadie pase al pago, y uno recortado no alcanza para conocer la app.

## Perfil público, foto y solicitudes de turno (2026-11-26)

- Cada profesional puede armar su página pública en **Mi perfil** (`/profesionales/{slug}`): foto,
  título, presentación, enfoques, a quiénes atiende, idiomas, formación (línea de tiempo), ciudad,
  dirección y teléfono opcionales, cobertura. Apagado por defecto: lo activa ella.
- Se ve solo si está activado, la matrícula está **verificada** y tiene acceso al panel (si no, le
  llegarían pedidos que no puede ver). Nunca se muestra nada de sus pacientes, tests ni registros.
  Es información que ella elige publicar, así que no va cifrada; entra al sitemap para Google.
- La foto se achica en el navegador (cuadrada, 480 px, WEBP) y se guarda en R2 (`avatars/`). Es
  pública solo si el perfil está activo; si no, la ve únicamente ella.
- "Pedir turno" manda una **solicitud**, no reserva horario. Quien la manda confirma su mail con un
  link (vence en 3 días; las no confirmadas se borran en el cron diario de `turnos`). Recién ahí le
  llega a la profesional un mail sin el nombre de la persona, y aparece en **Solicitudes** con un
  contador en el menú. Datos de contacto y mensaje cifrados. Desde ahí: "Agregar como paciente"
  (crea la ficha sin la app con nombre y contacto), "Ya la contacté" o "Borrar".
- Anti-spam: campo trampa, límite por IP, por mail y por profesional, y la confirmación del mail.
- El formulario no pide motivo de consulta: no hace falta para pedir turno y es un dato sensible.

## Foro público de la Comunidad (2026-12-06)

- `/comunidad` es un foro tipo blog entre colegas: **Pregunta**, **Busco material** y **Comparto**,
  con categorías fijas (para poder filtrar) y respuestas en una sola lista (sin anidar).
- **Leer es libre** (sin cuenta). **Publicar y responder** pide sesión con cuenta profesional, con o
  sin plan: no hace falta usar el resto de la app. Las cuentas en "Sin acceso" no pueden publicar.
  Los pacientes pueden leer lo público pero no publicar (es un espacio entre colegas, no de atención).
- Cada publicación elige **Todo el mundo** (la indexa Google, entra al sitemap, lleva JSON-LD
  `DiscussionForumPosting`) o **Solo colegas** (solo profesionales con sesión; noindex, fuera del
  sitemap, 404 para el resto).
- **Se publica al instante, sin revisión previa** (lo pidió el dueño: revisar todo frena la charla).
  El admin puede **bajar** cualquier hilo o respuesta (queda oculto, con motivo opcional, y se puede
  volver a mostrar). Cualquier persona con sesión puede **reportar**; le llega un mail al equipo y
  aparece en Admin → Comunidad y en el Resumen. La autora puede borrar lo suyo.
- Reglas (no identificar pacientes, respeto, nada pirateado, sin spam, no es espacio de atención):
  se aceptan una vez al publicar por primera vez (`forumRulesAt`) y están en `/comunidad/reglas`.
- Freno anti-spam contado en la base (no en memoria, que en Vercel no sirve): 5 hilos y 40 respuestas
  por día por profesional. No hay filtro de palabras: con reportes + bajar alcanza por ahora.
- Es contenido que la autora elige hacer público, así que **no va cifrado** (si no, no se podría
  buscar ni indexar). Se pueden adjuntar **solo PDF** (ver abajo); imágenes no, para evitar
  fotos de personas. Los links `https://` se muestran como links con `rel="nofollow ugc"`.
- Al responder, a quien abrió el hilo le llega un mail. La "biblioteca colaborativa" (material
  revisado que se copia a la Biblioteca) sigue aparte, dentro del panel, con su revisión previa.

## Adjuntos PDF en el foro (2026-12-08)

- Hasta 3 PDF por publicación o respuesta, de 10 MB cada uno, y 20 subidas por día por persona
  (contadas en la base). Se valida que sea PDF de verdad (primeros bytes), no por la extensión.
- El PDF se sube al elegirlo y queda "suelto" (`ForumAttachment` sin hilo ni respuesta) hasta que se
  publica; solo se puede enganchar a una publicación de quien lo subió. Los sueltos que nunca se
  publican quedan en el almacenamiento (pendiente: limpiarlos con el cron).
- Se descargan por `/api/files/forum/…` con la **misma visibilidad que el hilo**: lo público lo baja
  cualquiera sin cuenta; "solo colegas", profesionales; lo bajado por el admin, solo el admin. Se
  sirven como descarga (`attachment`), nunca abiertos dentro del sitio.
- Al borrar un hilo o una respuesta se borran también sus PDF del almacenamiento.
- Lo que publica una cuenta **admin** sale firmado como **"Equipo .anclaje"** (con la etiqueta
  "Equipo", sin link a perfil), no con el nombre de su perfil: así no parece una colega inventada.

## Imprimibles propios en /recursos (2026-12-08)

- No se copian ni "rediseñan" imprimibles de otros sitios (aunque sean de descarga gratis, tienen
  derechos reservados). Se hacen hojas propias: las técnicas son clásicas (registro ABC, registro
  de pensamientos, respiración cuadrada…), los textos y el diseño son de Anclaje. Los datos salen
  de la app: la rueda (`prisma/data/emotions.json`) y las distorsiones (`distortions.json`).
- Licencia **CC BY-NC 4.0**: se pueden imprimir y compartir sin fines comerciales, citando Anclaje.
- Se generan con `npm run gen:recursos` (HTML → PDF con el Chromium de Playwright) y quedan como
  archivos estáticos en `public/descargas/` (PDF + vista previa JPG). Los textos de cada página
  están en `src/lib/printables.ts`; para sumar una hoja: agregarla ahí y su diseño en
  `scripts/printables/build.ts`.
- Cada imprimible tiene su página indexable (`/recursos/<slug>`) con "para qué sirve" y "cómo
  usarlo", para que llegue gente desde Google. No se piden datos para descargar.
- No se incluyen tests validados (PHQ-9, GAD-7…): tienen redacción oficial.

## Comunidad: escribir sin cuenta (2026-12-08)

- Cualquiera puede abrir "Publicar" o el cuadro de respuesta y escribir sin sesión. Al tocar
  Publicar se muestra un aviso (no un redirect): "Ya tengo cuenta de Anclaje" (va a `/ingresar`),
  "Entrar con Google" (solo si están las env de Google) o "Creá tu cuenta profesional gratis".
- Todos vuelven a la página donde estaban (`next`, validado con `safeNext`), incluido el alta con
  Google (`/alta-profesional?next=`) y el registro profesional.
- El borrador se guarda en `localStorage` del navegador (`anclaje:foro:nueva`,
  `anclaje:foro:respuesta:<id>`) y se borra al publicar. Es texto que la persona eligió publicar en
  un foro, no dato clínico, y nunca sale del dispositivo hasta que publica.
- Los adjuntos PDF se suben recién con sesión (la subida exige autora profesional).

## Comunidad con forma de red social (2026-12-08)

- `/comunidad` abre directo en el feed: barra lateral en PC (Inicio, Recursos, Reglas, Mi panel,
  Publicar), columna derecha con buscador, temas y recursos (PC ancha), y en el celular barra de
  abajo con el botón de publicar en el centro. Pestañas Todo / Preguntas / Busco material / Aportes.
- Cada publicación muestra foto (o iniciales; el faro para "Equipo .anclaje"), nombre, tilde de
  matrícula verificada y "hace cuánto". La foto y la línea de presentación salen del perfil público
  solo si está activo y visible (mismo criterio que el link al perfil).
- Vista previa del PDF: la primera hoja se dibuja en el navegador con pdf.js cuando la tarjeta entra
  en pantalla (no guardamos miniaturas). Por eso los PDF del foro se sirven con
  `Cache-Control: private, max-age=600` en vez de `no-store`: si se baja una publicación, el PDF
  puede seguir en el caché de quien ya lo vio hasta 10 minutos.

## Límite de intentos de ingreso (2026-12-08)

- El límite de Better Auth se cuenta por IP y por ruta, no por email: probar con dos cuentas desde
  la misma conexión suma al mismo contador.
- En producción tomamos la IP de `x-vercel-forwarded-for` (la pone Vercel). Si no, cuando
  `x-forwarded-for` trae más de una IP, Better Auth no la reconoce y todas las personas compartirían
  un único contador (5 ingresos por minuto para todo el sitio).
- En desarrollo los límites son 10 veces más altos (todo viene de 127.0.0.1).

## Siete imprimibles nuevos y más largos (2026-12-08)

- Guía de TDAH (6 hojas), mapa de red de apoyo (3), comunicación en pareja (4), pirámide de Maslow
  (2), partes de la neurona (2), sopas de letras (4) y bingo de emociones (dos versiones, 18 y 19
  hojas). Temas parecidos a los de otros sitios, pero **textos, dibujos y diagramación propios**: no
  se abrieron ni se copiaron PDF de terceros. Se cita a los autores de los modelos (Maslow, Gottman).
- El generador quedó en piezas: `scripts/printables/kit.ts` (estilos y pie), una hoja o grupo por
  archivo. Un material puede tener versiones (`variants`): un PDF por versión, `{slug}-{key}.pdf`.
- Bingo: palabras y preguntas en `src/lib/bingo.ts`, cartones con semilla fija (el PDF sale igual en
  cada build) y distintos entre sí. La página tiene «Sacar ficha» para jugar desde el celu.
- La red de apoyo imprime las líneas de `prisma/data/crisis-lines.json`: si cambian, hay que volver a
  generar ese PDF (`npm run gen:recursos -- mapa-de-red-de-apoyo`).
- Sin rachas ni puntajes: la guía de TDAH aclara que no diagnostica y que la medicación la indica un
  médico; comunicación en pareja deriva a la línea 144 ante violencia.

## Sin tope diario para la cuenta del equipo en la Comunidad

El límite de 5 publicaciones cada 24 horas es contra el spam de cuentas profesionales. La cuenta
oficial (admin, «Equipo .anclaje») publica los materiales nuevos en tanda, así que no lo tiene. El
tope de respuestas sigue igual para todos.

## Mapa corporal en 4 hojas

Se amplió con «Mi mapa de hoy», «Antes y después» y una guía. La investigación (Nummenmaa y otros,
2014) se resume con palabras propias y se cita; no se redibuja su figura.

## Termómetro del craving y mitos de la terapia

Dos imprimibles más, con textos y diseño propios (sin copiar materiales de otros sitios). Se suma el
tema «Consumos». El del craving remite a la Línea 141 de SEDRONAR. Se publican solo en /recursos,
sin hilo en la Comunidad.

## Comunidad y Recursos en la landing

Ya estaban en el menú de escritorio; en el celu se ocultaban. Ahora aparecen como dos botones bajo
el logo en mobile y como links en el pie.

## Listado público de profesionales («Terapia online»)

`/profesionales` lista a las profesionales con perfil público, con las mismas reglas que el perfil
individual: `publicProfile`, matrícula verificada (`verifiedAt`), sin `accessBlocked`, rol
`PROFESSIONAL` y acceso al panel según el cobro. Se resuelve en el servidor (`directoryProfiles()`
en `src/lib/public-profile.ts`); la tarjeta solo usa datos que ella eligió publicar (foto, nombre,
título, enfoques, a quiénes atiende, ciudad, provincia, modalidad y cobertura). Los filtros
(nombre/ciudad/tema, provincia, online/presencial y obra social) viajan por la URL con un form GET
(anda sin JavaScript) y se aplican en el servidor con la lógica pura de `src/lib/directory.ts`.
La obra social se busca como texto dentro de `coverage`, que es libre. El desplegable de provincias
muestra solo las que tienen alguna profesional. Orden alfabético por nombre: no hay ranking ni
destacados pagos. En la landing aparece como botón amarillo «Terapia online» (escritorio y
celular), en el pie y en la barra lateral de la Comunidad; el perfil individual linkea de vuelta.
Para que el botón entre en el menú de escritorio, «Lo que ve tu paciente» y «Seguridad» salen del
menú de arriba (son secciones de la misma landing) y «Cómo funciona» aparece desde `xl`; entre
768 y 1023 px se usan los botones de celular, porque el menú completo se desbordaba.

## Botón flotante «Terapia online» y sección gratis en la portada

«Terapia online» pasa a ser un botón flotante abajo a la derecha (landing, /recursos y /comunidad),
con un globito tipo chat que aparece a los 4 segundos y, si se cierra, no vuelve (localStorage). Solo
lo ven visitantes sin cuenta: a profesionales o pacientes con sesión no les sirve. En el menú queda
como link común. La portada suma una sección «Gratis, sin cuenta» con seis recursos y las últimas
publicaciones públicas de la Comunidad, para que se encuentren desde la home (y los buscadores las
recorran).

## /profesionales como «buscador de psicólogos» para Google

Título, descripción y H1 apuntan a búsquedas como «psicólogos online en Argentina» y «buscador de
psicólogos». Se suman seis preguntas frecuentes visibles con su FAQPage en JSON-LD. Todavía no se
arman páginas por provincia: con pocos perfiles serían páginas casi vacías, que Google penaliza.
Conviene sumarlas cuando haya varias profesionales por provincia.

## Privacidad y términos (borrador)

/privacidad y /terminos son un **borrador** escrito a partir de lo que la app hace de verdad
(cifrado, quién ve qué, proveedores, descarga y borrado de cuenta). Se publican para tener respaldo
y para la pantalla de consentimiento de Google, pero falta la revisión de un abogado. Pendientes para
esa revisión:

- Razón social / titular y CUIT del responsable (hoy dice «webistudio, Paraná, Entre Ríos»).
- Inscripción de la base de datos en el Registro de la AAIP (Ley 25.326, art. 21).
- Transferencia internacional (Vercel en EE. UU., Neon y Resend en Brasil): si alcanza con el
  consentimiento del texto o hacen falta cláusulas modelo.
- Rol de Anclaje como encargado del tratamiento de la historia clínica que carga la profesional
  (Ley 26.529) y si conviene un contrato aparte con las profesionales.
- Menores de edad: el consentimiento según la edad.
- Compromisos de los términos: aviso de 30 días ante cambios de precio, botón de arrepentimiento de
  10 días (Ley 24.240), cuenta limitada sin borrar datos al dejar de pagar.

Al registrarse se muestra «Al crear tu cuenta aceptás los términos y la política de privacidad»
(sin casilla aparte). Si el abogado pide consentimiento expreso para datos sensibles, se cambia
por una casilla obligatoria.

## Ingreso con Google para pacientes y profesionales

Google ya no es solo para profesionales. Quien tiene cuenta con email y contraseña y entra con
Google usando el mismo mail queda vinculado a su cuenta de siempre (paciente o profesional; la
contraseña sigue andando). Quien entra con Google por primera vez se crea como profesional sin
matrícula y llega a /alta-profesional, donde elige «Soy paciente» (pasa a PATIENT con su perfil de
paciente; solo se puede mientras no haya cargado matrícula, así que no hay datos clínicos en juego)
o «Soy psicóloga o psicólogo» (carga la matrícula como antes).

Si la matrícula ya está en otra cuenta, el error muestra una pista enmascarada del mail de esa
cuenta (j*******z@gmail.com): solo la ve alguien que ya entró con Google, y las matrículas son
públicas; ayuda a que la profesional encuentre su cuenta original. «Me equivoqué de cuenta» borra la
cuenta recién creada si está vacía (sin matrícula, sin perfil de paciente y sin contraseña), para no
dejar cuentas fantasma. La política de privacidad aclara que con Google, Google sabe que la persona
usa Anclaje (nunca lo que registra).

### Corrección: Google se conecta desde Ajustes si el mail no está verificado

Al probarlo, Google devolvía `account_not_linked`: Better Auth solo vincula sola una cuenta cuyo mail
esté verificado (`requireLocalEmailVerified`), y Anclaje nunca verificó mails al registrarse. Es una
protección real: sin ella, alguien que creara una cuenta con el mail de otra persona conservaría
acceso con su contraseña cuando la dueña entre con Google. Con datos de salud la dejamos.

Entonces: quien ya tiene cuenta entra una vez con su contraseña y toca «Conectar Google» en Ajustes
(paciente y profesional); desde ahí entra con Google y la contraseña sigue andando. Conectar con la
sesión iniciada permite un Gmail distinto al mail de la cuenta (`allowDifferentEmails`), útil para
quien se registró con Hotmail. Si toca Google sin haberlo conectado, Ingresar lo explica. Cambiar la
contraseña con «¿Te la olvidaste?» prueba que el mail es suyo: la cuenta queda verificada y Google
se vincula sola desde entonces.

Ojo: el link de ingreso por mail («Prefiero que me manden un link») en una cuenta sin mail verificado
borra la contraseña y las otras sesiones (lo hace Better Auth, por la misma protección). Se puede
crear una nueva con «¿Te la olvidaste?».

## Landing: agenda y turnos explícitos + preguntas frecuentes (dic 2026)

El modo IA de Google comparaba Anclaje con "agendas simples" como si no tuviera turnos ni
recordatorios. La landing lo mencionaba poco (solo "recordatorio por mail"; WhatsApp únicamente en
el JSON-LD). Ahora la descripción, la tarjeta "Agenda, turnos y recordatorios", la lista del plan y
el `featureList` nombran la agenda con recordatorio automático por mail y el de WhatsApp con un toque,
y los pedidos de turno desde el perfil público. Se suma una sección de preguntas frecuentes visible
que también va como `FAQPage` en los datos estructurados: las respuestas tienen que describir solo
lo que la app hace de verdad (revisarlas si cambia una función o el precio).

## Mails: pie con webistudio y remitente del dominio propio (dic 2026)

- Todos los mails a usuarios cierran con «Anclaje · un servicio de webistudio · Paraná, Entre Ríos»
  (`EMAIL_SIGNATURE` en `src/lib/emails.ts`): se ve quién está detrás.
- El remitente tiene que ser del mismo dominio que la web (anclaje.com.ar), para que a quien lo recibe
  no le parezca un mail trucho. Se cambia con `EMAIL_FROM`, después de verificar el dominio en Resend.
