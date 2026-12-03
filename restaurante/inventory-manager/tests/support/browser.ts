import { JSDOM } from 'jsdom';

import { createAdminApiClient } from '@restaurante/contracts';

import { createInventoryApp } from '../../src/app.ts';
import { loadInventoryConfig } from '../../src/config.ts';
import { startApiDouble, type ApiDouble, type DoubleUser } from './api-double.ts';
import { listenLocal } from './http.ts';
import { recordingLogger } from './logger.ts';

/**
 * Admin nuevo contra el doble de la API, y un "navegador" mínimo: guarda las cookies, envía Origin y
 * Sec-Fetch-Site como un navegador del mismo origen y nunca sigue redirecciones (las pruebas las
 * comprueban).
 */

export const ANA: DoubleUser = { username: 'ana', password: 'clave-de-ana-123', user: { id: 1, name: 'Ana Admin', role: 'admin', businesses: ['molotes', 'birria'] } };
export const ELI: DoubleUser = { username: 'eli', password: 'clave-de-eli-123', user: { id: 2, name: 'Eli Molotes', role: 'editor', businesses: ['molotes'] } };
/** Gerente (REQ-F-049): sin negocios; solo el inventario. */
export const GEMA: DoubleUser = { username: 'gema', password: 'clave-de-gema-123', user: { id: 3, name: 'Gema Gerente', role: 'gerente', businesses: [] } };
/** Cocina/Producción (REQ-F-052): sin negocios; existencias, Por reordenar y recetas, sin costos. */
export const CORA: DoubleUser = { username: 'cora', password: 'clave-de-cora-123', user: { id: 4, name: 'Cora Cocina', role: 'cocina', businesses: [] } };

export interface Harness {
  url: string;
  api: ApiDouble;
  logger: ReturnType<typeof recordingLogger>;
  browser(): Browser;
}

export async function startInventory({
  products = [],
  env = {},
  apiUrl,
  apiTimeoutMs = 2000,
  users = [ANA, ELI],
}: { products?: Parameters<typeof startApiDouble>[1]; env?: Record<string, string>; apiUrl?: string; apiTimeoutMs?: number; users?: DoubleUser[] } = {}): Promise<Harness> {
  const api = await startApiDouble(users, products);
  const logger = recordingLogger();
  const config = loadInventoryConfig({ NODE_ENV: 'test', API_INTERNAL_URL: apiUrl ?? api.url, ...env });
  const client = createAdminApiClient({ baseUrl: config.apiInternalUrl, timeoutMs: apiTimeoutMs });
  const { url } = await listenLocal(createInventoryApp({ config, api: client, logger }));
  return { url, api, logger, browser: () => new Browser(url) };
}

export class Browser {
  readonly url: string;
  readonly cookies = new Map<string, string>();
  /** Cabeceras extra en todas las peticiones (p. ej. las de un proxy). */
  readonly headers: Record<string, string> = {};

  constructor(url: string) {
    this.url = url;
  }

  private store(response: Response): void {
    for (const line of response.headers.getSetCookie()) {
      const [pair = ''] = line.split(';');
      const index = pair.indexOf('=');
      const name = pair.slice(0, index);
      const value = pair.slice(index + 1);
      if (value === '' || /expires=Thu, 01 Jan 1970/i.test(line)) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }

  private cookieHeader(): Record<string, string> {
    return this.cookies.size > 0 ? { cookie: [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ') } : {};
  }

  async get(path: string, headers: Record<string, string> = {}): Promise<Response> {
    const response = await fetch(`${this.url}${path}`, { redirect: 'manual', headers: { ...this.headers, ...this.cookieHeader(), ...headers } });
    this.store(response);
    return response;
  }

  async post(path: string, fields: Record<string, string>, headers: Record<string, string> = {}): Promise<Response> {
    const response = await fetch(`${this.url}${path}`, {
      method: 'POST',
      redirect: 'manual',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        origin: this.url,
        'sec-fetch-site': 'same-origin',
        ...this.headers,
        ...this.cookieHeader(),
        ...headers,
      },
      body: new URLSearchParams(fields).toString(),
    });
    this.store(response);
    return response;
  }

  /** POST con el cuerpo tal cual (p. ej. el FormData de un formulario, con campos repetidos si los hay). */
  async postBody(path: string, body: URLSearchParams): Promise<Response> {
    const response = await fetch(`${this.url}${path}`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'content-type': 'application/x-www-form-urlencoded', origin: this.url, 'sec-fetch-site': 'same-origin', ...this.headers, ...this.cookieHeader() },
      body: body.toString(),
    });
    this.store(response);
    return response;
  }

  async login(user: DoubleUser, next?: string): Promise<Response> {
    return this.post('/acceso', { username: user.username, password: user.password, ...(next ? { next } : {}) });
  }
}

/** Campos de un formulario como los enviaría el navegador (casillas y radios, solo si están marcados). */
export function formFields(html: string, selector: string): Record<string, string> {
  const { document } = new JSDOM(html).window;
  const form = document.querySelector(selector);
  if (!form) throw new Error(`No se encontró ${selector}`);
  const fields: Record<string, string> = {};
  for (const element of form.querySelectorAll<HTMLInputElement>('input[name], select[name], textarea[name]')) {
    if ((element.type === 'checkbox' || element.type === 'radio') && !element.checked) continue;
    fields[element.name] = element.value;
  }
  return fields;
}

export const dom = (html: string): Document => new JSDOM(html).window.document;
