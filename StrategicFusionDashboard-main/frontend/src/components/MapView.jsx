import { useMemo, useRef } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import { IntelPopup } from "./IntelPopup";
import "./MapView.css";

// Fix default marker icons for Vite bundling
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function colorForType(t) {
  if (t === "OSINT") return "#00A3FF";
  if (t === "HUMINT") return "#FFB400";
  if (t === "IMINT") return "#9B63FF";
  return "#FFFFFF";
}

function intelIcon(t) {
  const color = colorForType(t);
  return L.divIcon({
    className: "intel-dot",
    html: `<div class="dot" style="background:${color};"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function BoundsReporter({ onBounds }) {
  useMapEvents({
    moveend: (e) => {
      const b = e.target.getBounds();
      onBounds?.([
        b.getWest(),
        b.getSouth(),
        b.getEast(),
        b.getNorth(),
      ]);
    },
    zoomend: (e) => {
      const b = e.target.getBounds();
      onBounds?.([
        b.getWest(),
        b.getSouth(),
        b.getEast(),
        b.getNorth(),
      ]);
    },
  });
  return null;
}

export function MapView({ items, onBoundsChange }) {
  const markerRefs = useRef(new Map());

  const center = useMemo(() => [20, 0], []);

  return (
    <div className="mapWrap">
      <MapContainer center={center} zoom={2} className="map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <BoundsReporter onBounds={onBoundsChange} />

        <MarkerClusterGroup chunkedLoading>
          {items.map((it) => {
            const id = it.id || it._id;
            const pos = [it.latitude, it.longitude];
            return (
              <Marker
                key={id}
                position={pos}
                icon={intelIcon(it.source_type)}
                eventHandlers={{
                  mouseover: () => {
                    const m = markerRefs.current.get(id);
                    if (m) m.openPopup();
                  },
                  mouseout: () => {
                    // leave popup open if user moved into it; Leaflet popups are separate DOM.
                    // We'll close on click elsewhere or when another marker opens.
                  },
                  click: () => {
                    const m = markerRefs.current.get(id);
                    if (m) m.openPopup();
                  },
                }}
                ref={(ref) => {
                  if (ref) markerRefs.current.set(id, ref);
                  else markerRefs.current.delete(id);
                }}
              >
                <Popup autoPan>
                  <IntelPopup item={it} />
                </Popup>
              </Marker>
            );
          })}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}

