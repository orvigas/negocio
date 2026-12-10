# Restaurante — Moloteando / Birria El Muñeco

> **Estado:** ambas landings implementan el diseño de `../_stich_source_/`
> (`moloteando_aut_nticos_molotes_artesanales` y
> `birrier_a_el_mu_eco_aut_ntica_birria_de_res_color_adobo`), con Birria como página de
> inicio, avisos según el día y rutas dedicadas por negocio.

Aplicación Koa.js (Node.js 24 LTS) que sirve dos landing pages desde un mismo proyecto. El
backend está escrito en TypeScript estricto y Node lo ejecuta directamente (type stripping,
sin paso de compilación); el JavaScript del navegador (`public/js/`) es Vanilla JS.

- **Moloteando (molotes)**: martes a viernes (`/molotes`).
- **Birria El Muñeco (birria)**: sábado y domingo (`/birria`). Es también la página de
  inicio (`/`) todos los días.
- **Lunes:** descanso, no abre ningún negocio.

Según el día se abre además un aviso (modal) en `/` (REQ-F-028) y en `/molotes` (REQ-F-034);
`/birria` nunca lleva aviso:

| Día               | `/`                                   | `/molotes`                                   | `/birria` |
| ----------------- | ------------------------------------- | -------------------------------------------- | --------- |
| Lunes             | "Descanso", con enlace a `/molotes`   | "Descanso" (un solo botón, "Ver el menú")    | Ninguno   |
| Martes a viernes  | "Molotes", con enlace a `/molotes`    | Ninguno                                      | Ninguno   |
| Sábado y domingo  | Ninguno                               | "Hoy toca birria", con enlace a `/birria`    | Ninguno   |

