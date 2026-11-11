const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export interface PassengerInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: "male" | "female" | "other";
  passportNumber?: string;
  passportExpiry?: string;
  nationality?: string;
}

async function request(endpoint: string, options: RequestInit = {}) {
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
    throw new Error(result.message || "Passenger request failed.");
  }

  return result;
}

export async function getPassengers() {
  const result = await request("/passengers/my-passengers");
  return result.data || [];
}


export async function addPassenger(input: PassengerInput) {
  const result = await request("/passengers", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return result.data;
}


export async function editPassenger(
  id: string,
  input: Partial<PassengerInput>
) {
  const result = await request(`/passengers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });

  return result.data;
}


export async function removePassenger(id: string) {
  return request(`/passengers/${id}`, {
    method: "DELETE",
  });
}