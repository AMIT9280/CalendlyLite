import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { type Availability } from "../api/api";

function formatDate(date: string): string {
  const normalized = date.includes("T") ? date.slice(0, 10) : date;
  const value = new Date(`${normalized}T00:00:00`);
  return value.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export default function SavedSlotsPage() {
  const [items, setItems] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await api.get<{ availabilities: Availability[] }>("/availability");
        setItems(response.data.availabilities);
      } catch {
        setItems([]);
        toast.error("Unable to load saved slots.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
      <h3 className="text-xl font-semibold text-slate-900 lg:text-2xl">Saved slots</h3>
      <p className="mt-1 text-sm text-slate-500">
        Loaded from your account data and available after refresh.
      </p>

      {loading ? (
        <p className="mt-4 text-sm text-slate-500">Loading saved slots...</p>
      ) : items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No availability saved yet.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm"
            >
              <span className="font-medium text-slate-700">{formatDate(item.date)}</span>
              <span className="font-medium text-[#006BFF]">
                {item.startTime} - {item.endTime}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
