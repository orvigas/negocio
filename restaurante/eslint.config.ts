// Lint del monorepo (REQ-F-005 y REQ-F-037): un único archivo en la raíz para todos los workspaces.
// `npm run lint` revisa sin modificar; `npm run lint:fix` corrige.
// Toda regla es error o está desactivada (sin avisos). Una desactivación en línea exige
// justificación después de `--` (require-description).
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const RELATIVE_JS_IMPORT_MESSAGE =
  'Los imports relativos del backend llevan la extensión .ts: Node no resuelve ./x.js hacia x.ts (ERR_MODULE_NOT_FOUND). Solo public/js se importa con .js.';

// Un bloque posterior que configura la misma regla sustituye sus opciones: por eso las reglas de
// imports .js se definen una vez aquí y se repiten en cada bloque que añade restricciones.
const RELATIVE_JS_IMPORT_PATTERNS = [
  { regex: String.raw`^\.{1,2}/(?!(?:\.\./)*public/js/).*\.js$`, message: RELATIVE_JS_IMPORT_MESSAGE },
];
// no-restricted-imports no revisa import() dinámico.
const RELATIVE_JS_DYNAMIC_IMPORT = {
  selector: String.raw`ImportExpression > Literal.source[value=/^\.{1,2}\/.*\.js$/]:not([value=/public\/js\//])`,
  message: RELATIVE_JS_IMPORT_MESSAGE,
};

// Regla de dependencias entre paquetes (REQ-F-037; restaurante/docs/arquitectura.md §4). Las flechas
// apuntan hacia core. Supuesto: los módulos de packages/core y packages/db/src son planos (sin
// subcarpetas); si se añade una, hay que revisar los patrones de "sale del paquete".
const DEPENDENCY_HINT = 'Regla de dependencias de restaurante/docs/arquitectura.md §4 (REQ-F-037).';
const KOA_PATTERNS = [{ regex: '^(?:koa(?:-.+)?|@koa/.+)$', message: `Koa solo se usa en las apps, nunca en los paquetes. ${DEPENDENCY_HINT}` }];
const LANDING_PATTERNS = [
  { regex: '^landing-pages(?:/|$)', message: `Un paquete nunca importa una app. ${DEPENDENCY_HINT}` },
  { regex: String.raw`(?:^|/)landing-pages/`, message: `Un paquete nunca importa una app. ${DEPENDENCY_HINT}` },
];
const CORE_RESTRICTED_PATTERNS = [
  ...RELATIVE_JS_IMPORT_PATTERNS,
  {
    regex: String.raw`^(?!node:)(?!\.{1,2}/)`,
    message: `core es TypeScript puro: solo importa la biblioteca estándar de Node (node:*) y sus propios archivos; nada de Koa, Prisma, contracts, db, landing-pages ni otros paquetes npm. ${DEPENDENCY_HINT}`,
  },
  { regex: String.raw`^\.\./\.\./`, message: `Un import relativo no sale de packages/core. ${DEPENDENCY_HINT}` },
  {
    regex: String.raw`^\.\./[^/]+/(?!index\.ts$)`,
    message: `Entre módulos de core solo se importa el index.ts del otro módulo (../<módulo>/index.ts). ${DEPENDENCY_HINT}`,
  },
];
const CONTRACTS_RESTRICTED_PATTERNS = [
  ...RELATIVE_JS_IMPORT_PATTERNS,
  ...KOA_PATTERNS,
  ...LANDING_PATTERNS,
  { regex: '^@restaurante/', message: `contracts no importa ningún paquete del proyecto (ni core ni db). ${DEPENDENCY_HINT}` },
  { regex: '^(?:(?:prisma|mariadb)(?:/|$)|@prisma/)', message: `contracts no importa la base de datos. ${DEPENDENCY_HINT}` },
  { regex: String.raw`^\.\./`, message: `Un import relativo no sale de packages/contracts. ${DEPENDENCY_HINT}` },
];
// web (REQ-F-039, P-1): utilidades HTTP/SSR sin dominio. Koa sí; nada del proyecto ni la base de datos.
const WEB_RESTRICTED_PATTERNS = [
  ...RELATIVE_JS_IMPORT_PATTERNS,
  ...LANDING_PATTERNS,
  { regex: '^@restaurante/', message: `web no importa ningún paquete del proyecto (ni core, ni db, ni contracts). ${DEPENDENCY_HINT}` },
  { regex: '^(?:(?:prisma|mariadb)(?:/|$)|@prisma/)', message: `web no importa la base de datos. ${DEPENDENCY_HINT}` },
  { regex: String.raw`^\.\./`, message: `Un import relativo no sale de packages/web. ${DEPENDENCY_HINT}` },
];
const DB_RESTRICTED_PATTERNS = [
  ...RELATIVE_JS_IMPORT_PATTERNS,
  ...KOA_PATTERNS,
  ...LANDING_PATTERNS,
  { regex: '^@restaurante/(?!core/)', message: `db solo importa core (para implementar sus interfaces); nunca contracts. ${DEPENDENCY_HINT}` },
  { regex: '^@restaurante/core/[^/]+/', message: `De core solo se importa el index.ts de cada módulo (@restaurante/core/<módulo>). ${DEPENDENCY_HINT}` },
  { regex: String.raw`^\.\./\.\./`, message: `Un import relativo no sale de packages/db. ${DEPENDENCY_HINT}` },
];
// O-2 (REQ-F-038): ningún archivo de una app importa por ruta relativa un archivo de packages/; los
// paquetes se importan por su nombre (@restaurante/<paquete>), y de core solo el index.ts de cada módulo.
const PACKAGE_INTERNAL_PATTERNS = [
  { regex: String.raw`^\.{1,2}/(?:.*/)?packages/`, message: `Los paquetes se importan por su nombre (@restaurante/<paquete>), nunca por ruta relativa (O-2). ${DEPENDENCY_HINT}` },
  { regex: '^@restaurante/core/[^/]+/', message: `De core solo se importa el index.ts de cada módulo (@restaurante/core/<módulo>). ${DEPENDENCY_HINT}` },
];
// REQ-F-042 (RF-12, CA-10): landing-pages nunca importa otra app. El bot de WhatsApp vive en api.
const BOT_IN_API_HINT = 'El bot de WhatsApp vive en api (REQ-F-042): landing-pages no contiene su código ni lo importa.';
const OTHER_APPS_FROM_LANDING_PATTERNS = [
  { regex: String.raw`(?:^|/)(?:api|inventory-manager)/(?:src|tests|scripts)(?:/|$)`, message: `Una app nunca importa otra app. ${BOT_IN_API_HINT} ${DEPENDENCY_HINT}` },
];
const LANDING_APP_PATTERNS = [...RELATIVE_JS_IMPORT_PATTERNS, ...PACKAGE_INTERNAL_PATTERNS, ...OTHER_APPS_FROM_LANDING_PATTERNS];

