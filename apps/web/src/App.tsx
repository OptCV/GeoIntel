import { useState } from "react";
import type { Feature } from "geojson";
import { circleMarker } from "leaflet";
import { GeoJSON, MapContainer, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

type PointGeometry = {
  type: "Point";
  coordinates: [longitude: number, latitude: number];
};

const samplePoint: Feature<PointGeometry, { name: string }> = {
  type: "Feature",
  properties: { name: "Miami training point" },
  geometry: {
    type: "Point",
    coordinates: [-80.2, 25.77],
  },
};

export default function App() {
  const [message, setMessage] = useState("Database has not been checked.");
  const [checking, setChecking] = useState(false);
  const [longitude, latitude] = samplePoint.geometry.coordinates;

  async function checkDatabase() {
    setChecking(true);
    setMessage("Checking database…");

    try {
      const response = await fetch("/api/v1/health", { cache: "no-store" });

      if (response.status === 503) {
        setMessage("Bun responded. Its database check failed.");
        return;
      }

      if (!response.ok) {
        setMessage(`Health request failed with HTTP ${response.status}.`);
        return;
      }

      const health = await response.json();
      setMessage(`Connected to ${health.database} · PostGIS ${health.postgis}`);
    } catch {
      setMessage("Could not read the health response. Check the Vite and Bun terminals.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <main>
      <h1>GeoIntel</h1>

      <h2>Database connection</h2>
      <button onClick={checkDatabase} disabled={checking}>
        Check database
      </button>
      <p role="status">{message}</p>

      <h2>{samplePoint.properties.name}</h2>
      <p>Synthetic GeoJSON point</p>
      <dl>
        <dt>Longitude</dt>
        <dd>{longitude}°</dd>
        <dt>Latitude</dt>
        <dd>{latitude}°</dd>
      </dl>
      <MapContainer
        center={[latitude, longitude]}
        zoom={11}
        style={{ height: "clamp(280px, 50vh, 480px)", width: "100%" }}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <GeoJSON
          data={samplePoint}
          pointToLayer={(_feature, position) =>
            circleMarker(position, {
              radius: 8,
              color: "#172554",
              weight: 2,
              fillColor: "#38bdf8",
              fillOpacity: 1,
            })
          }
        >
          <Popup>{samplePoint.properties.name}</Popup>
        </GeoJSON>
      </MapContainer>
    </main>
  );
}
