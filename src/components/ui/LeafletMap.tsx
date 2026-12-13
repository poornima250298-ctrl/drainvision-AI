import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export interface MapMarkerItem {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle: string;
  severity: 'Low' | 'Moderate' | 'High' | 'Critical';
  status: string;
  category?: string;
}

interface LeafletMapProps {
  markers: MapMarkerItem[];
  heightClass?: string;
  showHeatCircles?: boolean;
  onSelectMarker?: (marker: MapMarkerItem) => void;
  center?: [number, number];
  zoom?: number;
}

const SEVERITY_HEX: Record<string, string> = {
  Critical: '#e11d48',
  High: '#ea580c',
  Moderate: '#d97706',
  Low: '#059669',
};

export const LeafletMap: React.FC<LeafletMapProps> = ({
  markers,
  heightClass = 'h-80',
  showHeatCircles = false,
  onSelectMarker,
  center = [13.025, 80.235],
  zoom = 12,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | DrainVision AI Demo',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    markers.forEach((m) => {
      const color = SEVERITY_HEX[m.severity] || '#0284c7';

      if (showHeatCircles) {
        L.circle([m.lat, m.lng], {
          radius: m.severity === 'Critical' ? 650 : m.severity === 'High' ? 450 : 280,
          color,
          fillColor: color,
          fillOpacity: 0.18,
          weight: 1,
        }).addTo(group);
      }

      const circleMarker = L.circleMarker([m.lat, m.lng], {
        radius: m.severity === 'Critical' ? 10 : 8,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.92,
      });

      circleMarker.bindPopup(
        `<div style="min-width:180px;font-family:Inter,sans-serif;">
          <div style="font-weight:700;font-size:13px;color:#0f172a;margin-bottom:2px;">${m.title}</div>
          <div style="font-size:11px;color:#475569;margin-bottom:6px;">${m.subtitle}</div>
          <div style="display:flex;gap:6px;font-size:11px;">
            <span style="background:${color}18;color:${color};padding:2px 6px;border-radius:999px;font-weight:600;">${m.severity}</span>
            <span style="background:#f1f5f9;color:#334155;padding:2px 6px;border-radius:999px;">${m.status}</span>
          </div>
        </div>`
      );

      circleMarker.on('click', () => {
        onSelectMarker?.(m);
      });

      circleMarker.addTo(group);
    });
  }, [markers, showHeatCircles, onSelectMarker]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100`}
    />
  );
};
