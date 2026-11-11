
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export interface UserProfile {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  profileImage?: string;
  role: string;
  isEmailVerified: boolean;
  createdAt?: string;
}

export interface UpdateUserProfileInput {
  firstName?: string;
  lastName?: string;
  phone?: string;
  profileImage?: string;
}

async function userRequest(
  method: "GET" | "PATCH",
  data?: UpdateUserProfileInput
): Promise<UserProfile> {
  const token = localStorage.getItem("skyroute-token");

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_URL}/users/me`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to process profile request.");
  }

  return result.data as UserProfile;
}

export const getUserProfile = () => userRequest("GET");

export const updateUserProfile = (data: UpdateUserProfileInput) =>
  userRequest("PATCH", data);
