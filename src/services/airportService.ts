
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export interface Airport {
  _id: string;
  name: string;
  iataCode: string;
  icaoCode?: string;
  city: string;
  country: string;
  countryCode: string;
  timezone?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AirportPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface AirportListResponse {
  success: boolean;
  data: Airport[];
  pagination: AirportPagination;
}

interface AirportResponse {
  success: boolean;
  data: Airport;
  message?: string;
}

export interface AirportSearchParams {
  search?: string;
  city?: string;
  country?: string;
  page?: number;
  limit?: number;
}

export async function searchAirports(
  filters: AirportSearchParams = {}
): Promise<{
  airports: Airport[];
  pagination: AirportPagination;
}> {
  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);
  if (filters.city) params.set("city", filters.city);
  if (filters.country) params.set("country", filters.country);

  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 20));

  const response = await fetch(
    `${API_URL}/airports?${params.toString()}`
  );

  const result: AirportListResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error("Unable to fetch airports.");
  }

  return {
    airports: result.data,
    pagination: result.pagination,
  };
}

export async function getAirportById(id: string): Promise<Airport> {
  const response = await fetch(`${API_URL}/airports/${id}`);
  const result: AirportResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch airport.");
  }

  return result.data;
}

export async function getAirportByIataCode(
  iataCode: string
): Promise<Airport> {
  const response = await fetch(
    `${API_URL}/airports/iata/${encodeURIComponent(iataCode)}`
  );

  const result: AirportResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch airport.");
  }

  return result.data;
}