// Código de landing-pages (REQ-F-038, RF-8; REQ-F-044, RF-5; REQ-F-045, RF-7): src/ y scripts/ obtienen
// los productos y la página solo de la API (cliente de contracts). Nunca la base de datos, Prisma, la
// identidad, el control del bot ni el inventario (REQ-F-049): la administración vive en api e
// inventory-manager. De core/catalog,
// solo las funciones puras que se listan (lista de permitidos: una exportación nueva queda prohibida
// hasta que se añada aquí); de core, también shared y schedule, hasta que el aviso y los horarios sean
// endpoints (desviación registrada en restaurante/docs/arquitectura.md §4). Las pruebas quedan fuera:
// conservan la infraestructura de MySQL y las pruebas de los paquetes.
const LANDING_CODE_FILES = ['landing-pages/src/**/*.ts', 'landing-pages/scripts/**/*.ts'];
const LANDING_CODE_HINT = `landing-pages solo obtiene los productos y la página del cliente de la API (@restaurante/contracts; REQ-F-038, REQ-F-044 y REQ-F-045). ${DEPENDENCY_HINT}`;
const LANDING_DB_PATTERN = String.raw`^@restaurante/db(?:/|$)|^(?:prisma|mariadb)(?:/|$)|^@prisma/`;
const LANDING_ADMIN_PATTERN = String.raw`^@restaurante/core/(?:identity|bot-control|inventory)(?:/|$)`;
const LANDING_CODE_PATTERNS = [
  ...LANDING_APP_PATTERNS,
  { regex: LANDING_DB_PATTERN, message: `Las landings no leen la base de datos. ${LANDING_CODE_HINT}` },
  { regex: LANDING_ADMIN_PATTERN, message: `Las landings no usan la identidad, el control del bot ni el inventario: la administración vive en api e inventory-manager. ${LANDING_CODE_HINT}` },
];
const LANDING_CODE_PATHS = [
  {
    name: '@restaurante/core/catalog',
    allowImportNames: [
      'buildVisibleMenu',
      'formatPesos',
      'loadSeedDocument',
      'mergePageData',
      'pickPageData',
      'SEED_FILES',
      'validateMenuDocument',
      'MenuDataByBusiness',
      'MenuDocument',
      'VisibleBirriaItem',
      'VisibleMenuByBusiness',
    ],
    message: `De core/catalog, las landings solo usan funciones puras; la persistencia (repositorios y stores) queda fuera. ${LANDING_CODE_HINT}`,
  },
];

