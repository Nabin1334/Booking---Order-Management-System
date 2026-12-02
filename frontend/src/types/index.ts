export interface User {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
}

export interface Service {
  id: number;
  name: string;
  description: string;
  category: string;
  price_cents: number;
  duration_minutes: number;
  active: boolean;
}

export interface Booking {
  id: number;
  customer_id: number;
  service_id: number;
  scheduled_for: string;
  address: string;
  notes: string | null;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  service: Service;
  customer: User;
}

export interface ServiceInput {
  name: string;
  description: string;
  category: string;
  price_cents: number;
  duration_minutes: number;
  active: boolean;
}

export interface BookingInput {
  service_id: number;
  scheduled_for: string;
  address: string;
  notes?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}
