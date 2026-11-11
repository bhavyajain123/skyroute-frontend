
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export type NotificationType =
  | "booking"
  | "payment"
  | "flight"
  | "cancellation"
  | "refund"
  | "system";

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: NotificationType;
  relatedBooking?: string;
  relatedFlight?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

async function notificationRequest<T>(
  endpoint: string,
  method: "GET" | "PATCH" | "DELETE" = "GET"
): Promise<T> {
  const token = localStorage.getItem("skyroute-token");

  if (!token) {
    throw new Error("Please login to view notifications.");
  }

  const response = await fetch(`${API_URL}/notifications${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Notification request failed.");
  }

  return result as T;
}

interface NotificationListResponse {
  success: boolean;
  data: Notification[];
  pagination: NotificationPagination;
}

interface UnreadCountResponse {
  success: boolean;
  data: {
    unreadCount: number;
  };
}

interface NotificationActionResponse {
  success: boolean;
  message: string;
  data?: Notification | { modifiedCount: number };
}

export async function getNotifications(
  page = 1,
  limit = 10
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const result = await notificationRequest<NotificationListResponse>(
    `?${params.toString()}`
  );

  return {
    notifications: result.data,
    pagination: result.pagination,
  };
}

export async function getUnreadNotificationCount(): Promise<number> {
  const result =
    await notificationRequest<UnreadCountResponse>("/unread-count");

  return result.data.unreadCount;
}

export async function markNotificationAsRead(id: string) {
  return notificationRequest<NotificationActionResponse>(
    `/${encodeURIComponent(id)}/read`,
    "PATCH"
  );
}

export async function markAllNotificationsAsRead() {
  return notificationRequest<NotificationActionResponse>(
    "/read-all",
    "PATCH"
  );
}

export async function deleteNotification(id: string) {
  return notificationRequest<NotificationActionResponse>(
    `/${encodeURIComponent(id)}`,
    "DELETE"
  );
}
