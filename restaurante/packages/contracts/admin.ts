import { z } from 'zod';

import { PUBLIC_BUSINESS_IDS, type PublicBusinessId } from './products.ts';

/**
 * Contrato de la API de administración `/api/v1/admin` (REQ-F-039, RF-1 a RF-12; D-1 y D-2).
 *
 * La sesión pertenece a la API: el login devuelve un id opaco que el admin (inventory-manager)
 * guarda en su cookie y reenvía como `Authorization: Bearer <id>` en cada llamada interna. Las
 * escrituras exigen además el token CSRF de esa sesión en `X-CSRF-Token`. El login cuenta los
 * intentos por la IP de `X-Forwarded-For`, que pone el admin (la API solo es alcanzable desde la red
 * interna).
 *
 * Las reglas de los productos están solo en core (`validateProductInput`): este contrato describe la
 * forma de lo que sale y no repite las reglas de lo que entra (la API responde 422 con `fields`).
 * Los objetos descartan los campos desconocidos al validar una respuesta.
 */

export const ADMIN_API_PREFIX = '/api/v1/admin';
export const CSRF_HEADER = 'X-CSRF-Token';
export const IDEMPOTENCY_HEADER = 'Idempotency-Key';
/** Formato de `Idempotency-Key`: 16 a 64 caracteres de base64url. */
export const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

/** Rutas de la API de administración (relativas al origen de la API). */
export const adminPaths = Object.freeze({
  session: `${ADMIN_API_PREFIX}/sesion`,
  products: (business: PublicBusinessId) => `${ADMIN_API_PREFIX}/${business}/productos`,
  productFields: (business: PublicBusinessId) => `${ADMIN_API_PREFIX}/${business}/productos/campos`,
  productOrder: (business: PublicBusinessId) => `${ADMIN_API_PREFIX}/${business}/productos/orden`,
  product: (business: PublicBusinessId, id: number) => `${ADMIN_API_PREFIX}/${business}/productos/${id}`,
  productRestore: (business: PublicBusinessId, id: number) => `${ADMIN_API_PREFIX}/${business}/productos/${id}/recuperar`,
  productMove: (business: PublicBusinessId, id: number) => `${ADMIN_API_PREFIX}/${business}/productos/${id}/mover`,
  // Usuarios (solo administradores) y cuenta propia (REQ-F-040).
  users: `${ADMIN_API_PREFIX}/usuarios`,
  user: (id: number) => `${ADMIN_API_PREFIX}/usuarios/${id}`,
  userStatus: (id: number, action: 'desactivar' | 'reactivar') => `${ADMIN_API_PREFIX}/usuarios/${id}/${action}`,
  userPassword: (id: number) => `${ADMIN_API_PREFIX}/usuarios/${id}/contrasena`,
  accountPassword: `${ADMIN_API_PREFIX}/cuenta/contrasena`,
  // Datos de página (REQ-F-044).
  page: (business: PublicBusinessId) => `${ADMIN_API_PREFIX}/${business}/pagina`,
  pageRestore: (business: PublicBusinessId) => `${ADMIN_API_PREFIX}/${business}/pagina/restaurar`,
  // Cotizador de taquizas (solo administradores; REQ-F-046).
  quote: (business: PublicBusinessId) => `${ADMIN_API_PREFIX}/${business}/cotizador`,
  quoteCalculations: (business: PublicBusinessId) => `${ADMIN_API_PREFIX}/${business}/cotizador/calculos`,
  // Control del bot (solo administradores; REQ-F-043).
  bot: `${ADMIN_API_PREFIX}/bot`,
  botSwitch: `${ADMIN_API_PREFIX}/bot/interruptor`,
  botBlocks: `${ADMIN_API_PREFIX}/bot/bloqueos`,
  botUnblock: (id: number) => `${ADMIN_API_PREFIX}/bot/bloqueos/${id}/quitar`,
  botBlockReached: (token: string) => `${ADMIN_API_PREFIX}/bot/topes/${encodeURIComponent(token)}/bloquear`,
});

const businessId = z.enum(PUBLIC_BUSINESS_IDS);
const isoDate = z.string().min(1);
const id = z.number().int().positive();

// --- Acceso -----------------------------------------------------------------------

export const loginRequestSchema = z.object({ username: z.string().max(200), password: z.string().max(1024) });
export type LoginRequest = z.infer<typeof loginRequestSchema>;

