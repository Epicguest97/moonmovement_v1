import { API_BASE_URL } from '@/config';

/** A company from the startup register (DPIIT Startup India by default). */
export interface CompanySummary {
  slug: string;
  name: string;
  website: string | null;
  status: string | null;
  industry: string | null;
  sector: string | null;
  state: string;
  city: string;
  placeSlug: string;
  precision: 'city' | 'state';
  dpiitRecognised: boolean;
}

export interface Company extends CompanySummary {
  id: number;
  legalName: string | null;
  cin: string | null;
  services: string | null;
  source: string;
  sourceAsOf: string | null;
  place: PlaceSummary | null;
  placeCount: number;
  related: CompanySummary[];
}

export interface PlaceSummary {
  slug: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
  precision: 'city' | 'state';
}

export interface PlaceCount extends PlaceSummary {
  count: number;
}

export interface NameCount {
  name: string;
  count: number;
}

export interface PlaceDetail {
  place: PlaceSummary;
  count: number;
  withWebsite: number;
  rank: number | null;
  industries: NameCount[];
  statuses: NameCount[];
  nearby: (PlaceCount & { km: number })[];
  cities: PlaceCount[];
}

export interface RegisterStats {
  total: number;
  places: number;
  states: number;
  precision: Partial<Record<'city' | 'state', number>>;
  industries: NameCount[];
  asOf: string | null;
}

export interface CompanyPage {
  items: CompanySummary[];
  total: number;
  page: number;
  pages: number;
  limit: number;
}

async function get<T>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const qs = params
    ? '?' +
      Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';
  const res = await fetch(`${API_BASE_URL}${path}${qs}`);
  if (res.status === 404) throw new NotFoundError();
  if (!res.ok) throw new Error(`Server responded ${res.status}`);
  return res.json();
}

export class NotFoundError extends Error {
  constructor() {
    super('Not found');
  }
}

export const registerApi = {
  stats: () => get<RegisterStats>('/companies/stats'),
  places: (industry?: string) => get<PlaceCount[]>('/places', { industry }),
  place: (slug: string) => get<PlaceDetail>(`/places/${encodeURIComponent(slug)}`),
  companies: (params: { q?: string; industry?: string; place?: string; state?: string; page?: number; limit?: number }) =>
    get<CompanyPage>('/companies', params),
  company: (slug: string) => get<Company>(`/companies/${encodeURIComponent(slug)}`),
};

/** Indian digit grouping: 4,53,192 */
export const fmt = (n: number | null | undefined) => (n ?? 0).toLocaleString('en-IN');

export const formatAsOf = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : null;

export const hostOf = (url: string | null) => {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
};
