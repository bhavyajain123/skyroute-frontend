const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export interface AirportInfo {
  _id: string;
  name: string;
  city: string;
  iataCode: string;
}

export interface AvailableRoute {
  departureAirport: AirportInfo;
  arrivalAirport: AirportInfo;
  minPrice: number;
  flightCount: number;
  nextDeparture: string;
}

interface RoutesResponse {
  success: boolean;
  message: string;
  data: {
    routes: AvailableRoute[];
    total: number;
  };
}

export async function getAvailableRoutes(): Promise<AvailableRoute[]> {
  const response = await fetch(`${API_URL}/flights/routes`);

  if (!response.ok) {
    throw new Error("Unable to fetch available routes");
  }

  const result: RoutesResponse = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Failed to fetch routes");
  }

  return result.data.routes;
}