// Archivos del bot en landing-pages (REQ-F-042, CA-10): su sola presencia hace fallar el lint.
const BOT_FILES_IN_LANDING = [
  'landing-pages/src/services/whatsapp-bot/**/*.ts',
  'landing-pages/src/bot/**/*.ts',
  'landing-pages/src/**/whatsapp-webhook*.ts',
  'landing-pages/src/**/catalog-reload*.ts',
  'landing-pages/src/content/**/bot.ts',
  'landing-pages/scripts/bot-chat*.ts',
];

// api (REQ-F-038): core (por el index.ts de cada módulo), db, contracts y Koa; nunca una app.
const API_RESTRICTED_PATTERNS = [...RELATIVE_JS_IMPORT_PATTERNS, ...LANDING_PATTERNS, ...PACKAGE_INTERNAL_PATTERNS];

// inventory-manager (REQ-F-039, RF-17 y CA-17; decisión P-1): solo contracts y web del proyecto;
// nunca core, db, Prisma ni otra app.
const INVENTORY_HINT = `inventory-manager solo importa contracts y web (REQ-F-039, RF-17). ${DEPENDENCY_HINT}`;
const INVENTORY_RESTRICTED_PATTERNS = [
  ...RELATIVE_JS_IMPORT_PATTERNS,
  ...LANDING_PATTERNS,
  { regex: String.raw`^\.{1,2}/(?:.*/)?packages/`, message: `Los paquetes se importan por su nombre (@restaurante/<paquete>), nunca por ruta relativa (O-2). ${DEPENDENCY_HINT}` },
  { regex: '^@restaurante/(?!contracts$|web$)', message: `No puede importar core, db ni otro paquete. ${INVENTORY_HINT}` },
  { regex: '^(?:(?:prisma|mariadb)(?:/|$)|@prisma/)', message: `No accede a la base de datos. ${INVENTORY_HINT}` },
  { regex: String.raw`(?:^|/)api/src/`, message: `Una app nunca importa otra app. ${INVENTORY_HINT}` },
];

// no-restricted-imports no revisa import() (DEF-004 de QA, REQ-F-039): las apps api e inventory-manager
// repiten su regla de dependencias para los import() dinámicos con no-restricted-syntax.
const dynamicImport = (pattern: string, message: string) => ({ selector: `ImportExpression > Literal.source[value=/${pattern}/]`, message });
// import() dinámico de otra app desde landing-pages (no-restricted-imports no lo revisa).
const LANDING_DYNAMIC_IMPORTS = [
  dynamicImport(String.raw`(^|\/)(api|inventory-manager)\/(src|tests|scripts)(\/|$)`, `Una app nunca importa otra app. ${BOT_IN_API_HINT} ${DEPENDENCY_HINT}`),
];
const LANDING_CODE_DYNAMIC_IMPORTS = [
  dynamicImport(LANDING_DB_PATTERN.replaceAll('/', String.raw`\/`), `Las landings no leen la base de datos. ${LANDING_CODE_HINT}`),
  dynamicImport(LANDING_ADMIN_PATTERN.replaceAll('/', String.raw`\/`), `Las landings no usan la identidad, el control del bot ni el inventario. ${LANDING_CODE_HINT}`),
];
const API_DYNAMIC_IMPORTS = [
  dynamicImport(String.raw`(^|\/)landing-pages(\/|$)`, `Una app nunca importa otra app. ${DEPENDENCY_HINT}`),
  dynamicImport(String.raw`(^|\/)inventory-manager(\/|$)`, `Una app nunca importa otra app. ${DEPENDENCY_HINT}`),
  dynamicImport(String.raw`^\.{1,2}\/(.*\/)?packages\/`, `Los paquetes se importan por su nombre, nunca por ruta relativa (O-2). ${DEPENDENCY_HINT}`),
  dynamicImport(String.raw`^@restaurante\/core\/[^/]+\/`, `De core solo se importa el index.ts de cada módulo. ${DEPENDENCY_HINT}`),
];
const INVENTORY_DYNAMIC_IMPORTS = [
  dynamicImport(String.raw`^@restaurante\/(?!contracts$|web$)`, `No puede importar core, db ni otro paquete. ${INVENTORY_HINT}`),
  dynamicImport(String.raw`^(prisma|mariadb)(\/|$)|^@prisma\/`, `No accede a la base de datos. ${INVENTORY_HINT}`),
  dynamicImport(String.raw`(^|\/)(landing-pages|api\/src)(\/|$)`, `Una app nunca importa otra app. ${INVENTORY_HINT}`),
  dynamicImport(String.raw`^\.{1,2}\/(.*\/)?packages\/`, `Los paquetes se importan por su nombre, nunca por ruta relativa (O-2). ${DEPENDENCY_HINT}`),
];

