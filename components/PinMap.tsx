import { useEffect, useRef } from "react";
import L from "leaflet";
import type { Facility } from "../api/places";
type Props = {
  places: Facility[];
  active: string;
  select: (id: string) => void;
  locate?: (lat: number, lng: number) => void;
};
export default function PinMap({ places, active, select, locate }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const map = L.map(root.current!, { scrollWheelZoom: false }).setView(
      [36.3, 127.8],
      6,
    );
    const tiles = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
    ).addTo(map);
    const positions = places.map((p) => L.latLng(p.lat, p.lng));
    if (positions.length)
      map.fitBounds(L.latLngBounds(positions), {
        padding: [44, 48],
        maxZoom: 15,
      });
    const selected = places.findIndex((p) => p.id === active);
    if (selected >= 0 && !locate)
      map.setView(positions[selected], 16, { animate: false });
    const used = new Map<string, number>();
    places.forEach((p, i) => {
      const key = p.lat + "," + p.lng,
        index = used.get(key) || 0;
      used.set(key, index + 1);
      const icon = L.divIcon({
        className:
          "spacePin" +
          ((selected < 0 ? i === 0 : p.id === active) ? " chosen" : ""),
        html: "<span>" + (i + 1) + "</span>",
        iconSize: [30, 36],
        iconAnchor: [15 - index * 18, 36 + index * 9],
      });
      const label = document.createElement("span");
      label.textContent = p.name;
      L.marker(positions[i], {
        icon,
        title: p.name,
        alt: p.name,
        zIndexOffset: (selected < 0 ? i === 0 : p.id === active) ? 500 : 0,
      })
        .addTo(map)
        .bindTooltip(label)
        .on("click", () => select(p.id));
    });
    let draft: L.CircleMarker | undefined;
    if (locate)
      map.on("click", (e) => {
        draft?.remove();
        draft = L.circleMarker(e.latlng, {
          color: "#ec4266",
          fillOpacity: 1,
        }).addTo(map);
        locate(e.latlng.lat, e.latlng.lng);
      });
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      map.remove();
    };
  }, [places, active, select, locate]);
  return <div ref={root} className="pinMap" aria-label="복지시설 지도" />;
}