El día se calcula en la zona horaria del negocio (`BUSINESS_TIMEZONE`),
no en la del servidor ni en la del dispositivo. Cada landing tiene un CTA de pedido por WhatsApp configurable. El contenido estático
vive en `src/content/`; los productos, el showcase del hero, el texto destacado y las promociones
se guardan en MySQL, se editan en el admin nuevo (`inventory-manager`) y las landings los reciben
de la `api` (ver [Menús](#menús) y [Administración](#administración)).

Un solo **bot de WhatsApp** (opcional, conectado a la WhatsApp Cloud API de Meta) atiende a
los clientes de los dos negocios con la misma regla de días, muestra el menú del día, arma el
pedido y lo envía al personal (ver [Bot de WhatsApp](#bot-de-whatsapp)).

## Monorepo

`restaurante/` es la raíz de un monorepo con **npm workspaces** (REQ-F-036 a REQ-F-039). La
estrategia y los pasos siguientes están en [Arquitectura](docs/arquitectura.md).

| Workspace | Contenido |
| --- | --- |
| `landing-pages/` | La app Koa descrita en este README: las landings, que leen los productos y la página de `api/` (REQ-F-038 y REQ-F-044), sin base de datos. Su `/admin` se retiró en REQ-F-045: lleva al admin nuevo |
| `api/` | API propia (REQ-F-038, REQ-F-039, REQ-F-040 y REQ-F-044): `GET /api/v1/public/{molotes,birria}/productos` y `/pagina` para las landings y `/api/v1/admin` para el admin nuevo, la única que escribe los productos y la página, y la única vía para gestionar usuarios y controlar el bot. Solo en la red interna; ver [API propia](#api-propia-api). También ejecuta el [bot de WhatsApp](#bot-de-whatsapp) (REQ-F-042), con su webhook en un puerto propio, lo único de `api` que se alcanza desde internet |
| `inventory-manager/` | Admin nuevo (REQ-F-039, REQ-F-040 y REQ-F-043): Koa con SSR, Tailwind y Vanilla JS que mejora la experiencia, en `admin.birriaelmuneco.com`. Gestiona los productos, los usuarios, "Mi cuenta", el control del bot, la página y el inventario (REQ-F-049, administradores y gerentes), y ofrece el cotizador de taquizas (REQ-F-046), con `/api/v1/admin`; solo importa `contracts` y `web`. Ver [Admin nuevo](#admin-nuevo-inventory-manager) |
| `packages/web/` (`@restaurante/web`) | Utilidades HTTP y SSR sin dominio que comparten las apps Koa (REQ-F-039): plantillas, lectura de formularios y JSON, mismo origen y logger JSON |
| `packages/core/` (`@restaurante/core`) | Dominio en TypeScript puro, sin Koa ni Prisma: módulos `catalog`, `schedule`, `identity`, `bot-control`, `cotizador` (REQ-F-046), `inventory` (REQ-F-049) y `shared`. Cada módulo se importa solo por su `index.ts` (`@restaurante/core/catalog`) |
| `packages/db/` (`@restaurante/db`) | Persistencia: `prisma/` (schema y migraciones), `prisma.config.ts`, el cliente de Prisma generado (`src/generated/prisma`), la conexión, la verificación al arrancar y las implementaciones Prisma de los repositorios de `core` |
| `packages/contracts/` (`@restaurante/contracts`) | Contratos de la API con Zod (`zod` 4.6.7, solo aquí): los esquemas de `/api/v1/public` y `/api/v1/admin`, los clientes HTTP tipados de las landings y del admin nuevo, y el formulario de producto guiado por el descriptor |

| En la raíz (`restaurante/`) | En `landing-pages/` |
| --- | --- |
| `package.json` (workspaces, `allowScripts`, los scripts y las herramientas comunes: TypeScript y ESLint), `package-lock.json` (único), `tsconfig.base.json` (opciones estrictas que extienden todos los workspaces), `tsconfig.json` y `eslint.config.ts` (lint de todo el monorepo), `.nvmrc`, `compose.yaml` y `docker/` (MySQL local), `.dockerignore`, `deploy/`, `ops/`, `security/`, `docs/` y este README | `src/`, `public/`, `tests/`, `scripts/`, `tsconfig.json`, `vitest.config.ts`, `.env.example` (y el `.env` local) y el `Dockerfile` |

- **Comandos:** todos los `npm run ...` de este README se ejecutan desde `restaurante/`. Cada
  script de la raíz delega en su workspace (`npm run <script> -w landing-pages --`, `-w api` para
  `admin:recover` y `admin:hash-password`, o `-w @restaurante/db` para `db:generate`, `db:migrate` y
  `db:migrate:dev`), así que los
  argumentos se pasan igual que antes (`npm run admin:recover -- --usuario <nombre>`).
  `typecheck` y `lint` cubren todos los workspaces desde la raíz. `npm ci` (o `npm install`) se
  ejecuta siempre en la raíz: instala las dependencias en `restaurante/node_modules` y enlaza los
  paquetes en `node_modules/@restaurante/`.
- **Regla de dependencias:** `core` no importa nada del proyecto (solo `node:*`), `db` solo
  importa `core`, `contracts` y `web` no importan nada del proyecto (solo Zod y Koa), `api` importa
  `core`, `db`, `contracts` y `web`, nunca una app, e `inventory-manager` solo importa `contracts`
  y `web` (también en sus `import()` dinámicos; REQ-F-039). El código de `landing-pages` (`src/` y
  `scripts/`) no puede importar `db`, Prisma, `mariadb`,
  `core/identity`, `core/bot-control`, la persistencia de `core/catalog` ni el repositorio de
  productos: los productos le llegan del cliente de `contracts` (REQ-F-038). En todo
  `landing-pages`, los paquetes se importan por su nombre, nunca por ruta relativa. Desde REQ-F-045
  la regla cubre todo `landing-pages/src` y `scripts`: la administración no puede volver (de
  `core/catalog` solo se permiten las funciones puras de una lista cerrada), y el bot tampoco
  (REQ-F-042). `npm run lint` lo impone (ver [Arquitectura §4](docs/arquitectura.md#4-estructura-monorepo-con-npm-workspaces)).
- **Rutas:** salvo que se indique otra cosa, las rutas de archivos de la app que cita este README
  (`src/...`, `public/...`, `tests/...`, `scripts/...`, `.env`, `data/`) son relativas a
  `landing-pages/`, y las de `core/...` y `db/...` a `packages/`. `prisma/...` y
  `prisma.config.ts` están en `packages/db/`. `deploy/`, `ops/`, `security/`, `docs/` y
  `compose.yaml` son relativas a `restaurante/`.
- **Copia anterior a REQ-F-037:** copia `MIGRATION_DATABASE_URL` y `SHADOW_DATABASE_URL` de tu
  `landing-pages/.env` a `packages/db/.env` (plantilla: `packages/db/.env.example`). El CLI de
  Prisma lee el `.env` de su paquete y la app no usa esas variables. Después ejecuta
  `npm install` y `npm run db:generate` desde la raíz.
- **Copia de antes del monorepo:** mueve tu `.env` y tu carpeta `data/` locales (no versionados)
  de `restaurante/` a `restaurante/landing-pages/` y vuelve a instalar desde la raíz:

  ```sh
  mv .env data landing-pages/ && rm -rf node_modules && npm ci
  ```

## Guías

Paso a paso, con enlaces a las secciones de este README:

- [Entorno de desarrollo](docs/desarrollo.md): instalación, MySQL local, `.env`,
  arranque, calidad (typecheck, lint y pruebas), `bot:chat` y el bot real con el sandbox de Twilio.
- [Despliegue a producción en la VM](docs/despliegue.md): `.env` de producción con Meta,
  migraciones, webhook de Meta, comprobaciones, actualización, rollback y
  copias de seguridad.
- [Arquitectura](docs/arquitectura.md): estrategia para separar la app en una API Koa, las landing
  pages y el inventory manager (capas por módulo, regla de dependencias y plan de migración).

## Requisitos

- Node.js >= 24.22.1 (ver `.nvmrc`; con nvm: `nvm use`). Es el piso de seguridad de la línea 24:
  las versiones anteriores tienen los CVE del boletín de Node de octubre de 2026 (ver
  [Versión de Node y avisos atendidos](#versión-de-node-y-avisos-atendidos)). Node ejecuta los
  `.ts` sin avisos desde 24.3.
- npm
- Docker con Compose v2 (o un MySQL 8.4 propio): la base de datos es MySQL 8.4 y el
  `compose.yaml` del proyecto levanta uno local solo en `127.0.0.1:3307` (`npm run db:up`). Sin
  MySQL no arrancan la app ni las pruebas. Docker también sirve para ejecutar las pruebas o
  construir las imágenes sin instalar Node (ver [Docker](#docker)).

## Puesta en marcha

Desde `restaurante/` (la raíz de los workspaces):

```sh
nvm use
npm install            # en la raíz: instala todos los workspaces
npm run db:generate    # genera el cliente de Prisma (packages/db/src/generated/prisma; no se versiona)
cp landing-pages/.env.example landing-pages/.env   # completa al menos WHATSAPP_MOLOTES(_URL) y WHATSAPP_BIRRIA(_URL)
cp packages/db/.env.example packages/db/.env       # MIGRATION_DATABASE_URL y SHADOW_DATABASE_URL (CLI de Prisma)
cp api/.env.example api/.env                       # API propia (REQ-F-038): PORT=3001 y el DATABASE_URL local
npm run db:up          # MySQL 8.4 local (Docker), solo en 127.0.0.1:3307
npm run db:migrate     # aplica las migraciones (MIGRATION_DATABASE_URL de packages/db/.env)
npm run admin:hash-password   # opcional: genera ADMIN_PASSWORD_HASH para crear el primer administrador
npm run build:css
npm run dev            # api (127.0.0.1:3001) y landing-pages (http://127.0.0.1:3000); el admin nuevo, aparte (docs/desarrollo.md)
```

`npm run dev` levanta los dos procesos, la API (`npm run dev:api`) y las landings
(`npm run dev:landing`); también se pueden levantar por separado. Las landings leen los productos
y los datos de página de `API_INTERNAL_URL` (en `landing-pages/.env`, `http://127.0.0.1:3001`). Si
la API no está en marcha, las landings sirven la semilla (`packages/core/catalog/seeds/`) y lo registran
(`landing_products_fallback` y `landing_page_fallback`); en cuanto la API responde, muestran sus
datos sin reiniciar.

En la primera ejecución, con la base vacía y migrada, la `api` prepara la instalación una sola vez
(REQ-F-045): los productos y los datos de página de la semilla de cada negocio
(`packages/core/catalog/seeds/`) y el primer administrador si `api/.env` trae `ADMIN_USER` y
`ADMIN_PASSWORD_HASH`. No migra: verifica al arrancar que la base esté lista. `landing-pages` no usa
la base ni ninguna carpeta de datos. Ver [Base de datos](#base-de-datos).

`npm install` solo ejecuta los scripts de instalación aprobados en `allowScripts` del
`package.json` de la raíz (`prisma` y `@prisma/engines`; `@parcel/watcher` y `fsevents`
están denegados porque no los necesitan). Si una dependencia nueva trae un script de
instalación, `npm ci --strict-allow-scripts` (CI y Docker) falla hasta que se revise y se
apruebe con `npm install-scripts approve <paquete>`.

## Scripts

| Script               | Descripción                                                 |
| -------------------- | ----------------------------------------------------------- |
| `npm start`          | Inicia el servidor (carga `.env` si existe). No fija `NODE_ENV`: debe venir del `.env` o del entorno |
| `npm run dev`        | La API y las landings a la vez, con recarga (`node --watch`; reinicia al editar cualquier `.ts` importado). Siempre con `NODE_ENV=development` (`scripts/dev-server.ts` de cada workspace), diga lo que diga el `.env` |
| `npm run dev:api` / `npm run dev:landing` | Solo la API (`api/`, lee `api/.env`) o solo `landing-pages` (lee `landing-pages/.env`), con recarga |
| `npm run start:api`  | Inicia la API sin recarga (carga `api/.env` si existe; `NODE_ENV` debe venir del `.env` o del entorno) |
| `npm run build:css`  | Compila el CSS de ambas landings (`build:css:molotes`, `build:css:birria`) y el del admin nuevo |
| `npm run watch:css`  | Compilación de CSS en modo observación                      |
| `npm run admin:hash-password` | Pide la contraseña de administración (sin mostrarla) e imprime el valor de `ADMIN_PASSWORD_HASH`; delega en el workspace `api` |
| `npm run admin:recover -- --usuario <nombre>` | Recupera el acceso de administración por consola con el `DATABASE_URL` de `api/.env`; delega en el workspace `api` (ver [Recuperar el acceso](#recuperar-el-acceso)) |
| `npm run inventory:seed-dev` | Carga el inventario ficticio de desarrollo (REQ-F-049, RF-10: insumos, intermedios, compuestos y reventa con variantes; REQ-F-050, RF-12: costos de referencia, una mano de obra no inventariable en `hr`, un insumo sin costo y tres recetas ficticias, una de 2 niveles y una carne con merma de cocción; REQ-F-051, RF-15: tres proveedores, uno inactivo, y siete documentos del Kardex con CPP, un negativo y una compra revertida; REQ-F-056: enlaces ficticios de las unidades de venta del menú con sus artículos y, si ya hay un administrador o gerente que firme, seis ventas ficticias con un pago mixto, pendientes sin descuento y una anulada) en la base de `api/.env`. Se niega a correr con `NODE_ENV=production` o si el host de `DATABASE_URL` no es local (`127.0.0.1`, `localhost`, `::1` o `mysql-dev`); idempotente (con artículos o categorías ya guardados no carga el catálogo, con proveedores o documentos ya guardados no carga el Kardex, y con enlaces o ventas ya guardados no carga los suyos; así se puede ampliar una base ya sembrada con T2). La `api` nunca siembra el inventario al arrancar: producción queda vacía |
| `npm run inventory:import -- --archivo <ruta\|-> [--escribir]` | Importación única de datos maestros del inventario (REQ-F-050, A5: categorías, artículos, variantes, costos de referencia, inventariable y recetas) desde un JSON generado **fuera del repositorio** (guárdalo en `/datos-privados/` en la raíz del repositorio, que git ignora; `npm run lint` rechaza un JSON de importación versionado que no sea el ficticio de `api/tests/fixtures/inventory-import/`). Sin `--escribir` es un ensayo: valida y dice qué crearía, qué ya existe igual y qué choca, sin escribir; con `--escribir`, todo o nada en una transacción. Un error o un conflicto (dato existente distinto) no escribe nada; repetir con los mismos datos no crea nada. La salida solo lleva conteos y, por problema, la fila del origen, el campo y el mensaje. Fuera de producción solo contra una base local; con `NODE_ENV=production` exige `--produccion` (ver `docs/despliegue.md` §5) |
| `npm run inventory:verify` | Verifica el Kardex del inventario (REQ-F-051, RF-13) en la base de `api/.env`, solo leyendo. Por cada artículo comprueba que la cadena de movimientos sea contigua, que cuadren las existencias anterior y nueva y el CPP recalculado, y que la existencia, el CPP y el último movimiento guardados coincidan con la cadena. Sale con 0 si todo cuadra, con 1 si hay descuadres y con 2 si no pudo verificar (configuración o base). Solo imprime conteos, ids y el nombre de cada comprobación, nunca costos, cantidades ni nombres. En el contenedor `api`: `node scripts/inventory-verify.ts` |
| `npm run bot:chat [-- --ahora AAAA-MM-DDTHH:MM]` | Conversación con el bot de WhatsApp en la terminal contra el simulador de la Cloud API, sin Meta; delega en el workspace `api` (ver [Probar el bot en local](#probar-el-bot-en-local)) |
| `npm run db:generate` | Genera el cliente de Prisma en `packages/db/src/generated/prisma` (necesario antes de `typecheck`, `lint`, `test` y `dev`) |
| `npm run db:up` / `npm run db:down` | Levanta / detiene el MySQL 8.4 local de `compose.yaml` (solo en `127.0.0.1:3307`; datos en el volumen `mysql-dev-data`) |
| `npm run db:migrate` | Aplica las migraciones pendientes (`prisma migrate deploy`, en `packages/db`) con `MIGRATION_DATABASE_URL` de `packages/db/.env` |
| `npm run db:migrate:dev -- --name <nombre>` | Crea una migración nueva a partir de `packages/db/prisma/schema.prisma` (solo desarrollo, contra el MySQL local con `MIGRATION_DATABASE_URL` y `SHADOW_DATABASE_URL`). Revisa a mano la colación de cada `CREATE TABLE` (ver [Base de datos](#base-de-datos)) |
| `npm test`           | Tests unitarios e integración de cada workspace con pruebas: `api/` (en proceso, sin MySQL) y `landing-pages/` (Vitest + Supertest, contra MySQL 8.4 real: requiere `npm run db:up`; ver [Pruebas](#pruebas-con-base-de-datos)) |
| `npm run typecheck`  | Verificación de tipos con `tsc` en cada workspace (su `tsconfig.json`, que extiende `tsconfig.base.json`) y en la raíz, sin generar archivos; termina con código distinto de 0 si hay errores. No forma parte de `npm test` |
| `npm run test:watch` | Vitest en modo observación                                  |
| `npm run lint`       | ESLint (`eslint.config.ts` de la raíz) sobre todos los workspaces: TypeScript con información de tipos (typescript-eslint), la regla de dependencias entre paquetes y `public/js` con las reglas de JavaScript para navegador. No modifica archivos; termina con código distinto de 0 si hay errores o avisos. No forma parte de `npm test` ni del Dockerfile, pero sí del [CI](#ci) |
| `npm run lint:fix`   | Igual que `lint`, pero aplica las correcciones automáticas |
| `npm run audit:deps` | Auditoría de dependencias por imagen (production, migrate y desarrollo) con la política del CI y las excepciones de `security/audit-exceptions.json` (ver [Auditoría de dependencias](#auditoría-de-dependencias)). Necesita red |

Excepciones al lint: una regla solo se desactiva en una línea concreta y con la justificación
después de `--` (`// eslint-disable-next-line <regla> -- <motivo>`); sin justificación, el lint
falla. Las excepciones globales están comentadas en `eslint.config.ts`.

### Pruebas HTTP: servidor en 127.0.0.1

Las pruebas que hacen peticiones HTTP a la app crean su servidor con `listenLocal(app)` de
`tests/support/http.ts`:

```ts
const server = await listenLocal(createApp({ config, landingProducts, landingPage }));
await server.request().get('/molotes'); // petición suelta
const browser = server.browser();       // cliente con cookies
```

- El servidor escucha solo en `127.0.0.1`, con un puerto libre que asigna el sistema, y el
  cliente conecta a esa misma dirección y puerto.
- Se cierra solo al terminar la prueba, también si falla. Por eso se llama dentro de cada prueba
  (`it`); en `beforeAll` o al nivel del módulo da error.
- Nunca `request(app.callback())` ni `request.agent(app.callback())`: supertest abriría su propio
  servidor en `::` (todas las interfaces) y conectaría a `127.0.0.1`. En macOS ese puerto puede
  estar ocupado en `127.0.0.1` por otro proceso local, que recibiría la petición (fallos
  intermitentes; REQ-F-011). `npm run lint` lo impide en `tests/`: solo `tests/support/http.ts`
  importa `supertest` (salvo `import type`), no se permite `.callback()` y todo `listen` lleva
  `'127.0.0.1'`.
- Excepción: las pruebas de arranque (`tests/integration/server-startup*.test.ts`) lanzan el
  proceso real (`src/server.ts`), que escucha en `HOST` (`127.0.0.1` por defecto; REQ-F-015).

### Pruebas con base de datos

La suite corre contra **MySQL 8.4 real** (REQ-F-014), nunca contra una base de desarrollo o de
producción. Antes de `npm test`: `npm run db:up` (el MySQL local de `compose.yaml`).

- `TEST_DATABASE_URL` (usuario solo DML: el mismo tipo de usuario que usa la app) y
  `TEST_ADMIN_DATABASE_URL` (DDL: solo el soporte de pruebas crea, migra, vacía y borra bases).
  Sin ellas se usan las del MySQL local (`127.0.0.1:3307`, credenciales de desarrollo).
- **Salvaguarda** (`tests/support/test-database-config.ts`, en el `globalSetup` y en cada
  archivo): las dos URL solo pueden apuntar a `127.0.0.1`, `localhost`, `::1` o `mysql-dev` y a
  bases con el prefijo `restaurante_test`; cualquier otra hace fallar la suite antes de conectar.
- Sin MySQL, la suite falla con el mensaje de cómo levantarlo. Ninguna prueba se salta.
- Cada ejecución tiene su id y cada trabajador de Vitest sus bases
  (`restaurante_test_<id>_<trabajador>`), migradas con el CLI real de Prisma la primera vez y
  vaciadas antes de cada uso (`TRUNCATE` de las tablas con filas o con el autoincremento usado;
  el resultado es el de vaciarlas todas, REQ-F-041): dos ejecuciones en paralelo no se pisan. Si una prueba
  altera el esquema (DROP, ALTER, triggers), la base se vuelve a crear (se compara con la base de
  referencia `restaurante_test_<id>_ref`). Al terminar se borran.
- Usa `makeDatabase()`, `startApiAdmin()` o `makeScratchDatabase()` de `tests/support/` (y
  `adminSql()` para el DDL de una prueba); nunca conexiones propias ni `DATABASE_URL`.
- Esperas de bloqueo: el MySQL de `compose.yaml` (solo desarrollo, pruebas y CI) corta una
  espera de bloqueo a los 5 s (`--innodb-lock-wait-timeout=5`; en producción, 10 s). Para
  aplicarlo a un MySQL local ya creado, `npm run db:up` (recrea el contenedor; los datos siguen
  en su volumen).
- Ningún archivo de prueba debería pasar de 20 s en el CI (REQ-F-041): el CI reparte los archivos
  entre sus shards por número, no por duración. Uno más largo se parte por sus `describe`, con la
  preparación común en `tests/support/`.
- La suite tarda unos 90 s en local (REQ-F-041; antes, con SQLite, unos 16 s).

## Docker

Archivos: `landing-pages/Dockerfile` y, en `restaurante/`, `.dockerignore`, `compose.yaml`
(MySQL local `mysql-dev` y el servicio `test`) y `docker/mysql/initdb/` (bases y usuarios del
MySQL local). El **contexto de build es `restaurante/`**, la raíz de los workspaces, porque ahí
está el `package-lock.json` único: los comandos de esta sección se ejecutan desde `restaurante/`
con `-f landing-pages/Dockerfile`. Dentro de la imagen se conserva la forma del workspace:
`/app/package.json` y `/app/package-lock.json`, las dependencias en `/app/node_modules`, los
paquetes en `/app/packages` (REQ-F-037; npm los enlaza en `/app/node_modules/@restaurante`) y la
app en `/app/landing-pages`, que es el directorio de trabajo (los comandos relativos, como
`node src/server.ts`, no cambian; en la imagen `api`, el directorio de trabajo es `/app/api` y ahí
está `node scripts/admin-recover.ts`). Node ejecuta los `.ts` de los
paquetes por su ruta real (`/app/packages/...`, fuera de `node_modules`), así que el type stripping
funciona igual que con los de la app.

El `Dockerfile` es multi-stage y todas las etapas parten de `node:24.22.1-alpine`: la versión
exacta de Node, la misma de `.nvmrc`, para que una caché o un mirror nunca construyan la imagen
con un 24.x vulnerable. La etiqueta solo flota en los parches de Alpine. Subir Node es un cambio
explícito en tres sitios a la vez: `.nvmrc`, `engines.node` de los dos `package.json` (raíz y
`landing-pages/`) y el `FROM` del `Dockerfile` (ver [Versión de Node y avisos atendidos](#versión-de-node-y-avisos-atendidos)):

| Etapa        | Contenido                                                                      |
| ------------ | ------------------------------------------------------------------------------ |
| `base`       | Imagen base y directorio de trabajo (`/app/landing-pages`)                     |
| `deps`       | `npm ci` en `/app` con solo los `package.json` (raíz, `landing-pages/` y cada paquete de `packages/`) y `package-lock.json` (caché de dependencias) |
| `build`      | Código de `landing-pages/` y `packages/`, la configuración común de la raíz (`tsconfig*.json`, `eslint.config.ts`) y el `README.md` de la raíz, que lee una prueba + `npm run db:generate` y `npm run typecheck` de la raíz (todos los workspaces) + `npm run build:css` (si hay errores de tipos o Tailwind falla, el build de la imagen falla) |
| `test`       | `build` + diseño fuente; comando por defecto `npm test` desde `/app` (las suites de `api/` y `landing-pages/`) |
| `migrate`    | Dependencias de producción + CLI de Prisma, `prisma/` y `prisma.config.ts` (de `packages/db`, copiados al directorio de trabajo `/app/landing-pages` como siempre); usuario `node`; ejecuta `prisma migrate deploy` con `MIGRATION_DATABASE_URL` y termina |
| `production` | Dependencias de producción (sin `typescript` ni `@types/*`), `src/` (`.ts`) y `public/` con el CSS compilado, `packages/core`, `packages/contracts` y, de `packages/db`, `src/` (con el cliente generado) y las migraciones; usuario `node`; arranca con `node src/server.ts` |
| `api`        | API propia (REQ-F-038): dependencias de producción, `api/src`, los comandos de consola (`scripts/admin-recover.ts` y `scripts/hash-password.ts`; REQ-F-045), `packages/core` (con las semillas), `packages/contracts` y, de `packages/db`, `src/` y las migraciones; directorio de trabajo `/app/api`, `PORT=3001`, usuario `node`, `HEALTHCHECK` contra su propio endpoint; arranca con `node src/server.ts` |

El `.dockerignore` (en `restaurante/`, la raíz del contexto) deja fuera `node_modules/`, `.env*`
(salvo `.env.example`), `data/`, el CSS generado localmente, logs, cobertura, `.git`, `deploy/`,
`ops/`, `security/` y `docs/`: ningún secreto ni dato editable entra en las imágenes.

### Pruebas

```sh
docker compose run --rm test   # código de salida 0 si todo pasa; distinto de 0 si algo falla
```

- Construye el target `test` en cada ejecución (`pull_policy: build`; gracias a la caché solo se
  repiten las capas afectadas), levanta `mysql-dev` y ejecuta `vitest run` completo contra él.
  El contenedor de pruebas solo está en la red interna `db-test` (sin salida a internet).
- El código va dentro de la imagen (sin volúmenes): los cambios locales se incluyen al
  reconstruir automáticamente.
- Las pruebas de contenido comparan la semilla con `../_stich_source_/`, que compose pasa como
  contexto adicional `design` (solo entra en la imagen de pruebas). Sin compose:
  `docker build -f landing-pages/Dockerfile --target test --build-context design=../_stich_source_ -t restaurante:test .`
- El contenedor usa UTC; no afecta a la selección de landing, que usa `BUSINESS_TIMEZONE`.
- Compose lee el `.env` de `restaurante/` (si existe; el de la app está en `landing-pages/`) solo
  para interpolar variables (no lo pasa al contenedor), p. ej. `RESTAURANTE_DB_*_PASSWORD`. Si `ADMIN_PASSWORD_HASH` está sin comillas, Compose interpreta cada `$` del hash
  y muestra avisos `variable is not set` con fragmentos del hash. Escríbelo entre comillas
  simples (`ADMIN_PASSWORD_HASH='scrypt$...'`, Node lo lee igual) o ejecuta
  `COMPOSE_DISABLE_ENV_FILE=true docker compose run --rm test`.
- Otra arquitectura (p. ej. amd64 en Apple Silicon):
  `DOCKER_DEFAULT_PLATFORM=linux/amd64 docker compose run --rm test`.

### Producción

En el VPS la app corre con esta imagen, publicada en GHCR y desplegada en cada push a `main` por
el CI con `deploy/compose.prod.yaml` y `deploy/deploy.sh` detrás de Traefik (REQ-F-016; guía
completa en [Despliegue a producción](docs/despliegue.md)). Esta sección describe la imagen
`production` por sí sola.

```sh
docker build -f landing-pages/Dockerfile --target production -t restaurante:prod .
docker build -f landing-pages/Dockerfile --target migrate -t restaurante:migrate .
# Migraciones (usuario con DDL), antes de arrancar la app:
docker run --rm -e MIGRATION_DATABASE_URL='mysql://migrador:...@mysql:3306/restaurante' restaurante:migrate
docker run -d --name restaurante -p 3000:3000 \
  -e WHATSAPP_MOLOTES=5215512345678 -e WHATSAPP_BIRRIA=5215512345678 \
  -e API_INTERNAL_URL=http://api:3001 -e INTERNAL_NOTIFY_TOKEN='...' \
  restaurante:prod
```

El compose de producción (red interna con MySQL, Traefik, usuarios de la base, volcados y vuelta
atrás) está en `deploy/` y se describe en [docs/despliegue.md](docs/despliegue.md).

- La configuración se inyecta **al ejecutar** (`-e` o `--env-file .env`), nunca en el build. Se
  valida igual que sin Docker: si falta una variable obligatoria (`WHATSAPP_*`, `API_INTERNAL_URL` y, en producción, `INTERNAL_NOTIFY_TOKEN`), el
  contenedor termina con código 1 y lista los problemas sin mostrar valores.
- `NODE_ENV=production`, `HOST=0.0.0.0` (todas las interfaces del contenedor, para que funcionen
  el puerto publicado y el `HEALTHCHECK`) y `PORT=3000` vienen definidos en la imagen; `-e HOST=…`
  los sustituye. La app corre con el usuario
  `node` (UID 1000) y el código es de solo lectura para él.
- La app no usa base de datos ni carpeta de datos (REQ-F-045): si recibe variables de esas partes
  (`DATABASE_URL`, `DATA_DIR`, `ADMIN_*`, `WHATSAPP_BOT_*`), las ignora sin validarlas. El compose de
  producción ya no se las pasa ni le monta ningún volumen.
- `HEALTHCHECK`: cada 30 s pide `GET /` con el `wget` de la imagen
  (`docker inspect -f '{{.State.Health.Status}}' restaurante` -> `healthy`). Cada comprobación
  aparece como una línea `request` en el log.
- El contenedor arranca con `node src/server.ts`: Node 24 ejecuta el TypeScript directamente,
  sin compilar y sin TypeScript instalado en la imagen.
- `docker stop` envía `SIGTERM` y la app cierra el servidor ordenadamente.
- La imagen no incluye el CLI de Prisma ni SQLite. Aún lleva `packages/db` (adelgazarla queda fuera
  de REQ-F-045). Pesa unos 250 MB.
- La imagen `migrate` (target `migrate`) solo ejecuta `prisma migrate deploy` con
  `MIGRATION_DATABASE_URL` (usuario con DDL) y termina: 0 si todo se aplicó, 1 si no.
- La imagen `api` (target `api`, REQ-F-038) y la imagen `inventory-manager` (target
  `inventory-manager`, REQ-F-039) salen del mismo `Dockerfile`.
  - `inventory-manager` tiene `WORKDIR` `/app/inventory-manager`, puerto 3003 y `HEALTHCHECK` contra
    `/salud`.
  - Solo instala las dependencias de su workspace (sin Prisma) y los iconos de las landings para el
    favicon.
  - Se construye con
    `docker build -f landing-pages/Dockerfile --target inventory-manager -t restaurante:inventory-manager .`.
- Recuperar el acceso dentro del contenedor de la `api` (REQ-F-045):
  `docker exec -it <contenedor-api> node scripts/admin-recover.ts --usuario <nombre>`.
- `/admin` ya no es de esta app (REQ-F-045): ver [Administración](#administración).

### API propia (`api/`)

La API propia (REQ-F-038 y REQ-F-039; pasos 3 y 4 de [Arquitectura](docs/arquitectura.md)):

- **Administración** (`/api/v1/admin`, REQ-F-039), la que usa el admin nuevo:
  - acceso (`POST|GET|DELETE /sesion`) con la sesión en la API, que el admin reenvía como
    `Authorization: Bearer`;
  - productos de cada negocio (listar, ver, descriptor del formulario, crear con `Idempotency-Key`,
    editar con `version`, eliminar, recuperar, mover y reordenar), con las reglas de
    `core/catalog` (ver [Menús](#menús));
  - usuarios (REQ-F-040), solo para administradores (403 `FORBIDDEN_ROLE` a un editor, antes de mirar
    el id): `GET|POST /usuarios`, `GET|PUT /usuarios/<id>`, `POST /usuarios/<id>/desactivar` y
    `…/reactivar`, y `PUT /usuarios/<id>/contrasena`, con las reglas de REQ-F-007 (siempre un
    administrador activo: 409 `LAST_ADMIN`; cambiar rol, negocios, estado o contraseña cierra las
    sesiones del usuario en los dos admins, y `meta.ownSessionClosed` avisa si eran las propias;
    auditoría en `user_audit`);
  - cuenta propia (REQ-F-040): `POST /cuenta/contrasena` con la contraseña actual; cierra todas las
    sesiones del usuario y devuelve una sesión nueva para el navegador actual. Un fallo en la actual
    no cuenta para el límite de intentos;
  - datos de página (REQ-F-044): `GET|PUT /<negocio>/pagina` y `POST /<negocio>/pagina/restaurar`,
    con el permiso del negocio. Guardar y restaurar exigen `expectedVersion` (409 `PAGE_CONFLICT`
    con quién y cuándo; 409 `PAGE_NO_PREVIOUS` sin versión anterior); un campo inválido responde 422
    `VALIDATION_FAILED` con `fields`. Sin datos importados o con una fila dañada, 503
    `PAGE_UNAVAILABLE` sin escribir nada. Cuerpo JSON de hasta 64 KiB: 400 `INVALID_JSON`, 413
    `PAYLOAD_TOO_LARGE` y 415 `UNSUPPORTED_MEDIA_TYPE`. El historial queda en `page_change`;
  - control del bot (REQ-F-043), solo para administradores: `GET /bot`, `PUT /bot/interruptor`, `POST /bot/bloqueos`,
    `POST /bot/bloqueos/<id>/quitar` y `POST /bot/topes/<token>/bloquear`. La auditoría queda en
    `bot_audit`. Las respuestas nunca llevan el número completo, su seudónimo ni el id de la clave;
  - cotizador de taquizas (REQ-F-046), solo para administradores y solo Birria:
    `GET /<negocio>/cotizador` devuelve los campos editables con los valores del JSON y
    `POST /<negocio>/cotizador/calculos` (`{ personas, ajustes }`, con solo los campos que difieren
    del JSON, como texto) devuelve el cálculo por paquete y la matriz. No escribe nada, así que no
    exige CSRF. Errores: 403 `FORBIDDEN_ROLE` a un editor, 404 `QUOTE_NOT_FOUND` (Molotes), 422
    `VALIDATION_FAILED` con `fields` por clave (`n` para las personas) y 503 `QUOTE_UNAVAILABLE` si
    el JSON no es válido. Los logs solo llevan cuántos campos fallaron (`quote_validation_failed`),
    nunca los ajustes. Ver [Cotizador de taquizas](#cotizador-de-taquizas);
  - inventario (REQ-F-049, T1), solo para administradores y gerentes
    (403 `FORBIDDEN_ROLE` al resto): `GET|POST /inventario/articulos` (filtros `estado`, `tipo`,
    `categoria`, `q` y `pagina`; alta con `Idempotency-Key`), `GET|PUT /inventario/articulos/<id>`
    (ficha con historial; edición con `version`: 409 `VERSION_CONFLICT` con `current`, y
    `overwrite`), `GET …/<id>/conversion?cantidad=&unidad=`, `POST …/<id>/desactivar` (un padre con
    variantes activas exige `variants: "deactivate"`) y `…/reactivar`, y
    `GET|POST /inventario/categorias`, `PUT /inventario/categorias/<id>` y
    `POST …/<id>/desactivar|reactivar` (409 `CATEGORY_IN_USE` con el número de artículos). Las
    cantidades y los factores viajan como texto decimal (`"24.000"`); el contrato está en
    `packages/contracts/inventory.ts`. Desde REQ-F-050 el artículo lleva `referenceCost` (texto con
    4 decimales, por unidad base, en MXN con IVA, o `null`) e `inventoriable` (solo un Insumo puede
    ser `false`), la unidad `hr`, y `POST …/<id>/desactivar` responde 409 `ITEM_IN_ACTIVE_RECIPES`
    con `recipes` si el artículo se usa en recetas vigentes, hasta confirmar con `recipes: "keep"`;
    una espera agotada del candado del inventario responde 503 `INVENTORY_BUSY`;
  - recetas (REQ-F-050, T2), mismos roles: `GET /inventario/recetas`
    (filtros `tipo`, `q` y `pagina`; costo por unidad o `null` con `missingCount`),
    `GET /inventario/recetas/ingredientes`, `GET /inventario/recetas/versiones/<id>` (historial, sin
    costo), `GET|POST /inventario/articulos/<id>/recetas` (vigente con su costo teórico por línea y
    su origen, los ingredientes sin costo e historial; guardar con `baseVersionId` e
    `Idempotency-Key`: 201 con la versión nueva, 200 si no hubo cambios, 409
    `RECIPE_VERSION_CONFLICT` con `current`, 422 `RECIPE_CYCLE` con `path` y `RECIPE_TOO_DEEP` con
    `path` y `usedBy`, la cadena más larga, 409
    `RECIPE_NOT_ALLOWED` y `RECIPE_ITEM_INACTIVE`), `POST …/<id>/recetas/cerrar` y
    `GET …/<id>/usado-en`. Cantidades con 3 decimales, merma con 2 y costos con 4, siempre como
    texto; un costo que falta es `null`, nunca 0. El contrato está en
    `packages/contracts/inventory-recipes.ts`;
  - ventas (REQ-F-056, PR 2) bajo `/ventas`: administradores y gerentes, todo; el Cajero vende y
    consulta solo las de hoy, sin costos (`costsVisible: false`); editor y Cocina, 403
    `FORBIDDEN_ROLE`. `GET /ventas/opciones`, `POST /ventas/vista-previa`, `POST /ventas` (con
    `Idempotency-Key` obligatoria: 201 y, al reenviar, 200 con `replayed: true`; 409
    `SALE_PRICE_CHANGED` con `totalCents` si cambió un precio e `IDEMPOTENCY_KEY_REUSED` si la clave
    llega con otro cuerpo), `GET /ventas` (`fecha`, `negocio`, `estado`, `pagina`), `GET /ventas/<id>`,
    `POST /ventas/<id>/anulacion` (`reason`; 409 `SALE_ALREADY_CANCELLED`), `GET /ventas/pendientes`
    (`desde`, `hasta`) y los enlaces de las unidades de venta: `GET /ventas/enlaces`,
    `GET /ventas/enlaces/articulos`, `PUT|DELETE /ventas/enlaces/<clave>` (con `version`; 409
    `SALE_LINK_VERSION_CONFLICT`) y `GET /ventas/enlaces/<clave>/historial`. Desde REQ-F-057, la
    vista previa trae las propinas sugeridas (`tipSuggestions`: 10, 15 y 20 %) y el alta acepta
    `tip` (`amountCents` y `method`, una forma pagada) y `tipConfirmed` (si la propina supera el
    total); sin la caja abierta, 409 `CASH_SESSION_CLOSED` (o `CASH_CLOSED_DURING_SALE` si un Z la
    cerró mientras se cobraba), salvo la captura diferida de quien gestiona. El contrato está en
    `packages/contracts/sales.ts`;
  - caja (REQ-F-057) bajo `/caja`: administradores y gerentes, todo; el Cajero solo opera (estado,
    apertura, movimientos, corte Z ciego y el resultado de su propio Z), sin el fondo contado ni lo
    esperado; editor y Cocina, 403 `FORBIDDEN_ROLE`. `GET /caja`, `POST /caja/aperturas` (409
    `CASH_SESSION_OPEN`), `GET|POST /caja/movimientos`, `GET /caja/corte-x`, `POST /caja/cortes` (el
    Z ciego; 409 `CASH_ALREADY_CUT` o `CASH_SESSION_MISMATCH`), `GET /caja/cortes` y
    `GET /caja/cortes/<id>`, `GET /caja/fuera-de-corte`, las formas de pago (`GET|POST
    /caja/formas-de-pago`, `PATCH /caja/formas-de-pago/<código>` con versión y su `historial`) y el
    fondo sugerido (`GET|PUT /caja/fondo`). La apertura, los movimientos y el Z exigen
    `Idempotency-Key` (201 y, al reenviar, 200 con `replayed: true`; 409 `IDEMPOTENCY_KEY_REUSED` si
    llega con otro cuerpo). El contrato está en `packages/contracts/cash.ts`;
  - los cuerpos tienen una lista cerrada de campos (otro campo: 422);
  - las escrituras exigen el token CSRF de la sesión en `X-CSRF-Token`; el límite de intentos cuenta
    el último valor de `X-Forwarded-For`, que escribe el admin.
  - Tras cada escritura, la API avisa a `landing-pages` por su puerto interno (`LANDING_INTERNAL_URL`
    y la credencial `INTERNAL_NOTIFY_TOKEN`, obligatorias en producción) y su respuesta lleva
    `meta.freshness` (`confirmed` o `pending`).
  - El contrato está en `packages/contracts/admin.ts`; el detalle, en
    [Arquitectura §8](docs/arquitectura.md#8-plan-de-migración).

- `GET /api/v1/public/{molotes|birria}/productos` responde `200 { "data": ... }` con los productos
  publicados (la forma que pintan las landings), validados con el esquema de `contracts`. Lee la
  base en cada petición (sin caché propia). Errores con `{ "error": { "code", "message" } }`: 404
  (`BUSINESS_NOT_FOUND` o `NOT_FOUND`), 405 (`METHOD_NOT_ALLOWED`, con `Allow: GET, HEAD`), 503
  (`DATABASE_UNAVAILABLE`) y 500. Ningún error lleva stack, SQL ni credenciales.
- `GET /api/v1/public/{molotes|birria}/pagina` (REQ-F-044) responde `200 { "data": ... }` con el
  hero, el texto destacado y la promoción vigentes en MySQL, con los mismos errores y 503
  `PAGE_UNAVAILABLE` si aún no hay datos importados o la fila no es válida.
- Variables (`api/.env.example`): `NODE_ENV` (obligatoria), `HOST` (127.0.0.1 por defecto),
  `PORT` (3001 por defecto), `DATABASE_URL` (el usuario solo DML de la app) y
  `DATABASE_ALLOW_NEWER_SCHEMA` (solo la vuelta atrás de `deploy.sh`), y `ADMIN_USER` y
  `ADMIN_PASSWORD_HASH` (primer administrador, las dos o ninguna). Al arrancar verifica la base igual
  que la app (`database_init_failed` y código 1 si no está lista) y nunca migra.
- Instalación nueva (REQ-F-045): con la base vacía y migrada (`product_import` sin filas), siembra una
  sola vez la página (`page_seeded`) y los productos (`products_imported`, fuente `seed`) de la
  semilla de `packages/core/catalog/seeds/`, y crea el primer administrador
  (`admin_bootstrap_created`). En una instalación existente no siembra nada ni crea usuarios. Si un
  paso falla, termina con 1 y un mensaje sin detalles (`page_seed_failed`, `products_init_failed` o
  `admin_bootstrap_failed`). Si otro arranque prepara la misma base a la vez, el que pierde registra
  `page_seed_skipped` o `products_import_skipped` con `reason: "concurrent"` y sigue.
- En producción va en su propio contenedor (`api`), solo en las redes internas `db` y `admin`: sin
  puertos publicados ni router de Traefik. `landing-pages` la alcanza en
  `API_INTERNAL_URL=http://api:3001`, igual que `inventory-manager` por la red `admin`.
- **Landings:** leen los productos y, desde REQ-F-044, los datos de página de la API con una caché
  en memoria común (`src/services/landing-cache.ts`, con `landing-products.ts` y `landing-page.ts`;
  los logs de la página son `landing_page_*`). Una escritura de productos o de página en el admin
  nuevo invalida, con el aviso interno de la API, la caché de ese negocio y la siguiente visita espera
  los datos nuevos (como mucho 1,5 s); sin escrituras, se refrescan en segundo plano cada 60 s. Si la API no
  responde, tarda más del límite o devuelve algo que no cumple el contrato, se sirve la última
  copia buena (sin límite de tiempo) o, si nunca la hubo, la semilla de `content/seeds.ts`, y se
  registra `landing_products_fallback` (como mucho uno por minuto durante una caída) y, al volver,
  `landing_products_recovered`. Ninguna landing responde 5xx por un fallo de la API.
- `API_INTERNAL_URL` es obligatoria en `landing-pages` (URL `http`/`https` sin usuario,
  contraseña, parámetros ni fragmento): ausente o inválida, la app termina con código 1 sin
  repetir el valor.
- **Aviso interno** (REQ-F-039): `landing-pages` escucha en `INTERNAL_PORT` (3002 por defecto; nunca
  el de `PORT`, que es el que enruta Traefik) solo `POST /internal/v1/productos-cambiados`, con
  `Authorization: Bearer <INTERNAL_NOTIFY_TOKEN>`. Invalida las cachés de productos y de página de la
  landing de ese negocio (REQ-F-044), y `landing` solo es `true` si las dos quedaron al día. Si
  el aviso se pierde, la red de seguridad es la caducidad de 60 s de la caché. El bot, en `api`, usa
  la misma caché de productos que escribe `/api/v1/admin`, así que no necesita aviso (REQ-F-042, RF-10);
  si esa recarga falla, tiene su propia red de seguridad de 60 s.

### Admin nuevo (`inventory-manager/`)

El admin nuevo de REQ-F-039, REQ-F-040 y REQ-F-043 (paso 4 de [Arquitectura](docs/arquitectura.md)), en
`https://admin.birriaelmuneco.com` (en local, `http://127.0.0.1:3003`; ver
[Entorno de desarrollo](docs/desarrollo.md)).

- **Pantallas:** acceso, selector de negocio, productos (lista por categoría, alta, edición,
  eliminar con confirmación, eliminados con «Recuperar», y subir y bajar) y salir. Desde REQ-F-040,
  también «Usuarios» (solo administradores: lista, alta, edición, desactivar y reactivar, y
  restablecer la contraseña; `/usuarios`, `/usuarios/nuevo`, `/usuarios/<id>/editar` y
  `/usuarios/<id>/contrasena`) y «Mi cuenta» (`/cuenta`, cualquier usuario: cambiar la propia
  contraseña). Desde REQ-F-043, también «Bot» (`/bot`, solo administradores): estado e interruptor,
  contadores frente a sus topes, "alcanzaron un tope hoy", lista negra y alta de bloqueos. Desde
  REQ-F-044, también «Página» (`/<negocio>/pagina`): hero, texto destacado y promoción, con
  "Último cambio", conflicto y "Restaurar versión anterior" con confirmación. Si la API responde
  `PAGE_UNAVAILABLE`, muestra un aviso neutro sin formulario. Desde REQ-F-046, también «Cotizador»
  (`/birria/cotizador`, solo administradores y solo Birria): ver
  [Cotizador de taquizas](#cotizador-de-taquizas). Desde REQ-F-049, también
  «Inventario» (solo administradores y gerentes): «Artículos» (`/inventario/articulos`, lista con
  filtros por tipo, categoría, estado y búsqueda; alta, también con variantes; ficha con datos,
  empaques, equivalencias, conversión, variantes e historial; edición con conflicto; inactivar con
  confirmación y reactivar) y «Categorías» (`/inventario/categorias`: alta, renombrar, inactivar y
  reactivar). Desde REQ-F-050, la ficha muestra el costo de referencia, el inventariable (solo
  Insumo) y «Usado en», el formulario los admite (y la unidad `hr`), e inactivar un artículo usado en
  recetas vigentes lista esas recetas y pide confirmarlo; además, «Recetas» (`/inventario/recetas`:
  lista de vigentes con su costo por unidad, filtro por tipo y búsqueda; receta del artículo en
  `/inventario/articulos/<id>/receta`, con el costo y el origen de cada línea, los ingredientes sin
  costo y los inactivos, «Nueva versión», «Cerrar receta» con confirmación e historial en solo
  lectura; editor de versión con 10 filas por bloque hasta 40, «Añadir 10 filas» sin guardar y con el
  foco en la primera fila nueva, un único `datalist` de ingredientes, errores por línea (también el
  ciclo y el exceso de niveles, en su línea cuando se puede identificar) y conflicto 409 que conserva lo escrito). Un gerente entra directo a «Inventario». Desde REQ-F-052:
  - la ficha muestra el mínimo y el punto de reorden, y se editan en «Editar»;
  - «Existencias» muestra el estado de reposición;
  - «Por reordenar» (`/inventario/por-reordenar`) lista lo que hay que reponer;
  - un aviso en la cabecera del inventario cuenta los artículos en Crítico y los que hay por reordenar;
  - los costos unitarios de las recetas se muestran con 4 decimales.

  - «Documentos» ofrece «Registrar lote» (`/inventario/documentos/nuevo/lote`, en dos pasos: vista previa con los avisos de negativo y de «Costo incompleto», y registro con confirmación), «Registrar merma» y «Registrar consumo interno» (un motivo por documento).

  Un usuario de Cocina/Producción entra directo a «Existencias» y solo ve «Recetas», «Existencias», «Por reordenar» y «Documentos» (solo lotes, mermas, consumo interno y sus reversiones, que puede registrar pero no revertir), sin costos ni enlaces a la ficha. Todo funciona sin JavaScript (POST/redirect/GET); el JS (`public/js`) solo evita el
  doble envío y reordena sin recargar.
- **Ventas (REQ-F-056, PR 2):** «Ventas» para administradores, gerentes y cajeros: lista del día
  (`/ventas`, con fecha, negocio y estado; el Cajero, solo hoy y sin costos) y detalle
  (`/ventas/<id>`); solo administradores y gerentes: «Anular» con motivo (`/ventas/<id>/anular`),
  «Pendientes» (`/ventas/pendientes`: líneas sin descuento o con costo incompleto y unidades sin
  enlace) y «Enlaces» (`/ventas/enlaces?negocio=`: enlazar, cambiar o quitar el artículo de cada
  unidad de venta, con conflicto 409 e historial). Un Cajero entra directo al punto de venta.
- **Punto de venta (REQ-F-056, PR 3):** «Nueva venta» (`/ventas/nueva`) para administradores, gerentes
  y cajeros, en tres pasos que funcionan sin JavaScript: 1) negocio (el propuesto del día) y
  productos con su cantidad (también los «No disponible en la web»; una fila por variante cuando el
  artículo enlazado tiene variantes), 2) resumen con el total de la API, pagos en Efectivo, Tarjeta y
  Transferencia (hasta las tres; la suma debe ser el total), efectivo recibido y cambio (no se
  guardan) y, solo administradores y gerentes, la captura diferida con fecha y nota, y 3) el detalle
  con «Venta registrada, folio N». La clave del envío nace al abrir el paso 1 y viaja oculta hasta el
  cobro: un doble envío, una recarga o el botón atrás (también reenviando el formulario tras
  confirmar) no duplican la venta, y si lo reenviado cambió, avisa de que ya se registró con su
  folio; para otra venta, «Nueva venta». Si cambió un precio, el cobro vuelve con el total vigente; si la API no responde, «Reintentar»
  conserva lo escrito. Con JavaScript, botones menos y más y el total y el cambio en vivo.
- **Caja y corte ciego (REQ-F-057):** «Caja» (`/caja`) para administradores, gerentes y cajeros, sin
  JavaScript. **Sin la caja abierta no se vende:** el cobro avisa «Abre la caja» (el enlace abre otra
  pestaña para no perder la venta) y solo la captura con otra fecha de un Gerente o un Administrador
  queda exenta, en «Fuera de corte». Operación (los tres roles):
  - «Abrir caja»: conteo del fondo por denominación (billetes, monedas y «Otras monedas»), con el
    fondo sugerido a la vista; «Calcular total» suma en el servidor y, si el total difiere del
    sugerido, la nota es obligatoria;
  - «Entradas y retiros» (`/caja/movimientos`): entrada, retiro o pago de propinas, con motivo; no se
    editan;
  - «Corte Z» (`/caja/corte-z`): el corte ciego, que cuenta el efectivo por denominación y el total
    de cada forma que se cuenta por importe (Tarjeta, Vales…) **sin ver lo esperado**. Al confirmar,
    el resultado (`/caja/cortes/<id>`) muestra lo contado y la diferencia por forma, y no se puede
    recontar.

  Solo administradores y gerentes: «Corte X» (lectura de la caja abierta), «Cortes Z» con su detalle
  y ajustes posteriores, «Fuera de corte», «Formas de pago» (catálogo: agregar, renombrar, cambiar
  cómo se cuenta y desactivar; Efectivo no se desactiva) y «Fondo sugerido», con historial. Cada
  formulario lleva una clave oculta: un doble envío, la recarga o el botón atrás no duplican la
  apertura, el movimiento ni el corte. El cobro del punto de venta ofrece las formas activas del
  catálogo y la **propina** aparte del total: «Sin propina», las sugeridas del 10, 15 y 20 % (las
  calcula la API, redondeadas al centavo) o un monto libre, y la forma en que se deja («Se deja en»);
  los pagos deben sumar el total más la propina. Con JavaScript, la propina y el «Por cobrar» se
  actualizan en vivo.
- **Cambio de la propia contraseña:** la API devuelve una sesión nueva y el admin reescribe su cookie;
  las demás sesiones del usuario se cierran. Si un administrador
  se degrada, se desactiva o se restablece la contraseña a sí mismo, vuelve al acceso con un aviso.
- **Sesión:** la de la API. El admin guarda su id en la cookie `__Host-admin_sid` (en producción;
  `admin_sid` en local), `HttpOnly`, `Secure`, `SameSite=Strict`, sin `Domain`, y la reenvía como
  Bearer. Caduca tras 2 h sin actividad o si la cuenta cambia. Las cuentas son las de la base
  (tabla `user`; ver [Usuarios](#usuarios)).
- **Errores:** 422 con el error junto a cada campo y un resumen enlazado; 409 con lo escrito, quién y
  cuándo cambió el producto, y la opción de cargar la versión vigente o guardar encima; 503 con un
  aviso sin perder lo escrito.
- **Seguridad:** mismo origen en todo POST y el token CSRF de la API; `no-store` y `noindex`; CSP
  estricta; en producción, solo por HTTPS (salvo `/salud`, para el `HEALTHCHECK`).
- **Variables** (`inventory-manager/.env.example`): `NODE_ENV`, `HOST`, `PORT` (3003),
  `API_INTERNAL_URL` (obligatoria) y `TRUST_PROXY`. No tiene credenciales de la base.
- **Sistema visual:** el de las landings (P-4): base de Birria El Muñeco y el acento del negocio que
  se edita. `npm run build:css` genera `inventory-manager/public/css/main.css` (no se versiona).
- **Producción:** contenedor `inventory-manager` en las redes `traefik-public` y `admin`, con su
  router de Traefik (límite de 60 peticiones por minuto con ráfaga de 60) ([Despliegue](docs/despliegue.md)).
- **`/admin` de las landings** (REQ-F-045): se retiró. GET y HEAD de `/admin` y `/admin/*` llevan a
  la raíz del admin nuevo (`ADMIN_NEW_URL`); ver [Administración](#administración).

## CI

El workflow `.github/workflows/ci.yml` (en la raíz del repositorio, GitHub Actions) comprueba
cada PR hacia `main` y, en `main`, publica y despliega (REQ-F-016). Las comprobaciones no
necesitan secretos ni `.env`: las pruebas usan su propia configuración (`tests/helpers.ts`). Solo
el job `deploy` usa secretos (los del environment `production`).

### Cuándo se ejecuta

- En cada PR hacia `main`, al abrirlo, al actualizarlo (push nuevo),
  al reabrirlo o al marcarlo como listo (*Ready for review*).
- **PR en borrador:** `cambios` da `codigo=false` (con un aviso en el resumen) y `calidad`, `docker`
  y `auditoria` quedan omitidas, sin gastar una ejecución completa por cada push. Al marcarlo como
  listo corre el CI completo. Una ejecución en borrador nunca deja la anotación `arbol-validado`
  ni sus validaciones en verde, así que nunca da por validado un push a `main` ([Árbol ya
  validado](#árbol-ya-validado)). Para un PR que recibirá varios commits: ábrelo como borrador
  (`gh pr create --draft`) y márcalo como listo (`gh pr ready`) al subir el último.
- En cada push a `main` (por ejemplo, al hacer merge de un PR).
- A mano, sobre `main` ([Redespliegue manual](#redespliegue-manual)).
- Un push nuevo al mismo PR cancela la ejecución anterior de ese PR; las de `main` (push o
  manuales) nunca se cancelan.
- Primero corre el job `cambios`, que clasifica con `git diff` los archivos que el PR agrega a su
  rama base (o los del push a `main`). Son **solo documentación** si todos están en `.claude/`, son
  `*.md` fuera de `restaurante/` o están en `restaurante/docs/` con extensión `.md`. Los demás
  `*.md` de `restaurante/` cuentan como código (`api/tests/unit/whatsapp-bot-free-text.test.ts` lee
  este README y `tests/fixtures/` forma parte de las pruebas), igual que cualquier otro archivo
  (código, Docker, CI, configuración), sin importar el nombre de la rama.
- En un PR, `calidad`, `docker` y `auditoria` solo corren si hay cambios de código;
  en un PR de solo documentación quedan omitidas (*skipped*) y el PR no queda con comprobaciones
  pendientes.
- En un push a `main` de solo documentación no se publica ni se despliega nada. Con cambios de
  código, el job `validado` decide si hace falta validar otra vez ([Árbol ya
  validado](#árbol-ya-validado)): si el contenido exacto de `main` ya pasó el CI del PR, `publish`
  y `deploy` corren directamente; si no, `calidad`, `docker` y `auditoria` corren en el push y
  solo con las tres en verde se publica y se despliega. Un PR nunca publica ni
  despliega.
- Cada comprobación tiene un tiempo máximo de 20 minutos (`docker`, 40; `auditoria`, 10;
  `cambios`, `validado` y `vigente`, 5).

### Árbol ya validado

El CI de un PR prueba el commit de merge que prepara GitHub (`refs/pull/N/merge`: el PR combinado
con la punta de `main` de ese momento). Si `main` avanza después (otro merge) y el PR se integra
sin actualizarlo, el contenido que llega a `main` no es el que se validó. Sin protección de rama
(hoy no está activada), GitHub no puede exigir que el PR esté al día, así que lo comprueba el CI del push:

1. En el PR, `cambios` deja el *tree* (el contenido completo) de ese commit de merge en una
   anotación `arbol-validado` (visible en el resumen de la ejecución). La API de GitHub solo da,
   de una ejecución de PR, la punta de la rama (`head_sha`), no el commit de merge que probó; por
   eso se publica aparte.
2. En el push a `main`, `validado` busca el PR mergeado de ese commit (uno solo, hacia `main`) y
   sus ejecuciones del CI en verde para la punta del PR. Si en alguna `calidad`, `docker` y
   `auditoria` quedaron en verde y su anotación coincide con el *tree* del commit de `main`, no se
   repiten las validaciones.
3. En cualquier otro caso (`main` avanzó, push directo sin PR, varios PR, PR de solo
   documentación, ejecución en borrador, error de la API, ejecución anterior a este mecanismo) se
   valida en el push. Ante
   la duda, siempre se valida.

Dos commits con el mismo *tree* tienen exactamente los mismos archivos: da igual que el merge sea
un merge commit, *squash* o *rebase*. Comprobado con el PR #60: su ejecución de PR probó
`c817331` (merge de `9c1e508` sobre `20cf1eb`) y el merge real `cf68922` tiene el mismo tree
(`4d22b60`); en cambio, los PR #54 y #55 de Dependabot se validaron sobre `e2d4ab2` y se
integraron sobre una `main` posterior, con otro tree: en ese caso ahora se valida en el push.
Actualizar el PR (**Update branch**) antes del merge sigue siendo lo recomendable: evita repetir
las validaciones en `main` y detecta antes el problema.

### Redespliegue manual

Para volver a publicar y desplegar la punta de `main` (por ejemplo, tras restaurar el VPS o si un
despliegue falló por un problema externo): **Actions → CI → Run workflow**, rama `main`. O desde
la terminal:

```sh
gh workflow run ci.yml --ref main
```

Corre `calidad`, `docker` y `auditoria`, y con las tres en verde, `publish` y
`deploy`. Sobre otra rama, `cambios` falla y no corre nada más. Como en un push, no se despliega
si mientras tanto `main` avanzó (resumen **Omitido**). La ejecución se titula `Ejecución manual ·
<SHA de main>`: un redespliegue del mismo commit se distingue por su propia ejecución y fecha.

### Qué se desplegó

Sin entrar al VPS (REQ-F-030), en **Actions → CI**:

- **Título de la ejecución.** En un push a `main`, el mensaje del commit, y debajo GitHub escribe
  `Commit abc1234 pushed by …` con el SHA corto enlazado. En un PR, `<título del PR> · <SHA>` con
  la punta de la rama del PR. En una ejecución manual, `Ejecución manual · <SHA>`. GitHub no
  permite recortar el SHA en el título: va completo, y sus 7 primeros caracteres son el SHA corto
  de los resúmenes.
- **Resumen de la ejecución.** Tras `publish`, el job `vigente` comprueba que el commit siga
  siendo la punta de `main`; después, `deploy` escribe siempre un resumen con el estado, el SHA
  corto enlazado a la página del commit y el SHA completo. Lo genera `deploy/ci/resumen.sh` (fuera
  de la suma de `deploy/`: cambiarlo no exige reinstalar nada en el VPS).

| Estado | Dónde | Qué significa | Job `deploy` |
| ------ | ----- | ------------- | ------------ |
| **Desplegado** | `deploy` | El commit quedó sirviendo en producción. Incluye los digests de app, migrate y api (REQ-F-038) | Éxito |
| **Omitido** | `vigente` | `main` ya está en otro commit (enlazado); lo desplegará su propia ejecución. Producción no se tocó | Omitido (*skipped*) |
| **Omitido** | `deploy` | Igual, pero `main` avanzó mientras `deploy` esperaba al despliegue en curso, o se volvió a ejecutar solo `deploy` de un commit antiguo | Fallo, sin tocar el VPS |
| **Revertido** | `deploy` | La versión nueva no quedó sana (código 21) y producción sigue con la anterior. El commit anterior no está disponible en el resumen: la imagen anterior figura en el log del paso `desplegar` y en `state/release.env` | Fallo |
| **Fallido** | `deploy` | Cualquier otro error, con el código de `deploy.sh` y si producción pudo quedar afectada, con enlace a [docs/despliegue.md](docs/despliegue.md#10-diagnóstico) (diagnóstico o restauración de la base) | Fallo |
| **Cancelado o interrumpido** | `deploy` | El job se canceló o el paso `desplegar` agotó su tiempo: resultado no confirmado, revisa `state/releases.log` | Cancelado o fallo |

Solo **Desplegado** deja `deploy` en verde. El environment `production` (pestaña **Deployments**
del repositorio) registra solo los despliegues intentados: un commit omitido en `vigente` no
aparece y los demás estados distintos de Desplegado quedan como fallidos, nunca como activos. Si
`vigente` no puede consultar `main` (error de la API), falla y `deploy` no corre.

### Qué comprueba

Tres comprobaciones independientes, que aparecen por separado en el PR (`CI / calidad`,
`CI / docker` y `CI / auditoria`). `calidad` agrega a su vez dos jobs (REQ-F-041):
`verificacion` y `pruebas`, este repartido en 2 shards paralelos (`pruebas (1/2)` y
`pruebas (2/2)`). `calidad` solo queda en verde si `verificacion` y los dos shards terminaron en
verde (uno en rojo, cancelado u omitido la deja en rojo), así que la protección de `main` y
`validado` siguen exigiendo solo `calidad`, `docker` y `auditoria`. Si un paso falla, la comprobación queda en rojo y sus pasos
siguientes no se ejecutan; un fallo en una no afecta a las otras. `docker` reúne las imágenes y
el despliegue (antes, `docker` y `despliegue`, que volvía a construir las imágenes): construye
cada imagen una sola vez y las reutiliza en todas sus comprobaciones.

| Comprobación | Pasos, en orden |
| ------------ | --------------- |
| `calidad`    | Agrega `verificacion` y `pruebas` (REQ-F-041). `verificacion`: Node 24 (versión de `.nvmrc`), `npm ci --strict-allow-scripts`, `npm run db:generate` (cliente de Prisma), `npm run typecheck`, `npm run lint`, `npm run db:up` (MySQL 8.4 de `compose.yaml`) y `prisma migrate diff` (el esquema y las migraciones no divergen). `pruebas (1/2)` y `pruebas (2/2)`, en paralelo, cada uno en su runner y con su MySQL: Node 24, `npm ci --strict-allow-scripts`, `npm run db:generate`, `npm run build:css` (las pruebas leen el CSS generado), `npm run db:up` y `npm test -- --maxWorkers=4 --shard=<n>/2` (contra MySQL; los argumentos llegan a cada workspace; ver [Trabajadores de Vitest en el CI](#trabajadores-de-vitest-en-el-ci)) |
| `docker`     | 1) Imágenes: build de los targets `production`, `migrate`, `api` e `inventory-manager` del `Dockerfile` (su etapa `build` ejecuta `npm run typecheck`), solo `linux/amd64`, con la caché `gha` y sin publicar las imágenes; comprueba que `production` no lleva el CLI de Prisma ni SQLite, que `production` y `api` llevan el código de `contracts` (REQ-F-038) y de `packages/web` (y `api`, la copia de las imágenes de las landings), que `inventory-manager` (REQ-F-039) no lleva `packages/db` ni `packages/core`, ni Prisma ni mariadb, y sí `contracts`, `web`, su CSS compilado y los iconos de las landings, y que `migrate` aplica el esquema sobre una base vacía con código 0; arranca la `api` en la red interna hasta que queda `healthy` (con la credencial del aviso interno) y `production` sin `HOST` con `API_INTERNAL_URL` hacia ella, y comprueba que escucha en `0.0.0.0`, queda `healthy`, responde por el puerto publicado (REQ-F-015) y carga los productos de la API; después, `inventory-manager` queda `healthy` con su `HEALTHCHECK` (`/salud`), y se retira el MySQL de estas comprobaciones (`docker compose down --volumes`). 2) Despliegue, con las mismas imágenes: `shellcheck` de los scripts de `deploy/` y de `ops/backup/`, `deploy/ci/resumen-test.sh` (cada estado del resumen de `deploy`, con entradas simuladas; REQ-F-030), las unidades de systemd de los respaldos y, solo en un PR hacia `main` y en `main`, la prueba de humo del despliegue, `deploy/ci/smoke.sh` (REQ-F-016), con las cuatro imágenes: el compose de producción no publica puertos y MySQL solo está en la red interna; con un registro local y un Traefik v3 ejecuta `deploy.sh` como el comando forzado de SSH y comprueba los rechazos (argumentos, suma de `deploy/`, permisos del `.env`), el primer despliegue, las redirecciones 301, que `/admin` no tiene límite propio (30 peticiones en paralelo, todas 302; REQ-F-045), la IP y el esquema en el log, la retención de 7 volcados, la migración fallida (la app no se toca), la vuelta atrás ante una imagen rota (también tras una migración nueva) y dos despliegues a la vez. Desde REQ-F-038, también los tres digests (la forma de 2 se rechaza), la `api` solo en la red interna (sin puertos ni labels), la llamada de la app a la `api`, que las landings muestran lo que sirve la `api` y siguen en 200 con la `api` parada, y que una `api` rota termina con 15 sin tocar la app (también si hubo migraciones nuevas: desde REQ-F-045 la app no usa la base y sobrevive a un reinicio). Desde REQ-F-039, los cuatro digests (la forma de 3, sin `inventory-manager`, se rechaza), `RESTAURANTE_ADMIN_DOMAIN` y la credencial del aviso interno obligatorios (si faltan, 3), ningún router de Traefik hacia el puerto interno 3002, `inventory-manager` solo en las redes `admin` y `traefik` (sin MySQL ni credenciales de la base), `healthy` y sin puertos, el subdominio del admin (200 en `/acceso` con `no-store` y `noindex`, 301 de HTTP a HTTPS, 429 tras la ráfaga de su límite de 60 por minuto, sin enrutar a la `api`), el aviso de la `api` a la app (401 sin credencial) y que un `inventory-manager` roto termina con 16, vuelve al anterior y deja la app como estaba y la `api` nueva en marcha. Desde REQ-F-042, la `api` también está en `traefik-public` con un solo router, `restaurante-webhook`, en la ruta exacta y el puerto 3004: el webhook llega a la `api` y ninguna otra ruta, un vecino con los alias `app` o `mysql` no la afecta, el router sigue a la imagen (también en las vueltas atrás y en el procedimiento manual de `docs/despliegue.md`), y un webhook mudo o una `api` anterior que no vuelve terminan con 15 o 22; desde REQ-F-045, que la app no recibe la base, `DATA_DIR`, `ADMIN_*` ni las variables del bot ni monta volúmenes, que la `api` recibe `ADMIN_*` y que no queda router ni límite propio de `/admin`; por último, la prueba de humo de los respaldos (`ops/backup/ci/smoke.sh`, REQ-F-019), que desde REQ-F-045 comprueba que los respaldos nuevos son de formato 2 (sin `app-data`) y que `restore.sh` y `verify-backup.sh --drill` aceptan también uno de formato 1 (con `app-data`) |
| `auditoria`  | Node 24 y `npm run audit:deps` (REQ-F-020; `landing-pages/scripts/audit-deps.ts`), sin `npm ci`: `npm audit` sobre el `package-lock.json` de la raíz por imagen, con la política de [Auditoría de dependencias](#auditoría-de-dependencias) |

La caché de npm se invalida al cambiar `package-lock.json`; la de Docker reutiliza las capas que
no cambian. El runner usa UTC; la selección de landing depende de `BUSINESS_TIMEZONE`, no de la
zona del sistema.

### Trabajadores de Vitest en el CI

En cada shard de `pruebas`, `npm test -- --maxWorkers=4 --shard=<n>/2` fija 4 trabajadores de
Vitest; en local, `npm test`
usa el valor por defecto de Vitest (los núcleos disponibles menos uno). El runner `ubuntu-24.04`
de un repositorio público tiene 4 vCPU (con 2 vCPU, Vitest usaba un solo trabajador y las
pruebas corrían en serie). Medido con la suite en el contenedor `test` limitado a 4 CPU
(`docker run --cpus=4`): 3 trabajadores, 160 s; 4, 143 y 149 s (dos ejecuciones); 6, 154 s; 8, 175 s. Más trabajadores
que núcleos no ayuda: la CPU se satura y las pruebas de procesos hijos y de bloqueos tardan más.
Cada trabajador usa su propia base `restaurante_test_*` (la salvaguarda de
`landing-pages/tests/setup/` no cambia). El script `test` de la raíz
(`npm run test --workspaces --if-present --`) pasa a cada workspace los argumentos que siguen a
`--`: `npm test -- --maxWorkers=4` llega como `vitest run --maxWorkers=4` a `api/`,
`landing-pages/` e `inventory-manager/`. Sin el `--` final del script, npm tomaría
`--maxWorkers` como opción propia (aviso `Unknown cli config`) y Vitest no lo recibiría.

**Shards (REQ-F-041).** Con 4 vCPU, más trabajadores no aceleran la suite: está limitada por el
trabajo de cada runner. Por eso el job `pruebas` la reparte en 2 runners con `--shard=1/2` y
`--shard=2/2`, que también llega a los tres workspaces. Vitest reparte los archivos por número
(ordenados por un hash de su ruta), no por duración: por eso ningún archivo debe pasar de
20 s en el CI. Cada archivo está en exactamente un shard, así que cada PR corre la suite completa. Para
cambiar el número de shards: la lista `matrix.shard` y el `/2` del nombre y del paso `test` en
`.github/workflows/ci.yml`. Para reproducir un shard en local: `npm test -- --shard=1/2`.

Con varios trabajadores, la suite llega a abrir entre 105 y 130 conexiones a MySQL a la vez (de 4 a 8 trabajadores) (pools, procesos hijos
y bases de cada trabajador), cerca del límite por defecto de MySQL (151; error 1040 *Too many
connections*). Por eso el MySQL de `compose.yaml` (solo desarrollo, pruebas y CI) arranca con
`--max-connections=500`. Para aplicarlo a un MySQL local ya creado: `npm run db:up` (recrea el
contenedor; los datos siguen en su volumen).

### Reproducirlo en local

Desde esta carpeta (`restaurante/`):

```sh
npm ci --strict-allow-scripts && npm run db:generate && npm run typecheck && npm run lint && npm run build:css && npm run db:up && npm test   # calidad
(cd packages/db && SHADOW_DATABASE_URL=mysql://restaurante_migrator:migrator-dev@127.0.0.1:3307/restaurante_shadow ../../node_modules/.bin/prisma migrate diff --from-migrations prisma/migrations --to-schema prisma/schema.prisma --exit-code)   # divergencia
docker buildx build --platform linux/amd64 -f landing-pages/Dockerfile --target production .   # docker
docker buildx build --platform linux/amd64 -f landing-pages/Dockerfile --target migrate .
docker buildx build --platform linux/amd64 -f landing-pages/Dockerfile --target api .
docker buildx build --platform linux/amd64 -f landing-pages/Dockerfile --target inventory-manager .
npm run audit:deps                                                            # auditoria
```

La prueba de humo necesita Linux (`flock`, GNU `find` y `stat`). Con Docker Desktop, ejecútala
dentro de un contenedor con el socket de Docker y una carpeta de trabajo que el daemon vea con la
misma ruta:

```sh
docker build -f landing-pages/Dockerfile -t restaurante:production --target production . && docker build -f landing-pages/Dockerfile -t restaurante:migrate --target migrate . && docker build -f landing-pages/Dockerfile -t restaurante:api --target api . && docker build -f landing-pages/Dockerfile -t restaurante:inventory-manager --target inventory-manager .
docker network create traefik-public 2>/dev/null; w=/tmp/restaurante-smoke; mkdir -p "$w"
docker run --rm --network traefik-public -v /var/run/docker.sock:/var/run/docker.sock \
  -v "$PWD/deploy:/src/deploy:ro" -v "$PWD/docs:/src/docs:ro" -v "$w:$w" -e SMOKE_WORKDIR="$w" docker:cli \
  sh -c 'apk add -q bash curl jq coreutils findutils util-linux gzip && bash /src/deploy/ci/smoke.sh restaurante:production restaurante:migrate restaurante:api restaurante:inventory-manager'
```

Si un paso falla en GitHub por un problema de red (npm o Docker Hub), vuelve a ejecutarlo desde
la pestaña **Actions** del PR con **Re-run failed jobs**.

### Seguridad

- Permisos de solo lectura del repositorio (`permissions: contents: read`); `validado` añade solo
  lectura de `actions`, `checks` y `pull-requests` (para consultar el PR, sus ejecuciones y la
  anotación), y `publish`, solo `packages: write` (GHCR con el `GITHUB_TOKEN`). Los únicos secretos (`VPS_*`) están en el
  environment `production` y solo los usa `deploy`, cuya llave SSH solo puede ejecutar
  `deploy.sh` en el VPS (comando forzado).
- Usa el evento `pull_request`: los PR desde forks se ejecutan sin secretos y con un token de
  solo lectura. En un repositorio privado, GitHub además no ejecuta workflows de forks salvo que
  se habilite en **Settings → Actions → General**.
- Las acciones de terceros están fijadas por el SHA completo de su versión (comentario
  `# vX.Y.Z` al lado). Para actualizar una, toma el SHA de la nueva etiqueta
  (`gh api repos/<dueño>/<acción>/commits/<etiqueta> --jq .sha`) y cambia SHA y comentario
  juntos.

### Auditoría de dependencias

`npm run audit:deps` (job `auditoria`, REQ-F-020) ejecuta `npm audit --json` sobre
`package-lock.json` en tres cortes, con los mismos `--omit` que el `Dockerfile`, y aplica la
política de `scripts/support/audit-policy.ts`:

| Corte | Árbol | Qué rompe el CI |
| --- | --- | --- |
| `production` | `--omit=dev --omit=optional` (imagen production) | Un aviso `high` o `critical` sin excepción vigente |
| `migrate` | `--omit=dev` (imagen migrate: añade el CLI de Prisma) | Un aviso `high` o `critical` sin excepción vigente |
| `desarrollo` | Todo el árbol | Nada: solo informa |

- Los avisos `moderate`, `low` e `info` de cualquier corte solo informan. Todo aparece en el
  resumen del job (pestaña **Summary** de la ejecución) y en la consola.
- **Fail closed:** si el registro de npm no responde o la salida no es un informe válido, el job
  falla. Se reintenta con **Re-run failed jobs**.
- Un aviso nuevo publicado sin cambios en el código deja en rojo el siguiente PR o push a `main`
  hasta corregirlo o aceptarlo con una excepción.
- Prohibido: `npm audit fix --force` y bajar cualquier dependencia de versión mayor. Las
  correcciones se hacen subiendo la dependencia o con `overrides` que pasen todo el CI
  (typecheck, lint, pruebas contra MySQL 8.4 y `docker`).

#### Excepciones

Viven en `security/audit-exceptions.json`. Cada una acepta un aviso concreto en un paquete
concreto durante 30 días como máximo:

```json
{
  "exceptions": [
    {
      "ghsa": "GHSA-xxxx-xxxx-xxxx",
      "package": "nombre-del-paquete",
      "justification": "Por qué no se explota en esta app y qué lo corregirá",
      "approvedBy": "Nombre de quien la aprueba",
      "approvedOn": "2026-10-14",
      "reviewBy": "2026-11-13"
    }
  ]
}
```

- Todos los campos son obligatorios y no se admiten otros. `ghsa` tiene el formato
  `GHSA-xxxx-xxxx-xxxx` y las fechas, `AAAA-MM-DD` (UTC).
- `reviewBy` está como mucho 30 días después de `approvedOn`; el día `reviewBy` todavía vale.
- Una excepción vencida, con más de 30 días de plazo, con `approvedOn` en el futuro, con un campo
  vacío o repetida rompe el CI, y el mensaje nombra el GHSA. Rompe aunque su aviso ya no exista.
- Una excepción que ya no excusa ningún aviso aparece como **sin uso**: retírala.
- **Añadir:** analiza si el aviso se explota en esta app, agrega la entrada con la aprobación del
  responsable y `reviewBy` a 30 días como máximo, y súbela en un PR.
- **Renovar:** vuelve a analizar el aviso. Si sigue sin corrección, actualiza `approvedOn` (la
  fecha de la nueva aprobación), `reviewBy` y, si cambió, la justificación, en un PR.

#### Overrides vigentes

Cada override de `overrides` en `package.json` se documenta aquí con su motivo, porque
`package.json` no admite comentarios, y se retira en cuanto la dependencia que lo exige publique
la corrección.

| Override | Motivo | Cuándo retirarlo |
| -------- | ------ | ---------------- |
| `effect` → `3.22.5` | GHSA-7589-6fvf-x4pw (high, ReDoS en `effect <=3.22.0`). Llega por `@restaurante/db` → `prisma@7.10.1` → `@prisma/config@7.10.1`, que fija `effect@3.20.0`: solo el CLI de Prisma (corte `migrate` y desarrollo), no la imagen de producción. Versión exacta, misma mayor; `prisma generate` y `prisma migrate deploy` se validaron con ella | Cuando una versión de Prisma fije `effect` ≥ 3.22.1: al subir Prisma, quita el override, regenera el lock y comprueba que `npm run audit:deps` sigue en 0 |
| `cross-spawn` → `7.1.2` | GHSA-ghv9-86vm-4v8m (critical, inyección de comandos en Windows en `cross-spawn >=7.0.0 <7.1.0`). Llega por `eslint@10.15.0` y por `prisma@7.10.1` → `@prisma/dev` → `foreground-child@3.3.1`, que declaran `^7.0.6`: solo herramientas de desarrollo y el CLI de Prisma (corte `migrate` y desarrollo), no la imagen de producción. Sus rangos ya admiten 7.1.2; el override es el piso que impide que una regeneración del lock o una dependencia nueva vuelva a 7.0.x. Versión exacta, misma mayor (8.0.0 se descartó); `eslint` y `prisma` se validaron con ella | Cuando `eslint` y `foreground-child` (vía Prisma) declaren `cross-spawn` ≥ 7.1.0 en su rango: quita el override, regenera el lock y comprueba que `npm ls cross-spawn` no muestra ninguna 7.0.x y que `npm run audit:deps` sigue en 0 |

Para aplicar o cambiar un override sobre un lock existente, npm puede responder `up to date` sin
tocarlo: usa `npm update <paquete> --package-lock-only` y revisa que `git diff package-lock.json`
solo cambie ese paquete.

#### Versión de Node y avisos atendidos

`.nvmrc`, `engines.node` y el `FROM` del `Dockerfile` fijan **Node 24.22.1**. El CI toma la
versión de `.nvmrc`. Al publicarse un boletín de seguridad de Node
([nodejs.org/en/blog/vulnerability](https://nodejs.org/en/blog/vulnerability/)) que afecte a la
línea 24, se suben los tres juntos a la versión corregida en un PR.

**2026-10-24: boletín de Node del 21 de octubre de 2026**
([october-2026-security-releases](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)).
La línea 24.x se corrige en v24.22.1; antes se usaba 24.21.0 (local) y `node:24-alpine`. CVE que
afectan a 24.x:

| CVE | Severidad | Módulo | Exposición en esta app |
| --- | --- | --- | --- |
| CVE-2026-111497 | high | `node:zlib` (decodificador Brotli; puede llegar a RCE) | `src/` no usa `node:zlib` |
| CVE-2026-105482 | high | `dns.resolve*` (trunca en NUL) | `src/` no usa `node:dns` |
| CVE-2026-105483, CVE-2026-106069 | high | `tls.checkServerIdentity` con IP no canónicas | Indirecta: `fetch` (undici y TLS de Node) llama a Meta y Twilio por nombre de host, no por IP |
| CVE-2026-106072 | medium | TLS (mismo tema) | Igual que la anterior |
| CVE-2026-105481 | medium | `http.Agent` (respuesta no solicitada en keep-alive) | `src/` no usa `http.Agent` |
| CVE-2026-106074 | medium | Entropía de `randomUUID`/`randomInt` en snapshots o SEA | La app no usa snapshots ni SEA |
| CVE-2026-106073 | low | `fs.realpathSync` y el Permission Model | La app no usa el Permission Model |

La versión también actualiza el undici, OpenSSL, c-ares y SQLite incluidos en Node y retira el CA
intermedio comprometido de eMudhra. La exposición directa es baja, pero el runtime era
vulnerable.

En la misma revisión, `npm audit fix` (sin `--force`) corrigió en `package-lock.json`:

| Paquete | Versión | Avisos | Llega por |
| --- | --- | --- | --- |
| `undici` | 8.11.2 → 8.12.3 | GHSA-4qv8-2p9j-2685, GHSA-f72v-6w45-q472, GHSA-xjj6-f33q-929c (high) | `jsdom` (solo desarrollo) |
| `fast-uri` | 3.1.8 → 3.1.9 | GHSA-w74x-v6f9-j3xg, GHSA-xhq7-xmqj-769h, GHSA-wjr9-j795-jxcr, GHSA-333x-w4r6-6crp (moderate y low) | `prisma` → `@prisma/dev` → `@prisma/streams-local` → `ajv` (imagen `migrate`) |

El servidor ya desplegado sigue con la versión anterior hasta el siguiente despliegue.

### Dependabot

`.github/dependabot.yml` (REQ-F-020) revisa cada lunes las dependencias npm de `restaurante/` (la
raíz de los workspaces, con su lockfile único), la imagen base de `landing-pages/Dockerfile` y las
acciones de GitHub. Las alertas y las actualizaciones de seguridad de Dependabot están
activadas en el repositorio (**Settings → Code security**).

- **Actualización rutinaria:** un PR semanal agrupado con las versiones menores y de parche. Las
  versiones mayores no se proponen y se revisan a mano.
- **Seguridad:** los PR de seguridad se abren siempre, también si exigen una versión mayor.
- **Prisma:** `prisma`, `@prisma/*` y `mariadb` llegan juntos en un PR propio. Ese PR queda en
  rojo en `npm ci --strict-allow-scripts` hasta que actualices en el mismo PR las entradas
  `prisma@x.y.z` y `@prisma/engines@x.y.z` de `allowScripts` en el `package.json` de la raíz, después de revisar
  sus scripts de instalación.
- **Acciones:** siguen fijadas por SHA completo; Dependabot actualiza el SHA y el comentario de
  versión.
- **Imagen de Node:** el `FROM node:24.22.1-alpine` recibe PR con las versiones menores y de
  parche de la línea 24 (las mayores se revisan a mano). Dependabot solo cambia el `Dockerfile`:
  en el mismo PR sube `.nvmrc` y `engines.node` de los `package.json` que lo declaran (la raíz,
  `landing-pages`, `api` e `inventory-manager`) a la misma versión (ver
  [Versión de Node y avisos atendidos](#versión-de-node-y-avisos-atendidos)); el CI toma la
  versión de `.nvmrc`.
- **Sin merge automático:** cada merge a `main` despliega en producción. Los PR de Dependabot
  pasan por el mismo CI y se revisan a mano.

### Comprobaciones obligatorias para el merge

Hoy `main` no tiene protección de rama ni rulesets, así que GitHub **no bloquea** el merge con el
CI en rojo. La regla es de proceso: no se hace merge de un PR con `calidad`, `docker` o
`auditoria` en rojo (el agente `senior-fullstack` no lo entrega como listo para merge).

El repositorio es público, así que el plan Free ya permite hacerlas obligatorias:

1. **Settings → Rules → Rulesets → New ruleset → New branch ruleset** (o **Settings → Branches
   → Add branch protection rule**).
2. Destino: la rama `main`; estado **Active**.
3. Activa **Require status checks to pass** y agrega `calidad`, `docker` y `auditoria` (aparecen
   después de que el CI se haya ejecutado al menos una vez; `despliegue` ya no existe: se unió a
   `docker`).
4. Guarda. Desde entonces, el botón de merge queda bloqueado hasta que las tres estén en verde.
   En un PR de solo documentación quedan omitidas (*skipped*), y GitHub cuenta una comprobación
   omitida como superada. Un PR en borrador no se puede mergear, y al marcarlo como listo el CI
   vuelve a correr completo.
5. Activa también **Require branches to be up to date before merging**: así el CI del PR valida
   siempre la combinación exacta que se despliega y el push a `main` nunca repite las
   validaciones ([Árbol ya validado](#árbol-ya-validado)).

## Configuración

La configuración se lee y valida al arrancar (`src/config/env.ts`). Si algo es
inválido, el proceso termina con código 1 y lista los problemas (sin mostrar los valores).

| Variable                   | Obligatoria             | Descripción                                                        |
| -------------------------- | ----------------------- | ------------------------------------------------------------------ |
| `NODE_ENV`                 | Sí                      | `development`, `production` o `test` (exacto). Sin ella, vacía o con otro valor, la app no arranca. `npm run dev` fija `development` y la suite de pruebas `test`; `npm start` no la fija |
| `HOST`                     | No (`127.0.0.1`)        | Dirección en la que escucha el servidor. Solo IP literal IPv4 o IPv6 (`127.0.0.1`, `::1`, `0.0.0.0`, `::`…); `localhost` u otro nombre no es válido. `0.0.0.0` o `::` escuchan en todas las interfaces (solo si se pide; la imagen Docker fija `0.0.0.0`) |
| `PORT`                     | No (`3000`)             | Puerto HTTP (1-65535)                                              |
| `BUSINESS_TIMEZONE`        | No (`America/Mexico_City`) | Zona horaria IANA del negocio, validada con `Intl`              |
| `SITE_URL`                 | No                      | URL pública (http/https, sin query ni fragmento). Hace absolutas la canónica, `og:url` y `og:image`; sin ella la canónica es relativa y se omiten `og:url`/`og:image` |
| `WHATSAPP_MOLOTES_URL`     | Esta o el número        | Enlace https del bot de Molotes; tiene prioridad sobre el número   |
| `WHATSAPP_MOLOTES`         | Esta o la URL           | Número internacional, solo dígitos (8-15)                          |
| `WHATSAPP_MOLOTES_MESSAGE` | No                      | Mensaje inicial (máx. 500), se añade a `wa.me` como `?text=`       |
| `WHATSAPP_BIRRIA_URL`      | Esta o el número        | Igual que arriba, para Birria                                      |
| `WHATSAPP_BIRRIA`          | Esta o la URL           | Igual que arriba, para Birria                                      |
| `WHATSAPP_BIRRIA_MESSAGE`  | No                      | Igual que arriba, para Birria                                      |
| `API_INTERNAL_URL`         | Sí                      | Base de la API propia de la que las landings leen los productos (REQ-F-038): `http`/`https`, sin usuario, contraseña, parámetros ni fragmento. En local `http://127.0.0.1:3001`; en producción la fija el compose (`http://api:3001`). Ver [API propia](#api-propia-api) |
| `TRUST_PROXY`              | No (`false`)            | `true` detrás de un proxy con TLS (Traefik en producción): Koa usa `X-Forwarded-Proto` (HTTPS) y la última IP de `X-Forwarded-For` (log) |
| `ADMIN_NEW_URL`            | No                      | URL del admin nuevo (`https` en producción, sin credenciales, query ni fragmento). Con ella, GET y HEAD de `/admin*` responden 302 a su raíz y el resto de métodos 410; sin ella, 404 (REQ-F-045) |
| `INTERNAL_NOTIFY_TOKEN`, `INTERNAL_PORT` | El token, en producción | Aviso interno de la API (REQ-F-039): credencial de 32 caracteres visibles como mínimo y puerto interno (3002 por defecto, distinto de `PORT`). Ver [API propia](#api-propia-api) |

Las variables de la base de datos (`DATABASE_URL`, `DATABASE_ALLOW_NEWER_SCHEMA`), del primer
administrador (`ADMIN_USER`, `ADMIN_PASSWORD_HASH`) y del bot (`WHATSAPP_BOT_*`, `BOT_*`) son de la
`api` (`api/.env.example`); `DATA_DIR` ya no la lee nadie. `landing-pages` las ignora sin validarlas
(REQ-F-045). `MIGRATION_DATABASE_URL` y `SHADOW_DATABASE_URL` las lee el CLI de Prisma
(`packages/db/.env`).

## HTTP

| Ruta             | Respuesta                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------ |
| `GET /`          | Landing de Birria El Muñeco, siempre, con el aviso del día en `BUSINESS_TIMEZONE` (lunes descanso, martes a viernes Molotes, fin de semana ninguno; REQ-F-028) |
| `GET /molotes`   | Landing de Moloteando, siempre, con el aviso del día en `BUSINESS_TIMEZONE` (lunes descanso, sábado y domingo "hoy toca birria", martes a viernes ninguno; REQ-F-034) |
| `GET /birria`    | Landing de Birria El Muñeco, siempre                                                    |
| `GET /favicon.ico`, `GET /apple-touch-icon.png`, `GET /apple-touch-icon-precomposed.png` | Icono de Birria, el de `/` (ver [Iconos](#iconos-favicons-y-pantalla-de-inicio)) |
| `GET /molotes.webmanifest`, `GET /birria.webmanifest` | Web App Manifest de cada negocio                                  |
| `GET /<archivo>` | Estáticos de `public/` (sin índices ni archivos ocultos)                                   |
| `/admin`, `/admin/...` | Retirado (REQ-F-045): GET y HEAD -> 302 a la raíz de `ADMIN_NEW_URL`; otros métodos -> 410 `ADMIN_MOVED`; sin `ADMIN_NEW_URL`, 404 (ver [Administración](#administración)) |

Las tres rutas HTML usan el mismo controlador (`src/controllers/landing.ts`): con un
`businessId` fijo renderiza ese negocio y sin él (`/`) renderiza Birria con el aviso del día;
`/molotes` lleva el suyo (tabla de `getMolotesNotice` en `core/schedule/business-schedule.ts`).
Responden con `Cache-Control: no-cache`, así que cada carga de `/` y de `/molotes` trae el aviso
del día. La
`<link rel="canonical">` siempre apunta a la ruta dedicada (`/` apunta a `/birria`), así que no
hay contenido duplicado para SEO.

Cada aviso es un `<dialog>` que el servidor pinta cerrado y que abre
`public/js/modules/home-notice.js` una sola vez por sesión del navegador (`sessionStorage`, clave
`homeNotice:<variante>:seen`). El aviso de descanso del lunes comparte la marca entre `/` y
`/molotes`: se ve una sola vez entre ambas rutas. Sin JavaScript no se ve ni tapa nada. Los
textos de `/` están en `homeNotices` (`src/content/birria/index.ts`) y los de `/molotes`, en
`notices` (`src/content/molotes/index.ts`); el destino de cada enlace se indica con `business` y
la ruta sale de `BUSINESS_PATHS`. En desarrollo (`NODE_ENV=development`), `?dia=lunes`, `martes`,
`miercoles`, `jueves`, `viernes`, `sabado` o `domingo` fuerza el día del aviso en `/` y en
`/molotes`. En `test` y `production` el parámetro se ignora.
Cualquier otra ruta responde 404 y los métodos distintos de GET/HEAD, 405. `/webhooks/whatsapp` ya no es de esta app: la atiende `api` en su propio puerto
(ver [Bot de WhatsApp](#bot-de-whatsapp)) y aquí responde 404.

Los errores responden JSON con formato común:

```json
{ "error": { "code": "NOT_FOUND", "message": "Not Found" } }
```

Los errores 5xx usan un mensaje genérico; el stack solo se incluye con `NODE_ENV=development`.
Los logs son JSON por línea en stdout (método, ruta sin query string, estado y duración).

## Bot de WhatsApp

Un solo bot para los dos negocios (REQ-F-009), dentro de la app `api` (REQ-F-042): el proveedor
envía cada mensaje del cliente al webhook `POST /webhooks/whatsapp` y el bot responde con la API
del proveedor. No hay pago, ni panel de pedidos, ni pedidos guardados.

El webhook se sirve en un puerto propio de `api` (`WEBHOOK_PORT`, 3004), una app Koa que solo tiene
esa ruta. En producción Traefik publica únicamente esa ruta exacta,
`https://birriaelmuneco.com/webhooks/whatsapp`, la misma URL de siempre: Meta no cambia. Desde
internet no se alcanza ninguna otra ruta de `api`. Sin bot configurado, responde 503 `BOT_DISABLED`.
En esta sección, las rutas `src/` y `tests/` del bot son relativas a `api/`; el control del bot está
en el [admin nuevo](#admin-nuevo-inventory-manager) (REQ-F-043).

**Proveedores (REQ-F-012).** El bot funciona con uno de dos proveedores, elegido con
`WHATSAPP_BOT_PROVIDER` (un solo proveedor activo por arranque):

- **`meta`** — WhatsApp Cloud API de Meta. Es el proveedor de **producción**.
- **`twilio`** — API de WhatsApp de Twilio, incluido su sandbox. Solo para **desarrollo**: con
  `NODE_ENV=production` y `twilio` la `api` no arranca, esté o no habilitado el bot.

Cada proveedor es una implementación de la interfaz `ChatBot`
(`src/bot/chat-bot.ts`): `WhatsAppBot` (Meta, `providers/meta/`) y `TwilioBot`
(Twilio, `providers/twilio/`). `ChatBot` cubre solo lo que depende del proveedor: verificación y
firma del webhook, formato de las entregas, respuesta al proveedor, envío y longitud máxima de un
mensaje. La conversación (máquina de estados, catálogo, horario, carrito, textos, deduplicación,
colas, límite por número y logs) existe una sola vez en el orquestador
(`src/bot/orchestrator.ts`), que no importa código de ningún proveedor. El
único módulo que conoce las dos implementaciones es `providers/select.ts`; la app, las rutas y
el webhook solo usan `ChatBot`. Cambiar de proveedor es cambiar las variables y reiniciar; al
arrancar queda `bot_provider_selected` con el proveedor en el log.

- **Negocio:** el del día en `BUSINESS_TIMEZONE`: L-V Moloteando, S-D Birria El Muñeco (el lunes
  elige Moloteando aunque ese día no abre). Se fija con el primer mensaje y se mantiene hasta que el
  pedido se confirma o se cancela, o tras 2 h sin actividad. Si el cliente pide el otro negocio
  (p. ej. llega desde `/birria` un martes), el bot le indica sus días y atiende con el del día.
- **Conversación (REQ-F-013):** solo texto. El cliente escribe su pedido como lo diría ("2
  molotes de papa y una coca", "3 quesabirrias y un consomé chico con carne") y los números de
  opción siguen funcionando. Flujo típico, 4 mensajes del cliente: el mensaje de la landing (el
  bot saluda y muestra el menú), el pedido (el bot agrega lo que entendió, muestra el carrito y
  pide los datos con el aviso de privacidad), los datos y la forma de pago en un mensaje ("Ana,
  recoger, efectivo" o "Ana, domicilio, Calle 5 #10, Centro, transferencia"; el bot pide solo lo
  que falte) y "sí" en el resumen. En el
  resumen, cualquier otro texto es una nota ("sin notas" la borra) y "agrega …" o "quita …"
  editan el carrito. Lo ambiguo ("uno de epazote", "consomé") se pregunta en un solo mensaje y
  lo que no entiende lo dice. "x2" o "2x" junto al producto es la cantidad. Sin separadores ("2
  tacos 1 coca") separa por las cantidades si cada parte es un producto; si no, no agrega esa
  parte y pide escribirla con comas. "1 de 3 de tinga" es 1 orden de 3 (si la orden del
  catálogo no es de 3, pregunta). En un producto sin orden, "2 órdenes de 3 tacos" son 6 tacos;
  sin la palabra "orden" ("una de 3 de tacos") o sin número ("una orden de tacos"), pregunta
  cuántos y no agrega esa línea. Un fragmento como "…, con carne" o "…, grande" completa la
  línea anterior. Cada línea puede llevar un detalle de hasta 60 caracteres ("sin
  cebolla", "coca sin azúcar") que no cambia el precio y llega al personal. Palabras clave en
  cualquier momento, sin distinguir mayúsculas ni acentos (solo si son el mensaje completo):
  `menú`, `carrito`, `cancelar`, `persona` y `ayuda` ("cancela la coca" quita la coca, no
  cancela el pedido). Menú del catálogo de productos (la misma caché y las mismas reglas de
  visibilidad que la landing; nunca consulta la base de datos), carrito (1 a 20 unidades por
  línea, hasta 15 líneas), resumen con código de referencia (`M-XXXX` o `B-XXXX`) y
  confirmación. Antes de confirmar vuelve a comprobar precios y disponibilidad. Ver
  [Vocabulario del bot](#vocabulario-del-bot).
- **Forma de pago (REQ-F-035):** después del nombre, la entrega y la dirección, y antes del
  resumen, el bot pregunta cómo pagará el cliente si no lo escribió con sus datos. Al recoger:
  *1.* Efectivo, *2.* Tarjeta, *3.* Transferencia; a domicilio: *1.* Pagar al recibir, *2.*
  Transferencia. También acepta las palabras ("efectivo", "tarjeta", "transferencia", "al
  recibir"); un método que no vale para la entrega se avisa y se vuelve a preguntar, y si la
  entrega cambia, el método que deja de valer se descarta. Con los datos solo se toma como un
  segmento entre comas ("Ana, recoger, efectivo"); una dirección que contiene la palabra no
  cuenta. El resumen lleva el renglón "Pago:". Con transferencia, el resumen y el mensaje de
  confirmación incluyen los datos de la cuenta, el código del pedido como concepto, cuándo
  transferir (al recoger en horario, el total mostrado; a domicilio o fuera de horario, después de
  que el personal confirme el total) y la indicación de enviar al WhatsApp del personal del negocio
  (`WHATSAPP_BOT_STAFF_MOLOTES` / `WHATSAPP_BOT_STAFF_BIRRIA`, con su enlace) la captura del
  comprobante de la banca móvil o, si no puede enviar la imagen, la referencia o clave de rastreo
  con su código. El bot no cobra, no valida pagos y no recibe comprobantes. Los datos de la cuenta
  (beneficiario, banco y CLABE, una sola cuenta para los dos negocios) se editan solo en
  `src/content/common/payment.ts` y se leen con `getBankAccount()`; los textos, en
  `src/bot/content/common/bot.ts`. Nunca van al log.
- **Horario:** sale de `packages/core/schedule/business-hours.ts` (REQ-F-010; en `core` desde REQ-F-042). Fuera de horario avisa cuándo abre,
  deja pedir y marca el resumen "FUERA DE HORARIO". El lunes atiende como Molotes (cerrado; abre
  el martes). Si el negocio no abre ni ese día ni el siguiente (Molotes el viernes después de las
  15:00; Birria el domingo después de las 15:00), muestra el menú pero **no toma el pedido** e
  informa cuándo abre cada negocio. Esa comprobación se hace al empezar el pedido.
- **Aviso al personal:** una sola vez por pedido. Con Meta, siempre con la plantilla aprobada
  (ver [Plantilla del aviso al personal](#plantilla-del-aviso-al-personal)); con Twilio, con un
  Content Template o como texto libre (ver [Twilio](#twilio-desarrollo)). Si falla, el cliente
  recibe el contacto directo del personal (`https://wa.me/<número>`). "persona" da ese mismo
  contacto.
- **Mensajes largos:** se parten según el límite del proveedor (4096 caracteres con Meta, 1600
  con Twilio) sin separar nunca un bloque: un producto del menú con sus precios ni una línea del
  pedido con su detalle y su cantidad (`splitMessage` en `src/bot/text.ts`;
  REQ-F-029). El aviso al personal en texto libre de Twilio se sigue partiendo por líneas.
- **Formato de los textos (REQ-F-029):** pensado para la burbuja del celular. Los renglones
  estructurados (listas, precios, cantidades, totales, palabras clave) miden como máximo
  `MAX_LINE_WIDTH` de ancho visible (`visibleWidth`: sin la sangría ni los marcadores `*`, `_` y
  `~`; un emoji cuenta 2). En el menú, cada producto va en un bloque: `*N.* emoji *Nombre*` y, con
  sangría (`INDENT`, 4 espacios), sus precios unidos con " · " si caben o uno por renglón; un
  renglón en blanco entre productos. Todas las listas numeradas usan el número en negrita
  (`*1.*`): el cliente sigue respondiendo "1". El carrito y el resumen usan el mismo bloque por
  línea (detalle en cursiva y `2 × $130 c/u = $260` con sangría). El formato es el mismo para los
  dos negocios y no depende del catálogo. Un nombre de producto con `*`, `_` o `~` puede alterar
  la negrita del menú (WhatsApp no permite escaparlos).
- **Textos:** `src/bot/content/common/bot.ts` (flujo y vocabulario común) y
  `src/bot/content/<negocio>/bot.ts` (lema, palabras del negocio, secciones del menú, emojis de los
  productos y vocabulario del negocio).
- **Emojis:** los textos llevan emojis de comida y bebida con moderación: acompañan a la palabra,
  nunca la sustituyen, y como mucho dos por línea. El emoji de cada producto del menú se define
  por slug en `emojis` de `src/bot/content/<negocio>/bot.ts`; un producto sin emoji se muestra sin
  él. El intérprete los ignora, así que un cliente que copie un texto del bot (el ejemplo de
  pedido, una línea del menú o "🏪 Recoger en sucursal") se entiende igual. No van en los
  parámetros de la plantilla de Meta, cuyo texto fija la plantilla aprobada; el aviso en texto
  libre de Twilio empieza con 🔔.
- **Logs del intérprete:** cada mensaje interpretado deja `bot_order_interpreted` con el
  `conversationId`, el negocio y solo contadores (`recognized`, `ambiguous`, `unrecognized`,
  `rejected`, `unavailable`, `otherBusiness`), nunca el texto del cliente ni los detalles.
- **Estado en memoria** (una sola instancia, como las sesiones de la administración): si la app se
  reinicia, la conversación en curso se pierde y el bot empieza de nuevo.
- **Celulares de México con Meta:** la Cloud API entrega el `wa_id` como `521` + 10 dígitos,
  pero solo acepta enviar a `52` + 10 (si no, error 131030). Al enviar (respuestas y aviso al
  personal), `providers/meta/cloud-api.ts` quita ese `1`; el identificador del cliente en la
  conversación, la deduplicación, el límite y los logs no cambian. Twilio no lo necesita.

### Prerrequisitos de Meta (los provee el dueño)

No hacen falta para desarrollar ni para las pruebas (usan el simulador), pero sí para la puesta
en producción y la prueba de punta a punta con Meta (CA-26 de REQ-F-009, pendiente):

1. Cuenta de Meta Business (verificada si Meta lo pide por volumen o por las plantillas).
2. App en Meta for Developers con el producto WhatsApp y una cuenta de WhatsApp Business (WABA).
3. Número dedicado al bot, registrado en la Cloud API y que no esté en uso en la app de WhatsApp.
4. Token de acceso permanente (de un usuario del sistema), el ID del número y el ID de la WABA.
5. El secreto de la app (App Secret), para validar la firma.
6. URL pública con HTTPS para el webhook (el dominio del VPS, detrás de Traefik).
7. Plantilla aprobada para el aviso al personal.
8. Método de pago en Meta (ver [Costos de Meta y Twilio](#costos-de-meta-y-twilio)): sin él,
   Meta deja de entregar las respuestas del bot al agotar el cupo gratuito del mes.
9. Números de WhatsApp del personal de Molotes y de Birria.

### Vocabulario del bot

El intérprete de pedidos es determinista y propio (`src/bot/interpreter/`):
no usa IA ni servicios externos y se puede sustituir por otro que cumpla la interfaz
`OrderInterpreter` (`interpreter/types.ts`; opción `interpreter` de `createBotOrchestrator`).

- **Reconocimiento por nombre:** cada producto se reconoce por las palabras de su nombre y de
  sus variantes, sin distinguir mayúsculas, acentos, singular o plural ni género ("chico" =
  "Chica"), con tolerancia a errores de ortografía (1 letra en palabras de 4 a 7 letras, 2 en
  palabras de 8 o más; si dos productos empatan, el bot pregunta). Un producto nuevo o renombrado
  en el admin se reconoce sin tocar nada.
- **Vocabulario común** (`botVocabulary` en `src/bot/content/common/bot.ts`): cantidades en palabra
  ("una", "media docena"), relleno que se ignora ("hola", "quiero", "por favor"), intención de
  pedir, palabras de entrega, de forma de pago (`payment`, por método), de confirmación, para terminar, para quitar y para agregar. Las
  palabras clave están en `botKeywords`.
- **Vocabulario de cada negocio** (`vocabulary` en `src/bot/content/<negocio>/bot.ts`):
  - `example`: el ejemplo de la invitación a pedir;
  - `separatedExample`: el ejemplo con comas que se da cuando un mensaje sin separadores no se
    puede separar con seguridad ("2 tacos, 1 coca");
  - `genericWords`: palabras que no identifican un producto ("molote" en Molotes, "birria" en
    Birria, porque aparecen en todos los nombres o en el mensaje de la landing);
  - `products`, por slug del producto: `synonyms` (otras formas de llamarlo), `variants`
    (sinónimos por etiqueta de variante) y `details` (detalles reconocidos: identifican el
    producto y quedan como detalle; con `variant`, fijan esa variante).

**Añadir un sinónimo:** agrégalo, en minúsculas y sin acentos, en el slug del producto (el slug
aparece en la API de administración o en la base de datos y no cambia nunca). Por ejemplo, para que
"quesadilla" se entienda como el Queso Oaxaca:

```ts
products: Object.freeze({
  'queso-oaxaca': { synonyms: ['quesillo', 'quesadilla'] },
}),
```

Agrega la frase a la batería de `tests/unit/whatsapp-bot-interpreter.test.ts` y ejecuta
`npm test`: la prueba también comprueba que el vocabulario esté normalizado y que sus slugs
existan en las semillas. Un sinónimo de un slug que ya no existe se ignora sin error.

### Costos de Meta y Twilio

Consultados el 2026-10-08 (cambian con el tiempo; revisa las páginas de precios de Meta y de
Twilio):

- **Meta** (tarifas vigentes desde el 1 de octubre de 2026, México, en USD por mensaje
  entregado): marketing 0.0397, utility 0.0085 y servicio (las respuestas del bot dentro de la
  ventana de 24 h) 0.0085. Desde esa fecha Meta vuelve a cobrar los mensajes de servicio, con un
  cupo gratuito de 1000 al mes por número de negocio. El aviso al personal es una plantilla
  utility y se cobra. Los mensajes del cliente no se cobran. Con el flujo de REQ-F-013, un pedido
  usa unos 4 mensajes del bot.
- **Twilio:** 0.005 USD por mensaje (entrante o saliente), más las tarifas de Meta.

Meta no ofrece un límite de gasto para esta cuenta: el límite real lo pone la tarjeta con la que
se paga (tarjeta virtual con límite bajo y alertas de facturación). La app añade sus propios topes
(siguiente sección), con una **estimación** del gasto que puede no coincidir con la factura.

### Topes de gasto, lista negra e interruptor (REQ-F-025)

Controles de cada mensaje entrante, en este orden (uno descartado no cuenta en los siguientes):

1. **Interruptor** (pantalla "Bot" del admin nuevo): pausado, el bot no envía nada y descarta lo que
   llega; el webhook sigue respondiendo 200 y las landings y el admin siguen igual.
2. **Lista negra:** un número bloqueado no recibe respuesta ni cuenta en los topes.
3. **Enfriamiento:** 5 textos idénticos en 10 minutos (los que no son texto cuentan como el mismo)
   dan 30 minutos sin respuesta; un segundo enfriamiento el mismo día bloquea el número 24 h,
   7 d o 30 d según sus bloqueos automáticos de los últimos 30 días.
4. **Ráfaga y tope por minuto:** 5 mensajes cada 10 s y 20 por minuto; lo demás se ignora.
5. **Tope diario por número:** 60 mensajes procesados; el siguiente recibe **un** mensaje con el
   contacto directo y el número queda bloqueado 7 días.
6. **Cola global:** como mucho 100 mensajes en proceso o en espera; con la cola llena se descartan.
7. Procesamiento. Una conversación nueva con los pedidos del día del número agotados (3) o con el
   tope de avisos al personal alcanzado recibe el contacto directo (como mucho una vez cada 2 h).
8. **Topes globales antes de cada envío:** avisos al personal (60 al día, 1500 al mes), mensajes
   del bot al cliente (800 al día, 12 000 al mes; cada parte de un texto largo cuenta) y
   presupuesto mensual estimado (20 USD). Gasto estimado = avisos del mes × tarifa utility +
   máx(0, mensajes del mes − cupo gratuito) × tarifa de servicio. Con el tope de avisos, quien
   confirma recibe el contacto directo y no se envía la plantilla; con el de mensajes o el
   presupuesto, silencio hasta el siguiente periodo. Un envío que el proveedor rechaza no cuenta.

Los números del personal (`WHATSAPP_BOT_STAFF_*`) están exentos de los topes por número y de los
repetidos, y no se pueden bloquear. `521…` y `52…` de un celular de México son el mismo número.
Los días y meses se cuentan en `BUSINESS_TIMEZONE`.

- **Persistencia:** la lista negra, la auditoría (`bot_audit`), los contadores globales
  (`bot_usage`) y el interruptor (`bot_control`) están en MySQL; los topes por número, los
  enfriamientos y "alcanzaron un tope hoy" viven en memoria y se pierden al reiniciar.
- **Con MySQL caído,** el bot sigue con la última copia conocida de la lista negra y del
  interruptor y registra `bot_control_store_failed` (una vez por caída); los contadores y las
  altas automáticas se guardan cuando vuelve.
- **Privacidad:** de cada número bloqueado solo se guardan un HMAC-SHA256 con
  `WHATSAPP_BOT_BLOCKLIST_KEY` (que no está en la base) y sus 4 últimos dígitos. Las entradas
  vencidas o quitadas se borran a los 30 días; la auditoría, a los 12 meses; los contadores
  diarios, a los 13 meses (mantenimiento al arrancar y cada hora).
- **Pantalla "Bot" del admin nuevo** (`/bot`, solo administradores; REQ-F-043): contadores de hoy y
  del mes frente a sus topes, que se muestran y no se editan; interruptor; "alcanzaron un tope hoy",
  con bloqueo directo; lista negra con alta (número, duración de 24 h, 7 d, 30 d o permanente y motivo
  opcional, sin números de teléfono) y baja. Cada alta, baja, caducidad y cambio del interruptor queda
  en `bot_audit`. La pantalla habla con la misma instancia de `BotControl` que el bot, así que un
  cambio se aplica en el siguiente mensaje, sin reiniciar nada. Quitar un bloqueo, manual o
  automático, devuelve el cupo diario del número. El mantenimiento corre solo en `api`.
- **Rotar la clave:** pon la nueva en `WHATSAPP_BOT_BLOCKLIST_KEY` y la anterior en
  `WHATSAPP_BOT_BLOCKLIST_KEY_PREVIOUS`. Cada número bloqueado pasa a la clave nueva cuando vuelve
  a escribir; la página "Bot" muestra cuántos siguen con la anterior. Quita la anterior cuando
  llegue a 0 (o cuando esos bloqueos hayan vencido): si se pierde una clave, sus bloqueos dejan
  de aplicarse.
- **Desplegar con el bot ya activo:** la clave es obligatoria con el bot. Añádela al `.env` del
  VPS **antes** de desplegar la versión que la exige; sin ella, la `api` nueva no arranca y el
  despliegue vuelve a la versión anterior.

### Variables del bot

El bot queda habilitado si defines al menos una variable de datos del bot (todas las de la tabla
salvo `WHATSAPP_BOT_PROVIDER`, que no lo habilita por sí sola; un valor vacío cuenta como no
definido). Sin ninguna, el bot queda deshabilitado (el webhook responde 503 y las landings siguen
igual). Habilitado, el proveedor y sus obligatorias deben estar y ser válidas o la `api` no arranca
(lista los problemas sin mostrar valores). Todas van en `api/.env` (desde REQ-F-045, `landing-pages`
no lee ninguna). En producción hay un solo `.env`. Las variables que solo usa el otro proveedor se
ignoran. Con el bot, `WHATSAPP_MOLOTES` y `WHATSAPP_BIRRIA` deben ser el número del bot (el
mismo): el botón de cada landing abre ese chat con su propio mensaje inicial. La `api` lo comprueba
al arrancar con sus propios `WHATSAPP_MOLOTES` y `WHATSAPP_BIRRIA` (D-6 de REQ-F-009); desde
REQ-F-045 `landing-pages` ya no (no conoce el bot): en producción las dos leen el mismo `.env`.

Los dos proveedores comparten los nombres de los datos de la cuenta. `WHATSAPP_BOT_PHONE_NUMBER_ID`
se renombró a **`WHATSAPP_BOT_ACCOUNT_ID`**, sin compatibilidad: si la anterior sigue definida, la
app no arranca y pide renombrarla.

| Variable | Meta (`meta`) | Twilio (`twilio`) |
| --- | --- | --- |
| `WHATSAPP_BOT_PROVIDER` | `meta` | `twilio` (sin distinguir mayúsculas). Obligatoria con el bot habilitado |
| `WHATSAPP_BOT_ACCOUNT_ID` | Obligatoria: ID del número del bot en la Cloud API (solo dígitos; no es el teléfono) | Obligatoria: Account SID (`AC` + 32 hexadecimales) |
| `WHATSAPP_BOT_ACCESS_TOKEN` | Obligatoria: token permanente del usuario del sistema (secreto; sin espacios) | Obligatoria: Auth Token (secreto; 32 hexadecimales). Autentica los envíos y firma el webhook |
| `WHATSAPP_BOT_STAFF_MOLOTES` | Obligatoria: WhatsApp del personal de Molotes; recibe los pedidos y es el contacto directo (solo dígitos, formato internacional) | Igual (se envía como `whatsapp:+<dígitos>`) |
| `WHATSAPP_BOT_STAFF_BIRRIA` | Igual, para Birria | Igual, para Birria |
| `WHATSAPP_BOT_STAFF_TEMPLATE` | Obligatoria: nombre de la plantilla del aviso (minúsculas, dígitos y `_`) | Opcional: `ContentSid` (`HX…`) de un Content Template; sin ella, el aviso va como texto libre |
| `WHATSAPP_BOT_APP_SECRET` | Obligatoria: secreto de la app de Meta; valida `X-Hub-Signature-256` (secreto) | No aplica (se ignora) |
| `WHATSAPP_BOT_VERIFY_TOKEN` | Obligatoria: token de verificación del webhook, 16 a 128 caracteres `[A-Za-z0-9._~-]` (secreto; p. ej. `openssl rand -hex 32`) | No aplica |
| `WHATSAPP_BOT_STAFF_TEMPLATE_LANGUAGE` | Opcional (`es_MX`): idioma de la plantilla | No aplica |
| `WHATSAPP_GRAPH_API_VERSION` | Opcional (`v26.0`): versión de la Graph API (formato `vNN.N`) | No aplica |
| `WHATSAPP_BOT_WEBHOOK_URL` | No aplica | Obligatoria: URL https completa del webhook, exactamente la configurada en Twilio, terminada en `/webhooks/whatsapp`, sin query ni fragmento |
| `WHATSAPP_BOT_BLOCKLIST_KEY` | Obligatoria: clave del seudónimo de la lista negra, ≥ 32 bytes en base64, base64url o hex (secreto; `openssl rand -base64 32`). No habilita el bot | Igual |
| `WHATSAPP_BOT_BLOCKLIST_KEY_PREVIOUS` | Opcional: clave anterior durante una rotación | Igual |
| `WHATSAPP_MOLOTES` | Número del bot (igual a `WHATSAPP_BIRRIA`) | Igual, y además es el número emisor (`From`): con el sandbox, `14155238886` |

Las bases de las API son fijas (`https://graph.facebook.com` y `https://api.twilio.com`): los
tokens nunca se envían a otro host, ni van en una URL ni en un log.

Umbrales de la protección (REQ-F-025; opcionales, vacíos = valor por defecto; un valor inválido
impide arrancar con un mensaje que nombra la variable):

| Variable | Defecto | Valores |
| --- | --- | --- |
| `BOT_LIMIT_ORDERS_PER_NUMBER_DAY` | 3 | entero 1-100 |
| `BOT_LIMIT_MESSAGES_PER_NUMBER_DAY` | 60 | entero 5-10 000 |
| `BOT_LIMIT_MESSAGES_PER_MINUTE` | 20 | entero 1-1000 |
| `BOT_LIMIT_BURST` / `BOT_LIMIT_BURST_WINDOW_SECONDS` | 5 / 10 | entero 1-100 / 1-3600 |
| `BOT_LIMIT_TEMPLATES_DAY` / `BOT_LIMIT_TEMPLATES_MONTH` | 60 / 1500 | entero 1-100 000; diario ≤ mensual |
| `BOT_LIMIT_OUTBOUND_DAY` / `BOT_LIMIT_OUTBOUND_MONTH` | 800 / 12 000 | entero 1-1 000 000; diario ≤ mensual |
| `BOT_BUDGET_MONTH_USD` | 20 | USD > 0 y ≤ 10 000, con punto y hasta 4 decimales |
| `BOT_COST_UTILITY_USD` / `BOT_COST_SERVICE_USD` | 0.0085 / 0.0085 | USD de 0 a 1, hasta 6 decimales |
| `BOT_FREE_SERVICE_MONTH` | 1000 | entero 0-1 000 000 |
| `BOT_REPEAT_COUNT` / `BOT_REPEAT_WINDOW_MINUTES` / `BOT_COOLDOWN_MINUTES` | 5 / 10 / 30 | entero 2-100 / 1-1440 / 1-1440 |
| `BOT_BLOCK_CAP_DAYS` | 7 | entero 1-365 |
| `BOT_BLOCK_REPEAT_STEPS_HOURS` | `24,168,720` | de 1 a 5 horas crecientes (1-8760) |
| `BOT_BLOCK_HISTORY_DAYS` | 30 | entero 1-365 |
| `BOT_AUDIT_RETENTION_MONTHS` | 12 | entero 1-120 |
| `BOT_QUEUE_MAX` | 100 | entero 1-10 000 |
| `BOT_CONTROL_REFRESH_SECONDS` | 10 | entero 1-300 |

### Registrar el webhook en Meta (producción)

1. Define las variables del bot con `WHATSAPP_BOT_PROVIDER=meta` y despliega detrás de Traefik con
   HTTPS (ver [docs/despliegue.md](docs/despliegue.md)). Traefik envía a `api` solo esa ruta exacta;
   el resto del dominio sigue yendo a las landings.
2. En la app de Meta: WhatsApp → Configuración → Webhook. URL de devolución de llamada:
   `https://<tu-dominio>/webhooks/whatsapp`; token de verificación: el valor de
   `WHATSAPP_BOT_VERIFY_TOKEN`. Meta hace `GET` con `hub.mode=subscribe`, `hub.verify_token` y
   `hub.challenge`; la `api` devuelve el reto solo si el token coincide (si no, 403).
3. Suscribe el campo `messages`.
4. Cada entrega llega con `X-Hub-Signature-256` (HMAC-SHA256 del cuerpo con el App Secret). Sin
   firma o mal formada responde 401; si no coincide, 403. En ambos casos no se procesa y queda
   `bot_webhook_signature_invalid` en el log. Las entregas válidas reciben 200 enseguida y se
   procesan en segundo plano.

Meta reintenta durante días las entregas que no reciben 200 y puede duplicarlas: el bot procesa
cada mensaje una sola vez (por su id) e **ignora los mensajes de hace más de 2 h**
(`bot_message_stale`; tras una caída, el cliente tendrá que volver a escribir). Además, ignora
los mensajes de un mismo número por encima de 20 por minuto (`bot_rate_limited`).

### Plantilla del aviso al personal

El número del personal casi nunca tiene abierta la ventana de 24 h con el bot, así que el aviso
se envía **siempre** con una plantilla utility, que se cobra (ver
[Costos de Meta y Twilio](#costos-de-meta-y-twilio)). Créala en el Administrador de WhatsApp con:

- **Categoría:** Utility. **Idioma:** Español (México), `es_MX` (o el de
  `WHATSAPP_BOT_STAFF_TEMPLATE_LANGUAGE`). **Nombre:** `nuevo_pedido` (el valor de
  `WHATSAPP_BOT_STAFF_TEMPLATE`).
- **Tipo de parámetros:** con nombre. **Solo cuerpo** (sin encabezado, pie ni botones):

```text
Hola, acaba de llegar un nuevo pedido por WhatsApp.

Código del pedido: {{codigo}}
Negocio: {{negocio}}
Horario: {{horario}}
Nombre del cliente: {{cliente}}
WhatsApp del cliente: {{whatsapp}}
Forma de entrega: {{entrega}}
Productos: {{lineas}}
Total a cobrar: {{total}}
Notas del cliente: {{notas}}

Por favor confirma el pedido respondiendo directamente al cliente por WhatsApp.
```

Meta exige suficiente texto fijo en proporción a las variables: un cuerpo con poco texto fijo se
rechaza con el error 2388293 ("demasiadas variables en relación con su longitud"). Por eso cada
variable va con su etiqueta y el cuerpo abre y cierra con una frase fija. La plantilla vigente se
llama `nuevo_pedido` (Utility, `es_MX`, parámetros con nombre).

Ejemplos para la revisión de Meta: `codigo` M-4F7K, `negocio` Moloteando, `horario` En horario,
`cliente` Ana Pérez, `whatsapp` +5215512345678, `entrega` Recoger en sucursal · Pago: efectivo, `lineas`
2 × Molotes de Queso Oaxaca (orden de 3) a $130 = $260; 1 × Aguas Frescas Naturales del Día a
$35 = $35, `total` $295, `notas` Sin notas.

Los valores nunca llevan saltos de línea ni tabuladores (la API los rechaza): las líneas del
pedido van separadas por `; ` y llevan su detalle (`2 × Taco de Birria con Tortilla de Mano ·
sin cebolla a $40 = $80`). El cuerpo de la plantilla admite como máximo 1024 caracteres: si un
pedido muy grande no cabe, `lineas` se abrevia por niveles (sin precio unitario, detalles más
cortos y, al final, cada línea recortada con el prefijo "(abreviado)"); si aun así no cabe (nombre,
dirección y notas al máximo), se recortan con "…" las notas, después la entrega y, por último, el nombre del cliente (de la entrega
solo la dirección: "Pago: …" queda completo). Nunca se omite una línea, una cantidad ni el total, y
queda `bot_staff_notice_compacted` en el log. El parámetro `entrega` lleva la forma de pago
(REQ-F-035): `Recoger en sucursal · Pago: efectivo` (o `tarjeta`, `transferencia`) y `A domicilio:
<dirección> · Pago: pagar al recibir` (o `transferencia`). Este texto de la
plantilla debe coincidir con `STAFF_TEMPLATE_BODY` (`src/bot/messages.ts`);
una prueba lo comprueba. Si Meta acepta el aviso pero avisa después de que no se entregó
(estado `failed`, p. ej. plantilla pausada o número del personal sin WhatsApp), el cliente ya
recibió la confirmación: **ese pedido puede perderse sin aviso**. Queda
`bot_staff_delivery_failed` (con el negocio y el código de error) en el log; vigílalo.

### Twilio (desarrollo)

Sirve para probar el bot de punta a punta desde tu computadora con el **sandbox de WhatsApp de
Twilio**, sin la cuenta de Meta. Nunca se usa en producción.

**Prerrequisitos (los provee el desarrollador):**

1. Una cuenta de Twilio con el sandbox de WhatsApp activado (Console → Messaging → Try it out →
   Send a WhatsApp message).
2. El **Account SID** y el **Auth Token** de la cuenta (Console → Account info). El Auth Token es
   secreto: solo va en tu `.env` local, nunca en el repositorio, en un ticket ni en el chat.
3. Desde el teléfono de prueba **y desde los teléfonos del personal**, envía al número del
   sandbox (+1 415 523 8886) el mensaje `join <palabra>` que muestra la consola. **La unión
   caduca** (a los pocos días): si un teléfono deja de recibir mensajes, vuelve a enviar
   `join <palabra>`. Si el personal no está unido, el aviso falla, el cliente recibe el contacto
   directo y el log registra el error (`bot_staff_send_failed` o `bot_staff_delivery_failed`,
   con el código de Twilio).
4. Un **túnel HTTPS** hacia la app local (p. ej. `cloudflared tunnel --url http://127.0.0.1:3000`
   o `ngrok http 3000`).

**Configuración:**

1. En `.env`: `WHATSAPP_BOT_PROVIDER=twilio`, el Account SID en `WHATSAPP_BOT_ACCOUNT_ID`, el
   Auth Token en `WHATSAPP_BOT_ACCESS_TOKEN`, los teléfonos del personal en
   `WHATSAPP_BOT_STAFF_MOLOTES` y `WHATSAPP_BOT_STAFF_BIRRIA`, y en `WHATSAPP_BOT_WEBHOOK_URL` la
   URL del túnel con la ruta: `https://<túnel>/webhooks/whatsapp`.
2. Cambia `WHATSAPP_MOLOTES` y `WHATSAPP_BIRRIA` al número del sandbox (`14155238886`): es el
   número emisor del bot y el chat que abren los botones de las landings.
3. En la consola del sandbox (Sandbox settings), en **"When a message comes in"**, pon
   exactamente la misma URL (`https://<túnel>/webhooks/whatsapp`, método `POST`). El campo
   "Status callback URL" del sandbox puede quedar vacío: cada envío del bot ya pide su
   `StatusCallback` a esa misma URL.
4. Arranca con `npm run dev`. Cada vez que cambie la URL del túnel, actualiza las dos cosas
   (`.env` y la consola) y reinicia.

**Cómo funciona con Twilio:**

- Twilio no verifica el webhook por `GET`: con Twilio, `GET /webhooks/whatsapp` responde 405.
- Cada entrega llega como formulario con `X-Twilio-Signature`: HMAC-SHA1 en Base64, con el Auth
  Token, de la **URL configurada** (`WHATSAPP_BOT_WEBHOOK_URL`, nunca la que reconstruye la
  petición: detrás de un túnel o de nginx cambia) seguida de los parámetros ordenados. Sin firma
  o mal formada responde 401; si no coincide (p. ej. la URL del túnel cambió y no actualizaste
  `.env`), 403. En ambos casos no se procesa y queda `bot_webhook_signature_invalid` en el log.
  Las entregas válidas reciben 200 con TwiML vacío y se procesan en segundo plano; el bot
  responde con la API de mensajes.
- Twilio no envía la hora del mensaje: la antigüedad y el orden se calculan con la hora de
  recepción. Cada mensaje se procesa una sola vez (por su `MessageSid`). Un mensaje con adjuntos
  o sin texto recibe "Por ahora solo entiendo mensajes de texto".
- **Aviso al personal:** con `WHATSAPP_BOT_STAFF_TEMPLATE` (un `ContentSid` `HX…`), se envía con
  ese Content Template y sus variables numeradas en este orden: `{{1}}` código, `{{2}}` negocio,
  `{{3}}` horario, `{{4}}` cliente, `{{5}}` WhatsApp, `{{6}}` entrega, `{{7}}` líneas (separadas
  por `; `), `{{8}}` total y `{{9}}` notas. Sin ella, se envía como **texto libre** con el mismo
  contenido (una línea por producto). Si un pedido muy grande supera 1600 caracteres, el texto va
  en varias partes ordenadas; si alguna falla, el cliente recibe el contacto directo.
- **Limitaciones del sandbox:** no admite plantillas propias (el aviso va como texto libre) y el
  texto libre solo se entrega si el personal escribió al sandbox en las últimas 24 h. Si la
  ventana venció, Twilio acepta el envío pero lo rechaza después: llega como `StatusCallback`
  `failed` o `undelivered` y queda `bot_staff_delivery_failed` en el log (el cliente ya recibió
  la confirmación). Antes de probar, que el personal le escriba al sandbox.
- El sandbox no reproduce las plantillas ni la facturación de Meta: no sustituye la prueba de
  punta a punta con Meta.

### Logs y privacidad

Eventos: `bot_provider_selected` (al arrancar, solo con el proveedor), `bot_conversation_started`,
`bot_order_confirmed`, `bot_order_cancelled`, `bot_staff_send_failed`,
`bot_staff_delivery_failed`, `bot_webhook_signature_invalid`, `bot_webhook_verify_failed`,
`bot_api_error`, `bot_message_stale`, `bot_message_out_of_order`, `bot_rate_limited`,
`bot_webhook_ignored` y `bot_conversation_evicted`. De la protección (REQ-F-025):
`bot_paused_dropped` y `bot_queue_full` (como mucho uno por minuto, con el número de descartes),
`bot_blocked_message` (como mucho uno por número y hora), `bot_burst_limited`,
`bot_cooldown_started`, `bot_number_cap_reached`, `bot_auto_blocked`, `bot_conversation_refused`,
`bot_order_not_sent`, `bot_daily_cap_reached` y `bot_monthly_cap_reached` (nivel error, sin
números), `bot_block_added`, `bot_block_removed`, `bot_control_paused`, `bot_control_resumed`,
`bot_control_store_failed`, `bot_control_store_recovered` y `bot_control_maintenance`. El número del cliente va enmascarado (solo
los 4 últimos dígitos). Nunca se registran el texto de los mensajes, el nombre, la dirección,
las notas, el código de referencia, los tokens, el Account SID ni el mensaje de error del
proveedor (solo su código).
La línea `request` de cada petición HTTP lleva la IP del cliente y el esquema (REQ-F-016, para
diagnosticar abusos); nunca la query. En el VPS los logs de Docker rotan a
10 MB x 5 archivos por contenedor, lo que limita cuánto tiempo se conserva la IP.
El nombre y la dirección se piden con un aviso de privacidad y se borran de memoria al cerrar la
conversación. Se recomienda publicar el Aviso de Privacidad del negocio (LFPDPPP).

### Probar el bot en local

```sh
npm run bot:chat                              # simula Meta, hora actual
npm run bot:chat -- --ahora 2026-10-09T16:00  # viernes 16:00 (hora del negocio): Molotes no toma pedidos
npm run bot:chat -- --proveedor twilio        # simula Twilio (aviso al personal en texto libre)
```

Arranca el webhook de `api` en 127.0.0.1 con los productos de `api/tests/fixtures/` (en memoria; no
toca la base ni tu `.env`) y el bot del proveedor elegido conectado a su simulador
(`tests/support/cloud-api-double.ts` o `tests/support/twilio-api-double.ts`). Cada línea que
escribes llega al webhook como un mensaje firmado igual que los del proveedor; verás las
respuestas del bot y el aviso que recibiría el personal. Ninguna petición sale a internet.
Comandos: `/hora AAAA-MM-DDTHH:MM`, `/audio` (mensaje que no es texto) y `/salir`. Solo para
desarrollo (no está en la imagen de producción). Las pruebas automáticas usan los mismos
simuladores con entregas de ejemplo en `tests/fixtures/whatsapp/` (Meta) y
`tests/fixtures/twilio/` (Twilio), y una batería de contrato
(`tests/integration/chat-bot-contract.test.ts`) recorre los mismos casos con los dos
proveedores. Ninguna prueba llama a Meta ni a Twilio (`tests/setup/no-meta.ts` lo impide).

## Cotizador de taquizas

Herramienta de cálculo para cotizar taquizas de Birria (REQ-F-046), basada en el Excel
`Cotizador_Taquiza_Birria.xlsx` (que no está en el repositorio). La API la sirve solo a
administradores (ver [API propia](#api-propia-api)); el cálculo no guarda nada.

- **Valores por defecto:** `api/src/cotizador/catalogs/birria.json`. Para cambiar un valor por
  defecto, un ítem o un paquete se edita ese JSON con un PR: el CI lo valida
  (`api/tests/unit/quote-calculator.test.ts` carga el JSON real) y el despliegue lo publica. No
  hace falta tocar código.
- **Si el JSON no es válido**, la `api` arranca igual: registra `quote_catalog_invalid` con la
  ruta y el mensaje de cada problema (p. ej. «Tarifa del paquete "Tradicional": el piso F (120)
  debe ser menor que la tarifa en la referencia b (120).») y solo el cotizador responde 503
  `QUOTE_UNAVAILABLE`. La barrera es la prueba del CI.
- **Pantalla** (`inventory-manager`, `GET /birria/cotizador`; enlace «Cotizador» en el menú de
  Birria, solo para administradores; un editor recibe 403 y `/molotes/cotizador` responde 404):
  - Arriba, «Personas» y «Calcular»; debajo, los avisos fijos, los resultados por paquete activo
    (precio por persona, venta, costo, utilidad, margen real, costos, piezas, precio por margen y
    comercial con cuál mandó, y la diferencia frente a la carta) y la matriz de volumen.
  - Los parámetros van en cinco secciones plegables (`details`): paquetes y tarifas; insumos y
    recetas; costos por persona, combustible y fijos; política y carta; matriz. Se abren solas las
    que tienen algún campo modificado o con error. Cada campo modificado lleva la marca
    «modificado» y la masa y el consomé, «provisional», con texto.
  - Formulario GET sin JavaScript: «Calcular» envía todo el formulario con `calcular=1` y la
    pantalla responde 303 a `/birria/cotizador?n=<N>&<solo los campos que difieren del JSON>`, con
    la coma decimal pasada a punto. Esa URL se puede recargar y compartir entre administradores
    (S-5: valores del JSON vigentes más esas diferencias). «Restablecer valores del JSON» vuelve a
    `/birria/cotizador?n=<N>`. Sin `n`, el formulario con los valores del JSON y sin resultados.
  - Con un campo inválido no se calcula nada (422): resumen de errores con enlaces a cada campo,
    el mensaje junto al campo (`aria-describedby`, `aria-invalid`) y lo escrito conservado. Por
    debajo del mínimo, «El mínimo es 30 personas» y ningún precio.
  - Una query de más de 8 KiB o con claves repetidas o desconocidas (p. ej. un enlace antiguo con
    un ítem que el JSON ya no tiene) muestra un aviso, sin calcular, con «Restablecer valores del
    JSON». Con el JSON inválido, «Cotizador no disponible» (503) sin detalles.
  - Nada se guarda. Los logs de `inventory-manager` registran la ruta sin la query y solo el motivo
    de un rechazo (`quote_rejected`); nunca claves ni valores. Tras caducar la sesión, el acceso
    devuelve al cotizador con la misma query (sin ella si, codificada en el formulario de acceso,
    pasa de 3 000 caracteres: ese formulario admite 4 KiB).
- **Código:** `packages/core/cotizador/` (validación del JSON y de los ajustes, campos editables,
  tarifa, cálculo y matriz; TS puro), `packages/contracts/quote.ts` (contrato y cliente),
  `api/src/admin/quote-routes.ts` con `api/src/cotizador/file-catalog-source.ts` e
  `inventory-manager/src/controllers/quote.ts` con `src/views/quote.ts`. El cálculo
  recibe el catálogo por el puerto `QuoteCatalogSource`, sin saber de dónde viene (fase 2: la
  tabla de productos, por el `slug` de `producto` de cada ítem).

### Formato del JSON

| Bloque | Contenido |
| --- | --- |
| `version`, `negocio` | `1` y el negocio (`birria`) |
| `insumos` | `id`, `nombre`, `unidad` (`kg`, `l` o `porcion`), `costo` (por unidad o, con `presentacion`, por presentación: agua, 150 $ por vitrolero de 18 l), `mermaPct` opcional (la receta va en neto; cruda = neta / (1 − merma)) y `provisional` opcional |
| `itemsVenta` | `id`, `nombre`, `producto` (slug o `null`), `precioCarta` (o `null`), `pieza` (cuenta como pieza) y `receta` (`insumo` y `cantidad`, en g si el insumo va en kg; si no, en su unidad) |
| `costosPorPersona`, `costosFijosEvento` | `id`, `concepto` y `costo` ($/persona y $/evento) |
| `combustible` | `costoHora`, `horasTanda`, `insumoBase` (en kg) y `crudoPorTandaKg` |
| `politica` | `minPersonas`, `refPersonas` y `margenObjetivoPct` |
| `matriz` | `desde`, `hasta`, `paso` y `extra` (filas adicionales) |
| `paquetes` | `id`, `nombre`, `activo` (opcional, `true`), `tarifa` (`a`, `b`, `f`) e `items` (`item` y `porPersona`). Un ítem del catálogo que no aparece en un paquete vale 0 (no incluido) y se puede añadir desde la pantalla |

Se rechazan los campos desconocidos, los ids repetidos y las referencias rotas, y cada valor
cumple el rango de su campo editable:

| Campo | Rango |
| --- | --- |
| Costos de insumos, a la carta y por persona; costo por hora de combustible | 0 a 100 000 $, 2 decimales |
| Costos fijos por evento | 0 a 1 000 000 $, 2 decimales |
| Merma y margen objetivo | 0 ≤ x < 100 % |
| Tamaño de la presentación; kg crudos por tanda | > 0 y ≤ 1 000 |
| Horas por tanda | 0 a 48 |
| Receta | 0 a 5 000 g (insumos en kg) o 0 a 100 (l y porciones) |
| Cantidad por persona de cada ítem en un paquete | 0 a 50, 2 decimales; al menos un ítem > 0 |
| a, b y F | > 0 y ≤ 100 000; F < b ≤ a |
| `minPersonas` y `refPersonas` | enteros, 1 ≤ mínimo < referencia ≤ 5 000 |
| Matriz | `desde` ≥ mínimo, `hasta` ≥ `desde`, `paso` ≥ 1, hasta 10 filas extra de 1 a 5 000 y 50 filas en total |

Los números tienen como máximo 4 decimales (2 en los importes). Las personas de un cálculo son
un entero de 1 a 5 000.

### Cómo funciona la fórmula de precio y cómo modificarla

Cada paquete tiene una tarifa por persona que baja conforme el evento crece: entre `minPersonas`
y `refPersonas` baja en línea recta, como en el Excel, y a partir de ahí sigue bajando cada vez
menos, hasta estabilizarse en un piso F que nunca cruza. El precio final nunca baja del precio
que garantiza el margen objetivo.

Con a = tarifa en `minPersonas`, b = tarifa en `refPersonas` y F = piso:

- s = (a − b) / (refPersonas − minPersonas), en pesos por persona.
- Si minPersonas ≤ N ≤ refPersonas: tarifa(N) = a − (N − minPersonas) × s.
- Si N > refPersonas: tarifa(N) = F + (b − F) × e^(−s × (N − refPersonas) / (b − F)).
- Precio comercial = tarifa(N) redondeada al peso entero (0.5 sube, como `ROUND` de Excel).
- Precio por margen = (costo variable + costos fijos / N) / (1 − margen objetivo), hacia arriba.
- Precio sugerido = el mayor de los dos; por debajo de `minPersonas` no hay precio.

La curva es continua en valor y en pendiente en `refPersonas`, converge a F y nunca baja de F.
Con los valores por defecto reproduce el Excel en los 71 enteros de 30 a 100.

| Parámetro | Significado | Si lo cambias |
| --- | --- | --- |
| `minPersonas` (30) | Desde dónde se cotiza y dónde vale a | Por debajo no hay precio |
| `refPersonas` (100) | Fin del tramo recto; desde aquí el descuento se va apagando | Si lo subes, la recta es más suave y más larga (con 120, N = 100 da 126) |
| `a` (145 en el Tradicional) | Tarifa en el mínimo | Mueve el arranque del tramo recto |
| `b` (120) | Tarifa en la referencia | Mueve el final del tramo recto y el arranque de la curva |
| `F` (100) | Piso de estabilización | Subir F frena antes el descuento (F = 110 da 110 en 200 personas); bajarlo lo extiende (F = 90 da 99) |
| Margen objetivo y costos | Precio mínimo por margen | Si suben, puede mandar el margen (con margen del 50 %, N = 60 da 148) |

Ejemplo (Tradicional, valores por defecto):

| N | Tarifa | Precio comercial | Precio por margen | Precio sugerido |
| --- | --- | --- | --- | --- |
| 30 | 145.00 | 145 | 144 | 145 |
| 60 | 134.29 | 134 | 106 | 134 |
| 100 | 120.00 | 120 | 91 | 120 |
| 120 | 113.99 | 114 | 87 | 114 |
| 150 | 108.19 | 108 | 83 | 108 |
| 200 | 103.35 | 103 | 79 | 103 |
| 300 | 100.56 | 101 | 75 | 101 |
| 500 | 100.02 | 100 | 72 | 100 |

Con a = b la tarifa es plana: vale b también por encima de `refPersonas`. Cambiar la composición
de un paquete no cambia su tarifa: hay que ajustar también a, b y F.

**Dónde se cambia:** para dejarlo como valor por defecto, en el JSON (con un PR). **Cambiar la
curva:** la función de tarifa vive aislada en `packages/core/cotizador/tariff.ts`, con su prueba
contra los valores del Excel y la tabla de arriba; para usar otra curva basta con sustituir esa
función y sus valores esperados. El resto del cálculo, la API y la pantalla no cambian.

## Menús

Los datos editables de cada landing están en dos sitios (REQ-F-008):

| Qué | Dónde | Semilla versionada |
| --- | ----- | ------------------ |
| **Productos**: platillos y bebidas de Molotes, platillos de Birria (con sus variantes o chips) | Base de datos MySQL (tablas `product`, `product_variant`, `product_chip`) | Las listas de `packages/core/catalog/seeds/<negocio>.json` (solo para una instalación nueva) |
| **Página**: showcase del hero, texto destacado del menú ("8 Sabores de Barrio") y promoción | Base de datos MySQL (tablas `page_version`, `page_change` y `page_import`; REQ-F-044) | `packages/core/catalog/seeds/<negocio>.json` (instalación nueva y respaldo de las landings sin API) |

- **Modelo común de producto** (`core/catalog/product-schema.ts`): negocio, categoría
  (`platillo` o `bebida`; Birria solo tiene platillos), slug, nombre, descripción, etiqueta
  (badge en Molotes, tag en Birria), precio y unidad, disponible, posición, imagen, versión y
  fechas. Según la combinación: tono, precio y cantidad por orden (Molotes platillo); icono y
  tono (Molotes bebida); tipo de detalle (`chips`, `portion` o `variants`) y su bloque (Birria).
  Un campo que no corresponde a la combinación se rechaza.
- **Reglas:** precios mayores que $0 y hasta $5,000.00 con 2 decimales como máximo (se guardan en
  centavos); las longitudes y listas cerradas de REQ-F-001; la imagen debe existir en
  `public/img/`; como máximo 50 productos activos por negocio y de 1 a 6 variantes o chips. El
  slug se genera a partir del nombre (minúsculas, sin acentos, con guiones), no se edita y nunca
  se reutiliza: si ya existe en el negocio, aunque esté eliminado, recibe `-2`, `-3`, … La
  categoría y el tipo de detalle se eligen al crear y no cambian. Un producto nuevo o recuperado
  queda al final de su categoría y no disponible.
- **Eliminar** es lógico: el producto deja de verse y se puede recuperar.
- Las semillas tienen los datos originales del diseño fuente; `tests/unit/content.test.ts`
  comprueba que coincidan con `../_stich_source_/` y que sus fotos existan.
- El esquema del JSON de página está en `core/catalog/menu-schema.ts`. El formato de los precios
  (`$45 c/u`, `$155 MXN`, `$45.50`) se aplica en `src/views/landings/`.
- Disponibilidad: lo no disponible se oculta (`core/catalog/visible-menu.ts`). En Birria, la
  variante activa es la primera disponible y de ella salen el precio y la descripción de la
  tarjeta; un platillo sin variantes disponibles se oculta. Si una sección se queda sin
  productos, conserva su encabezado y muestra un aviso con el CTA de WhatsApp.
- En Birria, `slug` forma los id del DOM (`card-`, `title-`, `price-`, `desc-`, `variants-`)
  que usa el selector de variantes (`public/js/modules/variant-selector.js`).
- La landing pinta la semilla (`packages/core/catalog/seeds/`, reexportada en `src/content/seeds.ts`) con los datos de página y los productos que recibe
  de la `api` (`/api/v1/public/<negocio>/pagina` y `/productos`), con una caché en memoria de 60 s,
  la última copia buena y, sin ninguna, la semilla (`src/services/landing-cache.ts`). Las landings
  nunca consultan la base de datos; un cambio guardado se ve en la siguiente petición tras el aviso
  de la `api` (o en 60 s como mucho).
- **Instalación nueva (REQ-F-045):** con la base vacía y migrada (sin filas en `product_import`), la
  `api` siembra una sola vez la página y los productos de cada negocio desde la semilla. Queda en el
  log (`page_seeded` y `products_imported` con la fuente `seed`) y en el registro de productos con el
  autor `sistema`. No se repite nunca (tablas `product_import` y `page_import`), aunque después se
  vacíe el negocio. En una instalación existente nunca publica la semilla.
- **MySQL es la única fuente de la página (REQ-F-045, RN-4):** la importación única desde los JSON de
  `DATA_DIR` (REQ-F-044) se retiró. Restaurar un respaldo anterior al 2026-11-16 deja la base sin
  filas de página: la pantalla «Página» del admin nuevo queda "no disponible" y las landings muestran
  la semilla hasta que se corrija a mano.

## Administración

La administración (productos, página, usuarios, «Mi cuenta», control del bot y cotizador) vive en el
[admin nuevo](#admin-nuevo-inventory-manager) (`inventory-manager`, `https://admin.birriaelmuneco.com`),
que solo habla con la [API propia](#api-propia-api) (`/api/v1/admin`). Desde REQ-F-045 las landings
no tienen administración: `/admin` y `/admin/*` (también `/admin/api`) responden así
(`src/middleware/admin-moved.ts`):

| Petición | Respuesta |
| -------- | --------- |
| `GET` o `HEAD`, con `ADMIN_NEW_URL` | 302 a la raíz del admin nuevo (`<ADMIN_NEW_URL>/`), sin la ruta ni la query de la petición, con `Cache-Control: no-store` |
| Cualquier otro método, con `ADMIN_NEW_URL` | 410 `{ "error": { "code": "ADMIN_MOVED", … } }`, sin leer el cuerpo |
| Sin `ADMIN_NEW_URL` (en local) | 404 con el formato común |

Ninguna de estas respuestas pone ni lee cookies. La redirección es temporal (302) para que una vuelta
atrás no quede tapada por la caché del navegador.

Cada persona entra con su **cuenta personal** (REQ-F-007), guardada en la base de datos:

| Rol | Puede |
| --- | ----- |
| Administrador | Editar los dos negocios (productos y página), gestionar usuarios, controlar el bot y usar el cotizador |
| Editor | Editar solo sus negocios asignados (al menos uno). En otro negocio (incluso para leer sus productos), o en la gestión de usuarios, recibe 403 y no se escribe nada |

### Usuarios

- **Datos:** usuario de acceso (único sin distinguir mayúsculas, 1-60 caracteres), nombre
  visible (1-60; es el autor de los cambios), rol, negocios del editor, activo o no y fechas de
  creación, actualización y último acceso. Contraseñas de 12 a 256 caracteres, guardadas como
  hash scrypt.
- **Primer administrador:** en el primer arranque de la `api` sin usuarios se crea con `ADMIN_USER` y
  `ADMIN_PASSWORD_HASH` (variables de la `api`; REQ-F-045). Después esas variables se ignoran (aviso
  `admin_bootstrap_ignored`, sin valores) y los usuarios se gestionan en «Usuarios» del admin nuevo.
  Sin usuarios ni esas variables, el admin nuevo no deja entrar hasta usar `admin:recover`.
- **Roles:** administrador (todo, incluidos los usuarios), editor (solo sus negocios asignados) y,
  desde REQ-F-049, gerente: gestiona el inventario y no accede a productos,
  página, usuarios, bot ni cotizador. Desde REQ-F-052, Cocina/Producción: consulta existencias,
  la lista Por reordenar y las recetas, y registra lotes, mermas y consumo interno, sin ver ningún
  costo, y no tiene negocios. Desde REQ-F-056, Cajero: registra y consulta las ventas del día, sin
  costos, y no tiene negocios ni inventario. Los negocios solo
  se guardan para el editor.
- **Siempre hay al menos un administrador activo:** no se puede desactivar ni pasar a editor al
  último, tampoco a uno mismo.
- **Sesiones:** desactivar a un usuario, cambiarle el rol o los negocios, o restablecer su
  contraseña cierra sus sesiones abiertas; cambiar la propia contraseña cierra las demás. Una
  cuenta desactivada no puede entrar (mismo mensaje que con credenciales incorrectas).
- **Edición simultánea de un usuario:** gana la última escritura; las dos quedan en la auditoría.
- **Auditoría (`user_audit`):** fecha, quién (usuario, `console` o `system`), a quién y la
  acción (`bootstrap`, `create`, `update`, `deactivate`, `reactivate`, `password_reset`,
  `password_change`, `console_recovery`), con los campos cambiados. Nunca guarda contraseñas ni
  hashes. No tiene pantalla: se consulta en la base de datos.

### Recuperar el acceso

No hay recuperación por correo. Un administrador restablece la contraseña de otro usuario desde
"Usuarios" del admin nuevo. Si se pierde la del último administrador, el comando vive en la `api`
(REQ-F-045):

```sh
npm run admin:recover -- --usuario <nombre>                                         # sin Docker (api/.env)
docker exec -it <contenedor-api> node scripts/admin-recover.ts --usuario <nombre>  # en el contenedor de la api
```

En el VPS: `$C exec api node scripts/admin-recover.ts --usuario <nombre>` (`docs/despliegue.md` §5).

Pide la contraseña nueva dos veces sin mostrarla (al menos 12 caracteres) y trabaja sobre la base
de `DATABASE_URL`. No migra: antes verifica la base (hasta 10 s de espera) y, si no está lista
(sin migrar, inalcanzable, credenciales inválidas), termina con código 1 y un mensaje con el
código, sin detalles técnicos. Si el usuario no existe, crea un
administrador; si existe, lo reactiva, lo deja como administrador y le cambia la contraseña.
Funciona con el servidor parado o en marcha: en ese caso sus sesiones abiertas se cierran. Queda
en la auditoría como `console_recovery`. Si la base de datos no tenía usuarios, el admin nuevo deja
entrar sin reiniciar nada.

### Archivos de datos (`DATA_DIR`)

Desde REQ-F-045 ninguna app lee ni escribe estos archivos (`current.json`, `previous.json` y
`changes.jsonl` de cada negocio): los datos de página viven en MySQL desde REQ-F-044. Desde la
limpieza de `deploy/` y `ops/` (PR 3 de REQ-F-045), ningún servicio monta el volumen `app-data` y los
respaldos no lo incluyen (desde que sus scripts nuevos se instalan, justo antes del merge de esa
limpieza; [despliegue §1.3](docs/despliegue.md#13-instalar-deploy)), pero se conserva en el VPS (nunca se borra) para que la vuelta a
una versión anterior siga funcionando ([despliegue §6](docs/despliegue.md#volver-a-una-versión-anterior-a-req-f-045)).
`restore.sh` y `verify-backup.sh` siguen aceptando los respaldos anteriores, que lo traen. Las listas de productos
de `packages/core/catalog/seeds/<negocio>.json` siguen "congeladas" por la misma razón: no deben
cambiar.

### Base de datos

- **Motor:** MySQL 8.4 LTS (REQ-F-014) con Prisma 7 y el adaptador oficial
  `@prisma/adapter-mariadb` (driver `mariadb`). Solo la usa la `api` (REQ-F-045). Guarda los usuarios
  de la administración, sus negocios, su auditoría, los productos y, desde REQ-F-044, los datos de página (`page_version`: vigente y
  anterior por negocio; `page_change`: historial; `page_import`: la importación única).
- **Español completo:** utf8mb4 con la colación `utf8mb4_es_0900_as_cs` (español moderno: la ñ va
  después de la n; distingue acentos y mayúsculas) en la base, las tablas y las columnas, y en la
  conexión. Cualquier texto con ñ, acentos, ¿¡«», € o emojis se guarda y se devuelve idéntico. La
  única excepción es `_prisma_migrations`, la tabla interna de Prisma (la crea siempre con
  `utf8mb4_unicode_ci`; solo guarda nombres de migración, checksums y logs): solo se le exige
  utf8mb4. El usuario de acceso es único sin distinguir mayúsculas porque la app lo normaliza
  (NFC y minúsculas) antes de guardarlo: "jose" y "josé" son usuarios distintos.
- **Longitudes:** cada texto tiene en el esquema la longitud máxima que permite la validación de
  la app (`@db.VarChar(n)`, que cuenta caracteres igual que la app) o `@db.MediumText` (JSON de
  cambios). Con el modo estricto de MySQL, un texto más largo da error; nunca se recorta.
- **Menor privilegio:** la `api` usa `DATABASE_URL` con un usuario solo DML (`SELECT`, `INSERT`,
  `UPDATE`, `DELETE`) y **nunca migra**. Las migraciones las aplica un proceso aparte con un
  usuario con DDL (`MIGRATION_DATABASE_URL`): `npm run db:migrate` en local o la imagen `migrate`
  (`prisma migrate deploy`).
- **Verificación al arrancar** (`db/src/verify.ts`): conexión (reintenta hasta 60 s si MySQL aún
  arranca), credenciales, modo estricto (`STRICT_TRANS_TABLES`), utf8mb4 y colación de la base,
  las tablas y las columnas, y estado de las migraciones. Si algo falla, la `api` termina con
  código 1 y el log `database_init_failed` con un código estable, sin SQL, URL, credenciales ni
  stack: `DATABASE_UNREACHABLE`, `DATABASE_AUTH_FAILED`, `DATABASE_ACCESS_DENIED`,
  `DATABASE_NOT_STRICT`, `DATABASE_CHARSET_INVALID` (con la tabla o columna), `MIGRATIONS_PENDING`,
  `MIGRATION_INCOMPLETE`, `MIGRATION_MODIFIED`, `DATABASE_NEWER_THAN_CODE`,
  `MIGRATIONS_UNREADABLE` o `DATABASE_ERROR`. Mientras espera registra `database_waiting`.
- **Migraciones nuevas (desarrollo):** cambia `packages/db/prisma/schema.prisma`, ejecuta
  `npm run db:migrate:dev -- --name <nombre>` (contra el MySQL local) y **revisa a mano** el
  `migration.sql`: Prisma escribe `COLLATE utf8mb4_unicode_ci` en cada `CREATE TABLE` y hay que
  cambiarlo por `utf8mb4_es_0900_as_cs` (`tests/unit/migrations-collation.test.ts` falla hasta
  hacerlo). Después `npm run db:migrate` y `npm run db:generate`. Versiona la carpeta nueva de
  `packages/db/prisma/migrations/`; nunca edites una migración ya aplicada (`MIGRATION_MODIFIED`). En MySQL el
  DDL no es transaccional: una migración que falla a mitad queda incompleta
  (`MIGRATION_INCOMPLETE`) y la salida es restaurar el respaldo. Prefiere migraciones pequeñas.
- **Último administrador con concurrencia:** las escrituras de usuarios son transacciones
  `Serializable`; ante un interbloqueo se reintentan (hasta 3 intentos) y la operación rechazada
  recibe el aviso de siempre (409) o, si no se resuelve, 503 sin cambios.
- **Fallo con el servidor en marcha:** la API responde 503 JSON `DATABASE_UNAVAILABLE` (el admin
  nuevo muestra un aviso), las landings siguen en 200 desde la caché y el log registra
  `database_unavailable` solo con códigos. Al volver MySQL, todo se recupera sin reiniciar.
- **Productos:** tablas `product`, `product_variant`, `product_chip`, `product_import` (la
  importación única) y `product_change`: el registro de cambios de productos, escrito en la misma
  transacción que el cambio (fecha, usuario y su nombre visible, negocio, slug, acción —`create`,
  `update`, `delete`, `restore`, `reorder`, `overwrite_after_conflict`, `import`— y campos con su
  valor anterior y el nuevo). No tiene pantalla: se consulta en la base de datos. Si se edita la
  base a mano con el servidor en marcha, reinícialo para que las landings lo vean.
- **Despliegue en el VPS (REQ-F-016):** cada despliegue hace antes un volcado local (se conservan
  7) y migra con la imagen `migrate`. La `api` (la única app que usa MySQL) verifica la base al
  arrancar y no arranca sobre una base migrada con un código anterior (`DATABASE_NEWER_THAN_CODE`),
  salvo en la vuelta atrás automática, en la que `deploy.sh` le pasa
  `DATABASE_ALLOW_NEWER_SCHEMA=true`: por eso **cada migración debe ser compatible con el código
  anterior** (añadir antes de quitar). Respaldos cifrados fuera del VPS, restauración y prueba
  mensual (REQ-F-019; scripts en `ops/backup/`): [docs/despliegue.md](docs/despliegue.md#11-respaldos-fuera-del-vps).
- **Inventario (REQ-F-049):** tablas `inventory_category`,
  `inventory_item`, `inventory_item_unit`, `inventory_sku` (todo SKU asignado alguna vez: no se
  reutiliza) e `inventory_change` (historial), y el valor `gerente` en `user.role` (migraciones
  `inventario_catalogo` y `rol_gerente`). Desde REQ-F-052, el valor `cocina` en `user.role` y las
  columnas `min_quantity` y `reorder_point` de `inventory_item` (migraciones `rol_cocina` e
  `inventario_reorden`), y la tabla `inventory_production` (lotes) con la columna
  `cost_incomplete` de `inventory_document` (migración `inventario_produccion`), y las tablas
  `inventory_count` (conteos físicos; un solo abierto por la clave única de `open_slot`) e
  `inventory_count_line` (lo contado y la existencia teórica al capturar; migración
  `inventario_conteos`). Desde REQ-F-050, `inventory_recipe_version`,
  `inventory_recipe_line` e `inventory_lock`, la unidad `hr` al final del ENUM de
  `inventory_item.base_unit` y las columnas `reference_cost` e `inventoriable` (migración
  `inventario_recetas`). Desde REQ-F-051, las del Kardex: `inventory_supplier` (proveedores; se
  inactivan, no se borran), `inventory_stock` (existencia, CPP y último costo por artículo: la
  proyección del Kardex), `inventory_document` (cabecera de cada saldo inicial, compra, devolución,
  ajuste o reversión) e `inventory_movement` (movimientos por artículo con `seq` contiguo);
  documentos y movimientos solo se insertan (migración `inventario_kardex`, que además crea en 0 y
  sin costo la existencia de los artículos ya guardados que no son padre). Entran en el volcado y
  la restauración sin cambiar los scripts.

## Estructura

```text
restaurante/                  # Raíz de los npm workspaces (REQ-F-036, REQ-F-037 y REQ-F-038)
├── package.json              # Workspaces, `allowScripts`, scripts (delegan en cada workspace) y herramientas comunes (TypeScript, ESLint)
├── package-lock.json         # Lockfile único del monorepo
├── tsconfig.base.json        # Opciones estrictas de TypeScript que extienden todos los workspaces
├── tsconfig.json             # Solo para eslint.config.ts (raíz)
├── eslint.config.ts          # ESLint de todo el monorepo (`npm run lint`), con la regla de dependencias entre paquetes
├── .nvmrc                    # Versión de Node (la toman el CI y nvm)
├── packages/
│   ├── core/                 # @restaurante/core: dominio en TS puro (sin Koa ni Prisma); cada módulo se importa por su index.ts
│   │   ├── shared/           # businesses.ts (ids de negocio), logger.ts (JSON estructurado), errors.ts (errorProp), database-errors.ts (DatabaseUnavailableError)
│   │   ├── catalog/          # product-schema, menu-schema, visible-menu, price, slug, menu-diff, product-store (contrato del store y errores), memory-product-store y published (toPublished; REQ-F-038)
│   │   ├── schedule/         # business-schedule (negocio activo y avisos del día)
│   │   ├── identity/         # authorization, user-schema, admin-auth (scrypt) y user-repository (contrato del repositorio de usuarios)
│   │   ├── bot-control/      # bot-control-store (contrato: bloqueos, pausa y uso) y memory-bot-control-store
│   │   └── cotizador/        # Cotizador de taquizas (REQ-F-046): catalog-schema (JSON), fields, adjustments, tariff, calculator, rounding y catalog-source (puerto)
│   ├── db/                   # @restaurante/db: persistencia con Prisma sobre MySQL
│   │   ├── prisma/           # schema.prisma y migrations/ (SQL de MySQL versionado; las aplica el proceso migrate, nunca la app)
│   │   ├── prisma.config.ts  # Configuración del CLI de Prisma (solo desarrollo, CI y las etapas build/test/migrate)
│   │   ├── .env.example      # MIGRATION_DATABASE_URL y SHADOW_DATABASE_URL (el `.env` local va junto a él; ignorado por git)
│   │   └── src/              # client.ts, verify.ts (verificación al arrancar), errors.ts, database-config.ts, paths.ts, user-repository.ts,
│   │                         # prisma-product-store.ts, prisma-bot-control-store.ts y generated/prisma/ (cliente generado; ignorado por git)
│   └── contracts/            # @restaurante/contracts: contratos de la API con Zod: products.ts (esquemas del endpoint público) y public-client.ts (cliente HTTP)
├── api/                      # Workspace de la API propia (REQ-F-038): solo lectura, red interna
│   ├── src/                  # server.ts (arranque: config, verificación de la base, instalación, escucha), app.ts (endpoint y errores), config.ts,
│   │                         # install/ (instalación nueva y primer administrador; REQ-F-045)
│   ├── scripts/dev-server.ts # Entrada de `npm run dev:api` (NODE_ENV=development)
│   ├── scripts/hash-password.ts, admin-recover.ts y support/read-hidden.ts # `npm run admin:hash-password` y `npm run admin:recover` (REQ-F-045)
│   ├── tests/                # Pruebas en proceso con el store en memoria (sin MySQL)
│   └── .env.example          # NODE_ENV, HOST, PORT (3001) y DATABASE_URL
├── landing-pages/            # Workspace de la app Koa: las landings (sin base de datos; /admin redirige al admin nuevo)
│   ├── src/
│   │   ├── server.ts             # Entrada del proceso: valida config, carga productos y página de la API, escucha en PORT y en INTERNAL_PORT, cierre ordenado
│   │   ├── app.ts                # createApp(): app Koa testeable (config, productos y página de la API, logger y `now` inyectables)
│   │   ├── internal-app.ts       # Aviso interno de la API (POST /internal/v1/productos-cambiados)
│   │   ├── config/               # env.ts (carga/validación y tipo Config), business-paths.ts (ruta de cada landing)
│   │   ├── controllers/          # landing.ts (landing del negocio activo), icons.ts (iconos de la raíz y manifests)
│   │   ├── routes/               # Router (@koa/router): index.ts (landings e iconos)
│   │   ├── middleware/           # Manejo centralizado de errores, log de requests y admin-moved.ts (/admin -> admin nuevo)
│   │   ├── services/             # landing-cache, landing-products y landing-page (productos y página de la API; REQ-F-038 y REQ-F-044)
│   │   ├── content/              # Contenido estático por negocio (common/, molotes/, birria/), icons.ts y seeds.ts (reexporta las semillas de core/catalog)
│   │   ├── views/                # render.ts + plantillas HTML
│   │   │   ├── layouts/base.html # <head> común (SEO, fuentes, CSS/JS por negocio) y skip link
│   │   │   ├── pages/            # molotes.html, birria.html: header, secciones y footer del diseño
│   │   │   ├── partials/         # icons/ (WhatsApp), seo-absolute, favicon-links, molotes/ y birria/ (tarjetas, aviso de sección vacía, etc.)
│   │   │   └── landings/         # Contenido -> datos de plantilla (index.ts, molotes.ts, birria.ts)
│   │   └── styles/
│   │       ├── shared/base.css   # Base común de ambos diseños
│   │       ├── molotes/main.css  # Entrada Tailwind + tokens @theme de Moloteando
│   │       ├── birria/main.css   # Entrada Tailwind + tokens @theme de Birria El Muñeco
│   │       └── components/       # Bloques BEM propios (sin uso por ahora)
│   ├── public/
│   │   ├── css/{molotes,birria}/main.css   # Generado por `npm run build:css` (ignorado por git)
│   │   ├── js/
│   │   │   ├── modules/          # Módulos ES compartidos (promo-form, variant-selector)
│   │   │   ├── molotes/main.js   # Entrada JS de Moloteando
│   │   │   └── birria/main.js    # Entrada JS de Birria El Muñeco
│   │   └── img/
│   │       ├── common/           # Imágenes usadas por ambas landings
│   │       ├── molotes/          # icons/: favicons e iconos de pantalla de inicio (generados)
│   │       └── birria/           # icons/: ídem
│   ├── scripts/
│   │   ├── audit-deps.ts         # `npm run audit:deps`: auditoría de dependencias por imagen (CI, job auditoria)
│   │   ├── support/audit-policy.ts # Política de la auditoría (umbral, excepciones, fail closed)
│   │   └── generate-icons.py     # Genera public/img/<negocio>/icons/ (Python 3 + Pillow; solo desarrollo)
│   ├── tests/
│   │   ├── helpers.ts            # Config válida, semillas y logger que registra
│   │   ├── setup/                # database-global.ts y database-guard.ts (MySQL de pruebas y salvaguarda)
│   │   ├── support/admin.ts      # Credenciales de prueba, usuarios y la api real con su base de prueba (startApiAdmin)
│   │   ├── support/products.ts   # Entradas válidas de producto y repositorios de productos para pruebas
│   │   ├── support/database.ts   # Bases MySQL de prueba por trabajador (restaurante_test_*; nunca una base real) y database-admin.ts, test-database-config.ts (salvaguarda), tcp-proxy.ts
│   │   ├── support/process.ts    # Procesos reales: arranque del servidor y comandos de consola
│   │   ├── support/png.ts        # Lectura mínima de PNG/ICO (dimensiones, opacidad, color de fondo)
│   │   ├── snapshots/            # HTML de referencia de las landings (regresión visual con la semilla)
│   │   ├── unit/                 # config, esquemas, precios, sesión, landings, contenido vs. diseño, JS sobre el HTML real
│   │   └── integration/          # Landings (fecha, SEO, CTA, productos y página de la API), /admin retirado, api y paquetes con MySQL, estáticos, errores
│   ├── tsconfig.json             # Extiende tsconfig.base.json (+ DOM); solo verifica tipos (`npm run typecheck`; sin emitir archivos)
│   ├── vitest.config.ts          # Configuración de Vitest
│   ├── .env.example              # Variables documentadas; el `.env` local va junto a él (ignorado por git)
│   └── Dockerfile                # Imagen multi-stage (base, deps, build, test, migrate, production; contexto de build: restaurante/); ver [Docker](#docker)
├── deploy/                   # Producción: compose.prod.yaml, deploy.sh, mysql/initdb y ci/ (pruebas de humo); ver [Despliegue](docs/despliegue.md)
├── ops/backup/               # Respaldos del host (REQ-F-019)
├── docs/                     # Guías: desarrollo, despliegue y arquitectura
├── security/audit-exceptions.json # Excepciones de la auditoría de dependencias (30 días como máximo)
├── .dockerignore             # Contexto de build = restaurante/; excluye secretos, datos, dependencias y artefactos locales del build
├── docker/mysql/initdb/      # Bases y usuarios del MySQL local (solo desarrollo y pruebas)
└── compose.yaml              # MySQL local `mysql-dev` (`npm run db:up`) y servicio `test` (`docker compose run --rm test`)
```

### Plantillas

`src/views/render.ts` es un renderizador mínimo sin dependencias. Las plantillas se leen una
sola vez al crear la app.

- `{{ clave }}`: valor escapado como HTML (siempre por defecto).
- `{{{ clave }}}`: inserta un fragmento ya renderizado. Solo acepta el resultado de otro
  `render()` (`SafeHtml`); un texto normal provoca error.
- `{{ a.b.0.c }}`: rutas con puntos sobre objetos y arrays (solo propiedades propias). Así las
  plantillas leen el contenido de `src/content/` directamente (`{{ c.hero.title }}`).
- `renderEach(plantilla, items)` y `join(fragmentos)` componen listas (tarjetas del menú,
  sucursales) sin lógica en las plantillas.
- Si falta una clave, el valor es un objeto o la plantilla no existe, se lanza un error.

Cada negocio tiene su propia página (`pages/<negocio>.html`) porque los diseños difieren
estructuralmente; comparten layout, icono/CTA de WhatsApp, enlace de ubicación y lógica.
Los textos, horarios, contacto e imágenes de sección viven en `src/content/<negocio>/`; los
datos editables (menú, precios, hero y promociones) llegan de la `api` (MySQL; sin respuesta, la semilla) y se
combinan con ese contenido en `src/views/landings/`. Los tonos de color son claves semánticas (`tone`,
`highlight`) que los módulos de `src/views/landings/` traducen a utilidades de Tailwind.

### Horario de servicio

El horario real de cada negocio tiene una sola fuente estructurada:
`packages/core/schedule/business-hours.ts` (días de servicio, apertura y cierre en `HH:MM` de 24 h,
validados al cargar; `BUSINESS_HOURS` y `getBusinessHours(id)` de `@restaurante/core/schedule`).
Está en `core` desde REQ-F-042 (RF-7) porque la comparten las landings y el bot de WhatsApp. Las
horas son locales en `BUSINESS_TIMEZONE`; la fuente no guarda la zona. Esta fuente no decide qué
aviso se muestra (eso sigue en `core/schedule/business-schedule.ts`).

Los textos de horario de las landings son literales en `src/content/<negocio>/index.ts`, porque
cada lugar tiene su propio estilo. `tests/unit/business-hours.test.ts` comprueba que coinciden con
la fuente: **para cambiar un horario, edita `business-hours.ts` y todos sus textos**; si solo se cambia uno
de los dos, la prueba falla.

## Assets por landing

Extraídos de `../_stich_source_/moloteando_aut_nticos_molotes_artesanales/code.html` y
`../_stich_source_/birrier_a_el_mu_eco_aut_ntica_birria_de_res_color_adobo/code.html`:

- **CSS:** el `tailwind.config` del CDN se convirtió en tokens `@theme` de Tailwind v4 en
  `src/styles/<negocio>/main.css`. El `<style>` común está en `src/styles/shared/base.css`.
- **JS:** los scripts y manejadores en línea se reescribieron como módulos ES con
  delegación de eventos y atributos `data-*` (`public/js/modules/`), con una entrada por landing.
- **Imágenes:** descargadas del diseño a `public/img/<negocio>/` (las compartidas en
  `public/img/common/`). Los logos y motivos PNG se convirtieron a WebP. Las rutas, `alt` y
  dimensiones de las imágenes de sección se declaran en `src/content/<negocio>/index.ts`
  (`images`); las de cada platillo, junto al platillo en los datos editables (MySQL, servidos por
  la `api`; semilla en `packages/core/catalog/seeds/<negocio>.json`).
- **Fuentes:** Google Fonts (familias del diseño y Material Symbols), una hoja por landing
  declarada en `content.assets.fontsHref`.

Hay una sola sucursal (REQ-F-032): su ubicación y su contacto viven solo en
`src/content/common/index.ts` y los usan ambas landings y el bot de WhatsApp.

- `location`: `mapsUrl` (enlaces "Cómo llegar", "Recoger en sucursal" y el pie; también la
  respuesta "Horario y ubicación" del bot) y `embedSrc` (mapa embebido de Street View en la
  tarjeta de sucursal de Birria y en "Servicio y Domicilio" de Molotes). El `title` de cada
  mapa es propio del negocio (`c.locations.branches.mapTitle` en Birria,
  `c.service.mapTitle` en Molotes).
- `contact`: teléfono de llamadas (`tel:`), correo (`mailto:`) y texto del enlace a la
  ubicación del pie de ambas landings. El teléfono no es el WhatsApp del bot, que sigue en
  `WHATSAPP_*`.

El pie de cada landing enlaza con la otra (REQ-F-033): Birria (también en `/`) con `/molotes`
y Molotes con `/birria`. Cada negocio declara solo el texto y el destino en
`c.footer.crossLink` (`label` y `business`). `buildCrossLink()` de
`src/views/landings/index.ts` toma la ruta de `BUSINESS_PATHS` y el logo de
`images.emblem` del negocio de destino. Ese logo es decorativo (alt vacío), así que el nombre
accesible del enlace es solo su texto.

El iframe solo funciona porque la CSP de `src/app.ts` añade `frame-src https://www.google.com`
a la política por defecto de Helmet; es el único origen de iframes permitido.

El layout carga `/css/<negocio>/main.css` y `/js/<negocio>/main.js` según el negocio activo.
Cada hoja de Tailwind solo escanea las vistas de su negocio (`@source`), así una landing no
incluye las clases de la otra.

Todos los CTA de pedido (header, hero, banner, plataformas y botón flotante) usan el enlace
calculado desde `WHATSAPP_MOLOTES*` / `WHATSAPP_BIRRIA*`. Las plataformas de pedido son, en
ambas landings, WhatsApp (enlace al bot), "Motomandados" (informativa: el costo del envío
depende de la distancia) y "Recoger en sucursal" (enlace a la ubicación común), en una
cuadrícula de 2 columnas donde la tercera casilla ocupa la fila completa.

### Iconos (favicons y pantalla de inicio)

Cada negocio tiene su juego de iconos en `public/img/<negocio>/icons/`, generado a partir de
los PNG de alta resolución de `../_stich_source_/logo_<negocio>.png/screen.png`:

| Archivo                  | Tamaño        | Arte                                                           |
| ------------------------ | ------------- | -------------------------------------------------------------- |
| `favicon.ico`            | 16, 32 y 48   | Mascota recortada en círculo sobre el color del negocio        |
| `icon-16.png`, `icon-32.png` | 16 y 32   | Ídem                                                           |
| `apple-touch-icon.png`   | 180           | Logo completo, opaco, sobre el color del negocio               |
| `icon-192.png`, `icon-512.png` | 192 y 512 | Logo completo sobre fondo transparente                       |
| `icon-maskable-512.png`  | 512           | Logo completo, opaco, dentro del círculo central del 80 %      |

- **Metadatos:** `icons` en `src/content/<negocio>/index.ts` (versión, `themeColor` y nombres
  del manifest). Las rutas de los archivos y el manifest se arman en `src/content/icons.ts`.
- **`<head>`:** cada landing declara el .ico, los PNG de 16 y 32, el apple-touch-icon, su
  manifest y su `theme-color`; `/` usa los de Birria.
- **Raíz:** `/favicon.ico`, `/apple-touch-icon.png` y `/apple-touch-icon-precomposed.png`
  sirven el icono de Birria, el mismo de `/` (REQ-F-028), con `Cache-Control: no-cache` y `ETag` (responden 304
  si no cambió). Los archivos se cargan en memoria al arrancar; si falta alguno, la app no arranca.
  No crees archivos con esos nombres en la raíz de `public/`: `koa-static` los serviría con
  caché larga.
- **Caché:** los iconos de cada negocio se sirven como estáticos (1 h en producción) con
  `?v=<icons.version>` en la URL. Los manifests (`/molotes.webmanifest`, `/birria.webmanifest`)
  piden revalidación. Safari e iOS guardan su propia caché de favicons, que el servidor no controla.

**Regenerar los iconos** (por ejemplo, si cambia un logo):

1. Requisitos (solo en la máquina de desarrollo): Python 3 y Pillow (`pip install Pillow`).
2. Desde `restaurante/landing-pages/`: `python3 scripts/generate-icons.py --preview-dir /tmp/iconos`.
   El recorte de la mascota (coordenadas en píxeles de la fuente) y los colores de fondo están
   al inicio del script; los colores deben coincidir con `icons.themeColor` del contenido.
3. Revisa la hoja de contacto `icons-preview-<negocio>.png` que se deja en `--preview-dir`
   (fuera del repo).
4. Incrementa `icons.version` en `src/content/<negocio>/index.ts` para invalidar la caché HTTP.
5. `npm test` (comprueba tamaños, opacidad, color de fondo y tamaños del .ico) y versiona los
   archivos nuevos.

### Diferencias deliberadas con el diseño fuente

- Enlaces `href="#"` del diseño: "Aviso de Privacidad" y "Términos" son texto hasta que
  existan esas páginas.
- Plataformas (REQ-F-031 y REQ-F-032): en ambas landings son WhatsApp, "Motomandados" y
  "Recoger en sucursal" en lugar de las cuatro del diseño (Uber Eats y Rappi no existen); la
  tercera casilla ocupa la fila completa para que la cuadrícula no tenga huecos.
- Molotes (REQ-F-031): la sección "Servicio y Domicilio" añade el mapa embebido, que el diseño
  no tiene. Los textos comerciales (promoción, métricas, contacto) prevalecen sobre los del
  diseño. El menú de navegación apunta a las secciones de la página.
- Navegación por anclas: desplazamiento suave nativo (`scroll-behavior: smooth`, solo con
  `prefers-reduced-motion: no-preference`) y `scroll-padding-top` con el alto del header fijo
  de cada landing (`--landing-header-height` en `src/styles/<negocio>/main.css`). Los
  destinos tienen `tabindex="-1"` para que el foco quede en la sección. Sin JavaScript.
- Birria (REQ-F-032): una sola sucursal (el diseño muestra tres) y, en lugar del mapa estático
  remoto, el mapa embebido de la ubicación común con el enlace "Abrir en Google Maps" debajo.
  Los textos siguen la tabla editorial aprobada en REQ-F-032 (solo afirmaciones confirmadas).
- Accesibilidad: etiquetas (`sr-only`) en los campos, `aria-hidden` en iconos decorativos,
  `aria-pressed` en variantes, skip link, animaciones solo con `motion-safe`, jerarquía de
  encabezados corregida (h4/h5 del diseño ajustados) y, en Moloteando, textos pequeños sobre
  fondo claro oscurecidos para cumplir contraste (p. ej. ámbar `#d97706` -> `#b45309`,
  `on-surface-variant` -> `slate-600`, enlaces del menú en blanco).
- Teléfono y correo del footer son enlaces `tel:`/`mailto:`; el campo "correo o teléfono" del
  club de Birria es de texto (el diseño usaba `type="email"`, que rechazaba teléfonos).
- Responsive: el título de Moloteando usa la escala `display-lg-mobile` del propio diseño en
  móvil y la foto principal es 4:3 en móvil para que el pie de foto no tape el plato.
