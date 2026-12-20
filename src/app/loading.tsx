import { FileText } from "lucide-react";

export default function Loading() {
  return <main id="main-content" className="route-state" tabIndex={-1}><p role="status"><FileText size={21} /> Retrieving the case file…</p></main>;
}
