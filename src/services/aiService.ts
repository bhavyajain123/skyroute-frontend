
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export interface Flight {
  _id?: string;
  id?: string;
  flightNumber?: string;

  airline?: {
    name?: string;
    logo?: string;
    code?: string;
  } | string;

  origin?: unknown;
  destination?: unknown;

  departure?: {
    airportCode?: string;
    airportName?: string;
    city?: string;
    time?: string;
  };

  arrival?: {
    airportCode?: string;
    airportName?: string;
    city?: string;
    time?: string;
  };

  departureTime?: string;
  arrivalTime?: string;
  departureAirport?: unknown;
  arrivalAirport?: unknown;

  price?: number;
  duration?: string;
  durationMinutes?: number;
  stops?: number;

  cabinClasses?: {
    class: string;
    price: number;
    availableSeats: number;
    totalSeats: number;
  }[];

  [key: string]: unknown;
}

export interface AIFlightSearchResponse {
  success: boolean;
  message: string;
  data: {
    status: "success" | "needs_clarification" | "chat";
    message: string;
    missingFields?: string[];
    searchFilters?: Record<string, unknown>;
    data?: {
      flights: Flight[];
      pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  };
}

export interface AICompareFlight {
  id?: string;
  flightNumber?: string;

  airline?: string | {
    name?: string;
    code?: string;
    logo?: string;
  };

  price?: number;
  durationMinutes?: number;
  departure?: unknown;
  arrival?: unknown;

  [key: string]: unknown;
}

export interface AICompareFlightsResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    message: string;
    totalFlights: number;
    comparisons: {
      cheapest: AICompareFlight | null;
      fastest: AICompareFlight | null;
      bestValue: AICompareFlight | null;
    };
    aiRecommendation: string;
    flights: AICompareFlight[];
  };
}

export interface AssistantTurn {
  role: "user" | "assistant";
  text: string;
}

export const searchFlightsWithAI = async (
  message: string,
  history: AssistantTurn[] = []
): Promise<AIFlightSearchResponse> => {
  const response = await fetch(`${API_URL}/ai/flight-search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      history: history
        .slice(-8)
        .map(({ role, text }) => ({ role, text: text.slice(0, 2000) })),
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to process AI flight search"
    );
  }

  return result as AIFlightSearchResponse;
};

export const getTravelAnswer = async (
  message: string,
  history: AssistantTurn[] = []
): Promise<string> => {
  const { data } = await searchFlightsWithAI(message, history);
  const flights = data.data?.flights ?? [];

  if (flights.length === 0) return data.message;

  const list = flights.slice(0, 3).map((flight) => {
    const airline =
      typeof flight.airline === "string" ? flight.airline : flight.airline?.name;
    const time = flight.departure?.time
      ? new Date(flight.departure.time).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Asia/Kolkata",
        })
      : "";
    const price = flight.cabinClasses?.[0]?.price;

    return `• ${airline ?? "Airline"} ${flight.flightNumber ?? ""} ${time}${
      price ? ` · from ₹${price.toLocaleString("en-IN")}` : ""
    }`;
  });

  return [data.message, ...list].join("\n");
};

export const compareFlightsWithAI = async (
  input: {
    origin: string;
    destination: string;
    departureDate: string;
    passengers: number;
    travelClass: "economy" | "premium_economy" | "business" | "first";
  }
): Promise<AICompareFlightsResponse> => {
  const response = await fetch(`${API_URL}/ai/compare-flights`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to compare flights"
    );
  }

  return result as AICompareFlightsResponse;
};
