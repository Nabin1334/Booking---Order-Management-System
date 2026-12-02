import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Service } from "../types";

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = async () => {
    setLoading(true);
    try {
      setServices(await api.services());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load services.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { void refresh(); }, []);
  return { services, loading, error, refresh };
}
