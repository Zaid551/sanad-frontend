import { useCallback, useEffect, useRef, useState } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair } from "lucide-react";

// Neutral world view, only used until the device location is available
// (or if the user blocks location access). No country is assumed.
const WORLD_CENTER: L.LatLngTuple = [20, 0];
const WORLD_ZOOM = 2;
const LOCATED_ZOOM = 15;

// Inline SVG pin, so we don't depend on Leaflet's default marker images
// (which break with bundlers like Vite).
const pinIcon = L.divIcon({
  className: "",
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
    <path d="M16 0C7.2 0 0 7 0 15.7 0 27.5 16 40 16 40s16-12.5 16-24.3C32 7 24.8 0 16 0z" fill="#0f766e"/>
    <circle cx="16" cy="15.5" r="6" fill="#ffffff"/>
  </svg>`,
});

type Props = {
  lat: string;
  lng: string;
  onChange: (lat: string, lng: string) => void;
};

export default function LocationPicker({ lat, lng, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [status, setStatus] = useState<"locating" | "ok" | "denied">("locating");

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // Ask the device for its position, center the map on it and drop the pin
  // (the pin is only placed if the user hasn't picked a spot yet).
  const locate = useCallback((force: boolean) => {
    if (!navigator.geolocation) {
      setStatus("denied");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const map = mapRef.current;
        if (!map) return; // component was unmounted
        const { latitude, longitude } = pos.coords;
        map.setView([latitude, longitude], LOCATED_ZOOM);
        if (force || !markerRef.current) {
          onChangeRef.current(latitude.toFixed(6), longitude.toFixed(6));
        }
        setStatus("ok");
      },
      () => setStatus("denied"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  // Create the map once
  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current).setView(WORLD_CENTER, WORLD_ZOOM);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      onChangeRef.current(e.latlng.lat.toFixed(6), e.latlng.lng.toFixed(6));
    });

    // keep tiles correct when the column is resized / first laid out
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(containerRef.current);

    mapRef.current = map;
    locate(false); // pull the location from the user's device on load

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [locate]);

  // Keep the marker in sync with the two number inputs
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const la = parseFloat(lat);
    const ln = parseFloat(lng);
    const valid =
      !Number.isNaN(la) && !Number.isNaN(ln) && Math.abs(la) <= 90 && Math.abs(ln) <= 180;

    if (!valid) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    if (!markerRef.current) {
      const marker = L.marker([la, ln], { icon: pinIcon, draggable: true }).addTo(map);
      marker.on("dragend", () => {
        const p = marker.getLatLng();
        onChangeRef.current(p.lat.toFixed(6), p.lng.toFixed(6));
      });
      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng([la, ln]);
    }

    if (!map.getBounds().contains([la, ln])) map.panTo([la, ln]);
  }, [lat, lng]);

  return (
    <div className="flex h-full flex-col gap-2">
      <div
        ref={containerRef}
        className="min-h-72 w-full flex-1 overflow-hidden rounded-xl border border-border-strong"
        style={{ zIndex: 0 }}
      />
      <div className="flex items-center justify-between gap-3 text-sm">
        <button
          type="button"
          onClick={() => locate(true)}
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          <Crosshair size={16} />
          Use my current location
        </button>
        <span className="text-muted">
          {status === "locating" && "Detecting your location…"}
          {status === "denied" && "Location unavailable — click the map to place the pin."}
        </span>
      </div>
    </div>
  );
}
