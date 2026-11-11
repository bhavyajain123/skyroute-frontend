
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
    status: "success" | "needs_clarification";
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

export const searchFlightsWithAI = async (
  message: string
): Promise<AIFlightSearchResponse> => {
  const response = await fetch(`${API_URL}/ai/flight-search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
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
  message: string
): Promise<string> => {
  const result = await searchFlightsWithAI(message);

  if (result.data.status === "needs_clarification") {
    return result.data.message;
  }

  const flights = result.data.data?.flights ?? [];
  const total = result.data.data?.pagination?.total ?? flights.length;

  if (flights.length === 0) {
    return "I couldn't find flights for your selected route and date. Try different dates or filters.";
  }

  return `I found ${total} flight(s) for your journey. You can now explore the available flight options.`;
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
