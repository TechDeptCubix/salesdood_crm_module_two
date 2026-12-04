import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { crm } from './crmApi';

import 'maplibre-gl/dist/maplibre-gl.css';
import './maplibreGlobal';                  // must come BEFORE the plugin
import '@maplibre/maplibre-gl-leaflet';

const apiOrigin = () => {
  try {
    const paths = JSON.parse(localStorage.getItem('apiPaths') || '[]');
    return (paths[0]?.API_CONFIG || '').replace(/\/+$/, '');
  } catch {
    return '';
  }
};

const COLORS = ['#059669', '#2563eb', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#db2777', '#65a30d'];
const colorFor = (id) => COLORS[Math.abs(Number(id) || 0) % COLORS.length];
const isoDay = (d) => d.toISOString().slice(0, 10);
const fmtTime = (s) => new Date(s).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });

// DOM nodes (not HTML strings) so customer names can't inject markup
function buildPopup(p) {
  const root = document.createElement('div');
  root.style.width = '190px';

  const img = document.createElement('img');
  img.src = `${apiOrigin()}/api/leads/${p.leadId}/photo/${p.storedFileName}`;
  img.alt = 'Site photo';
  img.style.cssText = 'width:100%;border-radius:6px;margin-bottom:6px';
  root.appendChild(img);

  const line = (text, bold) => {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `font-size:12px;${bold ? 'font-weight:700;' : ''}`;
    root.appendChild(el);
  };
  line(`${p.customerName} (UAE-LD-${p.leadId})`, true);
  line(`Agent: ${p.salesPersonName || 'Unassigned'}`);
  line(fmtTime(p.uploadedDate));
  line(`GPS accuracy: ±${p.accuracy ?? '?'} m`);
  return root;
}

export function LeadMap() {
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const markersRef = useRef({}); // leadImageId -> marker

  const [agents, setAgents] = useState([]);
  const [selected, setSelected] = useState(null); // null = all agents, else salesPersonId
  const [from, setFrom] = useState(isoDay(new Date(Date.now() - 7 * 864e5)));
  const [to, setTo] = useState(isoDay(new Date()));
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(false);

  // create the map once
  // useEffect(() => {
  //   const map = L.map(mapEl.current).setView([25.2, 55.27], 10); // Dubai
  //   L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  //     maxZoom: 19,
  //     attribution: '&copy; OpenStreetMap contributors',
  //   }).addTo(map);
  //   layerRef.current = L.layerGroup().addTo(map);
  //   mapRef.current = map;
  //   crm.salesPersons().then((r) => setAgents(Array.isArray(r) ? r : [])).catch(() => {});
  //   return () => map.remove();
  // }, []);


  useEffect(() => {
    const map = L.map(mapEl.current, { zoomControl: false })
      .setView([25.2, 55.27], 10);
  
    const esri = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas';
  
    L.tileLayer(`${esri}/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}`, {
      maxZoom: 19,
      maxNativeZoom: 16, // Esri stops at 16, Leaflet stretches beyond it
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
    }).addTo(map);
  
    L.tileLayer(`${esri}/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}`, {
      maxZoom: 19,
      maxNativeZoom: 16,
      pane: 'shadowPane',
    }).addTo(map);
  
    L.control.zoom({ position: 'bottomright' }).addTo(map);
  
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
  
    crm.salesPersons().then((r) => setAgents(Array.isArray(r) ? r : [])).catch(() => {});
    return () => map.remove();
  }, []);

  // load ALL agents' points for the date range (filtering by agent is done here)
  useEffect(() => {
    let active = true;
    setLoading(true);
    crm
      .imageMap({ from, to })
      .then((rows) => active && setPoints(Array.isArray(rows) ? rows : []))
      .catch(() => active && setPoints([]))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [from, to]);

  const countByAgent = useMemo(() => {
    const m = {};
    points.forEach((p) => { m[p.salesPersonId] = (m[p.salesPersonId] || 0) + 1; });
    return m;
  }, [points]);

  // visits in time order (oldest first), filtered by the selected agent
  const visible = useMemo(() => {
    const list = selected == null ? points : points.filter((p) => p.salesPersonId === selected);
    return [...list].sort((a, b) => new Date(a.uploadedDate) - new Date(b.uploadedDate));
  }, [points, selected]);

  // draw markers (+ a dashed path when one agent is selected)
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    markersRef.current = {};

    const latlngs = [];
    visible.forEach((p) => {
      const ll = [p.latitude, p.longitude];
      latlngs.push(ll);
      markersRef.current[p.leadImageId] = L.circleMarker(ll, {
        radius: 9,
        color: '#fff',
        weight: 2,
        fillColor: colorFor(p.salesPersonId),
        fillOpacity: 0.95,
      })
        .bindPopup(() => buildPopup(p))
        .addTo(layer);
    });

    if (selected != null && latlngs.length > 1) {
      L.polyline(latlngs, { color: colorFor(selected), weight: 3, dashArray: '6 6', opacity: 0.7 }).addTo(layer);
    }
    if (latlngs.length) mapRef.current.fitBounds(latlngs, { padding: [40, 40], maxZoom: 16 });
  }, [visible, selected]);

  const focusVisit = (p) => {
    const m = markersRef.current[p.leadImageId];
    if (!m) return;
    mapRef.current.setView([p.latitude, p.longitude], 17);
    m.openPopup();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3 text-xs">
        <label className="flex flex-col gap-1 font-semibold text-slate-600">
          From
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="border rounded px-2 py-1" />
        </label>
        <label className="flex flex-col gap-1 font-semibold text-slate-600">
          To
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="border rounded px-2 py-1" />
        </label>
        <span className="text-slate-500">
          {loading ? 'Loading...' : `${visible.length} photo location(s)`}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-3">
        {/* Side panel: agents + visits */}
        <div className="space-y-3 max-h-[70vh] overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl p-2 space-y-1">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-bold ${
                selected == null ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <span>All agents</span>
              <span>{points.length}</span>
            </button>
            {agents.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setSelected(a.id)}
                className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs font-semibold ${
                  selected === a.id ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: colorFor(a.id) }} />
                  <span className="truncate">{a.name}</span>
                </span>
                <span className={countByAgent[a.id] ? '' : 'opacity-50'}>{countByAgent[a.id] || 0}</span>
              </button>
            ))}
          </div>

          {selected != null && (
            <div className="bg-white border border-slate-200 rounded-xl p-2">
              <div className="text-[11px] font-bold text-slate-500 uppercase px-1 pb-1">Visits (oldest first)</div>
              {visible.length === 0 ? (
                <p className="text-xs text-slate-500 px-1">No visits in this range.</p>
              ) : (
                visible.map((p, i) => (
                  <button
                    key={p.leadImageId}
                    type="button"
                    onClick={() => focusVisit(p)}
                    className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 text-xs"
                  >
                    <div className="font-bold text-slate-800">{i + 1}. {p.customerName}</div>
                    <div className="text-slate-500">{fmtTime(p.uploadedDate)}</div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div ref={mapEl} style={{ height: '70vh' }} className="rounded-xl border border-slate-200 z-0" />
      </div>
    </div>
  );
}