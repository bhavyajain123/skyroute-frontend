
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export interface ReviewCategories {
  cleanliness?: number;
  comfort?: number;
  staffService?: number;
  valueForMoney?: number;
}

export interface CreateReviewInput {
  bookingId: string;
  rating: number;
  title?: string;
  comment: string;
  categories?: ReviewCategories;
}

export interface UpdateReviewInput {
  rating?: number;
  title?: string;
  comment?: string;
  categories?: ReviewCategories;
}

async function reviewRequest(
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
    throw new Error(result.message || "Review request failed.");
  }

  return result;
}


export async function createReview(input: CreateReviewInput) {
  const result = await reviewRequest("/reviews", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return result.data;
}


export async function getPublicReviews(params: {
  page?: number;
  limit?: number;
  rating?: number;
  airlineId?: string;
  flightId?: string;
  sort?: "newest" | "oldest" | "highest" | "lowest";
} = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      query.set(key, String(value));
    }
  });

  const result = await reviewRequest(
    `/reviews?${query.toString()}`
  );

  return result.data;
}


export async function getMyReviews(page = 1, limit = 10) {
  const result = await reviewRequest(
    `/reviews/my-reviews?page=${page}&limit=${limit}`
  );

  return result.data;
}


export async function getReviewById(reviewId: string) {
  const result = await reviewRequest(
    `/reviews/${encodeURIComponent(reviewId)}`
  );

  return result.data;
}


export async function updateReview(
  reviewId: string,
  input: UpdateReviewInput
) {
  const result = await reviewRequest(
    `/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  );

  return result.data;
}


export async function deleteReview(reviewId: string) {
  const result = await reviewRequest(
    `/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: "DELETE",
    }
  );

  return result.data;
}


export async function getAirlineRating(airlineId: string) {
  const result = await reviewRequest(
    `/reviews/airline/${encodeURIComponent(airlineId)}/rating`
  );

  return result.data;
}
