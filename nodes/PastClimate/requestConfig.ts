/**
 * Pure request builder shared by the n8n PastClimate node and unit tests.
 */
export type PastClimateOperation =
  | 'locationSearch'
  | 'locationNearest'
  | 'daily'
  | 'normals'
  | 'thresholds'
  | 'degreeDays'
  | 'sprayWindows'
  | 'solarVariability'
  | 'windRose'
  | 'insuranceExceedance'
  | 'logisticsLane';

export interface OperationRequestInput {
  baseUrl?: string;
  operation: PastClimateOperation;
  query?: string;
  lat?: number;
  lon?: number;
  location?: string;
  start?: string;
  end?: string;
  date?: string;
  days?: number;
  month?: number;
  units?: 'metric' | 'imperial';
  years?: number;
  hub?: number;
  variable?: 'rain' | 'heat' | 'cold' | 'wind';
  threshold?: number;
  degreeDayType?: 'hdd' | 'cdd' | 'gdd' | 'all';
  heavyRain?: number;
  highWind?: number;
  heat?: number;
  cold?: number;
}

function cleanBase(baseUrl?: string): string {
  return (baseUrl || 'https://api.pastclimate.com/v1').replace(/\/+$/, '');
}

function withParams(base: string, path: string, params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  }
  const s = qs.toString();
  return `${base}${path}${s ? `?${s}` : ''}`;
}

export function buildPastClimateRequest(input: OperationRequestInput): { method: 'GET'; url: string } {
  const base = cleanBase(input.baseUrl);
  const units = input.units || 'metric';
  switch (input.operation) {
    case 'locationSearch':
      return { method: 'GET', url: withParams(base, '/locations/search', { q: input.query }) };
    case 'locationNearest':
      return { method: 'GET', url: withParams(base, '/locations/nearest', { lat: input.lat, lon: input.lon }) };
    case 'daily':
      return {
        method: 'GET',
        url: withParams(base, '/daily', { location: input.location, start: input.start, end: input.end, units }),
      };
    case 'normals':
      return {
        method: 'GET',
        url: withParams(base, '/normals', { location: input.location, month: input.month, units }),
      };
    case 'thresholds':
      return {
        method: 'GET',
        url: withParams(base, '/thresholds', { location: input.location, start: input.start, end: input.end, units }),
      };
    case 'degreeDays':
      return {
        method: 'GET',
        url: withParams(base, '/degree-days', {
          location: input.location,
          start: input.start,
          end: input.end,
          type: input.degreeDayType || 'all',
          units,
        }),
      };
    case 'sprayWindows':
      return {
        method: 'GET',
        url: withParams(base, '/agriculture/spray-windows', {
          location: input.location,
          date: input.date,
          days: input.days ?? 1,
          units,
        }),
      };
    case 'solarVariability':
      return {
        method: 'GET',
        url: withParams(base, '/solar/variability', { location: input.location, years: input.years ?? 10 }),
      };
    case 'windRose':
      return {
        method: 'GET',
        url: withParams(base, '/wind/rose', { location: input.location, hub: input.hub ?? 100, years: input.years ?? 10 }),
      };
    case 'insuranceExceedance':
      return {
        method: 'GET',
        url: withParams(base, '/insurance/exceedance', {
          location: input.location,
          variable: input.variable || 'rain',
          threshold: input.threshold,
        }),
      };
    case 'logisticsLane':
      return {
        method: 'GET',
        url: withParams(base, '/logistics/lane', {
          location: input.location,
          heavy_rain: input.heavyRain,
          high_wind: input.highWind,
          heat: input.heat,
          cold: input.cold,
        }),
      };
  }
}
