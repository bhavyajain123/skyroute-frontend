
import type { Flight } from "../types";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  passengers?: number;
  travelClass?: "economy" | "premium_economy" | "business" | "first";
}

interface BackendFlight {
  id: string;
  flightNumber: string;
  airline: {
    name: string | null;
    code: string | null;
  };
  departure: {
    airportName: string | null;
    airportCode: string | null;
    city: string | null;
    time: string;
  };
  arrival: {
    airportName: string | null;
    airportCode: string | null;
    city: string | null;
    time: string;
  };
  durationMinutes: number;
  stops: number;

cabinClasses: {
  class: string;
  price: number;
  totalSeats?: number;
  availableSeats?: number;
  baggage?: {
    cabinBaggageKg: number;
    checkInBaggageKg: number;
  };
  farePolicy?: {
    refundable: boolean;
    freeCancellation: boolean;
    cancellationFee: number;
    freeSeatSelection: boolean;
    mealIncluded: boolean;
  };
}[];

}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata"
  });
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
}


function mapFlight(flight: BackendFlight): Flight {
  const cabin = flight.cabinClasses.find(
    (item) => item.class === "economy"
  );

  return {
    id: flight.id,
    airline: flight.airline?.name || "Unknown Airline",
    code: flight.flightNumber,

    from: {
      code: flight.departure.airportCode || "",
      city: flight.departure.city || "",
      name: flight.departure.airportName || "",
    },

    to: {
      code: flight.arrival.airportCode || "",
      city: flight.arrival.city || "",
      name: flight.arrival.airportName || "",
    },

    depart: formatTime(flight.departure.time),
    arrive: formatTime(flight.arrival.time),
    duration: formatDuration(flight.durationMinutes),

    stops:
      flight.stops === 0
        ? "Non-stop"
        : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`,

    price: cabin?.price ?? 0,

    baggage: {
      cabinBaggageKg: cabin?.baggage?.cabinBaggageKg ?? 0,
      checkInBaggageKg: cabin?.baggage?.checkInBaggageKg ?? 0,
    },

    farePolicy: {
      refundable: cabin?.farePolicy?.refundable ?? false,
      freeCancellation: cabin?.farePolicy?.freeCancellation ?? false,
      cancellationFee: cabin?.farePolicy?.cancellationFee ?? 0,
      freeSeatSelection: cabin?.farePolicy?.freeSeatSelection ?? false,
      mealIncluded: cabin?.farePolicy?.mealIncluded ?? false,
    },
  };
}


export async function searchFlights(
  params: FlightSearchParams
): Promise<Flight[]> {
  const query = new URLSearchParams({
    origin: params.origin,
    destination: params.destination,
    departureDate: params.departureDate,
    passengers: String(params.passengers ?? 1),
    travelClass: params.travelClass ?? "economy"
  });

  const response = await fetch(
    `${API_URL}/flights/search?${query.toString()}`
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to search flights");
  }

  const flights: BackendFlight[] = result.data?.flights ?? [];

  return flights.map(mapFlight);
}


export async function getFlight(id: string): Promise<Flight> {
  const response = await fetch(
    `${API_URL}/flights/${encodeURIComponent(id)}`
  );

  const result: ApiResponse<BackendFlight | { flight: BackendFlight }> =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch flight details");
  }

  const flight =
    "flight" in result.data ? result.data.flight : result.data;

  if (!flight) {
    throw new Error("Flight details not found");
  }

  return mapFlight(flight);
}



export interface FlightDetailsData {
  id: string;
  flightNumber: string;
  airline: {
    id: string;
    name: string | null;
    code: string | null;
    logo?: string | null;
  };
departure: {
  airportId: string;
  airportName: string | null;
  airportCode: string | null;
  city: string | null;
  country: string | null;
  time: string;
  coordinates: {
    latitude: number;
    longitude: number;
  } | null;
};
arrival: {
  airportId: string;
  airportName: string | null;
  airportCode: string | null;
  city: string | null;
  country: string | null;
  time: string;
  coordinates: {
    latitude: number;
    longitude: number;
  } | null;
};
  durationMinutes: number;
  aircraft?: string;
  stops: number;

cabinClasses: {
  class: "economy" | "premium_economy" | "business" | "first";
  totalSeats: number;
  availableSeats: number;
  price: number;

  baggage: {
    cabinBaggageKg: number;
    checkInBaggageKg: number;
  };

  farePolicy: {
    refundable: boolean;
    freeCancellation: boolean;
    cancellationFee: number;
    freeSeatSelection: boolean;
    mealIncluded: boolean;
  };
}[];

  status: string;
}

export async function getFlightDetails(
  id: string
): Promise<FlightDetailsData> {
  const response = await fetch(
    `${API_URL}/flights/${encodeURIComponent(id)}`
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch flight details");
  }

  return result.data as FlightDetailsData;
}

export type SeatStatus = "available" | "locked" | "booked";

export interface FlightSeat {
  _id: string;
  seatNumber: string;
  cabinClass: "economy" | "premium_economy" | "business" | "first";
  status: SeatStatus;
}

export interface FlightSeatMapData {
  flightId: string;
  flightNumber: string;
  cabinClass: string;
  totalSeats: number;
  availableSeats: number;
  seats: FlightSeat[];
}

export async function getFlightSeatMap(
  flightId: string,
  cabinClass: string
): Promise<FlightSeatMapData> {
  const query = new URLSearchParams({ cabinClass });

  const response = await fetch(
    `${API_URL}/flights/seats/${encodeURIComponent(flightId)}?${query}`
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to load seat map.");
  }

  return result.data as FlightSeatMapData;
}

export async function lockFlightSeats(
  flightId: string,
  cabinClass: string,
  seatNumbers: string[]
): Promise<{ flightId: string; cabinClass: string; lockedSeats: string[]; expiresAt: string }> {
  const token = localStorage.getItem("skyroute-token");

  if (!token) {
    throw new Error("Please log in before selecting seats.");
  }

  const response = await fetch(`${API_URL}/flights/seats/lock`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      flightId,
      cabinClass,
      seatNumbers,
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to lock selected seats.");
  }

  return result.data;
}
