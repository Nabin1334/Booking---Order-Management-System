import type { AuthResponse, Booking, BookingInput, Service, ServiceInput, User } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1";
const TOKEN_KEY = "goodhands_token";

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { detail?: string } | null;
    throw new ApiError(body?.detail ?? "Something went wrong. Please try again.", response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  register: (body: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  me: () => request<User>("/auth/me"),
  services: () => request<Service[]>("/services"),
  allServices: () => request<Service[]>("/services/admin"),
  service: (id: number) => request<Service>(`/services/${id}`),
  createService: (body: ServiceInput) => request<Service>("/services", { method: "POST", body: JSON.stringify(body) }),
  updateService: (id: number, body: ServiceInput) => request<Service>(`/services/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteService: (id: number) => request<void>(`/services/${id}`, { method: "DELETE" }),
  bookings: () => request<Booking[]>("/bookings"),
  createBooking: (body: BookingInput) => request<Booking>("/bookings", { method: "POST", body: JSON.stringify(body) }),
  cancelBooking: (id: number) => request<Booking>(`/bookings/${id}/cancel`, { method: "POST" }),
  updateBookingStatus: (id: number, status: Booking["status"]) =>
    request<Booking>(`/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
