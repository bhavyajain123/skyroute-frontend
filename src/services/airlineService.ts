
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export interface Airline {
  _id: string;
  name: string;
  iataCode: string;
  icaoCode?: string;
  country: string;
  logo?: string;
  website?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AirlinePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface AirlineListResponse {
  success: boolean;
  data: Airline[];
  pagination: AirlinePagination;
}

export async function getAirlines(
  search = "",
  page = 1,
  limit = 50
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search,
  });

  const response = await fetch(
    `${API_URL}/airlines?${params.toString()}`
  );

  const result: AirlineListResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error("Unable to fetch airlines.");
  }

  return {
    airlines: result.data,
    pagination: result.pagination,
  };
}

export async function getAirlineById(id: string): Promise<Airline> {
  const response = await fetch(`${API_URL}/airlines/${id}`);
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch airline.");
  }

  return result.data as Airline;
}