// no-restricted-imports no revisa import(): en los paquetes solo se permite con node:* o relativo.
const PACKAGE_DYNAMIC_IMPORT = {
  selector: String.raw`ImportExpression > Literal.source:not([value=/^(?:node:|\.\/)/])`,
  message: `En los paquetes, import() solo con node:* o un archivo del mismo módulo. ${DEPENDENCY_HINT}`,
};

// Servidores de prueba (REQ-F-011): las pruebas hablan con la app solo mediante listenLocal de
// landing-pages/tests/support/http.ts, que escucha en 127.0.0.1. Con request(app.callback()) supertest abre su
// propio servidor en :: (todas las interfaces) y conecta a 127.0.0.1; en macOS otro proceso local
// puede tener ese puerto en 127.0.0.1 y recibir la petición.
const TEST_HTTP_HINT = 'Usa listenLocal(app) de tests/support/http.ts, que escucha solo en 127.0.0.1 (REQ-F-011).';
const TEST_HTTP_RESTRICTED_IMPORTS = [
  {
    name: 'supertest',
    allowTypeImports: true,
    message: `Solo tests/support/http.ts crea clientes de supertest. ${TEST_HTTP_HINT}`,
  },
];
const TEST_HTTP_RESTRICTED_SYNTAX = [
  {
    selector: "CallExpression[callee.property.name='callback']",
    message: `No pases app.callback() a supertest: abriría un servidor en :: y el cliente podría hablar con otro proceso local. ${TEST_HTTP_HINT}`,
  },
  {
    selector: "CallExpression[callee.property.name='listen']:not([arguments.1.value='127.0.0.1'])",
    message: `Un servidor de prueba escucha solo en '127.0.0.1' (listen(0, '127.0.0.1')), nunca en todas las interfaces. ${TEST_HTTP_HINT}`,
  },
];

