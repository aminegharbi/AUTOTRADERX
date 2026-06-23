import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import type {
  Vehicle,
  Dealer,
  Lead,
  User,
  AIVehicleData,
  DashboardStats,
  SalesPoint,
  InventoryByMakePoint,
  VehicleStatus,
  MarketComparison,
  VehicleBrand,
  VehicleModel,
  CatalogBrand,
  CatalogMatch,
} from '@/types';
import {
  MOCK_VEHICLES,
  MOCK_DEALER,
  MOCK_LEADS,
  MOCK_STATS,
  MOCK_SALES,
  MOCK_INVENTORY_BY_MAKE,
  MOCK_USER,
  MOCK_AI_VEHICLE,
  buildMarketComparison,
} from './mocks';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/v1';

export const api = axios.create({
  baseURL,
  timeout: 20000,
});

api.interceptors.request.use(config => {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  (err: AxiosError) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      const currentToken = localStorage.getItem('access_token');
      localStorage.removeItem('access_token');
      // Only force-redirect when a REAL token expired (session ended).
      // Skip redirect for demo-token or no-token (demo/fallback mode)
      // so that withFallback() can serve mock data without interruption.
      const isRealToken = currentToken && currentToken !== 'demo-token' && currentToken !== 'demo';
      if (isRealToken && !window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  },
);

/**
 * Returns true when the user is browsing in demo/offline mode
 * (no real JWT — just the auto-provisioned "demo-token").
 */
function isDemoMode(): boolean {
  if (typeof window === 'undefined') return true;
  const token = localStorage.getItem('access_token');
  return !token || token === 'demo-token';
}

/** Check if a value is "empty" (null, undefined, empty array, or empty items array). */
function isEmpty(val: unknown): boolean {
  if (val == null) return true;
  if (Array.isArray(val) && val.length === 0) return true;
  if (typeof val === 'object' && val !== null) {
    const obj = val as Record<string, unknown>;
    // { items: [], total: 0 } pattern
    if (Array.isArray(obj.items) && obj.items.length === 0) return true;
  }
  return false;
}

/**
 * Wrapper that tries the real API; if it fails (network, 404, 5xx), falls
 * back to mock data so the UI remains demoable without the backend.
 * In demo mode, also falls back when the API returns empty data.
 */
async function withFallback<T>(
  call: () => Promise<T>,
  fallback: T | (() => T),
): Promise<T> {
  const resolve = () =>
    typeof fallback === 'function' ? (fallback as () => T)() : fallback;
  try {
    const result = await call();
    // In demo mode, prefer mock data over empty real responses
    if (isDemoMode() && isEmpty(result)) return resolve();
    return result;
  } catch {
    return resolve();
  }
}

// ─── Vehicles ───────────────────────────────────────────────
export interface VehicleSearchParams {
  q?: string;
  make?: string[];
  body_type?: string[];
  fuel_type?: string[];
  transmission?: string[];
  min_price?: number;
  max_price?: number;
  min_year?: number;
  max_year?: number;
  max_mileage?: number;
  status?: VehicleStatus[];
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'mileage_asc' | 'year_desc';
  page?: number;
  page_size?: number;
}

export const vehiclesApi = {
  list: (params: VehicleSearchParams = {}) =>
    withFallback<{ items: Vehicle[]; total: number }>(
      async () => {
        const { data } = await api.get('/vehicles', { params });
        return Array.isArray(data) ? { items: data, total: data.length } : data;
      },
      () => filterMockVehicles(params),
    ),
  get: (id: string) =>
    withFallback<Vehicle | null>(
      async () => (await api.get(`/vehicles/${id}`)).data,
      () => MOCK_VEHICLES.find(v => v.id === id) || MOCK_VEHICLES[0],
    ),
  create: (payload: Partial<Vehicle>) =>
    api.post<Vehicle>('/vehicles', payload).then(r => r.data),
  update: (id: string, payload: Partial<Vehicle>) =>
    api.patch<Vehicle>(`/vehicles/${id}`, payload).then(r => r.data),
  remove: (id: string) => api.delete(`/vehicles/${id}`),
};

// ─── AI ─────────────────────────────────────────────────────
export const aiApi = {
  scanFromImage: async (file: File, hint?: string): Promise<AIVehicleData> => {
    const form = new FormData();
    form.append('file', file);
    if (hint) form.append('hint', hint);
    return withFallback<AIVehicleData>(
      async () =>
        (
          await api.post('/ai/vision/scan', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
          })
        ).data,
      () => MOCK_AI_VEHICLE,
    );
  },
  suggestPrice: async (payload: Partial<Vehicle>) =>
    withFallback<{ suggested: number; min: number; max: number }>(
      async () => (await api.post('/ai/pricing/suggest', payload)).data,
      () => ({
        suggested: MOCK_AI_VEHICLE.ai_suggested_price || 175_000,
        min: MOCK_AI_VEHICLE.ai_min_price || 165_000,
        max: MOCK_AI_VEHICLE.ai_max_price || 190_000,
      }),
    ),
  generateContent: async (payload: Partial<Vehicle>) =>
    withFallback<{ title: string; description: string; features: string[] }>(
      async () => (await api.post('/ai/content/generate', payload)).data,
      () => ({
        title: MOCK_AI_VEHICLE.title || 'Premium SUV — full options',
        description:
          MOCK_AI_VEHICLE.description ||
          'A flagship vehicle in pristine condition, fully loaded and ready to drive.',
        features: MOCK_AI_VEHICLE.features || [],
      }),
    ),
  /** Market price comparison for a given make/model/year/price. */
  marketComparison: async (payload: Partial<Vehicle>) =>
    withFallback<MarketComparison>(
      async () => (await api.post('/ai/pricing/market', payload)).data,
      () => buildMarketComparison(payload),
    ),
};

