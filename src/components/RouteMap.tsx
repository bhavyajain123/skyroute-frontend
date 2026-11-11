import './RouteMap.css';
import { MapPin, Plane } from 'lucide-react';
export default function RouteMap() {
  return (
    <div className="route-map">
      <div className="map-grid" />
      <span className="map-pin pin-a">
        <MapPin /> New Delhi
      </span>
      <span className="map-pin pin-b">
        <MapPin /> Mumbai
      </span>
      <svg viewBox="0 0 600 220" preserveAspectRatio="none">
        <path
          d="M90 145 C220 15 390 20 510 120"
          fill="none"
          stroke="#1689d9"
          strokeWidth="3"
          strokeDasharray="8 8"
        />
      </svg>
      <Plane className="map-plane" />
    </div>
  );
}