/** Roles (copia de `ROLES` de core; una prueba de `api/` comprueba que coinciden). `gerente`: REQ-F-049; `cocina`: REQ-F-052; `cajero`: REQ-F-056. */
export const USER_ROLES = Object.freeze(['admin', 'editor', 'gerente', 'cocina', 'cajero'] as const);
export type UserRole = (typeof USER_ROLES)[number];
/** Roles que usan el inventario (REQ-F-049, PV-1; REQ-F-052, cocina): solo para la interfaz; la autoridad es la API. */
export const INVENTORY_ROLES: readonly UserRole[] = Object.freeze(['admin', 'gerente', 'cocina']);
/** Roles que gestionan todo el inventario y ven sus costos (REQ-F-052, RN-T4-8): solo para la interfaz. */
export const INVENTORY_MANAGER_ROLES: readonly UserRole[] = Object.freeze(['admin', 'gerente']);
/** Roles con el menú «Ventas» (REQ-F-056, RF-9): solo para la interfaz; la autoridad es la API. */
export const SALES_ROLES: readonly UserRole[] = Object.freeze(['admin', 'gerente', 'cajero']);
/** Roles que anulan, ven costos, pendientes y enlaces, y consultan cualquier día (REQ-F-056): solo para la interfaz. */
export const SALES_MANAGER_ROLES: readonly UserRole[] = Object.freeze(['admin', 'gerente']);
/** Roles que operan la caja: apertura, movimientos y corte Z ciego (REQ-F-057, DT-T2-16): solo para la interfaz. */
export const CASH_ROLES: readonly UserRole[] = Object.freeze(['admin', 'gerente', 'cajero']);
/** Roles con el corte X, el historial de cortes, «Fuera de corte», el catálogo y el fondo (REQ-F-057): solo para la interfaz. */
export const CASH_MANAGER_ROLES: readonly UserRole[] = Object.freeze(['admin', 'gerente']);

export const adminUserSchema = z.object({
  id,
  name: z.string(),
  role: z.enum(USER_ROLES),
  /** Negocios en los que puede editar (el administrador, todos; el gerente y cocina, ninguno). */
  businesses: z.array(businessId),
});
export type AdminUser = z.infer<typeof adminUserSchema>;