// Inmutabilidad del Kardex (REQ-F-051, DT-5): documentos y movimientos solo se insertan y las
// existencias no se borran. Ningún código los edita ni borra con Prisma; `inventory:verify` detecta una
// fila alterada a mano. Va en todos los bloques que configuran no-restricted-syntax.
const KARDEX_IMMUTABLE = [
  {
    selector: String.raw`MemberExpression[object.property.name=/^inventory(Document|Movement)$/][property.name=/^(update|updateMany|updateManyAndReturn|upsert|delete|deleteMany)$/]`,
    message: 'El Kardex es inmutable (REQ-F-051, DT-5): un error se corrige con una reversión, nunca editando ni borrando documentos o movimientos.',
  },
  {
    selector: String.raw`MemberExpression[object.property.name='inventoryStock'][property.name=/^(delete|deleteMany)$/]`,
    message: 'La existencia de un artículo no se borra (REQ-F-051, DT-T3-2): es la proyección del Kardex.',
  },
  {
    selector: String.raw`MemberExpression[object.property.name=/^sale(Line|Payment|LinkChange)$/][property.name=/^(update|updateMany|updateManyAndReturn|upsert|delete|deleteMany)$/]`,
    message: 'Líneas, pagos e historial de enlaces de las ventas son solo altas (REQ-F-056, RF-8): una venta errónea se anula.',
  },
  {
    selector: String.raw`MemberExpression[object.property.name=/^(cashMovement|cashCountLine|cashCut|cashCutLine|cashCutBreakdown|cashCutAdjustment|paymentMethodChange|cashSettingChange)$/][property.name=/^(update|updateMany|updateManyAndReturn|upsert|delete|deleteMany)$/]`,
    message: 'Movimientos, conteos, cortes Z, su anexo y los historiales de la caja son solo altas (REQ-F-057, RN-T2-4): lo posterior a un Z va a su anexo.',
  },
  {
    selector: String.raw`MemberExpression[object.property.name=/^(cashSession|paymentMethod)$/][property.name=/^(delete|deleteMany)$/]`,
    message: 'Las sesiones de caja y las formas de pago no se borran (REQ-F-057, RN-T2-5).',
  },
  // DEF-003: el código de una forma de pago es inmutable (DT-T2-1). Las llaves foráneas hacia
  // `payment_method.code` son ON UPDATE CASCADE, así que cambiarlo reescribiría los pagos históricos.
  // Solo se edita con `updateMany` y un `data` literal, sin `code` ni propagaciones (`...`).
  {
    selector: String.raw`MemberExpression[object.property.name='paymentMethod'][property.name=/^(update|updateManyAndReturn|upsert)$/]`,
    message: 'Una forma de pago se edita solo con updateMany y sin cambiar su código (REQ-F-057, DT-T2-1).',
  },
  {
    selector: String.raw`CallExpression[callee.object.property.name='paymentMethod'][callee.property.name='updateMany'] > ObjectExpression > Property[key.name='data'][value.type!='ObjectExpression']`,
    message: 'El data de paymentMethod.updateMany debe ser un objeto literal, sin la propiedad code (REQ-F-057, DT-T2-1).',
  },
  {
    selector: String.raw`CallExpression[callee.object.property.name='paymentMethod'][callee.property.name='updateMany'] > ObjectExpression > Property[key.name='data'] > ObjectExpression > :matches(SpreadElement, Property[key.name='code'], Property[key.value='code'], Property[computed=true])`,
    message: 'El código de una forma de pago no cambia (REQ-F-057, DT-T2-1): sin code, propagaciones ni claves calculadas en el data.',
  },
  {
    selector: String.raw`MemberExpression[object.property.name='sale'][property.name=/^(upsert|delete|deleteMany)$/]`,
    message: 'Una venta no se borra (REQ-F-056, RF-8): se anula y conserva su folio y su detalle.',
  },
  {
    selector: String.raw`MemberExpression[object.property.name=/^(diningTableChange|tabEvent|saleTable)$/][property.name=/^(update|updateMany|updateManyAndReturn|upsert|delete|deleteMany)$/]`,
    message: 'Los historiales de mesas y cuentas y las mesas de una venta son solo altas (REQ-F-058, RN-58-6).',
  },
  {
    selector: String.raw`MemberExpression[object.property.name=/^(diningTable|tab|tabTable|tabDiner|tabLine)$/][property.name=/^(delete|deleteMany)$/]`,
    message: 'Mesas, cuentas, comensales y líneas no se borran (REQ-F-058, RN-58-6): se desactivan, se cancelan o se marcan «quitados».',
  },
];

