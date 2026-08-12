# Motor de Reservas de Vuelos — con Graphify + Engram

Un pequeño motor de reservas de vuelos (búsqueda → inventario de asientos → tarificación →
reserva → cancelación), usado aquí como una demo funcional de dos herramientas que operan
**alrededor** del código, no dentro de él:

- **[Graphify](https://github.com/Graphify-Labs/graphify)** — convierte la base de código en un grafo de conocimiento consultable, para que un asistente de código con IA pueda rastrear cómo se conectan las cosas en lugar de hacer grep.
- **[Engram](https://github.com/Gentleman-Programming/engram)** — memoria persistente para agentes de código con IA, para que las decisiones de diseño y las correcciones de bugs sobrevivan después de que termine la sesión de chat.

Todo lo que está bajo `.graphify-demo/` y `.engram-demo/` en este repo es una **salida real y
capturada** de haber ejecutado realmente ambas herramientas contra este código exacto — no
es una maqueta. Puedes abrir los archivos directamente, sin necesidad de instalar nada, o
volver a ejecutar los comandos tú mismo (los pasos están al final).

## Vista previa

| Búsqueda de vuelos | Grafo del código |
|---|---|
| ![Dashboard de búsqueda de vuelos](docs/screenshots/preview-1.png) | ![Grafo interactivo del código generado por Graphify](docs/screenshots/preview-2.png) |

---

## El proyecto en sí

```
src/
├── core/         flight_store.js       almacén de datos en memoria, única fuente de verdad
├── search/       route_builder.js      construye itinerarios directos y con 1 escala
│                 flight_search.js      fachada de búsqueda (filtra y ordena por precio)
├── inventory/    seat_manager.js       disponibilidad de asientos, reserva y liberación
├── pricing/      fare_calculator.js    tarifa base + impuestos + recargo por escala
│                 discount_engine.js    cupones/millas aplicados antes de impuestos
├── booking/      reservation.js        crea reservas, genera códigos PNR
│                 cancellation.js       política de reembolso, libera inventario
└── cli.js        ejecuta el pipeline completo de extremo a extremo
tests/run_tests.js   suite de pruebas sin dependencias (8 pruebas, todas pasan)

server/app.js     API Express que envuelve los módulos reales de src/ (sin lógica duplicada)
web-react/        Dashboard con React + Vite + Material UI, habla con la API en vivo
web/index.html    versión HTML de un solo archivo, sin build (sin necesidad de npm install)
```

Ejecutar la demo por CLI:
```bash
npm start   # ejecuta el pipeline de la demo: buscar -> reservar -> cancelar
npm test    # ejecuta la suite de pruebas
```

El pipeline tiene incorporadas a propósito varias **reglas de negocio no evidentes**, porque
esas reglas son exactamente lo que vale la pena mostrarle a Graphify y Engram haciendo algo
útil con ellas:

| Regla | Dónde |
|---|---|
| Economy sobrevende hasta un 10%; business nunca lo hace | `seat_manager.js` |
| Cancelar un itinerario con escalas debe liberar asientos en **todos** los tramos, no solo en el primero | `seat_manager.js` (fue un bug real, ver más abajo) |
| Los cupones se aplican sobre el subtotal antes de impuestos, no sobre el total final | `discount_engine.js` |
| Los reembolsos se calculan sobre el precio realmente pagado, no sobre el precio listado actual del vuelo | `cancellation.js` |

---

## Dos dashboards, dos propósitos

**`web/index.html`** — sin build, un solo archivo, funciona con doble clic. Sin instalación,
sin servidor, sin `npm run dev`. Ideal para un vistazo rápido sin ninguna fricción.

**`web-react/` + `server/app.js`** — una app real de React + Material UI que habla en vivo
con un backend Express real que envuelve los módulos *reales* de `src/` — esta vez no hay
lógica de negocio reimplementada en el navegador. Reservar un vuelo aquí consume de verdad el
inventario de asientos en el servidor; volver a buscar refleja eso en tiempo real. Se ejecuta
con `npm run dev` desde la raíz del repo. Este es el que hay que correr si quieres verlo como
un flujo de desarrollo full-stack real, en lugar de un archivo de demo estático.

Ambos muestran las mismas 3 vistas: búsqueda/reserva, memorias de Engram y el grafo de
Graphify. Ver [Ejecutar el dashboard de React localmente](#ejecutar-el-dashboard-de-react-localmente)
más abajo para la configuración.

---

## Parte 1 — Graphify: mapeando la estructura

Ejecutado directamente contra este repo:

```bash
pip install graphifyy
graphify update .              # parseo local con tree-sitter, sin LLM, sin API key
# -> Reconstruido: 80 nodos, 182 edges
graphify cluster-only . --no-label
# -> 7 comunidades. GRAPH_REPORT.md, graph.json y graph.html actualizados.
```

**Abre [`.graphify-demo/graphify-out/graph.html`](.graphify-demo/graphify-out/graph.html)
directamente en un navegador** — es un grafo interactivo real de esta base de código,
generado con el comando anterior.

El ranking de god-nodes por sí solo ya es un hallazgo arquitectónico legítimo: marca
correctamente a `cancelBooking()` como la función más conectada de la base de código —
porque la cancelación es la única operación que tiene que tocar inventario, tarificación y
estado de reserva al mismo tiempo.

```
$ graphify god-nodes --top 8
1. cancelBooking()      - 9 edges
2. search()             - 8 edges
3. createBooking()      - 7 edges
4. reserveSeats()       - 7 edges
5. main()               - 6 edges
6. getFlight()          - 6 edges
7. previewAvailability() - 6 edges
8. releaseSeats()       - 6 edges
```

**El caso de uso real:** antes de tocar `releaseSeats()` (la función en el centro de un bug
real — ver Parte 2), preguntarle a Graphify qué depende de ella:

```
$ graphify affected "releaseSeats()"
- cancellation.js   [imports]
- cancelBooking()   [calls]
- seat_manager.js   [indirect_call]
- run_tests.js      [imports]
- cli.js            [imports_from]
- main()            [calls]
- reservation.js    [imports_from]
- flight_search.js  [imports_from]
```

Ese es el radio de impacto de un cambio en `releaseSeats()`, calculado a partir de las
conexiones reales del grafo — sin que ningún LLM adivine, sin tener que releer cada archivo.
Transcripción completa, incluyendo `graphify explain`, en
[`.graphify-demo/session-transcript.txt`](.graphify-demo/session-transcript.txt).

---

## Parte 2 — Engram: recordando las decisiones

Mientras se construía el pipeline de tarificación/reservas, hubo cuatro cosas que valía la
pena recordar entre sesiones — reglas genuinamente no evidentes, no trabajo trivial:

1. **Regla de sobreventa** — economy permite un 10% sobre la capacidad, business nunca lo hace.
2. **Un bug real** — cancelar un itinerario con escalas solo liberaba los asientos del primer
   tramo, filtrando inventario silenciosamente en el segundo tramo. Corregido, con una prueba
   de regresión.
3. **Orden de los descuentos** — los cupones se aplican antes de calcular el impuesto, no
   después (es ley fiscal, no preferencia de estilo).
4. **Base del reembolso** — los reembolsos se calculan sobre el precio que el cliente
   realmente pagó, no sobre el precio actual del vuelo (corrige un bug real de
   sobre-reembolso cuando los precios suben después de reservar).

Guardado con el binario real de `engram` (compilado desde
[Gentleman-Programming/engram](https://github.com/Gentleman-Programming/engram)):

```bash
engram save "Overbooking rule: economy vs business" "..." --type decision --project flight-booking-engine
engram save "Bug: releaseSeats only freed first leg..." "..." --type fix --project flight-booking-engine
engram save "Discounts apply before tax, not after" "..." --type decision --project flight-booking-engine
engram save "Refunds calculated on price paid, not current listed price" "..." --type decision --project flight-booking-engine
```

**El caso de uso real — el reinicio.** Cierra esa terminal. Abre una nueva días después,
como si empezaras una sesión de código con IA totalmente nueva y sin historial de chat, y
pídele el contexto del proyecto:

```
$ engram context flight-booking-engine

## Memory from Previous Sessions
### Recent Observations
- [decision] Refunds calculated on price paid, not current listed price: ...
- [decision] Discounts apply before tax, not after: ...
- [fix] Bug: releaseSeats only freed first leg of connecting itinerary: ...
- [decision] Overbooking rule: economy vs business: ...
```

Sin historial de chat, sin tener que volver a explicar — la nueva sesión empieza ya sabiendo
las cuatro reglas anteriores. Esa es la propuesta de valor real: **la corrección del punto #2
y la regla de orden fiscal del punto #3 no tienen que volver a descubrirse (ni a romperse) la
próxima vez que alguien toque este código.**

Transcripción completa en
[`.engram-demo/session-transcript.txt`](.engram-demo/session-transcript.txt); memorias
exportadas en crudo (con sync IDs y timestamps reales) en
[`.engram-demo/memories-export.json`](.engram-demo/memories-export.json).

---

## Por qué estas dos juntas

Resuelven dos problemas de olvido distintos:

- **Graphify** responde *"¿cómo se conecta esto con todo lo demás?"* — estructural,
  recalculado a partir del propio código, siempre sincronizado.
- **Engram** responde *"¿por qué está construido así, y qué ya salió mal una vez?"* —
  histórico, hay que contárselo, porque de otro modo se pierde en el momento en que se cierra
  el chat.

Un agente de código que solo tenga Graphify puede rastrear el cableado, pero reintroducirá
felizmente un bug que ya había sido corregido. Un agente que solo tenga Engram recuerda las
reglas, pero tiene que ir a grep para averiguar qué toca realmente un cambio. Juntos: el
agente abre ya sabiendo el mapa *y* la historia.

---

## El dashboard sin build (`web/index.html`)

Las mismas 3 pestañas de más abajo, pero como un solo archivo HTML autocontenido — sin
framework, sin paso de build, sin servidor:

- **Buscar**: interfaz de búsqueda/reserva (llama a un espejo en JS de las reglas de
  `src/pricing`, documentado en línea dentro del archivo — no habla con el backend de
  Express)
- **Reglas & memoria**: las 4 memorias reales de Engram, con su `sync_id` y timestamp reales
- **Grafo del código**: el grafo interactivo de Graphify embebido directamente en la página
  (sin iframe, sin dependencias externas — el propio `vis-network` está incluido en línea,
  así que funciona sin conexión)

Solo hay que hacer doble clic en `web/index.html`. No hay nada que instalar.

---

## Ejecutar el dashboard de React localmente

A diferencia del archivo anterior, este habla con un **backend real** — reservar un vuelo
consume de verdad el inventario de asientos en el servidor, y volver a buscar lo refleja en
vivo.

### 1. Instalar dependencias (solo la primera vez)

```bash
cd flight-booking-engine
npm install              # instala las dependencias raíz (express, cors, concurrently)
npm run web:install      # instala las dependencias de la app React (react, vite, MUI)
```

### 2. Levantar todo con un solo comando

```bash
npm run dev
```

Esto ejecuta juntos la API de Express (puerto 3001) y el servidor de desarrollo de Vite
(puerto 5173), con Vite haciendo proxy de `/api` y `/graph` hacia el backend. Abre:

```
http://localhost:5173
```

Deberías ver las mismas 3 pestañas (Buscar, Reglas & memoria, Grafo del código), excepto que
ahora:
- **Buscar** llama a `GET /api/search` y reserva de verdad a través de `POST /api/bookings`
- **Reglas & memoria** obtiene en vivo `GET /api/memories`, leyendo el archivo real
  `.engram-demo/memories-export.json`
- **Grafo del código** obtiene `GET /api/graph/summary` y embebe el `graph.html` real que
  generó Graphify, servido de forma estática por Express en `/graph/graph.html`

### 3. Ejecutar las piezas por separado (opcional)

```bash
npm run server   # solo la API de Express en :3001
npm run web       # solo el servidor de desarrollo de Vite en :5173 (necesita la API corriendo también)
```

### Detener todo

`Ctrl+C` en la terminal donde corre `npm run dev` detiene ambos procesos (vía
`concurrently`).

---

## Probarlo tú mismo

```bash
# clonar y ejecutar el proyecto
git clone <this-repo>
cd flight-booking-engine
npm start
npm test

# regenerar los artefactos de Graphify
pip install graphifyy
graphify update .
graphify cluster-only . --no-label
open .graphify-demo/graphify-out/graph.html

# compilar y probar Engram
git clone https://github.com/Gentleman-Programming/engram.git
cd engram && go build -o engram-bin ./cmd/...
./engram-bin save "test memory" "hello" --project flight-booking-engine
./engram-bin context flight-booking-engine
```

No se necesitan API keys para ninguna de las dos herramientas en esta demo — tanto el pase
de tree-sitter de Graphify como el almacén SQLite de Engram corren completamente en local.
