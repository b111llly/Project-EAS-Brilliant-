'use client';

import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import type { DataSource, RouteResult, Stop } from '@/lib/types';
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  JATIM_BOUNDS,
  JATIM_REGION_VIEWS,
} from '@/lib/data/jatimLocations';
import { BLUEPRINT_DEMO_GRAPH } from '@/lib/routing/fixtures';
import { geoJsonToLatLng } from '@/lib/routing/validation';

export type MapViewProps = {
  dataSource: DataSource;
  stops: Stop[];
  addMode: 'start' | 'destination';
  orderedResult: RouteResult | null;
  greedyResult: RouteResult | null;
  onMapClick: (lat: number, lng: number) => void;
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
};

function createMarkerIcon(label: string, isStart: boolean): L.DivIcon {
  const bg = isStart ? '#059669' : '#1e40af';
  const ring = isStart ? '#a7f3d0' : '#bfdbfe';
  return L.divIcon({
    className: 'multiroute-marker-icon',
    html: `<div style="
      display:flex;align-items:center;justify-content:center;
      width:30px;height:30px;border-radius:9999px;
      background:${bg};color:#ffffff;font-weight:700;font-size:13px;
      border:3px solid ${ring};box-shadow:0 2px 6px rgba(15,23,42,0.35);
    ">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
  });
}

function ClickHandler({
  onMapClick,
}: {
  onMapClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onMapClick(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6))
      );
    },
  });
  return null;
}

function CameraController({
  selectedRegionId,
  stops,
  orderedResult,
  greedyResult,
}: {
  selectedRegionId: string;
  stops: Stop[];
  orderedResult: RouteResult | null;
  greedyResult: RouteResult | null;
}) {
  const map = useMap();

  useEffect(() => {
    const region = JATIM_REGION_VIEWS.find((r) => r.id === selectedRegionId);
    if (region) {
      map.flyTo(region.center, region.zoom, { duration: 0.7 });
    }
  }, [map, selectedRegionId]);

  useEffect(() => {
    const pts: [number, number][] = [];
    if (orderedResult) {
      orderedResult.legs.forEach((leg) => {
        geoJsonToLatLng(leg.geometry).forEach((p) => pts.push(p));
      });
    }
    if (greedyResult) {
      greedyResult.legs.forEach((leg) => {
        geoJsonToLatLng(leg.geometry).forEach((p) => pts.push(p));
      });
    }
    if (pts.length >= 2) {
      const bounds = L.latLngBounds(pts);
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
    } else if (stops.length >= 2) {
      const bounds = L.latLngBounds(stops.map((s) => [s.lat, s.lng]));
      map.fitBounds(bounds, { padding: [56, 56], maxZoom: 15 });
    }
  }, [map, orderedResult, greedyResult, stops]);

  return null;
}

function DemoSvgGraphView({
  orderedResult,
  greedyResult,
}: {
  orderedResult: RouteResult | null;
  greedyResult: RouteResult | null;
}) {
  const nodeMap = useMemo(
    () => new Map(BLUEPRINT_DEMO_GRAPH.nodes.map((n) => [n.id, n])),
    []
  );

  const orderedPairs = useMemo(() => {
    const set = new Set<string>();
    if (!orderedResult) return set;
    for (let i = 0; i < orderedResult.order.length - 1; i++) {
      const a = orderedResult.order[i];
      const b = orderedResult.order[i + 1];
      set.add(`${a}-${b}`);
      set.add(`${b}-${a}`);
    }
    return set;
  }, [orderedResult]);

  const greedyPairs = useMemo(() => {
    const set = new Set<string>();
    if (!greedyResult) return set;
    for (let i = 0; i < greedyResult.order.length - 1; i++) {
      const a = greedyResult.order[i];
      const b = greedyResult.order[i + 1];
      set.add(`${a}-${b}`);
      set.add(`${b}-${a}`);
    }
    return set;
  }, [greedyResult]);

  return (
    <div
      className="flex h-full min-h-[45vh] flex-col items-center justify-between rounded-xl border border-amber-300 bg-amber-50/40 p-4"
      data-testid="demo-svg-graph"
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-amber-200 px-3 py-1 text-xs font-bold text-amber-950">
          DEMO DATA — Graph Offline (Tanpa Tile OSM / OSRM)
        </span>
        <div className="flex items-center gap-4 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-6 rounded bg-blue-600" />
            Sesuai Urutan (Biru)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-6 rounded border-b-2 border-dashed border-orange-600" />
            Greedy (Jingga)
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 560 360"
        className="my-2 h-full max-h-[420px] w-full max-w-[640px]"
        role="img"
        aria-label="Visualisasi graph fixture demo offline S, A, B, C"
      >
        {/* Base edges */}
        {BLUEPRINT_DEMO_GRAPH.edges.map((edge) => {
          const from = nodeMap.get(edge.from)!;
          const to = nodeMap.get(edge.to)!;
          const key = `${edge.from}-${edge.to}`;
          const isOrd = orderedPairs.has(key);
          const isGrd = greedyPairs.has(key);
          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2;

          return (
            <g key={key}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="#cbd5e1"
                strokeWidth={4}
              />
              {isOrd && (
                <line
                  x1={from.x}
                  y1={from.y - 4}
                  x2={to.x}
                  y2={to.y - 4}
                  stroke="#2563eb"
                  strokeWidth={5}
                  strokeLinecap="round"
                />
              )}
              {isGrd && (
                <line
                  x1={from.x}
                  y1={from.y + 4}
                  x2={to.x}
                  y2={to.y + 4}
                  stroke="#ea580c"
                  strokeWidth={5}
                  strokeDasharray="10 6"
                  strokeLinecap="round"
                />
              )}
              <rect
                x={midX - 28}
                y={midY - 12}
                width={56}
                height={22}
                rx={6}
                fill="#ffffff"
                stroke="#94a3b8"
              />
              <text
                x={midX}
                y={midY + 3}
                textAnchor="middle"
                className="fill-slate-800 text-[11px] font-semibold"
              >
                {(edge.weight / 1000).toFixed(1)} km
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {BLUEPRINT_DEMO_GRAPH.nodes.map((node, idx) => {
          const isStart = idx === 0;
          return (
            <g key={node.id}>
              <circle
                cx={node.x}
                cy={node.y}
                r={24}
                fill={isStart ? '#059669' : '#1e40af'}
                stroke="#ffffff"
                strokeWidth={4}
              />
              <text
                x={node.x}
                y={node.y + 5}
                textAnchor="middle"
                className="fill-white text-sm font-bold"
              >
                {node.id}
              </text>
              <text
                x={node.x}
                y={node.y + 42}
                textAnchor="middle"
                className="fill-slate-800 text-xs font-semibold"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <p className="text-center text-xs text-slate-600 dark:text-slate-400">
        Matriks jarak dihitung menggunakan <strong>Dijkstra lokal</strong> pada
        graph sintetis (S–A=4km, S–B=1km, B–A=3km, B–C=2km, C–A=1km). Data ini
        terpisah dari jaringan jalan nyata OSRM.
      </p>
    </div>
  );
}

export function MapView({
  dataSource,
  stops,
  addMode,
  orderedResult,
  greedyResult,
  onMapClick,
  selectedRegionId,
  onSelectRegion,
}: MapViewProps) {
  if (dataSource === 'demo') {
    return (
      <DemoSvgGraphView
        orderedResult={orderedResult}
        greedyResult={greedyResult}
      />
    );
  }

  return (
    <div className="relative flex h-full min-h-[45vh] w-full flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 shadow-sm">
      {/* Bar Wilayah Jawa Timur & Status Klik */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <label
            htmlFor="jatim-region-select"
            className="font-semibold text-slate-700 dark:text-slate-300"
          >
            Area Jawa Timur:
          </label>
          <select
            id="jatim-region-select"
            value={selectedRegionId}
            onChange={(e) => onSelectRegion(e.target.value)}
            className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            {JATIM_REGION_VIEWS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-slate-700 dark:text-slate-300">
          <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-medium">
            Klik peta untuk tambah:{' '}
            <strong
              className={
                addMode === 'start' || stops.length === 0
                  ? 'text-emerald-700'
                  : 'text-blue-700'
              }
            >
              {addMode === 'start' || stops.length === 0
                ? 'Titik Awal (S)'
                : 'Titik Tujuan'}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-5 rounded bg-blue-600" />
            Urutan
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-5 rounded border-b-2 border-dashed border-orange-600" />
            Greedy
          </span>
        </div>
      </div>

      {/* Peta Leaflet OpenStreetMap Jawa Timur */}
      <div className="relative flex-1 min-h-[40vh]">
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={DEFAULT_ZOOM}
          minZoom={7}
          maxZoom={19}
          maxBounds={JATIM_BOUNDS}
          maxBoundsViscosity={0.4}
          className="h-full w-full"
          style={{ minHeight: '420px', height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <ClickHandler onMapClick={onMapClick} />
          <CameraController
            selectedRegionId={selectedRegionId}
            stops={stops}
            orderedResult={orderedResult}
            greedyResult={greedyResult}
          />

          {/* Polyline Mode Ordered (Biru Solid) */}
          {orderedResult?.legs.map((leg, i) => (
            <Polyline
              key={`ord-${leg.fromId}-${leg.toId}-${i}`}
              positions={geoJsonToLatLng(leg.geometry)}
              pathOptions={{
                color: '#2563eb',
                weight: 6,
                opacity: 0.8,
              }}
            />
          ))}

          {/* Polyline Mode Greedy (Jingga Putus-Putus) */}
          {greedyResult?.legs.map((leg, i) => (
            <Polyline
              key={`grd-${leg.fromId}-${leg.toId}-${i}`}
              positions={geoJsonToLatLng(leg.geometry)}
              pathOptions={{
                color: '#ea580c',
                weight: 5,
                opacity: 0.92,
                dashArray: '10, 8',
              }}
            />
          ))}

          {/* Markers */}
          {stops.map((stop, idx) => {
            const isStart = idx === 0;
            const markerLabel = isStart ? 'S' : String(idx);
            return (
              <Marker
                key={stop.id}
                position={[stop.lat, stop.lng]}
                icon={createMarkerIcon(markerLabel, isStart)}
              >
                <Popup>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900 dark:text-slate-100">
                      {isStart ? 'Titik Awal (S)' : `Tujuan #${idx}`}:{' '}
                      {stop.label}
                    </p>
                    <p className="mt-1 font-mono text-slate-600 dark:text-slate-400">
                      {stop.lat.toFixed(5)}, {stop.lng.toFixed(5)}
                    </p>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
