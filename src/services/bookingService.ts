
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export interface CreateBookingInput {
  flightId: string;
  cabinClass:
    | "economy"
    | "premium_economy"
    | "business"
    | "first";

  contactEmail: string;
  contactPhone: string;
   seatNumbers: string[];
  passengerIds?: string[];
  newPassengers?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    gender: "male" | "female" | "other";
  }[];
}

export interface BookingResponse {
  bookingReference: string;
  bookingId: string;
  totalAmount: number;
  currency: string;
  status: string;
  paymentStatus: string;
  [key: string]: unknown;
}


async function bookingRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = localStorage.getItem("skyroute-token");

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Booking request failed."
    );
  }

  return result;
}


export async function createBooking(
  input: CreateBookingInput
): Promise<BookingResponse> {
  const result = await bookingRequest("/bookings", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return result.data as BookingResponse;
}


export async function getBookings() {
  const result = await bookingRequest(
    "/bookings/my-bookings?page=1&limit=50"
  );

  return result.data.bookings || [];
}


export async function getBookingDetails(
  bookingReference: string
) {
  const result = await bookingRequest(
    `/bookings/${encodeURIComponent(bookingReference)}`
  );

  return result.data;
}


export async function cancelBooking(
  bookingReference: string
) {
  const result = await bookingRequest(
    `/bookings/${encodeURIComponent(bookingReference)}/cancel`,
    {
      method: "PATCH",
    }
  );

  return result.data;
}
export async function getCheckInEligibility(
  bookingId: string
) {
  const result = await bookingRequest(
    `/checkin/${encodeURIComponent(bookingId)}/eligibility`
  );

  return result.data;
}

export async function checkInPassenger(
  bookingId: string,
  passengerId: string
) {
  const result = await bookingRequest(
    `/checkin/${encodeURIComponent(bookingId)}`,
    {
      method: "POST",
      body: JSON.stringify({ passengerId }),
    }
  );

  return result.data;
}
