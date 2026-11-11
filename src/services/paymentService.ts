
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

async function paymentRequest(
  endpoint: string,
  payload: Record<string, string>,
) {
  const token = localStorage.getItem("skyroute-token");

  if (!token) {
    throw new Error("Please login before making payment.");
  }

  const response = await fetch(`${API_URL}/payments/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Payment request failed.");
  }

  return result.data;
}

export async function createMockPayment(
  bookingId: string,
  method: "card" | "upi" | "wallet",
) {
  return paymentRequest("mock/create", {
    bookingId,
    method,
  });
}

export async function completeMockPayment(
  paymentId: string,
  result: "success" | "failed",
) {
  return paymentRequest("mock/complete", {
    paymentId,
    result,
  });
}
