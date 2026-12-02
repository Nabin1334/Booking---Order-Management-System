import { AlertCircle, LoaderCircle } from "lucide-react";

export function Loading({ label = "Just a moment…" }: { label?: string }) {
  return <div className="feedback"><LoaderCircle className="spin" size={22} />{label}</div>;
}

export function ErrorMessage({ message, retry }: { message: string; retry?: () => void }) {
  return <div className="error-box"><AlertCircle size={18} /><span>{message}</span>{retry && <button className="text-button" onClick={retry}>Try again</button>}</div>;
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return <div className="empty-state"><span className="empty-icon"><AlertCircle size={22} /></span><h3>{title}</h3><p>{message}</p></div>;
}
