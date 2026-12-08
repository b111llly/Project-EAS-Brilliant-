import type { Matrix, Stop } from '@/lib/types';

export class OsrmError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'OsrmError';
    this.status = status;
    this.code = code;
  }
}

const DEFAULT_TIMEOUT_MS = 10000;

function getOsrmBaseUrl(): string {
  const raw = process.env.OSRM_BASE_URL || 'https://router.project-osrm.org';
  return raw.replace(/\/+$/, '');
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'MultiRoute-Academic-Project/1.0',
      },
      cache: 'no-store',
    });
    return res;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new OsrmError(
        504,
        'UPSTREAM_TIMEOUT',
        'Permintaan ke routing engine OSRM melebihi batas waktu (10 detik).'
      );
    }
    throw new OsrmError(
      502,
      'UPSTREAM_UNREACHABLE',
      'Gagal menghubungi routing engine OSRM. Periksa koneksi internet atau gunakan Mode Demo Offline.'
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchOsrmMatrix(stops: Stop[]): Promise<{
  distancesM: Matrix;
  durationsS: Matrix;
}> {
  const baseUrl = getOsrmBaseUrl();
  const coords = stops.map((s) => `${s.lng},${s.lat}`).join(';');
  const url = `${baseUrl}/table/v1/driving/${coords}?annotations=distance,duration`;

  const res = await fetchWithTimeout(url);

  if (res.status === 429) {
    throw new OsrmError(
      429,
      'RATE_LIMITED',
      'Batas permintaan ke server OSRM publik tercapai. Tunggu sebentar atau gunakan Mode Demo Offline.'
    );
  }

  if (!res.ok) {
    throw new OsrmError(
      502,
      'UPSTREAM_ERROR',
      `Routing engine OSRM mengembalikan status HTTP ${res.status}.`
    );
  }

  const data = (await res.json()) as {
    code?: string;
    distances?: (number | null)[][];
    durations?: (number | null)[][];
    message?: string;
  };

  if (data.code !== 'Ok') {
    throw new OsrmError(
      422,
      'NO_ROUTE',
      data.message || 'OSRM tidak dapat menghitung matriks jarak untuk titik yang dipilih.'
    );
  }

  const n = stops.length;
  if (
    !Array.isArray(data.distances) ||
    data.distances.length !== n ||
    data.distances.some((row) => !Array.isArray(row) || row.length !== n)
  ) {
    throw new OsrmError(
      502,
      'INVALID_MATRIX',
      'OSRM tidak mengembalikan matriks jarak (distances) yang valid. Jangan gunakan duration sebagai pengganti jarak.'
    );
  }

  if (
    !Array.isArray(data.durations) ||
    data.durations.length !== n ||
    data.durations.some((row) => !Array.isArray(row) || row.length !== n)
  ) {
    throw new OsrmError(
      502,
      'INVALID_DURATIONS',
      'OSRM tidak mengembalikan matriks durasi yang valid.'
    );
  }

  return {
    distancesM: data.distances,
    durationsS: data.durations,
  };
}

export async function fetchOsrmRoute(
  from: Stop,
  to: Stop
): Promise<{
  distanceM: number;
  durationS: number;
  geometry: [number, number][];
}> {
  const baseUrl = getOsrmBaseUrl();
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const url = `${baseUrl}/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=false`;

  const res = await fetchWithTimeout(url);

  if (res.status === 429) {
    throw new OsrmError(
      429,
      'RATE_LIMITED',
      'Batas permintaan ke server OSRM publik tercapai. Tunggu sebentar atau gunakan Mode Demo Offline.'
    );
  }

  if (!res.ok) {
    throw new OsrmError(
      502,
      'UPSTREAM_ERROR',
      `Routing engine OSRM mengembalikan status HTTP ${res.status}.`
    );
  }

  const data = (await res.json()) as {
    code?: string;
    message?: string;
    routes?: {
      distance?: number;
      duration?: number;
      geometry?: {
        type?: string;
        coordinates?: [number, number][];
      };
    }[];
  };

  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new OsrmError(
      422,
      'NO_ROUTE',
      data.message || 'Tidak ditemukan rute jalan antara titik yang dipilih.'
    );
  }

  const route = data.routes[0];
  if (
    typeof route.distance !== 'number' ||
    !Number.isFinite(route.distance) ||
    typeof route.duration !== 'number' ||
    !Number.isFinite(route.duration) ||
    !route.geometry ||
    !Array.isArray(route.geometry.coordinates) ||
    route.geometry.coordinates.length < 2
  ) {
    throw new OsrmError(
      502,
      'INVALID_ROUTE_GEOMETRY',
      'Geometri atau jarak rute dari OSRM tidak valid.'
    );
  }

  return {
    distanceM: route.distance,
    durationS: route.duration,
    geometry: route.geometry.coordinates,
  };
}
