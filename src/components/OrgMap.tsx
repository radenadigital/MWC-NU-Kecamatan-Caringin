import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ExternalLink, MapPin } from 'lucide-react';
import { ORG_INFO } from '../data/mwcnuData';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const OrgMap: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      center: [ORG_INFO.lat, ORG_INFO.lng],
      zoom: 15,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'mwcnu-map-pin',
      html: `<div style="width:34px;height:34px;border-radius:50% 50% 50% 0;background:linear-gradient(135deg,#047857 0%,#1d4ed8 100%);transform:rotate(-45deg);border:2.5px solid #ffffff;box-shadow:0 6px 18px rgba(7,25,54,0.45);display:flex;align-items:center;justify-content:center;"><div style="width:10px;height:10px;border-radius:50%;background:#ffffff;transform:rotate(45deg);"></div></div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 34],
      popupAnchor: [0, -32],
    });

    const popupHtml = `<div style="font-family:Figtree Variable,Figtree,system-ui,sans-serif;min-width:200px;">
      <strong style="display:block;font-size:13px;color:#071936;margin-bottom:3px;">Sekretariat ${escapeHtml(ORG_INFO.namaSingkat)}</strong>
      <span style="display:block;font-size:12px;color:#475569;line-height:1.4;">${escapeHtml(ORG_INFO.sekretariat)}</span>
    </div>`;

    L.marker([ORG_INFO.lat, ORG_INFO.lng], { icon: pinIcon })
      .addTo(map)
      .bindPopup(popupHtml)
      .openPopup();

    return () => {
      map.remove();
    };
  }, []);

  const mapsUrl = `https://www.google.com/maps?q=${ORG_INFO.lat},${ORG_INFO.lng}`;

  return (
    <div className="rounded-[6px] overflow-hidden border border-[var(--line)] bg-white">
      <div
        ref={containerRef}
        className="w-full h-[340px] z-0 bg-slate-100"
        aria-label={`Peta lokasi Sekretariat ${ORG_INFO.namaSingkat}`}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[var(--surface)] border-t border-[var(--line)] text-[0.84rem]">
        <span className="inline-flex items-center gap-1.5 text-[var(--ink-soft)] tabular-nums">
          <MapPin className="w-4 h-4 text-[var(--lantern)] shrink-0" />
          <span>
            {ORG_INFO.lat.toFixed(4)}, {ORG_INFO.lng.toFixed(4)}
          </span>
        </span>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-[var(--super-royal)] hover:text-[var(--lantern)] transition-colors"
        >
          <span>Buka di Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