export default defineConfig([
  // CSS generado por Tailwind, datos editables, cobertura y código generado (p. ej. un cliente de BD).
  // ESLint ya ignora node_modules/ y no lee .gitignore.
  globalIgnores(['landing-pages/public/css/', 'inventory-manager/public/css/', 'landing-pages/data/', '**/coverage/', 'packages/db/src/generated/']),
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
      reportUnusedInlineConfigs: 'error',
    },
  },
  comments.recommended,
  {
    rules: {
      '@eslint-community/eslint-comments/require-description': 'error',
      '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
    },
  },

  // Backend, pruebas, scripts y configuraciones en TypeScript, con información de tipos.
  // Un .ts fuera de los tsconfig.json da error de parseo: lint y typecheck revisan los mismos archivos.
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
      globals: globals.node,
    },
    rules: {
      // `tsc` (allowImportingTsExtensions) y Vitest resuelven ./x.js hacia x.ts, pero Node no.
      // Se permiten solo los módulos del frontend (public/js), que sí son .js.
      'no-restricted-imports': ['error', { patterns: RELATIVE_JS_IMPORT_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE],
      // Excepción E-1 (REQ-F-005): el `async` sin `await` es intencional en este proyecto. Cumple
      // contratos asíncronos (repositorio, `next` de Koa, dobles de prueba) y convierte un throw
      // síncrono en promesa rechazada; quitarlo cambiaría el comportamiento. Los riesgos reales con
      // promesas siguen cubiertos por no-floating-promises, no-misused-promises y await-thenable.
      '@typescript-eslint/require-await': 'off',
    },
  },

  // Excepción E-2 (REQ-F-005), solo en las pruebas: trabajan con valores `any` por diseño
  // (res.body de Supertest, JSON.parse de los archivos que escriben y CorruptibleData) y sus
  // aserciones comprueban la forma. no-explicit-any sigue activa: un `any` nuevo exige justificación.
  {
    files: ['landing-pages/tests/**/*.ts', 'api/tests/**/*.ts', 'inventory-manager/tests/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },

  // O-2 (REQ-F-038): en todo landing-pages, sin imports relativos a archivos de packages/; y nunca
  // otra app (REQ-F-042, CA-10), tampoco con import().
  {
    files: ['landing-pages/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: LANDING_APP_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, ...LANDING_DYNAMIC_IMPORTS],
    },
  },

  // Servidores de prueba en 127.0.0.1 (REQ-F-011, RF-7).
  {
    files: ['landing-pages/tests/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { paths: TEST_HTTP_RESTRICTED_IMPORTS, patterns: LANDING_APP_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, ...LANDING_DYNAMIC_IMPORTS, ...TEST_HTTP_RESTRICTED_SYNTAX],
    },
  },
  // Única excepción: el módulo que crea los clientes de supertest.
  {
    files: ['landing-pages/tests/support/http.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: LANDING_APP_PATTERNS }],
    },
  },

  // Regla de dependencias (REQ-F-037): un bloque por paquete. Repiten los patrones de imports .js
  // porque cada bloque sustituye las opciones de no-restricted-imports.
  {
    files: ['packages/core/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: CORE_RESTRICTED_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, PACKAGE_DYNAMIC_IMPORT],
    },
  },
  {
    files: ['packages/contracts/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: CONTRACTS_RESTRICTED_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, PACKAGE_DYNAMIC_IMPORT],
    },
  },
  {
    files: ['packages/web/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: WEB_RESTRICTED_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, PACKAGE_DYNAMIC_IMPORT],
    },
  },
  {
    files: ['packages/db/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: DB_RESTRICTED_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, PACKAGE_DYNAMIC_IMPORT],
    },
  },
  // Código de landing-pages (REQ-F-038, RF-8; REQ-F-045, RF-7): sin base de datos, Prisma, identidad,
  // control del bot ni persistencia de core/catalog, tampoco con import().
  {
    files: LANDING_CODE_FILES,
    rules: {
      'no-restricted-imports': ['error', { paths: LANDING_CODE_PATHS, patterns: LANDING_CODE_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, ...LANDING_DYNAMIC_IMPORTS, ...LANDING_CODE_DYNAMIC_IMPORTS],
    },
  },
  // api (REQ-F-038): nunca importa una app ni archivos internos de los paquetes.
  {
    files: ['api/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: API_RESTRICTED_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, ...API_DYNAMIC_IMPORTS],
    },
  },
  // inventory-manager (REQ-F-039, CA-17): solo contracts y web.
  {
    files: ['inventory-manager/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: INVENTORY_RESTRICTED_PATTERNS }],
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, ...INVENTORY_DYNAMIC_IMPORTS],
    },
  },
  // Servidores de prueba del admin nuevo: solo en 127.0.0.1 (REQ-F-011).
  {
    files: ['inventory-manager/tests/**/*.ts'],
    rules: {
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, ...INVENTORY_DYNAMIC_IMPORTS, ...TEST_HTTP_RESTRICTED_SYNTAX],
    },
  },
  // Servidores de prueba de la API: solo en 127.0.0.1 (REQ-F-011), como los de landing-pages.
  {
    files: ['api/tests/**/*.ts'],
    rules: {
      'no-restricted-syntax': ['error', RELATIVE_JS_DYNAMIC_IMPORT, ...KARDEX_IMMUTABLE, ...API_DYNAMIC_IMPORTS, ...TEST_HTTP_RESTRICTED_SYNTAX],
    },
  },
  // El bot de WhatsApp vive en api (REQ-F-042, RF-12 y CA-10): un archivo del bot en landing-pages
  // hace fallar el lint, además de la regla de imports de arriba.
  {
    files: BOT_FILES_IN_LANDING,
    rules: {
      'no-restricted-syntax': ['error', { selector: 'Program', message: BOT_IN_API_HINT }],
    },
  },
  // Frontend en JavaScript Vanilla (módulos ES del navegador), sin información de tipos.
  {
    files: ['landing-pages/public/js/**/*.js', 'inventory-manager/public/js/**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { sourceType: 'module', globals: globals.browser },
  },
]);
