import type { Booking } from "../../types";

export function StatusBadge({ status }: { status: Booking["status"] }) {
  const labels: Record<Booking["status"], string> = {
    pending: "Awaiting confirmation",
    confirmed: "Confirmed",
    completed: "Completed",
    cancelled: "Cancelled",
  };
  return <span className={`status-badge status-${status}`}><span />{labels[status]}</span>;
}