// ─── Auth ───────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ access_token: string; user: User }>('/auth/login', {
      email,
      password,
    }).then(r => r.data),
  register: (payload: {
    email: string;
    password: string;
    name: string;
    company_name: string;
  }) =>
    api.post<{ access_token: string; user: User }>('/auth/register', payload)
      .then(r => r.data),
  me: () =>
    withFallback<User>(
      async () => (await api.get('/auth/me')).data,
      () => MOCK_USER,
    ),
  logout: async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    if (typeof window !== 'undefined') localStorage.removeItem('access_token');
  },
};

// ─── Dealers ────────────────────────────────────────────────
export const dealersApi = {
  me: () =>
    withFallback<Dealer>(
      async () => (await api.get('/dealers/me')).data,
      () => MOCK_DEALER,
    ),
  update: (payload: Partial<Dealer>) =>
    api.patch<Dealer>('/dealers/me', payload).then(r => r.data),
};

// ─── CRM / Leads ────────────────────────────────────────────
export const leadsApi = {
  list: (params: { stage?: string; q?: string } = {}) =>
    withFallback<Lead[]>(
      async () => (await api.get('/crm/leads', { params })).data,
      () => MOCK_LEADS,
    ),
  update: (id: string, payload: Partial<Lead>) =>
    api.patch<Lead>(`/crm/leads/${id}`, payload).then(r => r.data),
};

// ─── Analytics ──────────────────────────────────────────────
export const analyticsApi = {
  stats: () =>
    withFallback<DashboardStats>(
      async () => (await api.get('/analytics/dashboard')).data,
      () => MOCK_STATS,
    ),
  sales: (range: '7d' | '30d' | '90d' = '30d') =>
    withFallback<SalesPoint[]>(
      async () =>
        (await api.get('/analytics/sales', { params: { range } })).data,
      () => MOCK_SALES,
    ),
  inventoryByMake: () =>
    withFallback<InventoryByMakePoint[]>(
      async () => (await api.get('/analytics/inventory/by-make')).data,
      () => MOCK_INVENTORY_BY_MAKE,
    ),
};

// ─── Catalog (brands + models w/ parent_group hierarchy) ───
export const catalogApi = {
  /** Full nested catalog used to populate Make / Model selects. */
  full: () =>
    withFallback<CatalogBrand[]>(
      async () => (await api.get('/brands/catalog')).data,
      () => [],
    ),
  /** All distinct parent groups (BYD Group, Geely Holding, Chery Group, …). */
  parentGroups: () =>
    withFallback<{ items: string[] }>(
      async () => (await api.get('/brands/parent-groups')).data,
      () => ({ items: [] }),
    ),
  brands: (params: { parent_group?: string; country?: string } = {}) =>
    withFallback<VehicleBrand[]>(
      async () => (await api.get('/brands', { params })).data,
      () => [],
    ),
  models: (brandIdOrSlug: string) =>
    withFallback<VehicleModel[]>(
      async () => (await api.get(`/brands/${brandIdOrSlug}/models`)).data,
      () => [],
    ),
  /** Resolve a raw (make, model) tuple to a canonical entry + parent_group walk. */
  match: (make: string, model?: string) =>
    withFallback<CatalogMatch | null>(
      async () => (await api.post('/catalog/match', { make, model })).data,
      () => null,
    ),
};

// ─── Local filter for mock list ─────────────────────────────
function filterMockVehicles(p: VehicleSearchParams) {
  let list = [...MOCK_VEHICLES];
  if (p.q) {
    const q = p.q.toLowerCase();
    list = list.filter(v =>
      `${v.make} ${v.model} ${v.year} ${v.title ?? ''}`.toLowerCase().includes(q),
    );
  }
  if (p.make?.length) list = list.filter(v => p.make!.includes(v.make));
  if (p.body_type?.length)
    list = list.filter(v => v.body_type && p.body_type!.includes(v.body_type));
  if (p.fuel_type?.length)
    list = list.filter(v => v.fuel_type && p.fuel_type!.includes(v.fuel_type));
  if (p.transmission?.length)
    list = list.filter(v => v.transmission && p.transmission!.includes(v.transmission));
  if (p.min_price != null) list = list.filter(v => v.price_aed >= p.min_price!);
  if (p.max_price != null) list = list.filter(v => v.price_aed <= p.max_price!);
  if (p.min_year != null) list = list.filter(v => v.year >= p.min_year!);
  if (p.max_year != null) list = list.filter(v => v.year <= p.max_year!);
  if (p.max_mileage != null)
    list = list.filter(v => (v.mileage_km ?? 0) <= p.max_mileage!);
  if (p.status?.length) list = list.filter(v => p.status!.includes(v.status));

  switch (p.sort) {
    case 'price_asc':  list.sort((a, b) => a.price_aed - b.price_aed); break;
    case 'price_desc': list.sort((a, b) => b.price_aed - a.price_aed); break;
    case 'mileage_asc':
      list.sort((a, b) => (a.mileage_km ?? 0) - (b.mileage_km ?? 0));
      break;
    case 'year_desc':  list.sort((a, b) => b.year - a.year); break;
    default:
      list.sort(
        (a, b) =>
          new Date(b.listed_at).getTime() - new Date(a.listed_at).getTime(),
      );
  }

  const total = list.length;
  const page = p.page ?? 1;
  const size = p.page_size ?? 24;
  const items = list.slice((page - 1) * size, page * size);
  return { items, total };
}

export { type AxiosRequestConfig };