/** 201 de `POST /sesion`. */
export const loginResponseSchema = z.object({
  session: z.object({ id: z.string().min(1), csrfToken: z.string().min(1) }),
  user: adminUserSchema,
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

/** 200 de `GET /sesion`. */
export const sessionResponseSchema = z.object({ user: adminUserSchema, csrfToken: z.string().min(1) });
export type SessionResponse = z.infer<typeof sessionResponseSchema>;

// --- Productos ----------------------------------------------------------------------

const optionalText = z.string().nullable().optional();
const optionalCents = z.number().int().nonnegative().nullable().optional();

export const adminProductSchema = z.object({
  id,
  business: businessId,
  category: z.enum(['platillo', 'bebida']),
  detailsType: z.enum(['chips', 'portion', 'variants']).nullable(),
  slug: z.string(),
  name: z.string(),
  // Campos de la combinación (los demás no aparecen). Precios en pesos ("45.00") y en centavos.
  description: optionalText,
  label: optionalText,
  price: optionalText,
  priceUnit: optionalText,
  image: z.object({ src: z.string(), alt: z.string(), width: z.number().int(), height: z.number().int() }).nullable().optional(),
  tone: optionalText,
  orderPrice: optionalText,
  orderQuantity: z.number().int().nullable().optional(),
  icon: optionalText,
  detailsLabel: optionalText,
  portion: optionalText,
  portionExtra: optionalText,
  chips: z.array(z.object({ text: z.string(), highlight: z.boolean() })).optional(),
  variants: z.array(z.object({ label: z.string(), price: z.string(), priceCents: z.number().int(), description: z.string(), available: z.boolean() })).optional(),
  priceCents: optionalCents,
  orderPriceCents: optionalCents,
  available: z.boolean(),
  position: z.number().int(),
  version: id,
  deleted: z.boolean(),
  deletedAt: isoDate.nullable(),
  createdAt: isoDate,
  updatedAt: isoDate,
  /** Último cambio (historial con autor): `id` null si fue la importación del sistema. */
  updatedBy: z.object({ id: z.number().int().nullable(), name: z.string() }).nullable(),
});
export type AdminProduct = z.infer<typeof adminProductSchema>;

/**
 * Frescura tras una escritura (RF-12): `confirmed` si landing-pages confirmó que la landing y el bot
 * ya tienen el cambio; `pending` si el aviso interno no respondió a tiempo (se reintenta en segundo
 * plano y la red de seguridad es de 60 s).
 */
export const freshnessSchema = z.enum(['confirmed', 'pending']);
export type Freshness = z.infer<typeof freshnessSchema>;

export const productResponseSchema = z.object({ product: adminProductSchema });
export const productWriteResponseSchema = z.object({ product: adminProductSchema, meta: z.object({ freshness: freshnessSchema }) });
export const productListResponseSchema = z.object({ products: z.array(adminProductSchema) });
export const productListWriteResponseSchema = z.object({ products: z.array(adminProductSchema), meta: z.object({ freshness: freshnessSchema }) });

/** Campo del formulario de una combinación (descriptor que sale de core, `productFormLeaves`). */
export const productFormFieldSchema = z.object({
  name: z.string(),
  group: z.enum(['main', 'image', 'chips', 'variants']),
  slot: z.number().int().nonnegative().optional(),
  kind: z.enum(['text', 'price', 'int', 'bool', 'enum', 'icon', 'imageSrc']),
  label: z.string(),
  max: z.number().int().optional(),
  min: z.number().int().optional(),
  optional: z.boolean().optional(),
  options: z.array(z.string()).optional(),
});
export type ProductFormField = z.infer<typeof productFormFieldSchema>;

export const productFieldsResponseSchema = z.object({
  category: z.enum(['platillo', 'bebida']),
  detailsType: z.enum(['chips', 'portion', 'variants']).nullable(),
  /** Campos del alta (sin "Disponible": un producto nuevo se crea no disponible). */
  create: z.array(productFormFieldSchema),
  /** Campos de la edición (con "Disponible"). */
  update: z.array(productFormFieldSchema),
});
export type ProductFieldsResponse = z.infer<typeof productFieldsResponseSchema>;

// --- Usuarios y cuenta propia (REQ-F-040) ---------------------------------------------

/**
 * Límites de los campos de usuario, solo para los textos de ayuda del admin: la regla está en core
 * (`validateUserData`, `validatePasswordPair`) y la API responde 422 con `fields`. Las longitudes se
 * cuentan en caracteres, no en unidades UTF-16 (por eso el admin no usa `minlength` ni `maxlength`).
 */
export const USER_LIMITS = Object.freeze({ usernameMax: 60, displayNameMax: 60, passwordMin: 12, passwordMax: 256 });

/** Usuario gestionado. Nunca lleva `sessionVersion`, hashes ni contraseñas. */
export const managedUserSchema = z.object({
  id,
  username: z.string(),
  displayName: z.string(),
  role: z.enum(USER_ROLES),
  /** Negocios asignados (editor); vacío para el administrador, que los tiene todos, y para el gerente y cocina. */
  businesses: z.array(businessId),
  active: z.boolean(),
  /** ISO con la zona del negocio; null si nunca entró. */
  lastLoginAt: isoDate.nullable(),
  createdAt: isoDate,
  updatedAt: isoDate,
});
export type ManagedUser = z.infer<typeof managedUserSchema>;

export const userListResponseSchema = z.object({ users: z.array(managedUserSchema) });
export const userResponseSchema = z.object({ user: managedUserSchema });
/**
 * Respuesta de una escritura sobre un usuario existente. `ownSessionClosed` es true si el usuario
 * afectado es el de la sesión y sus sesiones se cerraron (se degradó, se desactivó o se restableció la
 * contraseña): el admin borra su cookie y vuelve al acceso.
 */
export const userWriteResponseSchema = z.object({ user: managedUserSchema, meta: z.object({ ownSessionClosed: z.boolean() }) });
export type UserWriteResponse = z.infer<typeof userWriteResponseSchema>;
/** 200 de `POST /cuenta/contrasena`: la sesión nueva del navegador actual (las demás se cerraron). */
export const passwordChangeResponseSchema = loginResponseSchema;
export type PasswordChangeResponse = LoginResponse;

/** Cuerpos de las peticiones (forma; las reglas las aplica la API con core). Lista cerrada de campos. */
export interface UserDataRequest {
  username: string;
  displayName: string;
  role: string;
  businesses: string[];
}
export interface PasswordPairRequest {
  password: string;
  passwordConfirmation: string;
}
export type UserCreateRequest = UserDataRequest & PasswordPairRequest;
export type UserUpdateRequest = UserDataRequest;
export type UserPasswordRequest = PasswordPairRequest;
export interface PasswordChangeRequest extends PasswordPairRequest {
  currentPassword: string;
}

// --- Control del bot (REQ-F-043) --------------------------------------------------------

/**
 * Listas cerradas del control del bot: las copia de core porque el admin no puede importarlo; una
 * prueba de `api/` comprueba que no se desincronizan. Las reglas están solo en core y la API responde
 * 422 con `fields`. El contrato nunca lleva el número completo, su seudónimo ni el id de la clave.
 */
export const BOT_MANUAL_DURATIONS = ['24h', '7d', '30d', 'permanente'] as const;
export type BotManualDuration = (typeof BOT_MANUAL_DURATIONS)[number];
export const BOT_DEFAULT_DURATION: BotManualDuration = '7d';
export const BOT_REASON_MAX = 200;
export const BOT_REACHED_CAPS = ['orders', 'messages', 'cooldown', 'burst', 'minute'] as const;
export const BOT_BLOCK_ORIGINS = ['tope', 'repeticion', 'manual'] as const;
export const BOT_USAGE_COUNTERS = ['templates_day', 'templates_month', 'outbound_day', 'outbound_month', 'budget'] as const;
export const BOT_PROVIDER_IDS = ['meta', 'twilio'] as const;

export const botControlStateSchema = z.object({
  paused: z.boolean(),
  /** ISO con la zona del negocio; null si nunca se cambió. */
  changedAt: isoDate.nullable(),
  changedByName: z.string().nullable(),
  reason: z.string().nullable(),
});
export type BotControlState = z.infer<typeof botControlStateSchema>;

export const botStateSchema = z.object({
  /** El bot realmente en marcha en la API; `provider` null: desactivado. */
  status: z.object({ enabled: z.boolean(), provider: z.enum(BOT_PROVIDER_IDS).nullable() }),
  control: botControlStateSchema,
  usage: z.object({
    day: z.string(),
    month: z.string(),
    timeZone: z.string(),
    /** Solo lectura. `budget` va en micro-USD; el resto, en unidades. */
    counters: z.array(z.object({ id: z.enum(BOT_USAGE_COUNTERS), used: z.number(), limit: z.number(), reached: z.boolean() })),
  }),
  /** "Alcanzaron un tope hoy": en memoria de la API. `token` es opaco y de un solo uso. */
  reached: z.array(z.object({ token: z.string(), masked: z.string(), cap: z.enum(BOT_REACHED_CAPS), at: isoDate })),
  blocks: z.array(
    z.object({
      /** null: alta automática aún sin guardar (`pending`), que no se puede quitar. */
      id: id.nullable(),
      pending: z.boolean(),
      masked: z.string(),
      origin: z.enum(BOT_BLOCK_ORIGINS),
      reason: z.string().nullable(),
      /** null: el sistema. */
      author: z.string().nullable(),
      since: isoDate,
      /** null: permanente. */
      until: isoDate.nullable(),
    }),
  ),
  /** false: la API no tiene la clave de la lista negra y no acepta altas. */
  canBlock: z.boolean(),
  /** Bloqueos vigentes que siguen con la clave anterior (rotación). */
  previousKeyBlocks: z.number().int().nonnegative(),
  /** false: la base falló y esto es la última copia conocida. */
  storeHealthy: z.boolean(),
});
export type BotState = z.infer<typeof botStateSchema>;

export const botStateResponseSchema = z.object({ bot: botStateSchema });
export const botControlResponseSchema = z.object({ control: botControlStateSchema });
/** 201 de un alta y 200 de una baja: solo el número enmascarado. */
export const botBlockResponseSchema = z.object({ block: z.object({ masked: z.string() }) });
export type BotBlockResponse = z.infer<typeof botBlockResponseSchema>;

/** Cuerpos de las peticiones (forma; las reglas las aplica la API con core). Lista cerrada de campos. */
export interface BotSwitchRequest {
  paused: boolean;
  reason?: string;
}
export interface BotReachedBlockRequest {
  duration: string;
  reason?: string;
}
/** El teléfono solo viaja en este cuerpo: nunca en una URL, en un log ni en una respuesta. */
export interface BotBlockRequest extends BotReachedBlockRequest {
  phone: string;
}

// --- Errores --------------------------------------------------------------------------

/** 422: errores por campo (la clave '' es un error general). */
export const validationErrorSchema = z.object({
  error: z.object({ code: z.literal('VALIDATION_FAILED'), message: z.string(), fields: z.record(z.string(), z.string()) }),
});

/** 409: versión vigente del producto, quién y cuándo. */
export const conflictErrorSchema = z.object({
  error: z.object({
    code: z.literal('VERSION_CONFLICT'),
    message: z.string(),
    current: z.object({ id, version: id, updatedAt: isoDate, updatedBy: z.string().nullable() }),
  }),
});

/** 409: la operación dejaría sin administradores activos (D-7 de REQ-F-007; REQ-F-040). */
export const lastAdminErrorSchema = z.object({ error: z.object({ code: z.literal('LAST_ADMIN'), message: z.string() }) });
