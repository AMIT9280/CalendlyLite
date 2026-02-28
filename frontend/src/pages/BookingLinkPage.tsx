import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { type BookingLinkResponse } from "../api/api";

function extractError(error: unknown): string {
  if (typeof error === "object" && error && "response" in error) {
    const response = (error as { response?: { data?: { error?: string } } }).response;
    return response?.data?.error || "Something went wrong.";
  }
  return "Something went wrong.";
}

export default function BookingLinkPage() {
  const [bookingLink, setBookingLink] = useState<BookingLinkResponse | null>(null);
  const [creatingLink, setCreatingLink] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const response = await api.get<{ link: BookingLinkResponse | null }>("/booking-links/me");
        setBookingLink(response.data.link);
      } catch (error) {
        toast.error(extractError(error));
      }
    })();
  }, []);

  const handleGenerateLink = async () => {
    try {
      setCreatingLink(true);
      const response = await api.post<{ link: BookingLinkResponse }>("/booking-links");
      setBookingLink(response.data.link);
      toast.success("Booking link generated.");
    } catch (error) {
      toast.error(extractError(error));
    } finally {
      setCreatingLink(false);
    }
  };

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-semibold text-slate-900 lg:text-2xl">Booking Link</h2>
      <p className="mt-1 text-sm text-slate-500">
        Generate a shareable dynamic link where visitors can book available slots.
      </p>

      <button
        type="button"
        onClick={handleGenerateLink}
        disabled={creatingLink}
        className="mt-4 rounded-lg border border-[#006BFF] px-4 py-2 text-sm font-medium text-[#006BFF] hover:bg-[#f1f6ff] disabled:border-blue-300 disabled:text-blue-300"
      >
        {creatingLink ? "Generating..." : "Generate Booking Link"}
      </button>

      {bookingLink ? (
        <div className="mt-4 rounded-xl border border-slate-200 bg-[#fbfcff] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Public URL</p>
          <a
            href={bookingLink.publicUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 block break-all text-sm font-medium text-[#006BFF] hover:text-[#0056cc]"
          >
            {bookingLink.publicUrl}
          </a>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">No link generated yet.</p>
      )}
    </section>
  );
}
