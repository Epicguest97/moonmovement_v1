import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { PlaceCount, fmt } from '@/lib/register';
import { cn } from '@/lib/utils';

interface StartupMapProps {
  places: PlaceCount[];
  selected?: string | null;
  onSelect?: (slug: string) => void;
  /** Fly to this place when it changes */
  focus?: { lat: number; lng: number; zoom?: number } | null;
  className?: string;
  /** Static mini-map: no zoom controls, no dragging */
  interactive?: boolean;
}

/**
 * Base map tiles. Defaults to OpenStreetMap's own tiles (no key, fine for modest traffic;
 * see operations.osmfoundation.org/policies/tiles). For heavy traffic, point VITE_MAP_TILE_URL
 * at a keyed provider and set VITE_MAP_TILE_ATTRIBUTION to its credit line.
 * OSM tiles are light; the .mm-map--osm class darkens them to the ink palette.
 */
const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  import.meta.env.VITE_MAP_TILE_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const DARKEN_TILES = !import.meta.env.VITE_MAP_TILE_URL;

const INDIA_BOUNDS = L.latLngBounds([6.5, 68], [35.7, 97.5]);
const GOLD = '#FFD447';
const SHU = '#E8553D';

/** Bubble radius in px: area grows with count, clamped so tiny places stay clickable */
const radiusFor = (count: number, max: number) => 5 + Math.sqrt(count / Math.max(max, 1)) * 34;

/**
 * India map with one bubble per place, sized by company count.
 * Places matched only to a state are drawn hollow and dashed: their position is approximate.
 */
const StartupMap = ({ places, selected, onSelect, focus, className, interactive = true }: StartupMapProps) => {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const moved = useRef(false);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // create the map once
  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, {
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      touchZoom: interactive,
      keyboard: interactive,
      attributionControl: true,
      minZoom: 4,
      maxZoom: 11,
      maxBounds: INDIA_BOUNDS.pad(0.35),
      preferCanvas: true,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
    });
    m.fitBounds(INDIA_BOUNDS, { padding: [10, 10] });
    L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTRIBUTION }).addTo(m);
    m.attributionControl.setPrefix(false);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    // the container may get its final size after mount: refit India until the user moves the map
    const container = el.current;
    const markMoved = () => (moved.current = true);
    container.addEventListener('pointerdown', markMoved, { once: true });
    container.addEventListener('wheel', markMoved, { once: true, passive: true });
    const ro = new ResizeObserver(() => {
      m.invalidateSize();
      if (!moved.current) m.fitBounds(INDIA_BOUNDS, { padding: [10, 10], animate: false });
    });
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      m.remove();
      map.current = null;
    };
  }, [interactive]);

  // draw bubbles
  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    const max = places.reduce((m, p) => Math.max(m, p.count), 0);
    // big first so small bubbles sit on top and stay clickable
    for (const p of [...places].sort((a, b) => b.count - a.count)) {
      const isSel = p.slug === selected;
      const approx = p.precision === 'state';
      const marker = L.circleMarker([p.lat, p.lng], {
        radius: radiusFor(p.count, max),
        color: isSel ? SHU : GOLD,
        weight: isSel ? 2.5 : 1.25,
        opacity: approx ? 0.7 : 0.95,
        dashArray: approx ? '3 4' : undefined,
        fillColor: isSel ? SHU : GOLD,
        fillOpacity: approx ? 0.06 : isSel ? 0.45 : 0.28,
      });
      marker.bindTooltip(
        `<strong>${p.name}</strong><span>${fmt(p.count)} ${p.count === 1 ? 'company' : 'companies'}${
          approx ? ' · city not pinpointed' : ''
        }</span>`,
        { direction: 'top', className: 'mm-tip', offset: [0, -4] },
      );
      if (onSelectRef.current) marker.on('click', () => onSelectRef.current?.(p.slug));
      marker.addTo(g);
    }
  }, [places, selected]);

  useEffect(() => {
    if (!focus) return;
    moved.current = true;
    const m = map.current;
    if (!m) return;
    const size = m.getSize();
    // flyTo divides by the container size: a hidden (0×0) map must jump instead
    if (size.x && size.y) m.flyTo([focus.lat, focus.lng], focus.zoom ?? 7, { duration: 0.8 });
    else m.setView([focus.lat, focus.lng], focus.zoom ?? 7, { animate: false });
  }, [focus]);

  return (
    <div
      ref={el}
      className={cn('mm-map h-full w-full bg-background', DARKEN_TILES && 'mm-map--osm', className)}
      role="region"
      aria-label="Map of Indian startups by city"
    />
  );
};

export default StartupMap;
