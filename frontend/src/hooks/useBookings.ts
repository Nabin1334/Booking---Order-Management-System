import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Booking } from "../types";

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const refresh = async () => {
    setLoading(true);
    try {
      setBookings(await api.bookings());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load bookings.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { void refresh(); }, []);
  return { bookings, loading, error, refresh };
}
