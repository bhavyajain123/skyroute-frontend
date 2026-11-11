
import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";

interface AirportLocation {
  name: string;
  city: string;
  iataCode: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

interface FlightMapProps {
  departure: AirportLocation;
  arrival: AirportLocation;
}

const departureIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const arrivalIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

function FitRoute({
  positions,
}: {
  positions: [number, number][];
}) {
  const map = useMap();

  useEffect(() => {
    map.fitBounds(positions, { padding: [40, 40] });
  }, [map, positions]);

  return null;
}

export default function FlightMap({
  departure,
  arrival,
}: FlightMapProps) {
  const departureCoordinates = departure.coordinates;
  const arrivalCoordinates = arrival.coordinates;

  if (!departureCoordinates || !arrivalCoordinates) {
    return (
      <div className="rounded-xl border p-6 text-center">
        <p>Map coordinates are not available for this flight.</p>
      </div>
    );
  }

  const start: [number, number] = [
    departureCoordinates.latitude,
    departureCoordinates.longitude,
  ];

  const end: [number, number] = [
    arrivalCoordinates.latitude,
    arrivalCoordinates.longitude,
  ];

  const positions: [number, number][] = [start, end];

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-gray-200">
<MapContainer
  bounds={positions}
  scrollWheelZoom={true}
  style={{ height: "400px", width: "100%" }}
>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitRoute positions={positions} />

        <Marker position={start} icon={departureIcon}>
          <Popup>
            <strong>Departure</strong>
            <br />
            {departure.name}
            <br />
            {departure.city} ({departure.iataCode})
          </Popup>
        </Marker>

        <Marker position={end} icon={arrivalIcon}>
          <Popup>
            <strong>Arrival</strong>
            <br />
            {arrival.name}
            <br />
            {arrival.city} ({arrival.iataCode})
          </Popup>
        </Marker>

        <Polyline
          positions={positions}
          pathOptions={{
            color: "#2563eb",
            weight: 4,
            opacity: 0.8,
            dashArray: "8 8",
          }}
        />
      </MapContainer>
    </div>
  );
}
